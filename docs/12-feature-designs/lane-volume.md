# Design: a volume slider per lane

Status: proposal, not built. Owner's ask: "A volume slider per lane. these things can be loud as heck."

## Recommendation in one paragraph

Add `Lane.volume` (a 0-100 fader position, default 80 = unity, optional in the save so no version bump). One pure function in `src/engine/sound/mix.ts` turns it into a linear gain. The lane's bus gets a `fader` GainNode between the tremolo level and `out`, so the reverb and echo sends follow the fader. The slider sits in the always-visible lane title row, not behind focus. It is not part of undo (like mute). It does nothing to MIDI out in v1. Separately, fix the actual loudness: the master has a gentle compressor but no limiter, so add one behind it. Both live and offline paths build the master and the lane fader through the same shared helpers.

## 1. Where gain lives today (verified)

```
note -> voice env GainNode (velocity/velocity-at-render, max 1.3)   voice.ts:41-46
     -> lane input -> filter -> shelf -> drive -> level(tremolo) -> out   buses.ts:140
        out gain = 1/(1+0.6*warmth)   (warmth loudness compensation)     buses.ts:93
        out -> master            ; out -> reverbSend -> reverb(x0.6) -> master ; out -> delaySend -> delay(x0.7) -> master
     master GainNode 0.7 -> DynamicsCompressor(threshold -12, ratio 4, default knee/attack/release) -> destination   context.ts:17-21
```

Findings:

- **No per-lane level control exists.** The Sound panel controls (`CONTROLS`, `families.ts:33+`) are timbre only: brightness, length, attack, warmth, space, echo, tremolo, and rerender ones. None is a level. `bus.out.gain` is already taken by the warmth compensation, so the fader must be a new node, not a reuse of `out`.
- **No limiter.** The compressor is a soft 4:1 above -12 dB with no makeup and no ceiling. Several chord voices plus bass plus drums, summed with `velocity/recording.velocity` up to x1.3 (`voice.ts:41`) and reverb tails, can still exceed 0 dBFS after it. The 0.7 master is the only headroom. That matches "loud as heck".
- **Patch levels are not normalised.** Recordings are rendered at `RENDER_VELOCITY` 100 straight from each patch (`render.ts:66-75`) with no peak or loudness measurement. Relative loudness between families is whatever each patch author chose. A per-lane fader is the right tool for the user; auto-normalising patches is a bigger, separate job (see open question 2).
- **Live fallback path** (`voice.ts:51-55`, recording not ready) goes through the same `laneInput` bus, so a fader on the bus covers it too.
- **MIDI path** bypasses all of this: `sendNote` (`midi.ts:314`) sends velocity only; no CC is ever sent except CC123 all-notes-off (`midi.ts:338`).
- **Offline rendering today** (`render.ts`) is only the per-note sound recordings via `OfflineAudioContext`. There is no song-level offline render yet; that arrives with the mp3 export design. `buses.ts` and `context.ts` are hard-wired to the singleton live `audioContext()` (`buses.ts:22`, `:57`, `:124`), which is the main obstacle to sharing (section 7).

## 2. Data model

```ts
// types.ts, Lane
/** Fader position 0-100 (default 80 = unity, 0 = silent). Missing means 80. Not part of undo. */
volume?: number;
```

- **Position, not dB, is what is stored.** It matches the existing 0-100 convention of `soundSettings`, and keeps the slider linear in position. The taper is a function, so it can change without touching saves.
- **Optional, no version bump.** `soundSettings` and `kitMap` are already optional (`types.ts:84`, `:96`). `isSong` (`serialize.ts:27`) does not check them, and an old save without `volume` reads as 80 = unity, so existing songs sound exactly as before. Add a clamp/clean in `upgrade()` (non-number or out of range becomes undefined) next to the other lane cleaning, and a test.
- **`createLane`** (`song.ts:93`) leaves it unset. A helper `volumeOf(lane)` returns `lane.volume ?? 80`. Store `undefined` when equal to 80 so untouched lanes stay byte-identical in saves.
- **Taper** (in `src/engine/sound/mix.ts`, engine layer, pure):

```
gainOf(pos):  pos <= 0   -> 0
              pos <= 80  -> 10^(dB/20), dB = -40 * (80 - pos) / 80      // -40 dB .. 0 dB, linear in dB
              pos  > 80  -> 10^(dB/20), dB = (pos - 80) * 0.3           //  0 .. +6 dB
dbLabel(pos): "-inf", "-12.0 dB", "+3.0 dB" for the tooltip and value readout
```

