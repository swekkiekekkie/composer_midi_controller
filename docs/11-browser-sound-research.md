# Browser sound research

What we found out about giving the app many more browser sounds for house, deep house, garage, soulful
house, breakbeat and techno, without making it laggy. Each claim says how sure it is: **confirmed** (a
source says so), **likely** (a forum post, an old bug report, simple arithmetic, or common practice),
or **unknown**. Researched on 14 December 2026. Sources are listed at the end with numbers like [3].

---

## Short answer

Real-time synthesis is not what makes a browser music app laggy. The sounds are computed on a separate
audio thread, and the app's current scale (8 lanes, chords of up to 6 notes, 1–4 bar loops) is small
for a desktop browser. Pre-rendering still helps. It lets each sound be richer (more oscillators, two
filters, FM, noise) without that richness costing anything while playing, and it makes every note two
cheap nodes instead of six to eight. The recommended design:

1. **Synth sounds** (stabs, plucks, organ, FM electric piano, string machine, sub and reese, chord
   stabs) are written as small synth patches. At load, or the first time a lane uses them, they are
   **rendered once with `OfflineAudioContext` into `AudioBuffer`s**. Playback just plays buffers.
2. **A few sampled instruments** with a clear licence (an electric piano, a piano) are loaded on demand
   as compressed files.
3. **Drums are synthesised 808- and 909-*style* and pre-rendered** too, so there are no licence
   worries. CC0 one-shots can be added where synthesis falls short (hats, cymbals).
4. **Cheap effects are live**, one of each per song rather than per note: a reverb send, a delay
   send, a per-lane filter, saturation and sidechain-style ducking.
5. **The 303-style bass stays a live synth.** Its slides and accents depend on the next note, so
   pre-rendering it note by note doesn't work. It is one voice per lane, so it's cheap.

---

## 1. Where the CPU goes

### The two threads

| Claim | Confidence |
|---|---|
| Web Audio nodes (oscillator, filter, gain, buffer source, convolver and so on) run as native code on a separate audio rendering thread, not on the page's JavaScript thread [1][6]. | Confirmed |
| The audio thread works in blocks of 128 frames. At 48 kHz each block must be ready in about 2.7 ms, and *all* nodes together must fit in that time, or you hear a click or dropout [6][7]. | Confirmed |
| The main thread only *creates and schedules* nodes. Creating a handful of nodes per note costs microseconds of JavaScript. That is negligible next to a React re-render. | Likely |
| Once notes are scheduled (`osc.start(time)`, `gain.setValueAtTime(...)`), the audio thread plays them on time even if the main thread is blocked: "the audio thread will continue to play scheduled events" [8]. | Confirmed |

**Does React lag cause glitches with this app's design?** The transport (`src/audio/transport.ts`)
runs a 25 ms timer that schedules everything due in the next 120 ms. The article that this pattern comes
from recommends roughly those values (25 ms, 100 ms) [8]. So:

- A main-thread stall shorter than about 95 ms (120 ms lookahead minus one 25 ms tick) is **inaudible**.
  The notes are already queued on the audio thread. **Likely**, from the arithmetic and [8].
- A longer stall (a very heavy re-render, a big garbage collection, a tab in the background) makes
  notes late or, past 0.5 s, skipped by design (`STALL_S`). What you hear is late notes, not crackle.
  **Likely.**
- **Crackle and dropouts mean the audio thread is overloaded**: too many nodes, or expensive nodes, at
  the same time. That is a separate problem from React lag. Chrome's profiling guide describes glitches
  exactly as "missed render deadlines" on the audio thread [7]. **Confirmed.**

So the "laggy" risk with more sounds has two parts. Keep the audio thread's per-block work small (fewer
and cheaper nodes per note). Keep scheduling ahead, which the app already does.

### Cost of node types

