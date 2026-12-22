# Technical design: export to MP3 (and WAV)

Status: built, phases 0 to 5 (see "As built" at the end). Owner's wish: "export to mp3 (full song, scene, or lane (within selected scene))".

## 1. Summary of the recommendation

- Render **offline, on the main thread, with an `OfflineAudioContext`** (it cannot be created in a Worker), through the **same note-scheduling code and the same lane/master chain** that live playback uses. Getting there needs one behaviour-preserving refactor first: the audio chain is currently three module-level singletons tied to the live `AudioContext` (section 2).
- Encode in a **Web Worker** with **`@breezystack/lamejs`** (pure JS, LAME port, lazy-loaded chunk). Keep the encoder behind a one-function interface so a wasm LAME can replace it if speed disappoints.
- Ship **WAV first** (16-bit PCM, about 40 lines, no dependency, and honestly the better format for dropping into FL Studio). MP3 is the second step.
- Scopes: **Song** (the arrangement; interim = current scene looped N times), **Scene**, **Lane in the selected scene** (stem). All three are "a Song value + a number of ticks", fed to one renderer.
- Output is "what you hear": per-lane Brightness/Warmth/Space/Echo/Tremolo, mute, (future) lane volume, master gain + compressor. Plus a computed reverb/echo tail at the end.

## 2. What exists today (verified)

### 2.1 `audio/render.ts` is not an exporter
It renders **single notes** ahead of time (FR-SN7, P10), not the song. `render()` makes a 1-channel `OfflineAudioContext` of `patch.renderSeconds` at 44100 Hz (`render.ts:63`), calls `patch.build(ctx, ctx.destination, ...)` once at velocity 100 (or 120 for accented families), and keeps the `AudioBuffer` in a session cache keyed by family, settings that change the sound, and root pitch (one recording per 3 semitones, one per drum row). `recordingFor()` returns a cached recording or `null` and queues the render on a serial promise chain; it never waits. Nothing there knows about songs, lanes, buses or time. `audio/benchmark.ts:22,59` also uses `OfflineAudioContext`, only for speed measurements.