A dB taper because perceived loudness is logarithmic: a linear gain slider puts all the useful range in the bottom 10%. +6 dB of boost exists because some patches are quiet; 0 stays at the 80 mark so "reset" is where the eye expects it.

## 3. Audio graph change

In `buses.ts` add `fader: GainNode` to `LaneBus`: `... drive -> level -> fader -> out -> master` (`out` still feeds the sends, so they are post-fader: turning a lane down turns its reverb and echo down too, which is what a mixer does).

- `laneInput(laneId, sound, settings)` gets a fourth arg `volume: number | undefined`, applied in `apply()` with `setTargetAtTime(gainOf(pos), at, 0.03)` (same smoothing as every other control, so no zipper noise while dragging). Include the volume in the `key` string so unchanged settings stay free.
- Callers: `voice.ts:35` (`PlayableLane` becomes `Pick<Lane,'id'|'sound'|'soundSettings'|'volume'>`), and `audition.ts` passes the lane, so the Sound panel's preview respects the fader too.
- **Dragging while playing** needs the bus updated even when no note is being scheduled: today a bus is only touched when a note plays (`laneInput`). Quiet passages would delay the change until the next note, which is a 25 ms to bar-long lag. Add `setLaneVolume(laneId, pos)` in `buses.ts` (no-op if the bus does not exist yet, since `laneInput` applies it on creation), called from a store subscription in `transport.ts` or directly from the slider handler. Recommend the subscription in one place in `audio/` (`mixSync.ts`) watching `song.lanes[].volume`, so keyboard, undo-less paths and future song-mode switches all get it.

## 4. Mute, solo and volume

- Mute stays a separate flag handled in the engine (`isSilent` in `events.ts:38`: muted lanes emit no events). Volume is independent: unmuting returns to the set volume. Volume 0 is "silent but still scheduled"; the UI shows the lane dimmed too, so it is not mistaken for a bug.
- Solo (`transport.ts:69`, a transport-only override) works by muting others; volume is untouched.
- In the future song mode, mute is going to be the "rests" flag as well. Volume is lane-level for the whole song, not per scene. No per-scene volume (open question 4).

## 5. Headroom and the master (the loudness problem proper)

Do this in the same PR phase as the fader, since the fader alone just moves the problem:

1. A `buildMaster(ctx: BaseAudioContext): { input: AudioNode }` helper in `context.ts` (or a new `master.ts`): `gain 0.6 -> compressor(-18 dB, ratio 3, knee 12) -> limiter -> destination`. The limiter is a second `DynamicsCompressor` (threshold -3, knee 0, ratio 20, attack 0.001, release 0.08), a "poor man's brickwall". Web Audio has no true limiter node; this is good enough to stop hard clipping, not to be mastering-grade. If we ever need true-peak safety, an AudioWorklet lookahead limiter is the upgrade path; not now.
2. Numbers above are starting points to tune by ear and with a loudness probe (test plan T5), not truth.
3. Keep the per-note cap x1.3 as is.

## 6. MIDI-out behaviour

Options: (a) nothing, (b) velocity scaling, (c) CC7.

Recommendation: **(a) in v1.** Reasons: velocity scaling destroys the dynamics (accents `ACCENTED_FROM` 110, ghost notes) and is the wrong model; CC7 is the right model, but I could not verify OP-XY support. Neither `docs/10-device-and-daw-research.md` nor the decision log mention CC7 at all, so it would be a guess. With MIDI active, the slider stays visible but dimmed, with the tooltip "Browser sounds only. Set the level on the device." Recorded patterns into the OP-XY are unaffected, which is also what we want (the recording must not bake in a monitoring level).

Phase 3 (optional, only after the owner confirms CC7 works on the OP-XY): send `0xB0|ch, 7, round(127 * pos/100 up to unity)` on change and at play start, per lane channel; boost above 80 maps to 127. That needs a `sendControl` in `midi.ts` beside `sendNote`, and must skip the OP-XY if it is not honoured. Drums lanes share a channel with other lanes at times (`kitMap` FR-K7), so two faders on one channel would fight: another reason to defer.

## 7. Offline rendering and exports: one source of truth

Single source of truth = three small shared pieces, none of which touch the live singleton directly:

- `engine/sound/mix.ts`: `gainOf(pos)`, `volumeOf(lane)`, `dbLabel(pos)`. Pure, tested. Used by live buses, the offline render, and the FLP export (`ts-flp` channel/mixer volume).
- `audio/buses.ts` refactored so that bus creation takes the context and master as parameters: `createLaneBus(ctx, fx, destination, ...)`, with the live code keeping its `Map` and the offline render creating its own set. The fader node and `gainOf` live inside it, so volume cannot differ between live and offline.
- `audio/context.ts`: `buildMaster(ctx)` from section 5, used by `audioContext()` and by the offline render. Without this the bounce will not sound like the playback (a limiter on one and not the other).

This refactor is what the mp3 design needs anyway; assume the **mp3 design owns the `BaseAudioContext` parameterisation of buses**, and this feature ships the fader in the current live-only shape but written so the refactor is mechanical (all state in `LaneBus`, no new globals). If mp3 lands first, this feature adds just the node and the key.

## 8. UI

Placement: the title row of the lane header, always visible (like M), because "turn that one down" is a quick action and must not need focus.

```
 focused lane, 200 px header                 unfocused
+--------------------------------+         +--------------------------------+
| Chords        [M] [*] [...]    |         | Bass          [M]              |
| ----o------------  -6 dB       |         | ------o--------                |
| Patterns [Clone]  1 2 3        |         +--------------------------------+
| Sound [Warm keys v]            |
| Bars  1 2 4  [x2]              |
+--------------------------------+
```

- A thin `<input type="range" min=0 max=100>` on its own row under the name/M (the title row is already full: name, function, M, record, menu, pattern label; `LaneHeader.tsx:196-228`). Always shown, about 5 px tall in the unfocused state; the dB readout only when focused or while dragging.
- Stop `mousedown` propagation as `lane-mute` does (`LaneHeader.tsx:213`), so touching the slider does not steal focus.
- **Double-click resets to 80** (`onDoubleClick`); Alt/Option-click also, for touch-free habits. Tooltip: "Volume. Double-click to reset."
- **Keyboard**: native range keys (arrows 1 step, PageUp/Down 10, Home/End). Step 1. Home resets? No, keep native; reset is on double-click and Backspace/Delete while the slider is focused (stop propagation, as `LaneName` does at `LaneHeader.tsx:60`, so the global Delete shortcut does not remove things).
- Muted lane: the slider dims with the name (`.lane-header.muted`), still operable.
- With MIDI active: dimmed plus tooltip (section 6).
- `aria-label={`Volume for ${lane.name}`}` and `aria-valuetext` = the dB label.

## 9. Undo and history

Not undoable, like mute: "A listening switch, not an edit" (`types.ts:81`), and the owner would not expect Ctrl+Z to move a fader. Cost: zero. `record()` only tracks `name|sound|channel|soundSettings` (`history.ts:63`), and `Props` does not include volume, so a plain `setLaneVolume(laneId, pos)` store action (a sibling of `setLaneMuted`, `store.ts:202`) writes the song with no history entry at all. Do **not** use `changeLane` (it clears the redo list and runs the idea-preview reset: `store.ts:230-235`, `preview: null`). It still autosaves (`persist.ts` subscribes to `song` changes, 400 ms debounce). Dragging therefore cannot flood anything: one `set` per input event, debounced on disk. If the owner later wants undo, the existing `group` mechanism (`history.ts:70-72`, used by the Sound panel as `sound:${id}:${drag}`) is the pattern, with `volume` added to `Props`.

## 10. Test plan

- T1 `mix.test.ts` (engine): `gainOf(0)=0`, `gainOf(80)=1`, monotonic over 0..100, `gainOf(100)` about 10^(6/20), clamp of NaN and out-of-range, `dbLabel`.
- T2 `serialize` test: an old save with no `volume` loads unchanged; a garbage `volume` (string, 500, NaN) is cleaned; `volume: 80` round-trips; `createLane` leaves it unset.
- T3 `store.test.ts`: `setLaneVolume` changes the lane, does not touch `history`, does not clear redo, does not clear `preview`.
- T4 Offline parity (once an offline song render exists): render one lane at volume 40 and at 80 through the shared bus builder with `OfflineAudioContext`; RMS ratio equals `gainOf(40)/gainOf(80)` within 0.5 dB. This is the "identical live and offline" guard; it is the test the mp3 feature should keep.
- T5 Loudness probe (dev tool, like `benchmark.ts`): render a full house loop offline through `buildMaster`, assert peak at or below -0.5 dBFS and report integrated level. Catches the limiter regression.
- T6 e2e (Firefox, volume 0 as in D52): drag the slider, assert `aria-valuetext`; double-click resets; Ctrl+Z does not move it; reload keeps it; Delete while the slider is focused does not remove anything.

