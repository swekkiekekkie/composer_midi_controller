# Project brief

The current state of what you've asked for and decided, kept up to date in place.
This holds your positions only. My proposals live in the other documents, and your
exact words are in [the input log](input-log.md).

## Working agreements

- Design carefully before implementing. The design phase is done; we skipped a
  throwaway prototype and are building the real app in slices, in React, keeping the
  build plan's file descriptions current as files are written.
- You aren't knowledgeable on music theory, so theory-heavy material (like the move
  sample) is hard for you to review. Your ear is the check there.
- Expect to iterate and to throw away ideas. We won't get it right the first try.
- Collaborative: you read along and give input, so I shouldn't run too far alone.
- Commit every turn in which files are edited. Update documents in place, with no
  new document for each turn. Git holds the earlier states.
- Every turn in [the input log](input-log.md) lists its commit hash. Rounds of
  try-out feedback on one milestone are one turn there, listing each commit made.
- Docs are kept current. When feedback overtakes something, I update it straight away,
  even if you're in the middle of reading it, so you never review outdated material.
- Everything you say is reflected in every doc it's relevant to, in the same turn,
  including [the input log](input-log.md). Feedback on the app updates the design docs
  too, not only the code.

## What it is

A web-based MIDI controller for composing chord progressions, melodies and grooves
incrementally, in a guided way, and recording the result as MIDI into a groovebox,
the Teenage Engineering OP-XY.

Using it should be a **fun, interactive jamming experience**. Live performance as
such doesn't matter much, but you love to experiment and jam.

## Who it is for

You. Today you know the basics of tension and release, Roman numeral notation, and
how to build chords and inversions. You don't yet know much about creating
interesting progressions or about spicier chords and their functions. This should
change over time, and the app must still be good to use once it has.

The catalogue and theory content will mostly have to be authored by me, since this
isn't your area of knowledge.

## Musical scope

- Ideally universally applicable, but mainly **house, breakbeat, techno** and
  **jazz, both old and modern**.
- The app should encode a lot of domain knowledge about **genres** as well as theory.
  We work subgenres out together, possibly with internet research.
- Lenses for broad flavours and for very niche subgenres.
- Multiple lenses at once, to mash genres together.
- "Interesting" isn't always the goal. In electronic genres, sound design matters
  more and rhythm or chords may be fairly boring or repetitive. **That must be fine.**
- Clichés must be allowed. Flagging them is fine, preventing them isn't.

## Decisions