### 2.2 Live playback path
`transport.run()` (`transport.ts:161-216`, called every 25 ms) does: `heardSong(store)` with solo applied (`:162`, `:69-73`) -> `partsOf()` (scene switching, pure, `engine/playback/switching.ts`) -> `eventsInWindow()` (pure, `engine/playback/events.ts`; applies mute/rest via `isSilent`, per-lane looping at each pattern's own length, and **bakes swing into ticks and durations**) -> per event `playLaneNote(lane, pitch, start, duration, velocity)` (`transport.ts:211`, `voice.ts:31`). The time axis is `timeAt(tick)` on the performance clock minus a measured audio offset (`:210`), so only the **time mapping** is live-specific.

`playLaneNote` creates an envelope gain (Attack/Length), plays the pre-rendered recording re-pitched by `playbackRate` (looping the held part for long notes), or, if the recording isn't ready, builds the patch live into the same envelope (`voice.ts:53-58`). It then connects to `laneInput(lane.id, ...)` in `buses.ts`.

### 2.3 Are the patches context-agnostic? Yes.
`Patch.build(ctx: BaseAudioContext, dest, pitch, time, duration, velocity, settings)` (`patches/types.ts:15`), documented as "a patch that builds one note in any audio context". Patches only use `ctx.create*`, `ctx.sampleRate` and `ctx.currentTime` as a default argument of `stop()`. This is already exercised offline by `render.ts`. So **patches need no change**.

### 2.4 What is NOT context-agnostic (the real work)
| Where | Problem |
|---|---|
| `context.ts:12-29` | `audioContext()` / `masterOutput()` are one lazily-created live `AudioContext` + master gain 0.7 + compressor (threshold -12, ratio 4). |
| `buses.ts:36-38` | `buses` (Map by lane id), `shared` (reverb, delay), `tempo` are module singletons. `sharedEffects()` (`:59`), `laneInput()` (`:126`) and `setEchoTempo()` (`:86`) all call `audioContext()` / `masterOutput()`. |
| `voice.ts:33-34` | `playLaneNote` calls `audioContext()` and `laneInput()` directly. `audition.ts:28` too. |
| `voice.ts:57` | Live-fallback path ends with `setTimeout(() => env.disconnect(), ...)` in **wall-clock** seconds computed from `ctx.currentTime`. Offline, `currentTime` is 0 and the render may not have reached that point, so this can cut notes off. Must not run in an offline render. |
| `buses.ts:49`, `sounds.ts:212,301` | `Math.random()` in the reverb impulse (`impulse()`), the noise buffer (`noise()`), and each noise hit's start offset. Output differs run to run (see 3.3). |
| `buses.ts:86` | Echo time set with `setTargetAtTime(..., currentTime, 0.05)`: fine live, wrong for a context that starts at 0 and never "has" a current time before rendering (use `.value`). |
| `transport.ts:271` | `prepare()` only warms the **current** pattern's pitches at default velocity; accented variants (`render.ts` `ACCENTED_FROM`) are queued lazily on first play. For export we must have everything ready up front. |

`AudioBuffer`s from `render.ts` can be used from any context (the offline context resamples if its rate differs from the recording's 44100), so the recording cache is shared as is.

## 3. Design

### 3.1 One shared scheduling path: introduce an `AudioRig`
Refactor `context.ts` + `buses.ts` + `voice.ts` so the chain hangs off an object instead of module globals:

```ts
// audio/rig.ts
interface AudioRig {
  ctx: BaseAudioContext;
  master: AudioNode;                 // gain 0.7 -> compressor -> destination (same constants as context.ts)
  buses: Map<Id, LaneBus>;
  fx: { reverb, delay, feedback } | null;   // lazily built, as today
  realtime: boolean;                 // true only for the live AudioContext: enables setTimeout cleanups, smoothed param changes
  rng: () => number;                 // Math.random live; seeded in export
}
export function liveRig(): AudioRig               // today's audioContext()+masterOutput(), unchanged behaviour
export function offlineRig(seconds, rate): AudioRig
export function laneInput(rig, lane...)           // buses.ts, same code
export function playLaneNote(rig, lane, ...)      // voice.ts, same code; skips setTimeout when !rig.realtime
```

This is a mechanical change (pass `rig` instead of calling the singleton); live behaviour must be byte-for-byte the same and the existing tests must stay green. **All lane-level sound (including the sibling "lane volume" stage) lives in `buses.ts`**, so anything the sibling features add to the bus is automatically in the export. That is the whole point of sharing the path rather than writing a second mixer.

Second extraction: the event-to-notes loop in `transport.run()` (`:198-214`) becomes
`scheduleEvents(rig, events, lanes, toAudioTime: (tick) => seconds, secondsPerTick)` in `audio/schedule.ts`, used by both. Live passes `timeAt(tick) - audioOffset`; offline passes `tick * secondsPerTick + lead`. (The MIDI branch of `run()` stays where it is.)

### 3.2 From scope to a timeline (pure, in `engine/export/arrangement.ts`)
```ts
type ExportScope =
  | { kind: 'song' }
  | { kind: 'scene'; sceneId: Id; loops: number }
  | { kind: 'lane'; sceneId: Id; laneId: Id; loops: number };

interface Timeline { segments: { song: Song; origin: Tick; ticks: Tick }[]; totalTicks: Tick }
function timelineFor(song: Song, scope: ExportScope): Timeline
```
Each segment is a `Song` "as that scene sounds" plus where it starts. Rendering a segment = `eventsInWindow(segment.song, 0, ticks)` shifted by `origin`: the **same pure function live uses**, so swing, mute, per-lane loop lengths and "notes never ring past the loop end" are identical by construction.

- **Scene:** `sceneSong(song, sceneId)`. This already exists: `selectScene(song, id)` in `engine/model/scenes.ts:31` returns the song with each lane set to that scene's pattern or resting. Segment length = the scene cycle, i.e. `cycleOf` in `switching.ts` (currently private; export it, and have the transport and exporter share it, because it is exactly "how long does this scene last before the next one comes in"). `loops` repeats it.
- **Lane (stem):** same as scene, with every other lane `muted: true` (the same trick as `soloed()` at `transport.ts:69-73`). The stem is **as long as the whole scene**, not as long as that lane's pattern, so stems from the same scene line up when dropped into a DAW. A one-bar hi-hat stem in a 4-bar scene is 4 bars of hat.
- **Song:** one segment per arrangement entry `(sceneId, repeatCount)`, back to back, each `ticks = sceneCycle * repeatCount`. Switching between scenes is hard-cut at the cycle end, matching the live rule "a scene comes in when the longest sounding pattern ends" (`switching.ts` header). **Interim (no song mode yet):** `kind:'song'` is not offered in the UI; the "This scene" scope with a "Loops: N" stepper is the equivalent, and `timelineFor` for `song` simply returns the current scene repeated. Designing the type this way means the UI gains one radio when the arrangement lands and nothing else changes.

Tempo is `song.tempo` (single, global). `secondsPerTick = 60 / (tempo * TICKS_PER_QUARTER)` (`transport.ts:92`). If the sibling feature ever adds per-scene tempo, the `Timeline` needs a tick-to-seconds map instead of one constant; I recommend not doing that (it also breaks the MIDI-clock sync model).

### 3.3 Determinism
Goal: **exporting the same song twice in one session gives identical samples; and the render does not depend on timers, the audio device, or what the user is doing**. Sources of variation and fixes:
- `Math.random` -> `rig.rng`, a seeded mulberry32 (4 lines) in the export rig; live keeps `Math.random`. Affects the reverb impulse, the noise buffer, and noise start offsets. `noise(ctx)` and `impulse(ctx)` get the rng via the rig/ctx (they already cache per context).
- Recordings made by `render.ts` also use `noise()`; they are cached for the session, so two exports in a session match. A fresh session may produce slightly different noise in snares/hats. **Non-goal: sample-exact across sessions** (would require seeding each recording by its cache key; cheap to add later: seed = hash(key)). Say so in tests (compare RMS/peak with tolerance across sessions, exact equality within one).
- Await every recording before rendering (see 3.4) so the "recording not ready, play the patch live" fallback (`voice.ts:53`) can never occur: live-vs-recording would otherwise audibly differ and depend on timing. In an offline rig that fallback is disabled (throw in dev).
- Tremolo oscillator (`buses.ts` bus creation) starts at context time 0 in both; live phase depends on when the lane first played. Acceptable (free-running LFO).
- Live and export can sound a touch different only where live is non-deterministic (LFO phase, noise). The compressor, filters, waveshapers, convolver all run identically in offline contexts.

### 3.4 Pipeline
1. `timeline = timelineFor(song, scope)`; `events = segments.flatMap(eventsInWindow)`.
2. **Prepare:** for each lane used, collect distinct `(pitch, velocity-class)` from the notes in all involved patterns and `await` the recording for each (new `prepareAll(lane, notes): Promise<void>` in `render.ts`, built on `recordingFor` + `whenRendered`). Progress "Preparing sounds 3/12". It already renders serially and lazily; first-ever export of a rich song can take a few seconds.
3. **Build rig:** `offlineRig(totalSeconds + tailSeconds, 44100)` stereo (2 channels; the reverb is stereo, patches mono), `setEchoTempo` equivalent via `.value`.
4. **Schedule** all notes with `scheduleEvents`. Short songs: all up front. Long ones: chunked, see 3.6.
5. `await ctx.startRendering()` -> `AudioBuffer`.
6. Post-process on the buffer (peak/RMS measure, optional normalize, optional trim), then encode (WAV on main thread or MP3 in worker) -> `Blob` -> download via the existing anchor/`createObjectURL` pattern from `ui/exportMidi.ts:25-36`.

### 3.5 Tails, loops, length
- **Body** = `totalTicks * secondsPerTick`.
- **Tail** = computed from what is actually used, so a dry drum loop does not carry 6 s of silence:
  `max( reverbTail if any used lane has space > 0 : 2.2 s (impulse length, `buses.ts:44`) , echoTail if echo > 0 : delayTime * ceil(ln 0.001 / ln 0.35) (feedback is 0.35, `:67`; the delay is a dotted 8th, `:86`, capped at 1.9 s; about 7 repeats, so 2.6 s at 120 bpm, 5 s at 60 bpm), + longest note release actually used: `patch.release * releaseFactor(length) * 3` (`voice.ts:77`) )`. Clamp to 12 s. Pure function `tailSeconds(timeline, lanes)` (tested).
- **Trim:** after rendering, scan back from the end for the last sample above -70 dBFS, keep 0.25 s after it (never shorter than the body). Avoids megabytes of digital silence when the estimate is generous.
- **Loop-ready option** (Scene and Lane scopes; phase 5): render `loops + 1` passes, then **fold the tail onto the start**: output = first `loops` passes, with the samples of the final pass added onto the beginning. The file then loops seamlessly in a DAW/sampler, and the reverb of the last hit wraps into the first bar like it does live. Default on for Scene/Lane, off for Song.
- **Fade/dither:** none. Final float-to-int16 uses a hard clamp; the peak meter below warns on clipping.

### 3.6 Long songs: chunking, progress, cancel, memory
- **Numbers:** stereo float32 at 44.1 kHz = 352 KB/s: 4 min = 85 MB, 10 min = 212 MB (the context's own buffer), plus 2x int16 copies for encoding (about 42 MB / 106 MB). Fine on desktop. **Cap at 15 min** (UI says why), and warn above 8 min. Free the `AudioBuffer`/Float32 arrays as soon as they are transferred to the encoder.
- **Graph size:** a busy 5-minute song is on the order of 10-20 k notes, each a few nodes; Chrome and Firefox cope, but scheduling everything up front also holds all of them in memory. **Chunked scheduling** with `OfflineAudioContext.suspend(t)`: register a suspend at every 8 s boundary *before* `startRendering()`; in each callback schedule the notes for the next window, `resume()`. This bounds the node count, gives real progress (`t / total`), and gives **cancellation** (just don't call `resume()` and drop the context). Spec'd, supported in Chrome and Firefox; **verify in Safari** (phase 0). If `suspend` is missing, fall back to schedule-all, no progress bar (indeterminate), no cancel (result ignored).
- **Threading:** `OfflineAudioContext` is main-thread only (research doc 11:131-134; WebAudio spec issue 2423), but rendering runs off the UI thread in practice; graph building does not, so the chunked scheduler also keeps UI hitches small. **Encoding** runs in a Web Worker: `postMessage({left, right, rate, kbps}, [left.buffer, right.buffer])` (transferred, not copied); worker posts `{progress}` and finally the MP3 `Uint8Array[]` chunks. Cancel = `worker.terminate()`.
- **Progress phases** shown in the dialog: Preparing sounds -> Rendering (0-100%) -> Encoding (0-100%) -> Done. Cancel is available in all of them.
- **Concurrency rule:** export and live playback each own their own context; exporting while playing is allowed (CPU contention aside), but the dialog stops playback on open to avoid glitches and because it is the least surprising thing ("Everything stops while exporting" is also what `SongMenu` already does when switching songs, `SongMenu.tsx` header).

### 3.7 What does not carry over, or needs a decision
- **MIDI output mode:** when a MIDI device is active, live playback sends MIDI and plays no browser audio (`transport.ts:194-196`). Export is independent of that: it always uses the browser sounds (it is the only audio the app can make). The dialog says "Rendered with the app's built-in sounds, not your device". This is also a real expectation-management point for OP-XY users.
- **Preview ideas** (`heardSong` with `preview`): export uses `state.song`, not the previewed idea (what you committed, not what you are trying). Say so in a tooltip if a preview is active.
- **Live-only params** (smoothing `setTargetAtTime` on bus params, `buses.ts:107-120`): the offline rig sets bus params with `.value` once at creation from the lane's settings; same final values, no smoothing needed since settings do not change mid-render.
- **Stems and the master compressor:** a lane exported alone goes through gain 0.7 + compressor alone, so it is not exactly what that lane contributes to the full mix, and stems will not sum to the mix. Recommendation: **stems bypass the master compressor** (just the 0.7 gain) and are labelled "dry of mix compression". Alternative (render each stem as a full mix with others muted) is what the owner literally described; both options are cheap. Open question 3.
- **Clipping:** the compressor is a gentle one (4:1, -12 dB) and lane volume (sibling) can push levels. The dialog shows the measured **peak (dBFS)**, flags clipping, and has a checkbox "Normalize to -1 dBFS" (off by default: "what you hear" wins).

## 4. MP3 encoding options in the browser

| Option | Verdict | Notes |
|---|---|---|
| **`@breezystack/lamejs` 1.2.7** (npm, LGPL-3.0, Jan 2025) | **Recommended** | Maintained ESM/TS fork of zhuker/lamejs (a JS port of LAME). `dist/lamejs.js` 259 KB unminified (169 KB iife); I expect roughly 60-80 KB gzipped (unmeasured). No wasm asset to host under the GitHub Pages base path. Runs in a worker. Speed is the known weakness: JS LAME is often quoted at ~10-30x real time (unmeasured here, phase 0 measures), i.e. 10-25 s for a 4 min song, which a worker with a progress bar makes acceptable. CBR 128/192/256/320 kbps, 44.1 kHz stereo. |
| `lamejs` 1.2.1 (original) | no | Same LGPL code, unmaintained since 2022, CommonJS with global side effects, 6.4 MB package. Fork is strictly better. |
| **`wasm-media-encoders` 0.7.0** (npm, "MIT") | Fallback if lamejs is too slow | Real LAME compiled to wasm: `wasm/mp3.wasm` is 133 KB (66 KB gzipped by my check), much faster, supports VBR. Caveats: the wasm *is* LAME so the MIT label only covers the wrapper, the same LGPL obligations apply in spirit; the ESM build inlines the wasm as base64 (a 783 KB `.mjs` in the package; check that Vite tree-shakes the ogg one) or needs asset URL plumbing under `BASE_PATH`; last release May 2024. |
| MediaRecorder | no | Real-time only (a 4 min export would take 4 min), records what the speakers get, and the containers/codecs are WebM/Opus (Chrome), Ogg/Opus (Firefox), MP4/AAC (Safari); none are MP3 reliably. Also not deterministic. |
| WebCodecs `AudioEncoder` | no | Fast and native, but **no browser ships an MP3 encoder** to my knowledge (Chrome: Opus/AAC/FLAC/Vorbis depending on platform; Firefox: only recently has WebCodecs at all, audio support partial; Safari partial). Check `AudioEncoder.isConfigSupported({codec:'mp3'})` in phase 0 for the record; I expect `false` everywhere. Would be a good route to offering AAC/Opus later, not MP3. |
| Hand-written encoder | no | Not a reasonable use of time. |

**Licensing.** MP3 patents have expired (Fraunhofer/Technicolor ended the licensing programme in 2017; widely reported, not legal advice). LAME and both packages above are **LGPL**. Using an LGPL library from a bundled web app is permitted but asks that users can swap the library and that we ship the licence text and attribution. Cheap compliance: load it as a separate, lazily imported chunk (`import('@breezystack/lamejs')` inside the worker, so it is a real separate file users can replace), put the LGPL text and a link to the source in the app's About/Credits and in `docs/`, and note the repo is public (GitHub Pages) so source is available. If the owner wants zero LGPL anywhere, the answer is "WAV only" or "WebCodecs AAC/Opus where available".

**Encoder interface** (in `audio/mp3/`):
```ts
encodeMp3(left: Float32Array, right: Float32Array, rate: number, kbps: number, onProgress: (f:number)=>void): Promise<Uint8Array[]>
```
Float32 -> Int16 conversion (clamp, scale by 32767) in chunks of 1152 * k samples inside the worker; `lame.encodeBuffer`, then `flush()`.

**WAV: yes, offer it.** `engine/export/wav.ts` (pure, tested): RIFF header + 16-bit PCM interleaved, optional 32-bit float. 10.6 MB per minute stereo 16-bit. It is lossless, instant, needs no library or licence, is what FL Studio imports without re-encoding (MP3 adds encoder delay padding of about 1105 samples, which matters for loops, and WAV avoids it: another reason to default WAV for the loop-ready option), and doubles as the fallback if the MP3 chunk fails to load. Default format in the dialog: **MP3** for song, **WAV** for lane stems? Simpler and opinionated: one format toggle remembered across sessions, default MP3 192 kbps; loop-ready forces WAV with a one-line explanation.

## 5. UI

New `ui/ExportAudioDialog.tsx` + `ui/exportAudio.ts` (store, like `ExportDialog`/`exportMidi.ts`), mounted beside `ExportDialog` in `App.tsx`. The existing `ExportDialog` is the per-lane "to FL Studio (MIDI)" dialog, auto-downloading on open (`ExportDialog.tsx:36-38`): **do not overload it**. Entry points: `SongMenu` -> "Export audio…" (defaults Song scope, or Scene scope until song mode lands), `LaneHeader` menu next to "Export to FL Studio…" (`LaneHeader.tsx:~189`) -> "Export lane audio…" (Lane scope preselected), and later a button in the scenes bar. If the FLP sibling wants one "Export" hub, the two dialogs can become two tabs of one; keep this one self-contained so that is a UI-only change (open question 5).

```
+- Export audio -------------------------------------------------- x -+
|                                                                     |
|  What     ( ) Whole song        4 scenes, 64 bars     2:08          |
|           (o) This scene        "Drop"  4 bars x [ 4 ]  0:32        |
|           ( ) One lane in this scene    [ Bass            v ]       |
|                                                                     |
|  Format   [ MP3 ] [ WAV ]       Quality  [ 192 kbps v ]             |
|           [x] Loop-ready (tail wraps to the start; saves as WAV)    |
|           [ ] Normalize to -1 dB                                    |
|                                                                     |
|  Length 0:32 + 2.6 s tail (reverb, echo)       About 0.8 MB         |
|  File   Groove - Drop - Bass.mp3                                    |
|                                                                     |
|  Rendered with the app's own sounds, not your connected device.     |
|                                                                     |
|  [ Preparing sounds  3/12 ........ ]     (Rendering 41% / Encoding) |
|  Peak -3.2 dBFS                                                     |
|                                                                     |
|                              [ Cancel ]            [ Export ]       |
+---------------------------------------------------------------------+
```
- "Whole song" is disabled/hidden until the arrangement exists. The loops stepper is shown for Scene/Lane only. Estimated size = seconds * kbps / 8.
- Escape closes (and cancels), same capture-phase handler pattern as `ExportDialog.tsx:40-49`.
- **File naming**, extending `midiFileName` (`engine/export/midiFile.ts:96-100`: same `clean()` rule, letters/digits/space/dash/underscore): song -> `"<Song>.mp3"`; scene -> `"<Song> - <Scene>.mp3"`; lane -> `"<Song> - <Scene> - <Lane>.mp3"`. Extract `clean` into a shared `engine/export/names.ts`; the FLP sibling needs it too.
- Download uses the same hidden-anchor technique (`exportMidi.ts:25-36`); use `audio/mpeg` and `audio/wav` MIME types.

## 6. Interactions with other features

**Song mode** (assumed interface, to agree with that design): song holds an ordered `arrangement: { sceneId: Id; repeat: number }[]` (name is theirs to choose); scene length is a single shared pure function `sceneTicks(song, sceneId)` (today's `cycleOf`, `switching.ts`, exported); `selectScene`/`sceneSong` stays pure so export can derive "the song as scene X plays it". My code touches only `arrangement` in `timelineFor`, so a rename is a one-line change. Per the owner's note that "resting" folds into mute, I rely only on `isSilent(lane)` and not on `lane.resting`. Song-mode playback should reuse `timelineFor` for its own "play the whole song" scheduling if convenient; I would not make export depend on `partsOf` (which models live switching at arbitrary times).

**Lane volume:** assumed `lane.volume` (0..1 or dB, their choice) applied as a gain in the lane bus in `buses.ts` (the `out` or a new `volume` node). Because export uses the same `laneInput`, nothing extra is needed here **provided volume is implemented in the bus and not in `playLaneNote`'s per-note gain or in the transport**. State that as a requirement on their design. The mute/volume/solo semantics for stems: muted lanes are skipped by `eventsInWindow`; the exported lane stem includes its own volume (what you hear).

**Long patterns:** export is length-agnostic: all durations come from `patternTicks` and `eventsInWindow` and the scene length from the shared `sceneTicks`. Needs from that design: (a) `LoopBars` widened without breaking `loopTicks` (`time.ts:17-20`); (b) if non-power-of-two pattern lengths make lanes phase against each other, define scene length (longest pattern, as today, with shorter ones looping and being cut at the scene end, or lcm), and put it in `sceneTicks`. Memory/time scale linearly; the 15 min cap covers it. The OP-XY 4-bar recordability limit is irrelevant to audio export (it never touches the device).

**FLP export:** shares only naming (`engine/export/names.ts`), the notion of an `ExportScope`/`Timeline` (the FLP can reuse `timelineFor` to know where each scene sits on the playlist, if desired), and possibly the dialog hub. It does not need audio. If both embed sound parameters, note FL cannot reproduce these patches, so the MP3/WAV stem is the way to carry "the sound" over: worth a tip in the FLP dialog ("export each lane as WAV to match").

## 7. Test plan

Vitest runs in `environment: 'node'` (`vite.config.ts`); **there is no `OfflineAudioContext` in Node**, and the existing patch tests use Proxy mock contexts (`patches/basses.test.ts:35`, `keys.test.ts:57`) which only check that building does not throw. So:

1. **Pure unit tests (the bulk, node):**
   - `timelineFor` per scope: segment origins, lengths, loop counts, stem = other lanes muted, scene length matches `sceneTicks`.
   - `tailSeconds`: dry -> ~release only; space>0 -> >= 2.2; echo scales with tempo; clamp 12 s.
   - `eventsInWindow` equivalence: events from `timelineFor` for a one-scene song equal what `partsOf` + `eventsInWindow` give over the same ticks (guards "export == live").
   - `scheduleEvents` against a **fake rig** that records `(lane, pitch, time, duration, velocity)` calls: times are `tick * secondsPerTick`, swing is present, nothing is scheduled for muted lanes.
   - WAV encoder: header bytes, length = 44 + 4 * frames, round-trip of known samples, clamping.
   - MP3 smoke: `encodeMp3` on 2 s of a sine in node (lamejs runs in node): output begins with an MPEG sync (`0xFF 0xFB`/`0xFA`), size within 5% of `seconds * kbps / 8`. No decoder needed.
   - Name building (`clean`, empty names, scene/lane).
2. **Real audio render in node (recommended spike, phase 0):** add `node-web-audio-api` (BSD-3, Rust, implements `OfflineAudioContext`; 47 MB of prebuilt binaries, so devDependency only, and only if it handles `WaveShaper` `oversample`, `Convolver`, `DynamicsCompressor`: not verified). Inject it as `globalThis.OfflineAudioContext` in a test setup file, then assert on a real render: **length** = body + tail within 1 sample; **peak** below 1.0 and above a floor; **RMS** of a muted-lane song = 0 and of an unmuted > floor; **determinism**: two renders with the seeded rng are bit-identical; **scope**: stem RMS < scene RMS, tail region non-silent only with Space > 0. Because patches are shared, this also becomes the first test that proves the real synth code makes sound. If the package is flaky, drop the spike and rely on 3.
3. **E2E (Playwright, Firefox, existing harness `e2e/`):** one scenario "export a scene": open Export audio, press Export, wait for the download, assert filename and non-zero size, and for WAV parse the header and check duration (~body + tail). This is the only place the real browser pipeline (suspend/resume, worker, anchor download) is covered.
4. **Manual/benchmark (phase 0):** reuse the `audio/benchmark.ts` style: time a 4 min 6-lane offline render, lamejs vs wasm encode speed, memory peak, `suspend()` in Chrome/Firefox/Safari, `AudioEncoder.isConfigSupported` for mp3.

## 8. Phased plan (each step sized for one agent)

0. **Spike, no product code** (half day): measure the items in 7.4; decide lamejs vs wasm and whether node-web-audio-api works. Output: a short note appended to this doc.
1. **AudioRig refactor.** `rig.ts`; `context.ts`, `buses.ts`, `voice.ts`, `audition.ts`, `transport.ts` use it; `rng` plumbing for `impulse`/`noise`/noise offset; `realtime` flag gating `setTimeout` cleanup; behaviour unchanged, all existing tests and e2e pass. (Coordinate with the lane-volume agent, who also edits `buses.ts`: land this first or merge carefully.)
2. **Pure core.** Export `cycleOf` as shared `sceneTicks`; `engine/export/arrangement.ts` (`timelineFor`, `tailSeconds`), `engine/export/wav.ts`, `names.ts`; extract `schedule.ts` from `transport.run()`; `prepareAll` in `render.ts`. Tests from 7.1.
3. **Offline render + WAV + dialog v1.** `audio/exportRender.ts` (pipeline 3.4, schedule-all, no chunking), `ExportAudioDialog` with Scene/Lane scopes and WAV, entry points in `SongMenu` and the lane menu, peak meter, filename, download. Plus the node render tests (7.2) if the spike allowed, and the e2e.
4. **MP3.** Worker + `encodeMp3`, lazy chunk, quality select, LGPL notice, progress and cancel for encoding.
5. **Long songs and polish.** `suspend`-chunked scheduling with progress/cancel, cap and warnings, trim, normalize, loop-ready fold, Song scope once the arrangement exists, "export all lanes" (one download per lane; browsers may ask to allow multiple downloads, so keep it behind a button, no zip dependency).

## 9. Risks
- **Refactor blast radius (step 1):** the live path is timing-sensitive and was tuned (lookahead, offsets); the refactor must not change scheduling order. Mitigation: pure move of code, existing e2e as guard.
- **Offline vs live sounding different** for reasons not foreseen (e.g. `DynamicsCompressor` has a small built-in lookahead delay, a few ms, in both live and offline; harmless for a mix, but a stem that bypasses the compressor would be a few ms earlier than the mix. Document it, or route stems through the compressor too if sample-aligned stems matter).
- **Safari:** `OfflineAudioContext.suspend` and Worker/lamejs behaviour unverified; fallback paths in 3.6.
- **Speed of JS LAME** on long songs; mitigated by worker + wasm swap.
- **Memory** on low-end machines for 10+ min songs; the cap and the warning.
- **LGPL** obligations (4); small but real.
- **Chunked scheduling bugs** (suspend times must align to 128-sample render quanta; a note spanning a chunk boundary must be scheduled by the chunk in which it *starts*). Covered by a test comparing chunked vs unchunked output (needs 7.2).
- **First-export latency** while recordings render (seconds); progress is shown.

## 10. Open questions for the owner
1. **Default format** MP3 192 kbps, WAV also offered: OK? (I would also be fine shipping WAV only first.)
2. Accept **LGPL** (lamejs/LAME) in the bundle, with credits, or WAV-only until decided?
3. **Lane stems:** bypass the master compressor (stems are closer to "the lane itself") or render with all lanes in the chain and the others muted (matches "what the compressor does to the full mix" less, matches your wording more)? My vote: bypass, and say so.
4. **Lane scope length:** whole scene (my vote, stems align in a DAW) or just the lane's own pattern length?
5. One shared "Export" dialog with tabs (Audio / FL Studio), or two separate ones? Affects only UI placement.
6. Loop-ready (tail folded onto the start): wanted? It is the most DAW/sampler-useful detail and cheap, but forces WAV (MP3 padding breaks seamless loops).
7. Should the export include a **count-in / lead-in** of silence? I say no (files start on the downbeat, with a 0 s lead; the first note is not clipped because patches start at time >= 0).

---

# As built

Written as the phases land. Where this section and the sections above disagree, this one is right. Scratch scripts for the spike live outside the repo (not kept); the numbers are below.

## Phase 0: spike results

Machine: WSL2, 12 cores, Node 24, Ubuntu 22.04. Playwright's Firefox is 159 (the repo's `firefox-1572`); its Chromium and WebKit builds for this Playwright version are not installed, so Chromium numbers are from the older Chromium 141 headless build left in `~/.cache/ms-playwright/chromium-1194`. **Safari/WebKit was not tested at all.**

### Encoder: `@breezystack/lamejs` 1.2.7 vs `wasm-media-encoders` 0.7.0

Both installed into empty directories with `--ignore-scripts`; neither has install scripts. 4 minutes of synthetic stereo (six detuned saws plus noise bursts), 44.1 kHz, CBR, Node 24, one run each:

| | 192 kbps | 128 kbps | gzip |
|---|---|---|---|
| lamejs | 9.4 s (25x real time) | 11.2 s (21x) | iife build 169 KB, 58 KB gzipped (the ESM build is 259 KB, 67 KB gzipped; both are as shipped, a Vite minify will shrink the ESM one) |
| wasm-media-encoders | 4.8 s (50x) | not run | `mp3.wasm` 133 KB, 66 KB gzipped; the ESM `.mjs` inlines it as base64 (783 KB, with the ogg one too) unless the `.wasm` URL is passed to `createEncoder("audio/mpeg", url)` |

Both produced the same output size within 0.02% of `seconds * kbps / 8` (5,760,940 bytes for 192 kbps x 240 s). The wasm one is 2x faster, not the 10x I guessed; JS LAME is faster than the 10-30x estimate in section 4 suggested. **Decision: `@breezystack/lamejs`**, in a worker, lazily imported, behind the one-function interface of section 4. 10 s for a 4 minute song in a worker with a progress bar is acceptable, there is no wasm asset to host under `BASE_PATH`, and the swap stays a one-file change. Revisit only if 15 minute exports (about 35 s) are judged too slow.

### Browsers

Checked in Playwright Firefox 159 and Chromium 141, on `http://127.0.0.1` (a secure context; in `about:blank` `AudioEncoder` is missing, which reads as a false negative):

| | Firefox 159 | Chromium 141 |
|---|---|---|
| `OfflineAudioContext.prototype.suspend` | **missing** (`undefined`) | works; 7 suspends of a 60 s render all fired, also at a time that is not a multiple of 128 samples |
| `AudioEncoder` | exists | exists |
| `AudioEncoder.isConfigSupported({codec:'mp3'})` | **false** | **false** |
| `isConfigSupported` aac (`mp4a.40.2` ) / flac | false / false | false / false |
| opus | true | true |

So: **no native MP3 encoder** in either, as expected, and **Firefox, the browser this repo tests with, cannot chunk the render with `suspend()`**. The design's phase 5 ("suspend-chunked scheduling with progress and cancel") does not work in Firefox. Consequences, for phase 5, not built now:
- Schedule-all-up-front must remain the path that works everywhere, and it is what phases 3 and 4 will use. It is cheap: 1,920 notes through six lane chains scheduled in 12 ms.
- Progress while rendering is then indeterminate in Firefox (`startRendering()` has no progress event). Cancel is "ignore the result".
- If a real progress bar is wanted in Firefox: render several `OfflineAudioContext`s back to back, each covering one section or window plus the previous tail, and sum the overlap. This is more work and loses exactness at the seams, so decide it with the owner, not now.
- WebKit's `suspend` is unverified.

### Render speed and memory (browser)

A 6-lane graph like the app's (per lane: biquad filter, high shelf, 2x-oversampled WaveShaper, gains, send to one shared 2.2 s Convolver, master compressor and limiter), 8 notes per second as `AudioBufferSourceNode`s with an envelope each, stereo:

- Firefox 159: 60 s in 2.6 s (23x real time); 120 s in 5.4 s (22x); 240 s in 14.6 s (16x). Dropping the Convolver or the oversampling each speeds it up by about a quarter; none is the one dominating cost.
- Chromium 141 headless: 120 s in 11.5 s (10x).
- The output `AudioBuffer` of a 4 minute stereo render is 85 MB (float32), as section 3.6 says. Heap numbers are not available in Firefox. Node: three such 4 minute buffers held at once took 369 MB RSS.

So a 4 minute export is roughly 10-25 s of rendering plus about 10 s of encoding. Both are dominated by the render, which cannot be chunked in Firefox, so the dialog needs an honest "this takes a while" state rather than a percentage.

### `node-web-audio-api` 2.3.0 in Node

Installed with `--ignore-scripts` (the native binaries are bundled in the package: 45 MB for all platforms; BSD-3).

- **It does not load on this machine as shipped.** The Linux x64 binary needs `pw_stream_get_time_n` from libpipewire, which Ubuntu 22.04's libpipewire 0.3.48 does not have (`ERR_DLOPEN_FAILED: undefined symbol`). Any CI image or dev machine with an old PipeWire will have the same problem.
- With a one-line stub of that symbol preloaded (`LD_PRELOAD`), offline rendering works. A graph with a `WaveShaper` (`oversample = '2x'`, a tanh curve), a 2.2 s `Convolver`, a feedback `Delay`, two `DynamicsCompressor`s, an `Oscillator` tremolo and `AudioBufferSource`s rendered 10 s in 0.22 s (45x) and 240 s in 21 s (11x). Two renders with the same seeded impulse were **bit-identical**. Wet (reverb and echo) vs dry differ in RMS as they should.
- Not checked: that its `DynamicsCompressor` or `Convolver` sound the same as the browsers' (they are separate implementations, Rust, not Chromium's or Firefox's), so a test can assert structure (length, silence, tail, determinism, scope) but must not assert absolute levels against the live app. The e2e loudness probes remain the only level check.
- **Decision:** do not add it as a dependency in phases 0 to 2. Phase 3's node render tests should be written to `import()` it lazily and **skip when it cannot load**, and it can be added as an optional devDependency then. Until the owner decides whether a native, platform-bundled devDependency (and the PipeWire problem) is acceptable, the "export events equal live events" and the other guards stay pure-function tests that need no audio.

## Phase 1: the AudioRig (built)

Behaviour-preserving. What changed against section 3.1:

- **`audio/rig.ts`** holds `AudioRig { ctx, master, buses, fx, tempo, realtime, rng }`, `createRig`, `liveRig()`, `offlineRig(seconds, rate, tempo, seed)`, `seededRandom` (mulberry32) and `EXPORT_SEED`. `audio/context.ts` is gone. The master is `rig.master = buildMaster(ctx)` from `master.ts` (the volume feature's, with its limiter): no constants are copied, and `MASTER_GAIN` is still exported only from `master.ts`. The design's old numbers (gain 0.7, -12 dB, 4:1) are obsolete.
- **`existingLiveRig()`** returns the live rig without making it. `mixSync` uses it: a fader moving must not start the audio (the old `setBusVolume` did nothing without a bus, and the first version of this refactor would have created the context before any gesture). **`setLiveEchoTempo(bpm)`** keeps the old behaviour of remembering the tempo before the output exists.
- **`buses.ts`**: `laneInput(rig, laneId, sound, settings, volume)` (the design's `laneInput(rig, lane...)`; volume is passed as today), `setBusVolume(rig, ...)`, `setEchoTempo(rig, bpm)`. `LaneBus` and `SharedEffects` live in `rig.ts`. A `setParam` helper does `setTargetAtTime` when `rig.realtime` (exactly as before) and `param.value = x` otherwise. `IMPULSE_SECONDS`, `ECHO_FEEDBACK` and `echoSeconds(bpm)` are exported so the tail sums use the real numbers.
- **`voice.ts`**: `playLaneNote(rig, lane, ...)`. The `setTimeout` cleanup of the live-patch fallback stays inside the realtime-only branch, and **a render rig throws** if a recording is missing (always, not only "in dev": a silently different sound is worse than a failed export; `prepareAll` makes sure it cannot happen). The per-note `source.onended` cleanup is not wall-clock based and runs in both.
- **Randomness**: `Math.random` in the reverb impulse goes through `rig.rng`. `sounds.ts` has no rig, so its noise buffer and the noise start offset read a per-context random from a `WeakMap` (`seedNoise(ctx, rng)`, set by `createRig` when an rng is given). **The recordings made by `render.ts` still use `Math.random`** (they are made in their own contexts and cached for the session): within a session two exports are identical, across sessions the noise in snares and hats differs slightly, as the design already allowed.
- **`audio/schedule.ts`**: `scheduleEvents(rig, events, lanes, toAudioTime, secondsPerTick, onNote?, play = playLaneNote)`. Live passes `tick => Math.max(ctx.currentTime, timeAt(tick) - audioOffset)` (the clamp to "now" is part of the live mapping, not of the loop) and an `onNote` that remembers the voice and schedules its `voices.delete`. The MIDI branch of `run()` stayed where it was. The order of work per event is unchanged (lane lookup, duration, start, play, remember). `play` is injectable for tests.
- Verified by: typecheck, lint, all unit tests, and all 28 Playwright e2e tests in Firefox including the loudness probes (`levels.spec.ts`, `levels-guard.spec.ts`), run with the refactor in place. Not verified: by ear, and the timing of the live path beyond what those tests exercise (they play in silent Firefox; nothing measures scheduling jitter).

## Phase 2: the pure core (built)

- **`engine/export/arrangement.ts`**: `ExportScope`, `Segment { song, sceneId, origin, ticks, cycle }`, `ExportTimeline`, `timelineFor(song, scope)` and `exportEvents(timeline)`. Built on the existing `timeline`, `sceneCycleTicks`, `isolateLane` (nothing duplicated). A scene sounds as `selectScene(song, sceneId)` (the design's `sceneSong`; the cells are projected onto the lanes, which is also what `partsOf` hands to `eventsInWindow`). A lane stem is `selectScene(isolateLane(...))` with the cycle from the song **as it is**, so a stem is as long as the scene (C1). `loops` is clamped to 1-64 and rounded. `exportEvents` is `eventsInWindow(segment.song, 0, ticks, cycle)` shifted by `origin`, the same function live uses.
- **`tailSeconds(song, events, model)`** is in the engine and takes a `TailModel { reverbSeconds, echoFeedback, echoSeconds(bpm), ringOf(lane) }`, because the engine cannot import `audio/`; `audio/exportTail.ts` supplies the real one. Differences from the design: the tail is **ring + max(reverb, echo)**, not `max(...)` with the ring beside it (a note that rings out first feeds the reverb after it), only lanes with at least one event count, a lane's Space and Echo come through `settingsOf` (the family's defaults, which is what its bus reads), a drum's ring is its whole recording slowed by Tune, and the cap is 12 s. The echo counts `ceil(ln 0.001 / ln 0.35)` = 7 repeats.
- **`engine/export/wav.ts`**: `encodeWav(channels, rate, { bits: 16 | 32 })`, interleaved little-endian; 16-bit clamps and rounds (-1 to -32768, +1 to 32767); 32-bit float has a `fact` chunk (header 56 bytes, PCM 44). No `smpl` chunk yet (the FL design wants one later; the options object is where it goes). A test caught my first header size being wrong.
- **`engine/export/names.ts`**: `clean` (now shared with `midiFile.ts`) and `exportFileName(song, scope, ext)`.
- **`audio/render.ts`**: `SampleKey`, `samplesNeeded(song, sections, { includeMuted })` (what the scenes of the given sections play; muted cells skipped unless asked: FL wants them), `samplesForNotes(uses)` (the same keys from a list of notes, e.g. an export's events) and `prepareAll(samples, onProgress)` which **returns `Map<key, Recording>`**. The queue was refactored so a caller can wait on one recording (`enqueue`, with a `pending` map); `recordingFor` behaves as before. The key is the render cache's own key, so the FL export's "+ attack/tune" variants are its business, on top of these.
- Tests: 558 unit tests pass (30 new in this phase, 3 more in phase 1; 525 before). 'Export events equal live events' is checked two ways: a one-scene song with swing, three lane lengths and a muted lane against `partsOf` + `eventsInWindow` in 37.3-tick windows (as the live player calls them), and an arranged song (three blocks, different repeats, a muted lane in one scene) in song mode. They compare the multiset of `(tick, lane, pitch, duration, velocity)`. `prepareAll` is tested against a fake `OfflineAudioContext` (patches built on a Proxy), so it proves the queue and the keys, not the sound.
- **Not done, by design:** no `OfflineAudioContext` render of a song, no dialog, no encoder in the app, no chunking (phases 3-5).

## Phase 3 and 4: the dialog, WAV and MP3 (built)

The owner's answers (Turn 49) settled what section 10 and "What blocks phase 3" asked: lane stems bypass the master compressor and limiter; one Export dialog; MP3 192 kbps by default, WAV offered, quality 128/192/256/320; the LGPL is accepted with section 4's compliance; no lead-in; a scene loops once by default. Where this section and the design above disagree, this one is right.

- **`audio/exportRender.ts`**: `renderExport(song, scope, onPhase, signal)`: `timelineFor` -> `exportEvents` -> `samplesForNotes` + `prepareAll` (progress "Preparing sounds 3/12") -> `offlineRig(body + tail, 44100, tempo, seed, { bypassMaster: scope is a lane })` -> `scheduleEvents` (tick * secondsPerTick, no lead-in) -> one `startRendering()` -> cut after the last sound above -70 dBFS plus 0.25 s, never shorter than the body (`engine/export/measure.ts`, `trimmedLength`) -> peak. `planFor(song, scope)` gives the dialog the body, the tail estimate (`tailSeconds`) and the note count without any audio. It renders `state.song` (not a previewed idea). Cancel is an `AbortSignal` checked between phases; a render already started can't be stopped (Firefox has no `suspend`), its result is dropped.
- **`bypassMaster`** is an option of `createRig` / `offlineRig` / `buildMaster(ctx, destination, bypass)`: only the master gain stays (`MASTER_GAIN`, 1.1), so a stem's level is comparable to the same lane in the mix. The compressor's lookahead is not in a stem, so it is a few ms earlier than the same lane in a mix (not measured).
- **The dialog** (`ui/ExportDialog.tsx`, state in `ui/exportHub.ts`): one dialog, role `dialog` named "Export". Format MP3 / WAV / MIDI file; scope Whole song (disabled with no blocks, then the song menu opens on the scene) / This scene with Loops (1 to 64) / One lane in this scene with a lane list; Quality select; length with the tail, file name, size estimate (MP3: seconds * kbps / 8; WAV: 44 + 4 bytes per frame, an upper bound because the tail is trimmed after rendering); the "not your connected device" line; a lane's "skips the master compressor and limiter" line; over 8 minutes a warning, over 15 it won't start; the peak in dBFS and a clip warning after saving. Everything stops on open (`stop()`), Escape (capture phase) closes and aborts. The lane menu's **Export to FL Studio…** opens the same dialog on MIDI and downloads at once as before; **Export audio…** (new) opens it on the lane. The MIDI panel is the old dialog's content (drum layout, GIF, Download again). Format and quality are remembered in localStorage. A future "FL Studio project" format is one more entry in `FORMATS`. **Loops from a song-strip block's repeats: not done** (always 1).
- **MP3** (`audio/mp3/`): `encodeWith(Encoder, left, right, rate, kbps, onProgress)` (float -> int16 in blocks of 18,432 samples, flush) is pure and tested against real LAME in Node (a sine at 128/192/320: MPEG-1 sync, size within 5% of seconds * kbps / 8). `mp3.worker.ts` does `await import('@breezystack/lamejs')` on a `start` message and answers `ready`; only then does `encodeMp3` transfer the channels, so a chunk that fails to load rejects with `Mp3Unavailable` while the audio is still in hand and the dialog writes a WAV with a line saying so. Progress comes from the worker; abort calls `worker.terminate()`. `vite.config.ts` has `worker: { format: 'es' }` (the default iife can't code-split); the build gives `assets/lamejs-*.js` (162 kB, about 58 kB gzipped by the spike) next to a tiny worker file and the main bundle.
- **Credits**: "Credits and licences" at the bottom of View options (the top bar's ⋯) opens `ui/CreditsDialog.tsx` (names LAME and the library, the licence link, the source links, the fact that it is a separate file); `public/licenses/LGPL-3.0.txt` is served with the app; `docs/credits-and-licences.md` and `docs/licenses/LGPL-3.0.txt` hold the same.
- **Measured** (Firefox 159, WSL2, a House scene of Chords + Drums looped 30 times: 240 s, 2 lanes; see the note on how typical that is below): WAV 8.9 s from pressing Export to the download (render, 42.4 MB), MP3 192 kbps 21.1 s (about 9 s render plus about 12 s encoding in the worker, 5.77 MB = 240 s * 24,000 B/s). A single scene (8 s, 3.4 s tail): WAV 0.3 to 0.5 s, MP3 1.1 to 1.6 s. Peaks in the e2e song: the whole scene -4.6 dBFS (0.585), the drum stem alone 0.348. The 4-minute song has only two lanes; a six-lane song will render slower (the spike's six-lane graph ran at 16x real time in Firefox, so 4 minutes is about 15 s).
- **Tests**: 11 new unit tests (`measure.test.ts`, `mp3/encode.test.ts`), 570 in all (it said 558 after phase 2; the other test is from the merge base); e2e S28 (scene as WAV: header, 44.1 kHz stereo 16-bit, duration between the shown body and body + 14 s, non-silent, peak; one lane from its own menu; MP3: sync bytes, size between the body's and the body + tail's bytes at 192 kbps, 128 kbps is 0.6 to 0.72 of it; credits and the licence file; a WAV when the encoder's file is aborted by the test; and a skipped-by-default timing run, `EXPORT_PERF=1`). s21 changed one selector: its dialog is now named "Export" (it was "Export Drums to FL Studio").
- **Not verified**: how it sounds (no ear), Safari/WebKit (an `OfflineAudioContext` and a module Worker there are untested), Chromium (the repo's e2e runs Firefox only), the compressor-bypassed stem against the same lane in the mix by ear, a whole-song export with blocks in the browser (covered by unit tests of `timelineFor`, not by e2e), and a render of 15 minutes (memory).
- **Not built** (then; phase 5 below did the first three): loop-ready, normalize, chunked rendering with progress and cancel, loops from a block's repeats, a lead-in.

## Phase 5: loop-ready, normalize, all lanes, windowed rendering (built)

Owner: "proceed to phase 5"; Firefox is the main test browser, everything must work there, `suspend` is feature-detected.

- **Loop-ready** (`engine/export/finish.ts`, `foldTail(channels, bodySamples)`): the render is body + tail as before, then every sample after the body is added onto `i mod body` (wrapping round if the tail is longer than the body, which a one-bar scene with a long reverb is). The result is exactly `bodySamples` long. **Deviation from 3.5:** that section says "render loops+1 passes and add the final pass onto the start"; adding a whole extra pass would add the first bar's notes a second time. The linear steady state of a loop is the body plus the tail wrapped, so that is what is done (one render, no extra pass). One approximation: the folding happens after the master's compressor and limiter, which are not linear, so a loud tail meeting a loud start is not compressed together (a lane stem has no compressor, so it is exact there). The tail fold is not offered for the Song scope. In the dialog the checkbox forces WAV (the MP3 button is disabled, the saved format choice is left alone), with the reason in a line next to it. **Default: off** for every scope, not "on for scene and lane" as 3.5 had: on would have made WAV the default for a scene, against the owner's MP3 default. The e2e holds the file to exactly the body's frame count (the engine's `planFor`), where the plain one is longer.
- **Normalize** (`normalize`, `gainFor`, `NORMALIZE_DB = -1`): one gain over all channels from the file's peak, so the balance is kept; a file louder than -1 dBFS is turned down; silence stays silent. Applied on the rendered buffer after the fold, before encoding. `Rendered.peakBefore` and `peak` give "Peak -4.6 dBFS, normalized to -1.0 dBFS". Export all lanes normalizes each lane's file on its own, so the stems no longer sit at their mix levels relative to each other (said in D79).
- **Export all lanes**: a button beside Export; one lane stem per lane of the scene (Loops, Loop-ready, Normalize and the format apply to each), rendered and downloaded one after another with a 0.4 s pause so the browser takes each download; the status reads `Lane 2/5, Bass: Rendering 40%`. Cancel stops the run between and during files. No zip. The dialog says the browser may ask to allow multiple downloads. A lane with no notes still gets a (silent) file of the scene's length, so stems line up.
- **Windowed rendering** (`engine/export/chunks.ts`, `audio/exportRender.ts` `renderNotes`): `boundaries(total, rate)` gives a pause about every 8 s, each rounded up to a 128-frame quantum; `splitByStart` puts each note in the window it starts in. Before `startRendering` the first window is scheduled and `suspend(t)` is registered for every boundary; in each callback the next window is scheduled, then `resume()`; progress is `t / total`. Cancel: the callback does not resume, a race rejects with `ExportCancelled`, and the context is dropped (the paused render is garbage). `canChunk()` is `typeof OfflineAudioContext.prototype.suspend === 'function'`; without it the single render of phase 3 runs unchanged (Firefox). `renderExport(..., { chunked: false })` forces that path anywhere.
- **Firefox**: unchanged render (indeterminate *Rendering…*), but now every working state shows the time so far (`0:07`), encoding keeps its percentage, and the dialog has a line saying why there is no percentage when `canChunk()` is false. Cancel drops the result (a render in flight can't be stopped).
- **Verified**: unit tests (`finish.test.ts`: fold sample-exact, a tail longer than the body wraps, length is the body, the tail's energy is at the start, channels independent; normalize: peak -1 dBFS, balance kept, silence alone, loud turned down; `chunks.test.ts`: quantum alignment, windows). e2e in Firefox (S28: a loop-ready WAV is exactly the body's frames, MP3 disabled with the reason, normalize lands at 0.885 to 0.895, Export all lanes gives two files named per lane). e2e in **Chromium 141** (the old one in Playwright's cache; run with `CHROMIUM_PATH`, see build plan): the windowed and one-go renders of the same 5-loop scene and lane have the same frame count and differ by at most 4e-7 (about -128 dB, a hundredth of one 16-bit step), the progress marks climb every 8 s, a cancel at 10% stops the render (no further progress), and the dialog shows `Rendering N%` and Cancel produces no download.
- **Not verified**: by ear (nothing about how a loop-ready file sounds at the seam, or a normalized file); Safari/WebKit (it has `suspend`, so the windowed path would run there, untested); a current Chromium or Edge (141 only); the windowed render of a 10 to 15 minute song (memory, time), and how the windowed path compares in speed on a long song (the 40 s check took about 1 s).
- **Not built**: the WAV `smpl` loop chunk (the FL export), loops defaulting to a block's repeats.

## What blocked phase 3 (answered)

All answered in Turn 49, see above. Still open: whether a native `node-web-audio-api` devDependency is acceptable (the owner said not to add it; the browser e2e covers the real render instead).