Paul Adenot (Mozilla's Web Audio lead) wrote performance notes [1]. They are older, but the relative
costs still hold:

| Node | Cost per [1] | Confidence |
|---|---|---|
| `GainNode` with a fixed value | "essentially free" in Firefox | Confirmed (Firefox) |
| `BiquadFilterNode` | "relatively cheap (five multiplication and four additions per sample)" | Confirmed |
| `OscillatorNode` | wavetable lookup; changing frequency means new tables are computed | Confirmed |
| `AudioBufferSourceNode` | cheap. Firefox uses a higher-quality (slightly costlier) resampler than Chrome when `playbackRate` ≠ 1 | Confirmed |
| `DynamicsCompressorNode` | "not too expensive" | Confirmed |
| `ConvolverNode` (reverb) | "very expensive", growing with the impulse length | Confirmed |
| `PannerNode` HRTF | "very expensive". Equal-power panning (or `StereoPannerNode`) is cheap | Confirmed |
| AudioParam automation (`setTargetAtTime`, ramps) | Firefox computes automated values "not very efficiently"; setting `.value` directly is a faster path | Confirmed, but the source is old |

A note in the current `keys` sound uses 2 oscillators, 2 level gains, a filter and an envelope gain:
**6 nodes, with automation on the filter and envelope**. `pad` uses 8. Eight lanes of 6-note pad
chords with long releases could have about 400 nodes alive at once. That is probably still fine on a
desktop (**likely**), but it is the number to watch. A buffer-based note needs **2 nodes** (a buffer
source and a gain for velocity and release).

### Many short-lived nodes

| Claim | Confidence |
|---|---|
| Creating a fresh node per note is the intended way to use Web Audio. Source nodes are one-shot, and [1] even recommends creating new gain nodes to keep automation lists short. | Confirmed |
| In Firefox, nodes that are stopped but not yet garbage-collected can still cost CPU. Open Firefox bugs describe CPU rising over time when many running nodes are created (bug 1572524, still NEW, P3) [2]. Another bug describes "many looping sources starve CPU" [3]. The trigger in 1572524 was an oscillator feeding a parameter that never got `stop()` called on it. | Confirmed that the bugs exist and are open. How much they matter in Firefox today is **unknown** |
| Mitigation: always call `stop()` on every source with an end time (the app already does), and `disconnect()` the voice's nodes after it ends. Never leave a constant-running source attached to a parameter of a per-note voice. | Likely |

### Safe voice counts

No credible published benchmark gives "N voices are safe in Firefox". I searched and found only bug
reports and profiling guides [3][7]. **Unknown**, so the app should measure it (section 5). As a rough
guide (**likely**): a modern desktop handles hundreds of simple native nodes easily. Laptops in
power-saving mode, and Firefox with many automated parameters, are where trouble starts.

### Firefox-specific pitfalls

| Pitfall | What's known | Confidence |
|---|---|---|
| Convolver reverb | Firefox's convolution FFT dominated the audio thread in a benchmark (bug 1205458, still open). Several convolver speedups landed in Firefox 43–45 [4]. One reverb on a send bus is normal. One per lane or per note is not. | Confirmed (bug exists), likely (one is fine) |
| AudioWorklet | Shipped in Firefox 76 (May 2020). Runs on the real-time audio thread. Mozilla stresses that you must avoid allocations and garbage in `process()` [5]. Works well when written carefully. | Confirmed |
| Automation-heavy graphs | See the table above. Firefox's parameter automation was described as not very efficient [1]. Prefer fewer automated parameters per note. | Likely (the source is old) |
| Background tabs | Timers slow to about 1 per second. The app already schedules 1.5 s ahead when hidden. | Confirmed in the code |

---

## 2. The options compared

| | (a) Richer live synthesis with native nodes | (b) AudioWorklet synth | (c) Pre-render with `OfflineAudioContext` | (d) Sample libraries |
|---|---|---|---|---|
| **CPU while playing** | Grows with richness: 8–20 nodes per note | One node per lane, but all the DSP runs in JavaScript or WASM on the audio thread | Lowest: 2 nodes per note | Lowest: 2 nodes per note |
| **Sound quality** | Limited by what the native nodes can do (no proper oscillator sync, no ladder filter, simple FM) | Anything: 303 ladder filter, FM, PWM | As rich as the patch. Rendering cost doesn't matter | Best for real instruments (EP, piano), if the samples are good |
| **Memory** | Tiny | Tiny | Medium: see below | Medium to large after decoding |
| **Load time** | None | A module file, small | A render pass, probably well under a second per sound (needs measuring) | A download, 1–30 MB per instrument |
| **Flexibility** | Every parameter live | Every parameter live | Baked-in parameters need a re-render; envelope and filter applied afterwards stay live | Only what samples allow: pitch, gain, a filter |
| **Effort** | Low per sound | High: DSP code, testing in both browsers | Medium: a render cache and loop points for long notes | Low to medium: a loader, mapping, licences |

Notes on each:

**(a) Live native synthesis.** This is what the app does now. It is fine for monophonic sounds (bass,
303, sub, reese), whatever their richness: one lane is one voice. It gets costly for rich polyphonic
sounds (supersaw pads, 6-note stabs with two filters each). **Likely.**

**(b) AudioWorklet.** This is the "proper" engine route. Ready-made worklet synths exist (for example
SoundFont players such as spessasynth). For this app it is the most work and adds a real-time
programming discipline (no allocation in `process()` [5]). Recommended only for the 303 if the native
filter sounds too tame. **Likely.**

**(c) Pre-rendering.** `OfflineAudioContext` uses the same nodes as a live context, but "generates
[audio] as fast as it can" into an `AudioBuffer` instead of the speakers [9]. So the existing
`ToneSpec` code can render a note into a buffer almost unchanged. **Confirmed.** How fast it renders is
not documented. Since it isn't tied to real time, rendering 40 seconds of a 10-node patch is expected
to take a fraction of a second on a desktop (**likely, measure it**). `OfflineAudioContext` can't be
created in a Web Worker. It's an open spec request [10], so the graph has to be built on the main
thread. Rendering then runs off the main thread. **Confirmed** that worker support is missing. Which
thread rendering uses is **likely** but not documented on MDN.

*Per pitch, or root notes re-pitched?* Memory per rendered note, in float32 at 48 kHz: **1 second of
mono is 192 KB, 1 second of stereo is 384 KB** (arithmetic).

- Every pitch of a 5-octave range (61 notes) × 2 s stereo is **about 47 MB per sound**. Too much for many
  sounds.
- One root every 3 semitones (about 20 roots), each played with `playbackRate` up to ±1.5 semitones, is
  **about 15 MB per sound**, or 7.5 MB in mono. Re-pitching a synth by ±1.5 semitones is inaudible in
  practice. It also changes the note's length and filter "colour" slightly, which a synth hides well.
  **Likely.**
- Render only the octaves the lane actually uses, and only when it's first needed. Bass needs 2 octaves,
  chords about 3. **Likely**, the biggest saving.

*Long notes.* A pad held for 4 bars outlasts a 2-second buffer. Either render the sustain portion as a
loop and use `AudioBufferSourceNode.loop` with `loopStart` and `loopEnd` [11], or keep pads live
(few lanes use pads, and pads are slow, so they're tolerant). Looping is the extra work in option (c).
**Likely.**

*Customisation with pre-rendered buffers.* Split each sound's controls into two kinds:

- **Live controls, free to change:** level, decay and release (the buffer's gain envelope), and
  "brightness" as **one low-pass filter per lane** (not per note) after the voices. These change
  instantly.
- **Baked controls, change a re-render:** timbre inside the patch: detune amount, FM depth, drawbar
  mix, waveform. On a change, debounce for about 200 ms, render the new set in the background, keep
  playing the old buffers until the new ones are ready, then swap. Cache rendered sets by
  `(sound, parameters)`, so going back to an earlier setting is instant. Velocity can be a gain
  (cheap), or 2 rendered layers (soft and hard) for sounds where hitting harder should sound
  brighter (EP, stabs).

This gives "a few meaningful controls per sound" without a full synth. **Likely** to feel immediate,
because the most-touched controls (brightness, decay) are live.

**(d) Sample libraries and players.**

| Library | What it is | Licence | Confidence |
|---|---|---|---|
| **smplr** (danigb) | Ready instruments: Splendid Grand Piano, ElectricPiano (CP80, Pianet T, Wurlitzer EP200, TX81Z), DrumMachine (TR-808 and others), Mellotron, VCSL mallets, SoundFont. Samples are fetched from smpldsnds.github.io by default [12]. | Code: MIT. Samples: not stated in smplr. Check each upstream set (below) | Confirmed |
| **Tone.js** | A full framework, with a `Sampler` that fills gaps between sampled notes by re-pitching neighbours [13]. Also synths and effects | MIT | Confirmed |
| **WebAudioFont** | Thousands of General MIDI instruments as JS files, converted from SoundFonts (FluidR3, GeneralUser GS) [14] | Code listed as GPL-3.0. Sounds carry their upstream SoundFont licences | Likely (the LICENSE file wasn't read directly) |

For this app, **smplr's code is a reasonable thing to borrow or depend on (MIT). But don't load
samples from someone else's GitHub Pages at run time.** Copy the files you need into the app's own
repository after checking each one's licence. Tone.js is a big dependency for what the app needs. Its
`Sampler` behaviour is about 50 lines to write yourself. **Likely.**

Downloads and memory: compressed files (Ogg Opus or MP3) are about 10× smaller than the decoded
float32 buffers they become in memory. A 5 MB download can take 50 MB of RAM once decoded. Play
sampled instruments in mono where possible, and keep only 1 or 2 velocity layers. **Likely** (the
ratio follows from the formats).

---

## 3. Free sounds you may bundle

Sounds bundled in a public site are **redistributed**, which is stricter than using them in a track.
Many "royalty-free" sample packs let you use the sounds in music but not redistribute the raw files.
Check each pack's terms; magazine giveaways like MusicRadar's are of that kind. **Likely.** CC0 and
public domain are safe. CC-BY is fine with a credit line in the app (an "About / sound credits" page).
CC-BY-NC is fine only while the site is completely non-commercial. GitHub Pages limits a site to 1 GB
and a soft 100 GB of bandwidth a month [15]. **Confirmed.**

| Sound | Set | Licence | Size | Confidence |
|---|---|---|---|---|
| Electric piano | **Greg Sullivan E-Pianos**: 3 electric pianos, the source of smplr's EP set [12][16] | CC-BY-3.0 (credit required) | 21.5 MB | Confirmed (licence, size) |
| Electric piano (Rhodes Mk I) | **jRhodes3d** (Jeff Learman), 67 samples, FLAC | Samples **CC-BY-NC-4.0**, the rest CC0 | 92 MB | Confirmed |
| Electric piano (Rhodes, looped) | **jRhodes3c** | CC-BY-NC-SA-4.0 | 18 MB | Confirmed |
| Piano | **Splendid Grand Piano** (Akai Steinway, used by smplr) [16] | Public domain | 77 MB (smplr serves a trimmed, compressed version) | Confirmed |
| Piano | **Salamander Grand Piano** (Yamaha C5) | CC-BY-3.0 | 394+ MB full. Tone.js examples use a small subset | Confirmed |
| Piano, harpsichord | **VCSL Keys** (Versilian) | CC0 | 680 MB (pick a few notes) | Confirmed |
| Strings, orchestra | **VSCO 2 Community Edition** [17] | CC0 | about 1.9 GB download (use a handful of sustained notes) | Confirmed (licence), likely (size) |
| Everything else acoustic | **VCSL** (Versilian Community Sample Library) | CC0 | about 5 GB | Confirmed |
| Organ (B3 with Leslie) | "Hammond B organ" on polyphone.io, sf2 | Listed as public domain, but uploaded by an anonymous user with no named creator | 4.45 MB | Confirmed that it's listed. The provenance is **weak** |
| Drum machines | **smpldsnds/drum-machines** (808, LM-2, CR-8000, Drumtraks, RZ-1, …) [18] | README says "public domain samples", with no LICENSE file and no stated origin | not stated | Confirmed that it says so. The claim is **unverified** |
| Drum one-shots | **Freesound**, filtered by CC0 | CC0 per file | small | Confirmed that the licence filter exists. Quality varies |

**Roland 808 and 909 samples (what's known).** There's no authoritative legal statement in what I
found. **Unknown.** The facts that are known:

- The 808 is fully analogue. A recording of it is owned by whoever made the recording, so a recording
  someone released as CC0 is likely fine.
- The 909's hi-hats, crash and ride are Roland's own digital samples stored in ROM, unlike its
  analogue drums [19]. Bundling those is the riskiest case.
- Forum opinion is that using single hits in music is low-risk, but putting them on a shared server is
  "redistribution" [20]. These are opinions, not law.
- Commercial "909 packs" advertise themselves as royalty-free, but that is the seller's claim [21].

**Advice:** synthesise 808- and 909-*style* drums yourself and pre-render them. The originals are
analogue circuits that synthesis approximates well (kick, snare, clap, toms, rim). The app already
does a simple version. Use CC0 recordings or synthesis (filtered noise plus square-wave "metal") for
hats and cymbals. That way you don't depend on anyone's licence. **Likely.**

**Organ: synthesise it.** A tonewheel organ is literally a sum of sine waves (the drawbars). One
`OscillatorNode` with a custom `PeriodicWave` holding the 9 drawbar levels gives the whole drawbar
sound per note at the cost of one oscillator [22]. Drawbar presets become one meaningful control.
Add a cheap chorus or vibrato for the Leslie. **Confirmed** (that `PeriodicWave` does this), **likely**
(that it sounds good enough for house organ stabs, the classic "Robin S" sound).

**String machines, 90s stabs, chord stabs, plucks, sub, reese:** all classic synth sounds. They are
better made as patches and pre-rendered than taken from samples. **Likely.**

---

## 4. Effects and their cost

All of these sit on **one shared bus per song or per lane, never per note**, so their cost doesn't grow
with the number of notes.

| Effect | How | Cost | Confidence |
|---|---|---|---|
| **Reverb** | One `ConvolverNode` on a send bus, with a short impulse (1–2.5 s). Make the impulse yourself (decaying filtered noise, with no licence needed) | The most expensive effect, growing with impulse length [1]. Firefox has an open bug on its FFT cost [4]. **One** is normal | Likely |
| Reverb, alternative | Algorithmic (Freeverb style: about 8 comb and 4 all-pass delays from native nodes, or an AudioWorklet) | Cheaper to tune, more nodes, sounds less smooth | Likely |
| **Delay** (dub, ping-pong) | `DelayNode` + a feedback `GainNode` + a filter in the loop | Very cheap | Confirmed (all native, cheap per [1]) |
| **Chorus** (for EP, string machine, Leslie) | A short `DelayNode` whose delay time is moved by a slow `OscillatorNode` | Cheap | Likely |
| **Saturation / drive** | `WaveShaperNode` with a tanh curve. `oversample: '2x'` reduces harshness at some cost | Cheap | Likely |
| **Sidechain-style ducking** | There's no native sidechain input. The app knows exactly when every kick plays, so schedule a quick dip on each ducked lane's bus gain at those times. It's free and sample-accurate | Nearly free | Likely |
| **Per-lane filter** (the "brightness" control, filter sweeps) | One `BiquadFilterNode` per lane | Cheap | Confirmed [1] |
| Master compressor | Already there | Cheap | Confirmed [1] |

Avoid: a convolver per lane, HRTF panning, and filters with heavy automation on every note.

---

## 5. Recommendation for this app

**Architecture**

```
note ─▶ BufferVoice (AudioBufferSourceNode + GainNode envelope) ─┐
           ▲ buffers from SoundCache                             │
           │                                                     ▼
SoundCache: key = (sound, baked params, root note)           lane bus: filter ▶ drive ▶ duck gain ─┬─▶ master
  • synth patch ─▶ OfflineAudioContext render (on demand)              │ sends                     │
  • sampled instrument ─▶ fetch + decodeAudioData (on demand)          ▼                           │
  • rendered 808/909-style one-shots (at load, tiny)            reverb bus, delay bus ──────────────┘
Live exceptions: 303 bass (and maybe reese, pads) as today's live voices
```

- `SoundDefinition` = a patch (today's `ToneSpec`, extended: more oscillators, a second filter, FM,
  noise, `PeriodicWave` for the organ) **or** a sample map. Each definition also declares its 2–4
  controls and whether each one is *live* or *baked*.
- `SoundCache` renders or loads the roots the lane needs, the first time the lane is played or
  previewed. It renders 3 octaves first (the ones the lane uses), then the rest when the app is idle.
  Old buffers are dropped when nothing uses them.
- `playSound()` keeps its signature. The scheduler and audition code don't change.
- The first note before its buffers are ready falls back to today's live voice. That is the safety
  net, and it's why the live code should stay.

**Starter sound list** (rough proposal): Rhodes-style FM EP, Wurli-style EP (samples, Greg Sullivan,
CC-BY), piano (Splendid, PD), organ (drawbars), M1-style house piano/organ stab, 90s minor-chord stab,
string machine, warm pad, pluck, sub bass, reese, 303 (live), deep house "dub chord", and two drum
kits: 808-style and 909-style (synthesised), plus a "garage/breaks" kit with CC0 one-shots.

**Effort (rough, for someone at your pace with Claude):**

| Step | Effort |
|---|---|
| Benchmark page (below) | ½–1 day |
| BufferVoice + SoundCache + render existing 5 sounds offline | 2–3 days |
| Lane bus: filter, drive, reverb and delay sends, ducking | 2–3 days |
| 10–15 new synth patches and sound design by ear | 1–2 weeks (taste is the slow part) |
| Synth 808/909-style kits | 3–5 days |
| One sampled EP and piano, with credits page | 2–3 days |
| Per-sound controls UI (2–4 knobs per sound) | 3–5 days |

**Risks**

- *Sound design takes longer than code.* Making a stab sound like 1992 is by ear. **Likely.**
- *Memory* if many lanes use different rendered sounds: budget about 10 MB per sound in mono and evict
  sets that aren't used. **Likely.**
- *Firefox node leaks* (bug 1572524) if voices aren't stopped and disconnected. **Confirmed** that the
  bug exists.
- *Re-pitching artefacts* if roots are too far apart (more than 3 semitones), mostly on sampled
  instruments. **Likely.**
- *Licence slips*: keep a `public/sounds/CREDITS.md` with source, licence and URL for every file.
  **Likely.**
- *The first play of a new sound* could be late by one render. The fallback to a live voice covers
  this. **Likely.**

**What to measure first (a small benchmark the app can run in Firefox)**

A hidden "/bench" page (or a dev-only button) that does this:

1. **Render speed.** Render a current `pad` note (2 s) 20 times in one `OfflineAudioContext` and time
   `startRendering()`. Then do the same with a 4× richer patch. Target: under 300 ms per sound set.
2. **Voice headroom, live versus buffer.** Play N simultaneous voices, starting at 50 and stepping
   +50 every 2 s up to 1,000: once with today's `playTone`, once with buffer voices. Detect trouble in
   two ways. First, listen for dropouts. Second, check whether `getOutputTimestamp()` stops keeping
   pace with `performance.now()`, which happens when the audio thread falls behind (**likely**). In
   Chrome, the WebAudio DevTools panel also shows render capacity [7]. Record the N where it breaks, per browser and on battery
   power.
3. **Leak check.** Loop an 8-lane song with 6-note chords for 10 minutes. Watch CPU in the Firefox
   Task Manager (`about:processes`) and Firefox Profiler's "Media" track. CPU should stay flat.
4. **Main-thread stall test.** Busy-wait 50, 100 and 200 ms on the main thread every few seconds while
   playing. Expect no effect at 50 ms and late notes at 200 ms. This confirms the lookahead margin.
5. **Convolver cost.** Voice headroom (step 2) with and without one 2-second convolver reverb on a send.

If step 2 shows that today's live voices already handle more than 300 voices in Firefox, the
pre-render work is about sound *quality* more than speed. You can then do it gradually, sound by
sound. If it breaks below about 150, do the BufferVoice step first.

---

## Sources

1. Paul Adenot, *Web Audio API performance and debugging notes* (Mozilla). https://padenot.github.io/web-audio-perf/
2. Mozilla bug 1572524, "Web Audio performance degrades after creating many running nodes". https://bugzilla.mozilla.org/show_bug.cgi?id=1572524
3. Mozilla bug 1271425, "Playing many looping sources in Web Audio API starves CPU". https://bugzilla.mozilla.org/show_bug.cgi?id=1271425
4. Mozilla bugs on ConvolverNode cost: 1205458 (open) https://bugzilla.mozilla.org/show_bug.cgi?id=1205458, 1221830 https://bugzilla.mozilla.org/show_bug.cgi?id=1221830, 1221833 https://bugzilla.mozilla.org/show_bug.cgi?id=1221833, 923319 https://bugzilla.mozilla.org/show_bug.cgi?id=923319
5. Mozilla Hacks, *High Performance Web Audio with AudioWorklet in Firefox* (2020). https://hacks.mozilla.org/2020/05/high-performance-web-audio-with-audioworklet-in-firefox/
6. W3C, *Web Audio API* specification (render quantum, rendering thread). https://www.w3.org/TR/webaudio/
7. web.dev, *Profiling Web Audio apps in Chrome*. https://web.dev/articles/profiling-web-audio-apps-in-chrome
8. web.dev, *Scheduling web audio with precision* (Chris Wilson, "A tale of two clocks"). https://web.dev/articles/audio-scheduling
9. MDN, *OfflineAudioContext*. https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext
10. WebAudio spec issue 2423, OfflineAudioContext in workers. https://github.com/WebAudio/web-audio-api/issues/2423
11. MDN, *AudioBufferSourceNode.loopStart / loopEnd*. https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode/loopStart
12. smplr (danigb), MIT. https://github.com/danigb/smplr, samples at https://github.com/smpldsnds
13. Tone.js, MIT. https://github.com/Tonejs/Tone.js
14. WebAudioFont. https://github.com/surikov/webaudiofont
15. GitHub Docs, *GitHub Pages limits*. https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
16. SFZ Instruments, pianos list (licences and sizes, including Greg Sullivan E-Pianos, jRhodes3c and 3d, Splendid, Salamander, VCSL Keys). https://sfzinstruments.github.io/pianos/
17. VSCO 2 Community Edition, CC0. https://github.com/sgossner/VSCO-2-CE; VCSL, CC0: https://github.com/sgossner/VCSL
18. smpldsnds drum-machines. https://github.com/smpldsnds/drum-machines
19. Wikipedia, *Roland TR-909*. https://en.wikipedia.org/wiki/Roland_TR-909
20. Audiotool board, sampling TR-606/707 (redistribution opinion). https://audiotool.com/board/sampling/tr606_and_tr707; Core Audio list thread: https://lists.apple.com/archives/coreaudio-api/2011/Jun/msg00041.html
21. Loopmasters, *909 Drums*. https://www.loopmasters.com/products/528
22. MDN, *PeriodicWave* / `createPeriodicWave`. https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/createPeriodicWave
23. Polyphone, "Hammond B organ" soundfont. https://www.polyphone.io/en/soundfonts/organs/1558-hammond-b-organ
24. Freesound (CC0 filter). https://freesound.org/