## 11. Phased implementation

1. **Model and mix** (one agent, small): `mix.ts`, `Lane.volume`, `volumeOf`, `upgrade()` cleaning, `setLaneVolume`, tests T1-T3.
2. **Audio and UI** (one agent): fader node in `buses.ts`, the `volume` argument through `voice.ts`/`audition.ts`/`transport.ts`, the mix sync subscription, the header slider with reset, keyboard and dimming, CSS, e2e T6, doc updates (`08-build-plan.md` file table, brief decision entry).
3. **Master headroom** (one agent, tuning by ear with the owner): `buildMaster`, limiter, T5, adjust the 0.7/0.6 gain. Can run parallel to phase 2 (touches `context.ts` only).
4. **Optional: CC7** after the owner checks the device.

## 12. Interactions with other features

- **Song mode** (`song-mode.md`): assumes volume is per lane for the whole song, not per scene. Lane-level `volume` survives scene switching with no extra work; if song mode wants per-scene levels it would need a scene-level override map, which I recommend against (YAGNI). The scene bar's mute-as-rest unification does not interact with volume.
- **Long patterns**: none.
- **mp3 export**: needs `gainOf` and the lane buses to be context-agnostic (section 7), and `buildMaster(ctx)` for the final limiter. Export of "a lane within a scene" should render at the lane's set volume, since volume is part of the lane's sound, not applied again. Assume mp3 export owns the refactor of `buses.ts` to take a `BaseAudioContext`; this design is written so that either order works. Add to its test plan a clip-free peak check (T5).
- **FLP export** (`ts-flp`): export `volumeOf(lane)` through `gainOf` into the channel/mixer-track volume (a normalised 0..1 in FL, so unity = FL's default is a mapping to decide in that design; assumption: I have not verified ts-flp's volume field). Muted lanes go out as muted channels, not volume 0. The existing MIDI file export (`exportMidi.ts`) is unchanged: MIDI files carry notes, not mix.

## 13. Risks

- A limiter made of a `DynamicsCompressorNode` can pump or let a few dB of overs through; acceptable, flagged. A worklet limiter is the answer if the owner hears artefacts.
- Retuning master gain changes how every existing song sounds (quieter, maybe 2-4 dB). Intentional but should be told to the owner; hence phase 3 is its own change and its own input-log note.
- Fader before sends changes nothing for existing songs (80 = unity), so no regression for them.
- `setTargetAtTime` smoothing at 0.03 s means a 0-volume lane is faintly audible for about 100 ms after the drag; fine.
- The title row is crowded at 200 px; the slider takes a row of its own, which costs about 14 px of height per lane. Worth checking with 8 lanes.

## 14. Open questions for the owner