| # | Decision |
|---|---|
| D1 | **No LLM integration.** At most an optional feature way down the line. |
| D2 | Moves are a good concept. Whether they're universal, and whether the UI can be uniform around them, is doubtful. You suspect not. |
| D3 | **Baked over live stack** is your leaning, since a live stack looks really problematic. |
| D4 | OP-XY is the main sound source, plus a small in-browser sound engine so the app works without the device. |
| D5 | Firefox is the main browser target. |
| D6 | A chord is never reduced to its numeral in the data model. |
| D7 | Must be very usable by mouse + keyboard and by mouse alone. Not keyboard-first. |
| D8 | All harmony arsenal families go in, at my discretion. |
| D9 | **No cascades.** A change in one part causes no downstream changes in other parts. No global controls with far-reaching implications. Coupling lives in what's suggested. |
| D10 | **Clone and elaborate** is the core variation workflow, following how you use patterns on the OP-XY. |
| D11 | **No density meter.** Limits come up only when you ask for more than fits. |
| D12 | **Mood axes are cut.** They overlap with lenses. |
| D13 | Multiple lenses per layer are wanted, as well as different lenses across layers. |
| D14 | Chord rhythm splits into spans (harmony) and articulation and anticipation (rhythm). |
| D15 | **Lanes are instruments with a function** (chords, bass, lead, drums…; the name "function" isn't final). The function decides what a lane generates and offers. You select a lane, then enter notes into it. |
| D16 | Harmony and melody don't split cleanly. A bass line is a melody, and a melody can hold a little harmony. |
| D17 | **An analysed chords lane** shows the harmony read from all lanes. You can edit it, and you choose per edit which lanes the change reaches. This is the one deliberate exception to D9. When such an edit badly affects a melody, the app shows it and offers ways to resolve it. *Since D40 there's no separate lane: the chord strip marks where the music sounds different from what you typed, you edit the chord there, and the app then says which lanes clash.* |
| D18 | **Swing is a song-wide setting.** |
| D19 | **Long passages are deferred.** Design for loops of at most 4 bars at full precision for now (per pattern, D28). |
| D20 | **No jam mode.** If something doesn't suit live playing, you just don't use it then. Pausing and jumping in the music aren't priorities. |
| D21 | **Nothing appears unless you ask for it.** Picking a lens doesn't open tools on its own. A clear UI matters more than a clever one. |
| D22 | Rhythm is never only dials. A lane's function and lens produce an idiomatic rhythm, you can edit directly (single notes or a whole chord stab), and lenses contribute their own moves. |
| D23 | Browser sounds: a small set with enough variety to fit the genres. The OP-XY's sounds are chosen on the device. |
| D24 | When a lane breaks because another changed length, the app offers to regenerate it now or put it on a to-do list. You choose. |
| D25 | Scenarios only use mechanisms described in other docs, or mark a gap. Write many more of them. Later, turn them into end-to-end tests with a screenshot per step. |
| D26 | **A lane's function is fixed once the lane exists.** Some changes don't make sense (chords to bass), so functions aren't changeable. |
| D27 | **Lanes can be muted.** |
| D28 | **Loop length is not a global control.** It belongs to each lane's patterns. |
| D29 | Piano roll editing: a click selects a single note, not the whole chord. Drag to select several notes. Right-click deletes a note. Ctrl+C and Ctrl+V copy and paste. |
| D30 | **Removing a lane is a heavy, destructive action.** It doesn't sit on the same row as undo and redo or look like them. It goes at the top right of the lane header. |
| D31 | A lane stays in the octave range intended for its function, and copying notes between lanes with different ranges must not cause problems. |
| D32 | **Notes play when you place them.** |
| D33 | **Making a pattern longer can clone what's in it into the new bars.** Presented as a ×2 button next to the length switch (D28), which you chose to keep over asking on every lengthen. |
| D34 | **New, save and load:** every song lives in a library in the browser and saves itself. New starts a blank song and keeps the old one; Open switches songs. "Save" means a file, for backup and moving songs; loading a file adds it as a new song and never overwrites one. You approved this design. |
| D35 | **Setting a chord over notes that are already there keeps their number and their top-note contour.** It shouldn't turn every stab into the same full chord. Built after M2. |
| D80 | **The song gets its own screen, and block width is time.** (Owner, Turn 51: *the song mode is too cluttered; go back to a [lanes | song] button layout with a separate screen; don't stretch to 100% width, make the blocks' width depend on the lanes' bar length*.) **Lanes | Song** is back in the top bar (`view` in the store, remembered in the browser). The Lanes screen keeps the scene bar (New, Clone, Rename, Delete) and drops the strip. The Song screen has a header with the few switches (Scene loop / Song, Loop, Follow, length, zoom), a library of scene cards (colour, length, lane strip, + Add, Edit in Lanes), a bar-ruler timeline, and one tools row for the selected block. **A block is its scene's cycle in bars times its repeats, at a fixed width per bar (80 px, zoom 32 to 160), drawn as one equal tile per repeat; the timeline scrolls and follows the playhead.** The strip's collapse is gone, Follow runs on both screens. Open for the owner: whether a block should show one cycle only, with ×N as a badge. |
| D81 | **The tab is the mode; no repeats; a mixer.** (Owner, Turn 52: *no shift controls, no repeat +/-: add a scene several times and drag to reorder; the activity indicator vertical and not stretching; the selected scene's colour must not also be a scene colour; make [lanes|song] the toggle between "edit a scene and loop it" and "edit the song and hear it", renamed [Scene|Song]; remove the whole lower section and make the lower half a mixer with vertical inserts; the + at the end must not push the layout*.) **Scene | Song** is the mode: Scene plays the edited scene on a loop, Song plays the arrangement; `Song.playMode` is gone (old saves load, the field is dropped), the tab is remembered in this browser (the stored `lanes` reads as Scene). Switching the tab while playing lets the other mode take over at the end of the pass. **Repeats are gone from the UI:** a saved block with repeats N opens as N blocks (the scheduler still understands `repeats`, always 1 now). A scene's lanes are a fixed-size vertical column of cells. Selection is a white ring that no scene colour or the amber accent comes near (tested). The lower tools row is deleted: Delete or the small x on a block, or a drag to the library, removes it; selecting a block picks its scene for the Scene tab and where Play starts; double-click cues. **The lower half of the Song tab is a mixer:** per lane a vertical fader (the lane's own volume, kept in sync with the lane header), M and S. **Open for the owner: the mixer's M and S are transient listening switches over the whole song (not saved, not the scenes' own mute cells, which stay on the Scene tab); is that what you meant, or should the mixer's M edit something saved?** The + at the end of the timeline is a small square with a viewport-fixed popover. |
| D79 | **Audio export, phase 5: loop-ready, normalize, all lanes, progress.** (Owner: *proceed to phase 5; long patterns are finished; Firefox is the main browser, so everything must work there*.) *Built in the Export dialog:* **Loop-ready (tail wraps to the start)** for a scene or a lane: the tail (reverb, echo, the last notes ringing) is added onto the start, so the file is exactly the body and repeats without a gap; it forces WAV (an MP3's encoder padding would put a gap in the loop) and says so; it is **off by default** (so MP3 stays the default). **Normalize to -1 dBFS** (off by default, any file): the loudest sample of each file is brought to -1 dBFS, and the dialog says the peak before and after. **Export all lanes** saves one file per lane of the scene, one after another with its own progress (*Lane 2/5, Bass: Rendering…*); the dialog says the browser may ask to allow multiple downloads; each lane is normalized on its own when Normalize is on, so stems then no longer keep their level relative to each other. **Progress:** where the browser can pause an offline render (Chromium, Safari; not Firefox) it renders in 8 s windows and shows *Rendering 45%*, and Cancel really stops it; in Firefox it is as before (*Rendering…*, Cancel drops the result), now with the time so far shown next to every step, and a line saying why there is no percentage. Not built: the WAV loop (`smpl`) chunk (FL export), loops from a block's repeats. See [the design](12-feature-designs/mp3-export.md). |
| D78 | **Audio export: one Export dialog, MP3 by default.** You asked for MP3 of the song, a scene or a lane (Turn 49 answers: *lane stems skip the master compressor and limiter*, *one dialog*, *MP3 192 kbps by default with WAV offered, quality 128/192/256/320*, *LGPL accepted*). *Built:* **Export…** in the song menu and **Export audio…** in a lane's ⋯ open one dialog with a format (MP3, WAV, or the lane's MIDI file, which is the old Export to FL Studio dialog folded in, its entry in the lane menu now opening it on MIDI), and what to export: the whole song (when it has blocks), this scene (a loops stepper, default 1), or one lane of it (as long as the whole scene, so stems line up in FL). It shows the length with the reverb and echo tail, the file name and size, the measured peak and a warning when it clips. It is rendered with the app's own sounds, not your device, with no lead-in silence. A lane stem keeps only the master gain, so its level is comparable to the mix. The MP3 is made by LAME (`@breezystack/lamejs`, LGPL-3.0) in a Web Worker, loaded as a separate file only when you export; if that can't load you get a WAV and it says so. The licence text and source link are in **View options, Credits and licences** and in `docs/credits-and-licences.md`. Rendering is one go, shown as *Rendering…* without a percentage, because Firefox can't pause an offline render; encoding shows a percentage. *Not built:* loop-ready (tail folded onto the start), normalizing, chunked rendering. (If another entry also took D78 while this was built, renumber one.) See [the design](12-feature-designs/mp3-export.md). |
| D77 | **Song mode: scenes in a row, and no Scenes screen.** A song is a list of (scene, repeats), the repeats being whole cycles of the scene, never "for N bars". *Decided with you:* New scene is empty (every lane muted) with a separate Clone; a Solo button next to M; scene and song edits are not undoable for now, and anything destructive asks first; Loop is a toggle on the song strip, remembered in the browser, not in the song, and the song stops at its end when it is off; scene colours by order with no picker (kept in one helper and eight CSS variables, easy to remove); migrated songs with two or more scenes get an arrangement of all of them in order. A scene now owns, per lane, a pattern and a mute flag: muting a lane in a scene is the rest, so "resting" is gone (D27 is superseded in scope: a mute is per scene; the old lane-wide mute became mute in every scene). The scene bar is always shown, with New, Clone, Rename and Delete; every lane header always shows its pattern buttons, M and S; the Lanes/Scenes tabs are gone. Play has two modes saved in the song, *Scene loop* and *Song*; in song mode a click on a scene never changes what you hear, only a cue in the song strip does. *Mine, for your try-out:* muting is heard at once, even while the loop runs (a pattern you pick still waits for the loop end), because it is a listening switch; the cycle of a pass is fixed when the pass begins, so a length, a mute or a new lane takes effect at the next pass (D76); selecting a block while stopped sets where Play starts; the playhead is hidden in the editors of a scene that isn't the one sounding; Follow is off by default. |
| D76 | **Patterns can be any whole number of bars from 1 to 16** (D19's "at most 4" was the OP-XY's limit, not ours; per-pattern, D28). *Decided with you:* the cap is 16; ×2 at the cap cuts off (10 bars becomes 16, the rest is dropped) instead of being disabled; a new lane defaults to the shorter of the song's cycle and 4 bars; a scene lasts as long as its longest audible pattern and every lane restarts together (no polymeter); muted lanes don't count toward that; a length change applies at the next cycle end; a 3-bar pattern counts as recordable on the OP-XY (at most 64 steps). *Built so far (step 1a, model side only):* the length type and cap, validation, ×2, the new-lane default, clamping lengths when loading old saves, and a fix in the harmony reading for a pattern that doesn't divide the cycle (a 3-bar lane under a 4-bar one). *Built (step 1b, playback):* lengths that don't divide the cycle play right (every lane restarts at the cycle end, a waiting lane changes at its own loop end or the cycle end, whichever comes first), and a length edit while playing waits for the next pass: the pass freezes every pattern's length as well as its cycle, so the playhead never jumps. Worth knowing: the editors and the harmony reading span the longest pattern *including* muted lanes, but a pass lasts only as long as what you hear, so with a muted long lane the playhead (and the harmony) show more than plays. *Built (step 2, the length control):* chips 1 2 4 8 16 plus a − N + stepper and ×2 in the lane header (×2 is disabled only at 16; its tooltip says when it would cut off), and after shrinking a quiet line says how many notes lie past the new end and that a longer pattern gets them back (no dialog; undo covers it; no "Trim hidden notes" item). *Built (step 3, scrolling lanes):* up to 4 bars the lanes screen is unchanged; above that a bar keeps its 4-bar width, the lanes scroll sideways as one with sticky headers (the scene bar and song strip stay put), and Play follows the playhead until you scroll by hand. *Built (step 4, the OP-XY recording gate):* while an OP-XY is the output the red record button stays visible but is `aria-disabled` and dimmed when the lane's current pattern is over 64 steps (4 bars); clicking it says why in the lane's note line, and that playing the whole song live works at any length; `openRecord` and `recordOrStop` refuse too; length chips and stepper values above 4 get a small dot with a tooltip (a hint, not a block). The rule is `opxyRecordProblem` in `src/engine/device/opxy.ts`. Stretch (x2) and scene-switch recording are parked. |
| D75 | **A volume slider per lane** ("these things can be loud as heck"), built from the design you read. Yours: volume does not affect what is recorded into the OP-XY; lanes start equally loud, with a default volume per instrument; CC 7 is the OP-XY's track volume; no per-scene volume; no boost, the top is 0 dB. **Mine, for your try-out:** the slider sits under the lane's name, always visible, double-click or Backspace puts it back to the instrument's default. Not part of undo, like mute. The master got a limiter, and a lane's default volume is measured per instrument (quietest, the pluck, is the target) so loud instruments start turned down; to make up for it the master is louder. An OP-XY gets the volume as CC 7 only for lanes you have moved, at play start and when you move it, never during a record pass; lanes sharing a channel send the loudest one heard. Existing songs sound a little different: the loud instruments (808 kit, organ) are turned down, so balances shift. Needs your ears: the limiter and the master level. |
| D74 | **You like "Pick a lane, some beats, or a few notes. Ideas shows what it could become,"** but with no good way to deselect, something is always selected and it hardly ever shows. *Mine:* Escape steps back one level at a time (a panel, the selection, then the lane), and a click on the empty space below the lanes lets go of the lane, so the sentence shows; while a whole lane is the target, the bar adds a faint *Select some beats or notes to narrow it down.* |
| D73 | **"Lens" is called "Genre"** in the app: the top bar's chip, *No genre*, *Pick a genre if you like, then add a lane*, the word card, the genre pages and "With the House genre, under Ideas…". The code and the earlier docs keep *lens* as the internal name; new docs say genre. |
| D72 | **Published on GitHub Pages** (free tier, public), so your friends can look already: [the app](https://swekkiekekkie.github.io/composer_midi_controller/), from the public repo [swekkiekekkie/composer_midi_controller](https://github.com/swekkiekekkie/composer_midi_controller). Every push to `main` deploys it again. You approved that the code, the docs (with this input log), the GIF and the commit author line are public. |
| D71 | **Stopping for today.** For next session, from you: **you never selected a key** this whole session, and everything worked fine with none set; an agent reviews whether the key setting earns its place. Drum and bass is merged; hardgroove and schranz are still being built. Notes in [the build plan](08-build-plan.md#for-next-session-d71). |
| D70 | **The ask bar, with "All ideas"**: *Try:* could work, but there must be a button like **All ideas**, to show there's more than the few presented. It's alright, though still not very visible for something paramount to the app. **Multi-lane ideas: postponed.** You thought the three sound agents would be genre agents; mine: instruments are shared across genres, so I split by instrument, and each genre's choice lives in its named sounds (an agent per genre can still review those). *Built:* the bottom bar is always there, with what Ideas acts on, **All ideas (N)** in the accent colour, and three to try; the lane has no Ideas button. |
| D69 | **Ideas, to be easier to find** (under discussion): not open all the time (the space is valuable, and the Sound panel uses it); the lane's Ideas button distracts from the one in the bottom line, so maybe only the bottom line, saying what's selected and offering ideas, hinting at what's possible. Multi-lane ideas: promising, risk of little variation. You asked whether I'd used the risk docs for self-criticism lately: I hadn't; now done, in [P11](03-design-problems.md#p11-ideas-easier-to-find-d63-d69-proposal), with a proposal. |
| D68 | **"I like it!!!"** Every control you tried makes a real difference; it gives you real influence over the sound. Next, delegated to agents: **more sounds**, and **start on hardgroove and drum and bass, and related genres such as schranz**. You're very curious whether schranz sound selection can be figured out in the browser. *Mine:* the sound code split into plug-in files so agents can work in parallel; drum kits become instruments of their own (808, 707, dusty, funk, minimal, hardgroove, DnB, schranz) rather than one kit with a *Character*; extra percussion rows (toms, congas, bongos, cowbell, crash) shown when a genre or pattern uses them. Five agents: keys (organ, piano, brass), basses (sub, organ bass, FM bass, acid, reese), leads and kits (synth lead, bell, hoover and the eight kits), hardgroove with schranz (research and lenses), drum and bass (research and lens). |
| D67 | **M7 batch 1 sounds pretty great** (your try-out). Two things to change, done: **the panel didn't change with the lens**, so each genre now offers its own named sounds, from the research (switching lens still never changes a lane's sound, D9); and **every sound had the same controls**, so each family now has its own first and only the shared ones that suit it. **The layout:** what you choose from on the left, the controls on the right in a column a quarter wide. **For Ideas, later:** the same right-hand column could hold an idea's explanation, now in the bottom line, which would make it much more visible. |
| D66 | **Genres to plan for:** you also like **hardgroove** and **drum and bass and related genres** a lot, and asked for planning ahead, delegated. Two surveys and a proposed order are in [the research](09-genre-research/README.md#roadmap-genres-to-come-d66): techno with hardgroove as its first subgenre, then drum and bass (liquid and rollers, halftime inside), then jungle as a breakbeat style; no footwork or breakcore. They ask the sounds for two drum characters, five drum rows and a gliding sub (FR-SN10). *The order doesn't matter to you for now, so it stays as proposed.* **M7 batch 1 is built:** rendering ahead, lane chains, shared reverb and delay, the Sound panel, a benchmark. |
| D65 | **M6 is closed** (you, after reading the sound design in full: "it sounds very good"). On to M7, sounds. You'll think about the Ideas screen meanwhile. |
| D64 | **The sound design, in full, on your go-ahead:** [P10](03-design-problems.md#p10-sounds-a-few-instruments-you-shape-d62d64), Flow 15, FR-SN1–SN9, milestone M7. *Mine, as you didn't pick:* acoustic instruments wait for a jazz lens; shaping lives in a Sound panel at the bottom, opened from a chip in the lane header. The hoover is in, as a lead. |
| D63 | **Sounds: shape, not only select** (after the research). Sounds must be **shapeable with parameters**, not only selectable. **Not too much choice,** which overwhelms, but **sensible defaults** and many ways to shape. You won't review every sound: putting them in with good defaults is fine. Whatever is built must suit **current and future genres**, not only be feasible. You expect it to go **much faster than 3–5 weeks**, but wait for now. **Chopping and rearranging a sampled break is out:** it doesn't fit MIDI in the browser to the OP-XY (a break loaded on the device, at the right tempo, is a headache). **The OP-XY engine suggestions** are fine to keep but aren't what you wanted; you wanted **what the typical instruments of each genre sound like**. Also raised, for after this: **Ideas isn't easy enough to find** for what's the most fun part of the app (a button in the focused lane, and one in the bottom bar with a selection). *My proposal, under discussion:* a few instrument families per lane role, each with 4–6 musical controls, the genre setting the starting sound. |
| D62 | **Sounds next** (research started, not decided): research into **sound selection and instrumentation per genre** (not for jazz, where it makes little sense), so the app can **suggest sounds**. Together with **more browser sounds, and/or sounds you can adjust**. You hope sounds are **precomputed** rather than made while playing, fearing lag with richer sounds. Today they're made while playing, from small Web Audio voices. Research: [house](09-genre-research/house/sounds.md), [breakbeat](09-genre-research/breakbeat/sounds.md), [techno](09-genre-research/techno/sounds.md), and [the browser's options](11-browser-sound-research.md). |
| D61 | **Undo is global,** with Undo and Redo in the top bar (your choice, after asking whether undo was per lane and hoping it was global). One history for the song: Ctrl+Z or Undo takes back the last edit wherever it was, and shows that lane and pattern. The lane header has no undo buttons any more. This replaces undo per pattern (D47, F17); keeping a drum experiment apart from your chords is what clones are for. |
| D60 | **The drag tile goes:** with the file in a `data:` address FL still refuses it. Every browser gets the same Export to FL Studio: the file downloads, and your recording shows dragging it from the downloads into FL. |
| D59 | **Tried in FL Studio:** download and drag works, in Firefox and in Chrome. **The virtual file dragged out of Chrome or Edge doesn't land in FL,** though dragged onto the desktop it does become a `.mid` file, so FL is what refuses it. Your recording of downloading and dragging (a GIF) replaces the screenshot. You asked to try once more with the file in the address itself (`data:`) instead of an in-memory one; mine: unlikely to help, since FL still gets the same kind of virtual file, but cheap to try. *If it still fails, the tile goes and every browser gets download and drag.* |
| D58 | **MIDI export stays an option** next to getting it into FL. **The virtual file drag is shown when the browser is Chrome or Edge** (you use Firefox, your friends may use Chrome or Edge). **Other browsers get Export → FL Studio too:** the same dialog, but it starts the download and shows a screenshot of a downloaded `.mid` in Firefox (yours, to come), and says to drag that onto the piano roll. **Drums are a different story,** as with the OP-XY. *Mine:* in FL a drum is usually its own channel playing a sample, so drums go out as **a track per drum, every hit on C5**, for the channel rack; or, chosen in the dialog, **one kit on General MIDI notes** for FPC and the like. Notes go out as written, without the song's swing. |
| D57 | **M6 so far is great** (after thorough testing). **Playing in from a keyboard matters less now,** since the OP-XY doesn't send its notes. **Exporting to MIDI: yes.** **Dragging is just as good as copy and paste,** so a file dragged from the page into FL Studio is completely fine. Answered: Chrome and Edge can drag a file straight out of a page; Firefox can't, so there it's a download and a drag from its downloads panel. FL's Ctrl+Shift+V can't work, because a page may only put text, HTML and images on the clipboard, never the MIDI format FL reads. |
| D56 | **The MIDI connection's edge cases** (your find: unplugging the OP-XY while it's the sound source went unnoticed; it should go back to the browser sounds; and you asked me to think of more). *Mine:* unplugged, the app plays on through the browser sounds and says so once, and the record and kit dialogs close; plugged back in, the device you chose is taken again; after a reload the app connects to it again by itself if the browser still allows it without asking (choosing the browser sounds is remembered too); switching away from a device while playing sends it all notes off and Stop; a device that refuses messages shows a warning on the output chip; in a tab you can't see, playback schedules further ahead so it doesn't stutter, and after the computer sleeps it carries on instead of playing what it missed all at once. |
| D55 | **The OP-XY doesn't send its keys as MIDI notes** by default (you checked with a MIDI monitor): only in controller mode (via COM) or on aux track 3 (external MIDI). So mapping can't wait for a key from it. Instead, clicking a row's ⊘ opens a dialog with **the OP-XY's keyboard, two octaves from F3 to E5**, looking like the device: every key black and square, except F♯, A♯, C♯ and D♯, which are 1.5 wide, so with the square G♯ five upper keys fill a seven-key octave. **Mapped rows show on their keys as white outline icons.** Listening for a note from the device stays in the code, for other devices. *Mine:* clicking a key plays it on the OP-XY (on the lane's track) and maps the row to it, so you try keys until one fits; Map kit goes through the rows in the same dialog with Next or Skip. |
| D54 | **Drums need mapping to the OP-XY's kit** (design first, not built). Played on the OP-XY, the app's drum rows land on the wrong sounds, and this can't be solved universally: the kits have a default layout that mostly works, but it can't be relied on. Your workflow: **every drum sound starts unmapped**, so with the OP-XY as output the drums don't play by themselves; the UI marks unmapped rows **with an icon, not words**; you play around on the OP-XY's kit, and when a sound fits, click **map** (an icon) on the row, and **the next key you press on the OP-XY** is the note it maps to. Also a way to do the **whole kit** at once (at least the rows the pattern uses), and a way to **remap**. The first mapping matters most. Designed as Flow 14 in [07](07-ux-flows.md); then your answers: the OP-XY does send the key's note (as far as you know), and **one map per drums lane**. Built. |
| D53 | **No general printing: a simple Record, only with an OP-XY.** Printing is fine, but not needed much for the OP-XY, and a workflow for MIDI devices in general can't be designed without other devices to try. So recording is offered only when the output's name says OP-XY: a red **●** on the focused lane solos it, and a dialog says to arm the OP-XY (record ● then play ▶, together, in that order), what pattern length to set, and then plays the pattern **once**. With the tempo synced, that does the whole trick. Patterns longer than the device takes are ignored for now (the app has none). **Channels follow the OP-XY's tracks by default** (its guide, section 4: tracks 1 and 2 drums, 3 bass, 4 pluck, 5 lead, 6 soft pluck, 7 strings, 8 pad). With browser sounds, **the MIDI channel settings are hidden** (only in the UI). *Mine:* drums go to channel 2 first, because channel 1 often goes to the selected track; chords to 4, then 8. A future idea from you: a picture of the OP-XY showing which buttons to press. |
| D52 | **The top bar, slimmer** (option C of three). You disliked every setting in its own box with its label on top: it took a lot of space. Now one row: tempo and swing stay live controls with a short label beside them, with swing's **8ths/16ths** as a small switch next to it (you asked to keep it); key, lens and output are quiet chips that open their list on a click. *You also said the lens might belong near Ideas, instead of or as well as the top bar, since it mostly concerns ideas: more on that later.* And: **the tests run silent**, since their sound was annoying. |
| D51 | **The app will be shared,** with a few friends and probably on GitHub Pages. **Some of them use FL Studio,** so a pattern should go into it easily: ideally click to copy, then Ctrl+V in FL. Exporting a MIDI file and opening it in FL is the fallback, "not a nice workflow". Research ([10](10-device-and-daw-research.md#fl-studio-copying-a-pattern-d51)): no web page can make FL's own Ctrl+V work. *Open: which way around it, after three tests in FL.* |
| D50 | **M5 is liked a lot; on to M6, starting with MIDI sync to the OP-XY.** Recording into it failed: the app's first note started the armed OP-XY at its own tempo. You'd like the OP-XY to follow the app's play and stop, and the other way round. **Mine, for your try-out:** the app leads with MIDI clock, so the OP-XY plays at the app's tempo, and sends Start and Stop; Start and Stop from the OP-XY start and stop the app. One switch, **Sync**, on unless you turn it off. *Printing* (the original name) is recording one pattern into the device in one clean pass; it builds on this. |
| D49 | **M5 choices (mine, for your try-out):** the Ideas panel gets two halves per lane: *Chords* and *Rhythm* for chords, *New* and *Change what’s there* for the rest. A move on one chord, with several selected, picks the last one where it fits and says which. Every move can be asked "Why?", and so can a chord or a note. More moves than the twelve planned, because what you miss is mostly moves (D48). |
| D48 | **M4 is great, on to the next milestone.** You have a list of complaints, to discuss after M5. Most are about moves that aren't there yet: "I do such and so, but now I want to do this, but the application does not support me to do so, or I do not know how to do so". So M5 goes for many moves that are easy to find. While testing M5 half-built: "it looks great!" |
| D47 | **M4 choices (mine, for your try-out):** undo works per pattern, so undoing in one never touches its clone. Another pattern or scene comes in at the end of the loop, but a pattern you've just cloned is heard at once. Choosing, cloning and removing patterns isn't undone. An idea can be kept on a clone. Chaining scenes into a whole song isn't built. |
| D46 | **M3b is approved, on to the next milestone.** The options in Ideas are quite good and make pretty good sounding music. What criticism you have left is nitpicky, or for later milestones. **Some of the educational part can be built now:** you liked the research and found it educational, but have no ideas yet for how to show it. First version, mine: words with a faint dotted line that explain themselves when you click, and a panel behind **?** with a page per genre and all the words. |
| D45 | **Breaks at house tempo is the next genre after house** (your pick from my proposal). Built as two lenses: **Breakbeat** is the base, with the famous breaks by name, and **House breaks** puts broken beats under house's chords and bass. Mine: the swing comes with the break, so a famous one offers its own. |
| D44 | **One idea, several places** (your first feedback on M3b, which you love). You can select several separate beats and apply an idea to all of them. The selected idea stays selected when you select other beats. The list only holds ideas that change something in what's selected; if your selected idea changes nothing there, it stays, with a warning. |
| D43 | **Research is kept in full under docs/,** so it can always be looked up. It will likely be the basis for the educational part of the app, which will need a lot of writing and careful planning: the app has to be useful and educational to someone who doesn't know the concepts involved, which includes you. Other genres will need similar research later (done since for techno, breakbeat and jazz, at your request). It's in [genre research](09-genre-research/README.md), with a method for the next genre. |
| D42 | **Previews never start the sound.** While stopped, the app stays quiet, so you can always silence it. You hear a preview only if the song is already playing. |
| D41 | **House in general is the genre to go deep on,** with several subgenres: a bit jazzy and soulful, and also quicker, upbeat and garage-y. **A subgenre can be built from parts of other genres** (your idea): jazzy house is some of house plus some of jazz. Refined after research: one genre is the base and keeps the time, others add chosen parts, and a subgenre also has things of its own. Correctness is a main risk, so the content is researched with sources and checked again by someone else. |
| D40 | **The redesign goes ahead** (milestone M3b), with your answers: the button is called **Ideas**. **Note colours** stay, because you liked them: you can switch them, and they need a better explanation that isn't just dumped somewhere in the UI. They're in the ⋯ menu next to Lanes/Scenes, with the explanation in the same place. You weren't sure about the skeleton and the bass on the roots, so that's my pick: they sit in the Ideas panel like everything else, first in the list. Also mine: options preview on a click or the arrow keys, not on hovering, and the panel closes when you keep one. |
| D39 | **Redesign before M4, design only.** After M3 you weren't happy with the direction: cluttered, unpredictable, help that replaces your notes. Seven problems were found that the planned milestones wouldn't fix. No implementation until the redesign in [03](03-design-problems.md#redesign-after-m3-d39-d40) is reviewed. *Reviewed and built, see D40.* |
| D38 | **A typed chord is a held block again.** Entering a chord in an empty span no longer plays it in the lens's rhythm (D36 undone, your choice after D37). Rhythms come only when you ask for them in the lane's rhythm tools. |
| D37 | **The helpers stay out of the way until asked for.** After trying M3 you found the app getting cluttered: the rhythm section was unintuitive, its results neither good nor predictable, and it just sat there next to notes you'd entered yourself, inviting you to throw them away. *(The Rhythm button and the Analysis switch are gone since D40.)* The same for the chord analysis, which didn't add much. So the rhythm tools sit behind a **Rhythm** button in the lane header, and the analysed chords lane and note colours behind an **Analysis** switch in the top bar, both off by default. The analysis also had a real bug: it read one chord per beat, so a chord change pushed off the beat (and, for a melody alone, anything faster than a bar) broke it. It now cuts wherever the chord and bass notes change. |
| D36 | **M3 choices (mine, for your try-out):** lanes play from the lens straight away, as S1 step 3 asks: a chord typed into an empty span comes in the lens's stab or comping rhythm, not as a held block (still held with no lens). Drum grooves have anchors (the backbeat, four on the floor) that re-rolls never move, so S4's "kick where the snare should be" can't happen. The play controls sit in the focused lane's header rather than the action bar. Re-rolls cover the whole pattern. *Overtaken by D38 and D40, except for the anchors.* |

## Requirements

### Harmony

- **H1** Build progressions incrementally, with chord functions explained along the way.
- **H2** Start from a basic progression and vary it.
- **H3** Edits aren't only additions at the end, e.g. "instead of resolving here, take
  a harmonic detour of 1/2/4/... more bars, going to this and that place, using
  strategies x/y/z".
- **H4** You control where the music goes and how it sounds.
- **H5** You're guided and taught how it all works.
- **H6** H4 and H5 are in tension.
- **H7** Education is easily accessible but only on request, never smothering.
- **H8** Progressions usually keep a fairly consistent number of notes per chord,
  especially when that number is low. Tools like the spice dial must respect this
  and not turn a section of triads into four-note chords just to add sevenths.
- **H9** Chords transcend what the chord instrument plays. A melody or bass line can
  completely change the harmonic context. The notes you hear stay as they are, but the
  underlying analysis must recognise the change, and it must feed future suggestions for
  melody, harmony and so on.
- **H10** A move must not be so small that making one musical change becomes burdensome.

### Melody

- **M1** Same building experience as harmony: incremental, or start simple (probably
  following chord tones) and refine.
- **M2** No fixed workflow. Melody first and then harmonising must also work.
- **M3** Risks are roughly the same as harmony. Bland generated melody is a real risk
  and should be worked hard to mitigate.

### Rhythm

- **R1** You don't care much about concrete rhythms.
- **R2** You care about the groove: a repeating tension curve over 1/2/4 bars, given
  mostly by note density, level of syncopation and how repetitive the syncopation is.
- **R3** What rhythm outputs: probably both drums and the rhythm of other parts,
  though you're unsure.
- **R4** Rhythm must play a part in how chords are heard. Stiff block chords would
  mislead judgment.
- **R5** Syncopating chord rhythm could be a rhythm-layer move, not part of a harmony
  move. It can be suggested as a good pairing, e.g. with a tritone sub.
- **R6** Adding rhythm to one part must not automatically add it to others. The parts
  need to be able to stay separate.
- **R7** A rhythm lane per instrument could be cluttering, and the parts should stay
  somewhat congruent.
- **R8** Grooves between lanes shouldn't be fully linked, nor fully separate with only
  copy/derive. How to resolve this is open.
- **R9** Multiple rhythm influences at once, such as Latin-ish and techno-ish (four on
  the floor).

### Sound

- **S1** Don't go deep into sound generation, for synths or drums.
- **S2** Some sound selection or shaping is needed, because sound strongly affects how
  a progression is perceived.

### Relationship between parts

- **X1** One instrument at a time is fine.
- **X2** Harmony, melody and rhythm should be somewhat in tune with each other.
- **X3** They must not be 100% in sync. They should be able to diverge or contrast.
- **X4** Coupling should lean weak, and be based in what's suggested to you, not in
  changes spreading through the song (D9).
- **X5** One three-setting control per pair of layers is too constraining. Output range
  must stay large.
- **X6** Coupling and tension can be analysed from what exists, or used as a guide when
  generating.
- **X7** You doubt the value of displaying measured relationships. The feel of the music
  matters far more.

### Workflow

- **W1** Flexible order of working, with assistance no matter which path you take.
- **W2** More than the four entry points proposed so far (T1). That list isn't final.

### Teaching

- **E1** A single numeric depth level may be too little. Explanation form may differ
  per feature, e.g. unfoldable components or popups on click.
- **E2** Tracking how often you've used a technique and adjusting teaching to match is
  appealing but has downsides. Undecided.
- **E3** Modes might be good after all. Undecided until detailed UI design.
- **E4** Guided lessons: unsure.
- **E5** The app must be useful and educational to someone who doesn't know the concepts
  involved, which includes you. That takes a lot of writing and careful planning (D43).

### Variations

- **V1** A variation tree is hard in UI terms. Take inspiration from the OP-XY: scenes
  made of swappable patterns across tracks, with a clone / "make unique" feature.
- **V2** Your actual workflow, mostly for rhythm but also melody and chords: patterns as
  commits. Build something simple, clone, elaborate, clone, elaborate, or make a variation
  off a pattern. Then compose tracks from different patterns into scenes, and scenes into a song.
- **V3** When you ask for more space than the note and bar budget allows, the app stretches
  the bars if the current density permits. If not, it tells you, and says the passage has
  to go across multiple patterns.

### Playing

- **J1** The music never **has to** stop. That doesn't mean it must not stop.
- **J2** The OP-XY plays at the app's tempo, so recording into it works (D50).
- **J3** The OP-XY starts and stops with the app's play and stop, and preferably the other way round (D50).

### Drums on the OP-XY

- **DM1** The app's drum rows can't be assumed to match the OP-XY's kit. Every row starts unmapped, and an unmapped row
  doesn't play on the OP-XY (D54).
- **DM2** Unmapped and mapped rows are shown with an icon, not with words (D54).
- **DM3** Map a row by clicking its icon and then choosing a key on an OP-XY keyboard shown in the app, F3 to E5, laid out like
  the device; mapped rows show as outline icons on their keys (D54, D55). The OP-XY can't send its own keys (D55).
- **DM4** Map the whole kit in one go, at least the rows the pattern uses (D54).
- **DM5** Remap a row. Less important than the first mapping (D54).

### Sounds

- **SO1** The app suggests sounds and instrumentation per genre, where that makes sense (not jazz) (D62).
- **SO2** More browser sounds, and/or sounds you can adjust (D62).
- **SO3** Richer sounds must not make the app lag; precomputing them is your hope (D62).
- **SO4** Sounds are shaped with parameters, not only chosen. Not too much choice, sensible defaults (D63).
- **SO5** The design must suit current and future genres (D63).
- **SO6** No break chopping: breakbeat drums are patterns on a kit (D63).

### Sharing

- **SH1** Friends will use the app too, probably from GitHub Pages (D51). So it must work for people without an OP-XY,
  and without you there to explain it.
- **SH2** Friends using FL Studio can get a pattern's notes into it easily: ideally click to copy and Ctrl+V (D51).
- **SH3** Exporting a MIDI file to open in FL is a fallback, not the workflow you want (D51). Exporting to MIDI is wanted (D57).
- **SH4** Dragging a pattern from the page into FL Studio is as good as copy and paste (D57). Shown where the browser can do it
  (Chrome, Edge); elsewhere the same dialog downloads the file and shows where to drag it from (D58).
- **SH5** MIDI export stays an option of its own (D58).

### Views

- **U1** A piano roll is likely a must.
- **U2** You like lattice representations, where chords become shapes without the
  black and white key problem. The Tonnetz is an immediate yes, but for later.

### Lower priority for now

Unused tricks, harmonic map / Tonnetz, your own toolbox, learn from real songs.

### Liked, but placement unknown

Morph.

### Mixed feelings

Realisations instead of knobs, meaning choosing between versions by ear in place of
adjusting parameters: "meh".

## Risks you named

- **RU1** Not being able to create a wide range of progressions.
- **RU2** Progressions sounding formulaic and boring, where that isn't the intent.
- **RU3** Suggestions not appropriate for the present song.
- **RU4** Suggestions not comprehensive. You want the whole arsenal, not a top 5.
- **RU5** A cluttered, overwhelming UI. You can't yet picture how it all fits without
  becoming "cluttered slop".
- **RU6** Endless lists. Showing everything can't mean scrolling through everything.
- **RU7** Forcing different concepts into one uniform mould.
- **RU8** Changes in one part causing surprising changes elsewhere.

## OP-XY facts from you

Confirmed by you, and taking priority over anything I found online.

- A print target is **an instrument track plus a pattern**.
- 24 voices device-wide.
- 4 bars / 64 steps, with track scale stretching steps. **The limit is mostly about
  density:** notes can still sit in the steps you "lose", so stretching doesn't cost a
  level of syncopation. Example: 48 steps at x4 give 12 bars, with at most one note event
  per step (a chord counts as one event).
- Incoming MIDI is recorded while recording is armed. Validated with an e-piano and
  with Web MIDI.
- MIDI channels 1–8 play tracks 1–8. Channel 1 is often also mapped to the currently selected track, so
  targeting track 1 on its own is unreliable (D53).
- The OP-XY **doesn't send its keys as MIDI notes**, except in controller mode (COM) or on aux track 3, external MIDI (D55).
- Out of the box, tracks 1 and 2 have drums, 3 a bass, 4 a pluck, 5 a lead, 6 a soft pluck, 7 strings and
  8 a pad (OP-XY guide, section 4, quoted by you; D53).
- Armed with rec + play, the OP-XY waits for a note or for play, and then runs **at its own tempo**
  unless it gets clock (D50).
- Quantisation on recording is optional and continuous, 0–100. There's also a master
  groove parameter.
- The OP-XY can be clock master. It can also follow MIDI clock (firmware notes; the setting is in
  COM, M1, MIDI), which is what the app uses (D50).
- Unknown: whether MIDI messages can select patterns or tracks remotely.
- Loop length and note density are the constraints to design around most.