1. Do you want the fader value to affect what gets recorded into the OP-XY? (Recommendation: no.)
2. Should I also normalise the patch levels (measure each family's peak/RMS at render and scale to a common target, so new lanes start balanced)? It would fix "loud as heck" at the source for newly-added lanes, but changes how all existing songs sound and is separate work.
3. Can you check on the OP-XY whether CC7 changes a track's volume? If yes, phase 4 is cheap.
4. Per-scene volume (a fader that differs per scene)? I recommend no: it is mixing automation, not the minimal feature.
5. Is +6 dB of boost wanted, or should the top of the slider be unity (so it can only turn down)?

## 15. Decisions (owner, Turn 44) — these override the sections above

1. **Volume does not affect what is recorded into the OP-XY.** (Q1: no.)
2. **Balance the lanes.** Patch levels are normalised, so lanes start equally loud in principle (Q2: yes). On top of that each instrument family and genre can have a **default volume**, used when the lane's `volume` is unset. Changing a lane's instrument changes its default until the user touches the slider.
3. **CC7 is confirmed** by the OP-XY MIDI reference (track volume = CC 7, channels 1-16, 0-127). Phase 4 is in. Rules: send on change and at play start, per lane channel; never during a record pass (the monitoring level must not end up in the recording); channels shared by several lanes need a rule (e.g. the loudest lane wins) and a note in the doc.
4. **No per-scene volume** (Q4).
5. **No boost.** The top of the slider is unity (0 dB), the taper is -40 dB to 0 dB over 0-100 (Q5). Because lanes can start below the top, the user can still raise them. Revisit for schranz later.

Parked, not for now: the OP-XY also takes track mute (CC 9), scene switching (CC 82-85) and project (CC 86). See the parked idea at the end of `long-patterns.md`.

## 16. As built (Turn 44, implementation notes)

Where the code differed from sections 1-14, the code won:

- `Lane` also has `resting` (a lane silent in the current scene), so the "silent" test in `deviceLevels` is `muted || resting`, not only `muted`.
- Taper (section 15.5): `gainOf(pos) = 10^(-40*(100-pos)/100/20)`, 0 is silent, 100 is 1. The saved value is the position. A lane with no `volume` plays at `defaultVolumeOf(lane)`; the slider shows that value and "reset" removes the saved number (so the lane follows its instrument again). `volume: 100` is therefore saved explicitly, because the default may be lower.
- `buildMaster(ctx, destination?)` and `MASTER_GAIN` live in `src/audio/master.ts` (not `context.ts`), so the AudioRig refactor only has to call it. All per-lane sound state is in `LaneBus` (including `fader` and the last volume). `laneInput` took a 4th argument `volume` as the design said; the rig's `laneInput(rig, lane)` can drop it. `setBusVolume` (buses.ts) is driven by `mixSync.ts`.
- Master numbers: gain 1.1, compressor -18 dB / 3:1 / knee 12, limiter -3 dB / 20:1 / attack 1 ms / release 80 ms. The design's 0.6 gain was retuned to 1.1 once the defaults were in (see below). Measured offline in Firefox (`e2e/levels-guard.spec.ts`): the worst case (five lanes at full fader, velocity 127) peaks at +5.9 dBFS through the old master and -0.64 dBFS through the new; a typical four-lane mix at the default volumes is -15.5 dBFS RMS against -14.8 with the old master. Not heard: this is the owner's to tune by ear. Stems bypassing the master (C3.4) is untouched.

### Balance and defaults: runtime measure vs static table (decision)

Measured first: one phrase per role through each family's patch at velocity 100 (K-weighted RMS) spans -24.7 dBFS (pluck) to -6.7 dBFS (808 kit), 18 dB. A single 808 kick/snare/hat phrase peaks at +3.8 dBFS before any master. That is the "loud as heck".

- **Runtime measure** (normalise each recording in `render.ts`): rejected. Recordings are per pitch, so it would flatten real level differences between notes; the live fallback (before a recording exists) would jump in level when the recording arrives; nothing could be pinned in a unit test; and it changes how a patch sounds without the table being visible anywhere.
- **Static table, measured by a script run in the browser**: chosen. `e2e/levels.spec.ts` prints every family's level, `FAMILY_VOLUME` in `volumeDefaults.ts` is computed from it (position = 100 + 2.5 * (target - level)), and `e2e/levels-guard.spec.ts` re-measures and fails if a patch changes enough to unbalance it (all families within 0.4 dB). Deterministic, reviewable, free at runtime.
- **Target = the quietest family.** The top of the fader is unity and cannot boost, so everyone else is turned down to match the pluck (`kit808` starts at 55, the pluck at 100). To keep songs from getting quiet overall the master gain was raised (0.6 to 1.1), tuned by the same probe.
- **Genre adjustment: not done.** A genre's named sound is a family plus settings, and a lane stores only the family and its settings; the settings move the level by a dB or two. The lane's own slider is for that. A per-genre offset would be a small table keyed by genre id, if wanted.
- Defaults balance the browser's synths only. They are **not** sent to a device (the device's tracks have their own levels).

### CC 7 to the OP-XY (decision)

- Sent only when the output is an OP-XY (`isOpxyActive`): CC 7 is standard MIDI, but another device may use that channel for something we should not touch, and the slider is dimmed for other MIDI outputs (browser sounds only).
- Sent only for lanes whose `volume` you set. A lane at its default sends nothing, because the default balances the browser's synth, not the device. Setting a lane back to default sends 127 (unity) so the device is not left turned down.
- Value = `round(127 * gainOf(pos))`, at least 1 for any audible position; the top is 127. Linear gain, the usual MIDI convention; I could not verify the OP-XY's own taper.
- On change (`mixSync.ts`, via the store subscription) and at play start (`transport.play`). Never while a record pass runs (`playOnce` sets `once` first), and a slider moved during a pass is not sent either, so nothing reaches the recording. After the pass the device keeps whatever it had; the next play start sends the levels again.
- Shared channel (kit map, FR-K7): the loudest lane that is heard in the current scene wins; if none is heard, the loudest of them. Re-sent when scenes change which lanes are heard.
- Not verified on a real OP-XY, only against the pretend one (`mockOpxy`).
