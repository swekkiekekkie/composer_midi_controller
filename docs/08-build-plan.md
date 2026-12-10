# Build plan

How we go from the design docs to working software. There is no separate prototype. We build the
real app in slices, and the first slices are the five ideas the prototype was meant to validate
(V1–V5 in [the requirements](06-requirements.md)). If one of them fails, we change that part of the
design, not throw the codebase away.

**Decided (you):** skip the throwaway prototype. React for the UI.

---

## Stack

| Part | Choice | Why |
|---|---|---|
| Language | TypeScript, strict | A large domain model needs types |
| Build | Vite | Fast, simple, standard |
| UI | React | Your choice |
| App state | Zustand | Small, works outside React, so the audio scheduler can read it |
| Tests: engine | Vitest | Fast unit tests for the theory and analysis code |
| Tests: scenarios | Playwright, in Firefox | Scenarios as end-to-end tests, with a screenshot per step (D25) |
| Sound | Web Audio, hand-written small synths | Enough for a few preview sounds (D23), no heavy library |
| MIDI | Web MIDI | Out to the OP-XY, and in for capture later |
| Saving | Browser storage (IndexedDB) | Automatic saving (FR-H2) |
| Package manager | pnpm | Already installed |

I write the music theory myself instead of using a theory library. It's the heart of the app, it
has to follow our model (P2, P5, D6), and every rule needs tests we can point at (A1).

---

## Architecture

```
src/
  engine/          plain TypeScript, no browser APIs, fully unit-tested
    theory/        pitches, intervals, chord qualities, chord symbols, scales, keys
    model/         song, lanes, patterns, notes, chord spans, scenes
    voicing/       chord to notes, respecting the lens and note count (P5)
    analysis/      chord readings from notes, effective harmony across lanes (P3)
    generators/    a lane's material from its function and lens, re-roll (D22)
    moves/         the catalogue as data, plus code that applies each move
    lenses/        genre knowledge as data
  audio/           scheduler with lookahead, Web Audio synths, Web MIDI out
  state/           the Zustand store, undo per lane, saving
  ui/              React components: top bar, lanes, piano roll, panels, scene grid
e2e/               one Playwright test per scenario
```

**The rule:** `engine` never imports from anywhere else. The UI and audio read the engine, never
the other way round. That keeps the hard part testable without a browser.

`moves/` doesn't exist yet. It arrives in M4. `generators/` arrived in M3.

### Files

Kept up to date as files are added or changed. Tests sit next to the code they test, as
`*.test.ts`.

**Engine: theory** (`src/engine/theory/`)

| File | What it does |
|---|---|
| `pitch.ts` | Pitch classes, MIDI numbers and spelled notes (a letter plus an accidental), so D♭ and C♯ stay different. Parses note names in ASCII or with ♭/♯, formats them, transposes while keeping the letter right (a 7th above D♭ is C♭), and gives a default spelling for a bare pitch class. |
| `chord.ts` | Chord identity (P5): root, quality and optional slash bass. Holds the table of 29 qualities, each with its degrees, accepted suffixes and how it looks after a Roman numeral. Parses symbols like `Am9`, `Em7♭5`, `C6/9` and `C/G`, formats them back, and lists a chord's spelled tones. |
| `key.ts` | Keys (tonic plus major or minor) and Roman numerals as a reading of a chord in a key, like `i9`, `♭II7` or `iiø7`. A numeral is never stored as the chord (D6). |
| `theory.test.ts` | Tests for all three, using chords from the docs (S1, S2, P3). |

**Engine: analysis** (`src/engine/analysis/`)

| File | What it does |
|---|---|
| `readings.ts` | Lists the chords a set of sounding notes could be, most likely first, with a short list of named penalties (missing root, bass not the root, missing 3rd or 7th, and so on). The first building block of effective harmony (P3). |
| `readings.test.ts` | The P3 table and both readings of C E G B from S1. |
| `harmony.ts` | Effective harmony (P3, FR-A1, FR-A2): what all sounding lanes add up to, summarised per span. Every lane that isn't muted or drums plays on repeat over the song cycle, as in playback. The cycle is cut wherever the pitch classes in the chords and bass lanes change, to the 16th (D37), so two chords a bar or a change pushed an 8th early each get their own stretch; silence between stabs isn't a change, so the chord rings on; typed chord edges and bar lines are cuts too. In each stretch, each pitch class is weighted by how long it sounds (lead lanes count 0.6, a short note off the beat 0.3 more, except in chords lanes, where that's a stab), and counts when it reaches 0.25 of a beat. The counted notes are read as chords; if none holds them all, the weakest is set aside as a non-chord tone. Chords typed in a chords lane are base chords: where what sounds fits inside one, it goes first (C E G A under a typed C6 reads C6, not Am7), and a slash bass is shown only when a bass lane plays it, for any reading. A melody alone (no chords or bass) is read a bar at a time, so D F A reads Dm. Neighbouring stretches with the same top reading merge into one span, and a stretch with no reading whose notes fit the chord beside it (under the same typed chord) joins it. Each span also carries the typed chord under it, if any. |
| `harmony.test.ts` | S1's C E G B alone and over an A bass, the P3 table (held B♭ makes C7, a passing B♭ doesn't), spans splitting at a chord change, a short bass repeating under a longer chords pattern, non-chord tones set aside, muted lanes and drums ignored, no gaps, and base chords (C6 over Am7, Am9 over Cmaj7, no slash for an inverted voicing, the plain reading winning when the lead goes outside the typed chord), a melody-only bar read as a whole, no slash bass without a bass lane, a chord ringing on through silence, and harmonic rhythm: two chords a bar, a chord a beat, a change pushed an 8th early, syncopated stabs with gaps, one chord under a walking melody. |
| `fit.ts` | How a note fits the chord around it (FR-A6): chord tone, colour tone (a tension that sits well, like a 9th, an 11th on minor, a ♯11 on major, altered tones on dominants) or clash (like an 11th over a major third). Notes are measured against the chord typed over them where there is one (a held melody note would otherwise always count as part of the chord), else against the most likely reading. Gives every note in a lane its fit; a pattern shorter than the song plays under several chords, and the worst fit counts. |
| `apply.ts` | Editing through the analysed chords lane (D17, FR-A4, FR-A5): chosen chords lanes take the chord (re-voiced over the span, mapped into a shorter pattern); other chosen lanes keep their pitches (01) and their clashing notes are returned. Also the "nearest chord tone" fix, which prefers the tone below on a tie. |
| `fit.test.ts` | Fit categories, S9's E clashing with Fm7, the typed chord taking precedence over the reading (S7's F over Em7), worst fit across repeats, the S9 edit (chords re-voiced, the lead's E marked, the bass untouched), nearest chord tone. |

**Engine: generators** (`src/engine/generators/`, M3)

| File | What it does |
|---|---|
| `random.ts` | Seeded randomness for re-rolls (Mulberry32): a roll can be reproduced from its seed, which the tests use, while the app passes a fresh seed on every press. Also picking one item and sampling several. |
| `rhythm.ts` | Rhythms as 16th steps. Parses the lens's step strings (`x` a hit, `X` accented, `-` holds, `.` a rest), repeats a bar over a pattern, spreads N hits evenly over M steps (R3, Euclidean: 3 over 8 is `x..x..x.`), and builds onsets against another lane's hits (R10): double (the same steps), sparser (about half, strongest steps kept), fill gaps (as many hits on free 8ths) and answer (an 8th after each hit, or a dotted 8th when that's taken, a few dropped). Each hit lasts until the next, capped, and when filling or answering it stops before the other lane's next hit. |
| `generate.ts` | Lanes that play (FR-T1–T5). A re-roll changes the notes directly (F9) and keeps locked notes. **Drums:** each row picks one of the bars the lens allows it, now and then nudged by one hit; a row with one choice is an anchor (the backbeat, four on the floor) and never moves (F6); locked rows and rows the lens doesn't know stay. **Chords:** a new rhythm from the lens, against another lane, or spread; each stab takes the pitches of the nearest earlier stab in its chord span (P2), so shaped voicings survive; an empty span gets the lens voicing; a lane with no chords plays a placeholder chord (the key's tonic as a 7th chord, else Cm7, S4). **Bass:** the same rhythm sources, on the roots (or slash bass) of the effective harmony without the bass lane itself, in C2–B2. **Skeleton** (M9): one long note per chord run (bars with the same chord merge); a lead gets the chord's most defining tone (the 3rd, or the 4th or 2nd standing in, then the 7th or 6th), each led from the one before inside the lead register; a bass gets the roots. A lead's re-roll is a skeleton variation that sometimes takes the 7th. **Redo a span** (FR-A5): a bass keeps its rhythm and moves to the new root; a lead gets one guide tone of the new chord. |
| `generators.test.ts` | Step strings, 3 over 8 (S10), the four build-against modes, drum anchors over 20 seeds (S4's snare stays on 2 and 4), locked rows and hits kept, rolls reproducible from a seed, chords re-rolls keeping each span's pitches and spans, the placeholder chord, chords doubling the drums, a locked stab kept, bass on the roots (S1 step 6), 3 over 8 on F (S10 step 3), bass filling the stabs' gaps and stopping before the next stab, the S9 skeleton E C♯ F B, bass roots, merged runs, guide tones, and redoing a span for a lead and a bass. |

**Engine: voicing** (`src/engine/voicing/`)

| File | What it does |
|---|---|
| `voicing.ts` | Turns a chord into notes (P5). It keeps the tones that matter most for the texture's note count (3rd and 7th last, the 5th first, the root first of all in rootless textures), lists close-position stacks in the texture's range, and picks the one that moves least from the previous chord. A slash bass goes underneath. Also the other way in, for re-voicing (D35): the tones for a given note count (doubling the most important when there are more notes than tones), the chord tones near a pitch, and a close-position stack built down from a chosen top note. |
| `voicing.test.ts` | Am9 in deep house as C E G B (S1), Cmaj7 in three notes as C E B (H8), range limits, voice leading, slash bass. |

**Engine: model** (`src/engine/model/`)

| File | What it does |
|---|---|
| `types.ts` | The song model: `Song`, `Lane` (with its function, fixed once created, D15 and D26, and a mute switch, D27), `Pattern` (with its own length of 1, 2 or 4 bars, D28, and the drum rows locked for re-rolls), `Note` (optionally locked for re-rolls, FR-T2), `ChordSpan` and `ChordRef`. All plain JSON-safe data. Notes are the only truth; chord spans are markers over them (P2). Also the length helpers: a pattern's length in ticks, and the song's cycle, which is its longest pattern. |
| `time.ts` | Musical time in ticks (96 per quarter, 24 per 16th step), pattern lengths of 1, 2 or 4 bars (D19, D28), snapping and "bar.beat" formatting. |
| `registers.ts` | Each lane function's home register (chords around C3–C6, bass around E1–G3, and so on) and the preview sounds that suit it. A register is a home, not a limit: it decides where the piano roll opens, and how many octaves pasted notes move when they go into a lane with a different function. |
| `ids.ts` | Short random ids for model objects. |
| `song.ts` | Creates songs (named, "Untitled" by default) and lanes. A new lane gets a name from its function, a free MIDI channel, the lens's preview sound, a pattern as long as the song's longest (4 bars in an empty song), and for drums the lens's starting pattern (Flow 1). |
| `notes.ts` | Editing notes: add, delete, move, resize, find a whole stab from one note (D22), toggle drum hits and accents, lock and unlock notes and drum rows for re-rolls (FR-T2), set a pattern's length (notes past it are kept, silent and hidden, and come back when it grows), double a pattern by repeating its notes and chord spans into the new half (D33), and copy and paste (positions relative to the block, notes past the pattern's end left out, and moved by octaves into the target's register when the lane functions differ). Each function returns a new lane, so the old one can be kept for undo. |
| `chords.ts` | Entering a chord over a span (P2). Over notes already there (D35), each stab keeps its onset, its number of notes, and each note's length, velocity and id; the top note becomes the chord tone nearest the old top, moving the same way as before from the previous stab's top where a tone allows, and the rest is stacked closely below. An empty span gets one held chord from the lens, led from what came before (D38: no automatic rhythm). Overlapping spans are trimmed or split, and notes ringing in from before are cut. Also clears spans and converts between `Chord` and the stored `ChordRef`. |
| `serialize.ts` | Saving songs as JSON and loading them, with a structure check that refuses damaged data. Older saves are upgraded: version 1's song-wide loop length becomes each pattern's length, version 2 songs get the name "Untitled", and lanes saved before mute existed load unmuted. |
| `model.test.ts` | Lane creation (a new lane as long as the longest pattern), doubling a pattern, chord entry over existing stabs (note counts, top-line contour, top kept close, ids kept, slash bass), the version 1 upgrade, chord entry (keeping rhythm, splitting spans), stabs, drum hits, copy and paste (including chords into bass), saving. |

**Engine: lenses** (`src/engine/lenses/`)

| File | What it does |
|---|---|
| `lenses.ts` | The lenses as data (P6): deep house, house, techno, breakbeat, and old and modern jazz. Each lens gives a chord texture (note count, rootless or not, range), a preview sound per lane function, a groove (per drum row, the one-bar patterns it may play; the first is the starting pattern, and a row with one choice is an anchor), stab or comping rhythms and bass rhythms as step strings for re-rolls, and the longest stab when a rhythm is built against another lane. |
| `drums.ts` | The drum rows (kick, rim, snare, clap, closed and open hat, ride) with their General MIDI notes, plus the normal and accent velocities. |

**Engine: playback** (`src/engine/playback/`)

| File | What it does |
|---|---|
| `events.ts` | Works out which notes fall in a window of time, with each lane looping at its own pattern length, muted lanes left out, and applying song-wide swing (D18) to notes exactly on the offbeat. Window edges are fractional ticks, so it takes every pass a window touches (an earlier version skipped the first step of a pass whenever a window ended less than a tick after the loop end). Pure, so all timing logic is tested without audio. |
| `events.test.ts` | Windows, loop wrap, the first step with fractional window edges, every note exactly once over many small windows, lanes of different lengths looping independently, shortened patterns, notes cut at the pattern end, muted lanes, swing on 16ths and 8ths. |

**State** (`src/state/`)

| File | What it does |
|---|---|
| `store.ts` | The Zustand store: the open song and its id in the library, focused lane, selection (notes, a chord-strip span, or a span of the analysed chords lane), undo history, clashes waiting for a choice after an edit through the analysed lane, whether notes are coloured by fit, whether Analysis is shown (off by default, remembered in the browser), which lanes have their rhythm tools open, each pitched lane's rhythm source, and each lane's recent rolls. Re-roll tries a few seeds until the result differs from what's there and from the recent rolls; it's one undo step and adds a roll. Going back to a roll and making a skeleton are undoable edits too. Every lane edit goes through `changeLane`, which records it for that lane's undo. Song-wide settings (name included) and mute sit outside lane history. Loading another song clears focus, selection and undo history. A vanilla store, so the audio transport can read it without React. |
| `rolls.ts` | Each lane's last 8 rolls (FR-T3), for the session only, like undo. |
| `history.ts` | Undo and redo per lane (F17). Each lane has its own past and future, so undoing in the drums never takes back a chord. |
| `clipboard.ts` | Copy, cut and paste of notes, across lanes. Paste goes to the step under the mouse in the focused lane's editor, otherwise straight after the copied block. Repeated pastes keep going, so Ctrl+V several times fills the pattern. |
| `persist.ts` | Automatic saving of the open song into its library slot shortly after every change, and right away when switching songs or leaving the page. On start it reopens the last song, brings in the single song saved before the library existed, or makes a new one. A song that can't be read is never overwritten. Tracks whether the last save worked, for the "Not saved" warning. |
| `library.ts` | The song library (D34): one stored entry per song plus an index of names, dates, lens and lane count, and the id of the open song. Behind a small key-value interface, so it can move from local storage to IndexedDB later. Every storage access is guarded: reads fall back to nothing, writes report failure. |
| `songs.ts` | The song menu's actions: new, open, duplicate, delete, save to file (a download, as Firefox has no save-to-file API) and load from file (added as a new song, never overwriting; a non-song file is refused with a message). Each switch writes the pending autosave first. |
| `library.test.ts` | The library over an in-memory storage (including full and missing storage, and ordering of saves in the same millisecond), and the song actions: bringing in the old single save, reopening the last song, new and open again, never overwriting an unreadable song, duplicate and delete, loading files, safe file names. |
| `harmony.ts` (state) | Computes the song's effective harmony once per song version and shares it with the analysed chords lane and the note colours. |
| `store.test.ts` | S8's undo case (drums undo leaves the chords alone), muting without touching history, tempo limits, and a lens change that changes no notes. |

**Audio** (`src/audio/`)

| File | What it does |
|---|---|
| `context.ts` | The shared Web Audio context, created on first play, with a master gain and a gentle compressor. |
| `sounds.ts` | The browser preview sounds (D23): keys, stab, pad, pluck and bass as small synth voices, plus a synthesised drum kit (kick, rim, snare, clap, hats, ride). |
| `audition.ts` | Hearing notes as you place them (D32): a short preview of one or more pitches on a lane's sound, through the browser sounds or the lane's MIDI channel, whether or not the loop plays, and also in muted lanes, since you're editing them. |
| `midi.ts` | Web MIDI out. Access is requested only when you choose "Connect MIDI…" (D21), and an OP-XY is picked automatically if it's found. Sends timestamped notes per lane channel, and all-notes-off on stop. While a MIDI output is chosen, the browser sounds stay silent, so nothing is doubled. |
| `transport.ts` | Play, stop and the loop clock. Every 25 ms it schedules the next 120 ms of events, reading the song fresh each time, so edits are heard while it plays. Re-anchors on tempo changes so the loop doesn't jump. Exposes the play position in ticks since play started; each editor wraps it to what it shows. |

**UI** (`src/ui/`, plus `src/App.tsx` and `src/main.tsx`)

| File | What it does |
|---|---|
| `main.tsx` | Opens the last song from the library, creates the store, starts autosave and renders the app. |
| `App.tsx` | The page: top bar, Lanes view, action bar, keyboard shortcuts. |
| `TopBar.tsx` | One row: play, the song menu, the Lanes/Scenes switch and the Analysis switch (D37) on the left, the song's settings as labelled fields in the middle (tempo, swing and its grid, key, lens; no loop length, which is per pattern, D28), and the sound output on the right. |
| `LanesView.tsx` | The analysed chords row (when Analysis is on), one row per lane, and "+ Add lane". The focused lane shows its editor; the others show a thin strip. |
| `LaneHeader.tsx` | A lane's name, renamed by double-clicking. The function is shown only when the name doesn't already say it, and can't be changed (D26). A mute button is always visible (D27). Remove is a small, separate button in the top right, red on hover, because it's destructive. When focused, also the pattern length (1, 2 or 4 bars, undoable) with ×2 beside it to double the pattern and repeat its contents (D33), the sound (only those that suit the function), MIDI channel, undo and redo for this lane, and a **▸ Rhythm** button, closed by default, that opens what the lane plays (`PlayControls.tsx`, D37). |
| `PlayControls.tsx` | What the focused lane plays (M3), in its header: for chords and bass, the rhythm source (lens, against another lane with double, sparser, fill gaps or answer, or spread as N hits over M steps); Skeleton for lead and bass; Re-roll (R); the recent rolls as numbered chips, the current one highlighted, click to go back; a note when a chords lane plays a placeholder chord; for drums, how to lock. |
| `otherHits.ts` | Where the other unmuted lanes hit, in steps, with the lane being built against picked out (FR-T4). |
| `AddLane.tsx` | "+ Add lane", which opens the four function choices when clicked. |
| `ChordStrip.tsx` | The row of beat cells above a chords lane, with chord spans as labelled blocks. Drag across beats, or click a chord, to select a span for the action bar. Past a shorter pattern's end the chords repeat faintly and can't be selected. |
| `PianoRoll.tsx` | The note editor for chords, bass and lead lanes. It covers the whole piano range, so no note is ever out of sight, with black-key rows darker than white-key rows, like a keyboard, and opens on the notes or on the function's home register. Click a note to select it (Shift adds), double-click to select its whole stab (D22), drag to move, drag the right edge to resize. Drag on empty space draws a selection rectangle, and a plain click there adds a note. Adding or clicking a note plays it, and dragging notes to another pitch plays them there (D32). Right-click deletes; sweeping with the right button held deletes several. Each gesture is one undo step. Colours notes by how they fit the harmony (chord tone in the accent colour, colour tone teal, clash red) when colours are on, outlines notes marked as clashes; while the rhythm tools are open, also outlines locked notes and shows the other unmuted lanes' note starts faintly above the roll, with the lane it's built against in the accent colour (FR-T4, P2); scrolls to notes that appear out of view, and tells the clipboard where the mouse is. When the pattern is shorter than the song's longest, the bars after it are shaded behind an accent line and show the notes repeating faintly; editing happens in the first pass only. |
| `DrumGrid.tsx` | The step grid for drums lanes, with row labels in the shared gutter. Click toggles a hit, Shift-click toggles its accent, While the lane's rhythm tools are open, Alt-click locks a hit for re-rolls, each row label has a padlock that locks the whole row (S4), and the other lanes' hits show faintly above the rows (FR-T4). A new hit plays. Cells are labelled buttons, so tests can click them. Steps past a shorter pattern's end show its repeat faintly and are disabled. |
| `LaneStrip.tsx` | The thin view of an unfocused lane: its notes in miniature, with bar lines and the playhead, and a shorter pattern's repeats drawn faintly. Notes are coloured by fit when colours are on. Click to focus. |
| `ActionBar.tsx` | Appears at the bottom when something is selected. For a span: the chord input (Flow 2) and Clear; an entered chord plays its new voicing. For notes: Delete, and Lock or Unlock for re-rolls (L) while the lane's rhythm tools are open. For a span of the analysed chords lane and for clashes: see `AnalysisActions.tsx`. Clashes waiting for a choice take priority. |
| `AnalysedLane.tsx` | The analysed chords lane (D17): one block per span with the most likely reading and up to two alternatives, the playhead, and the Colours switch in its header (FR-A6). Click a block to edit it through the action bar. |
| `AnalysisActions.tsx` | Flow 4 in the action bar: type a chord for an analysed span and tick the lanes it reaches (chords and lead ticked by default, bass not, since the bass usually decides the chord), then Apply. Afterwards, any clashes: "Nearest chord tone", "Keep", and "Redo bar N" (a bass moves to the new root, a lead gets one guide tone of the new chord). |
| `useKeyboard.ts` | Shortcuts for visible buttons: Space to play, Delete, Escape, Ctrl+Z / Ctrl+Shift+Z for undo and redo in the focused lane, Ctrl+C / X / V for copy, cut and paste, Ctrl+A to select all notes in the lane, L to lock or unlock selected notes and R to re-roll (only while the lane's rhythm tools are open), Ctrl+S to save to a file and Ctrl+O to open a song (these two also while typing, so the browser's own dialogs never appear). |
| `SongMenu.tsx` | The song's name (click to rename) and the ▾ menu: New song, Open…, Duplicate, Save to file…, Load from file… (through a hidden file input). Shows "Not saved" when the browser won't store the song, and an error when a file isn't a song. Stops playback before switching songs. |
| `OpenDialog.tsx` | The Open list: songs most recently edited first, with lens, lane count and when edited, the open one marked. Click to open, × to delete after a confirm. |
| `songList.ts` | Whether the Open list is showing, shared by the song menu and the keyboard shortcut. |
| `grid.ts` | Shared editor geometry, so every lane lines up: tick and pixel conversion, a width-measuring hook, the cycle every editor spans (the longest pattern), the offsets of a shorter pattern's repeats, and the playhead hook. |
| `styles.css` | App-wide colours and layout: top bar, lane rows, the shared editor gutter, action bar. |
| `editors.css` | Piano roll and chord strip styles. |
| `drums.css` | Drum grid and lane strip styles. |

**Tests and tooling** (repo root and `e2e/`)

| File | What it does |
|---|---|
| `e2e/steps.ts` | Saves a numbered screenshot per scenario step to `e2e/screenshots/<scenario>/` (D25), emptying the folder when the test starts so only the latest run is there. |
| `e2e/helpers.ts` | Shared scenario steps done with the mouse: a fresh start, adding and focusing lanes, entering a chord over beats in the chord strip, clicking a note in at a pitch and dragging it to a length. Switching Analysis on and opening a lane's rhythm tools. Also reading back the roll's onsets and pitches (from data attributes on each note) and the drum grid's hits per row. |
| `e2e/s4-groove-first.spec.ts` | S4 steps 1, 3, 4, 7: breakbeat drums over 2 bars, four re-rolls that change the groove while the snare stays on 2 and 4, the snare and hat rows locked plus one kick (Alt-click) surviving three more rolls, and a chords lane answering the drums with a placeholder chord, never landing on a drum hit. |
| `e2e/s8-changing-your-mind.spec.ts` | S8 steps 1, 3, 4: a house loop with D♭7 typed in bar 4, six drum rolls, roll 2 brought back from the chips, and Ctrl+Z in the drums going back to roll 6 while D♭7 stays. |
| `e2e/s3-melody-first.spec.ts` | S3 as far as M2 goes: the melody entered by hand, read as Dm in bar 1 with no chords at all, and coloured, with the lone C♯ uncoloured. |
| `e2e/s7-lead-over-chords.spec.ts` | S7 steps 1, 2, 6, 7 with one pattern per lane: Am Am F G and techno drums; a held F making G7; the F clashing with Em7, then moved to a chord tone through the analysed chords lane for the lead only. |
| `e2e/s10-techno-one-chord.spec.ts` | S10 steps 1–3: drums, bass and a stab lane from the techno lens, one Fm7 for 4 bars, one chord in the analysed lane, and the bass spread as 3 hits over 8 steps, all on F. |
| `e2e/s9-old-jazz.spec.ts` | S9 steps 1, 2, 4, 5: C6, A7, Dm7, G7 entered as held blocks and read back by the analysed chords lane; a skeleton for the lead (E C♯ F B, one per bar); bar 3's F replaced by hand with G E F (step 3's enclosure); A7 swapped for E♭7 with the C♯ still fitting (step 4); bar 3 set to Fm7 through the analysed lane for chords and lead; the lead's E marked as a clash and moved to E♭, then instead bar 3 redone (one A♭); colours switched off. |
| `e2e/s13-start-over.spec.ts` | S13: rename the song, add a lane, New song, open the first one again from the list (Ctrl+O), save to a file and load it back as a new song, a non-song file refused, the open song surviving a reload, and deleting a song. |
| `e2e/s1-deep-house.spec.ts` | S1 steps 1–3 and 6: lens, a drums lane with the lens pattern set to 2 bars in its header, a chords lane, Am9 entered as four held notes (C E G B). Placing a drum hit and entering the chord each start a sound (counted by wrapping the audio context). Then note editing: select one note, right-click delete, drag-select, copy and paste. Then undo and redo in that lane, muting the drums, the song surviving a reload, the chords shortened to 1 bar repeating faintly, ×2 doubling them back to 2 bars with Am9 twice, step 3: three re-rolls in the rhythm tools keeping the pitches, roll 1 picked again, and the first stab of bar 2 dragged a 16th late; step 6: a bass lane built against the stabs, filling the gaps on A and stopping before each stab, making the stab read firmly as Am9, and Gm9 entered over a 3-note and a 4-note stab, keeping both counts. |
| `vite.config.ts` | Vite and Vitest settings. The dev server is on port 5310. |
| `playwright.config.ts` | Runs the scenario tests in Firefox against the dev server. |

---

## Milestones

Each one ends with something you can open and use. Order follows risk: the analysis engine (V3) is
the riskiest, so it comes right after the basics.

| # | Milestone | What you can do at the end | Requirements | Validates |
|---|---|---|---|---|
| M0 | Foundations | Open the app, see the empty Lanes view, hear a test chord | Scaffold, theory core | – |
| M1 | Lanes and notes | Add lanes, type chords, edit notes, loop it, hear it in the browser and on the OP-XY, nothing lost on reload | FR-L1–L3, L5–L7, E1–E6, S1–S3, H1–H2 | – |
| M2 | Analysis | See the analysed chords lane react to a bass note, edit it, resolve clashes | FR-A1–A6 | V3 |
| M3 | Lanes that play | A stab lane and a drum lane sound like the lens. Re-roll, locks, building against another lane, skeleton | FR-T1–T5 | V1 |
| *Paused* | *M4 and later wait for the redesign (D39); a proposed new order is below* | | | |
| M4 | Moves | Select a chord, browse moves, hear the ghost, keep or discard, ask why | FR-M1–M6, M11, X1–X3 | V2, V5 |
| M5 | Patterns and scenes | Clone and elaborate, build scenes, switch while playing | FR-P1–P3 | V4 |
| M6 | Core | Printing, capture, planner extensions and the rest of Core | Core rows | – |

**Two quick measurements** go alongside M0, as throwaway scripts outside the app (02, part 3):

1. Firefox Web MIDI: does access work, and how tight is the timing when the OP-XY records at quantise 0?
2. Can MIDI select the OP-XY's track or pattern remotely?

These need you and the device, so I'll write the scripts and you run them.

---

### Proposed order after the redesign (not approved yet)

From [the redesign](03-design-problems.md#redesign-after-m3-proposal-d39). Clones come before moves,
and every milestone ends with a listening list you judge by ear.

| # | Milestone | What you can do at the end |
|---|---|---|
| M3b | Rework | Select something and press Ideas: named rhythm options, previewed in the loop, kept with one click. The rhythm tools and the analysed chords lane go; the chord strip shows markers where the music sounds different from what you typed, with "why" and an override. The reading test set passes. Rarely used lane settings move into a ⋯ menu. One genre's rhythms are checked by ear |
| M4 | Patterns and clones | Clone a pattern and elaborate the clone with Ideas; switch patterns; scenes |
| M5 | Moves | Moves as families in the Ideas panel, previewed; ask why |
| M6 | Core | Printing, capture, planner extensions and the rest of Core |

## Scenario tests

Every scenario in 04 becomes a Playwright test with a screenshot per step (D25). A milestone is
done only when the scenario tests listed for it are added or extended, and pass. When a test can't
cover a step yet, it stops before it; the next milestone extends it. The full table, with the
reasons per step, is in [04, Automated tests](04-scenarios.md#automated-tests).

| Milestone | Scenario tests to add or extend |
|---|---|
| M1 (done) | S1 steps 1–2. S13 in full. Possible but not built yet: S8 steps 1 and 4, S12 step 1 |
| M2 (done) | S9 steps 1, 4, 5. S1 readings in step 2, and step 6 with the bass entered by hand. S3 with the melody entered by hand, the reading and the colours. S7 steps 1, 2, 6, 7 with one pattern per lane. S10 steps 1–2 |
| M3 (done) | S1 steps 3 and 6. S4 steps 1, 3, 4, 7. S8 steps 1, 3, 4 (D♭7 typed). S9 comping in step 1, and step 2 (skeleton), plus redoing a span in step 5. S10 step 3 |
| M4 | S1 steps 4–5. S2 as a 4-bar version. S4 steps 5–6. S8 step 2. S9 in full. S11 steps 3–4 with the chord typed |
| M5 | S7 steps 3, 5, 8. S8 in full. S12 step 4 |
| M6 | S1, S3, S7, S10, S11 and S12 in full. S4, S5 and S6 as far as they go |
| Not within M0–M6 | S2 in full (long passages, walking bass), S4 step 2 (tension curve), S5 pads, S6 in full (long passages, the device's scale) |

The detour planner (FR-T6) is Proto but isn't in a milestone yet. The table assumes it comes with
the moves in M4.

**The device in tests:** steps that send to the OP-XY use a mocked MIDI output that records every
message; steps that play into the app (capture, clock) use a mocked MIDI input. Steps that need
ears on the real device are left out.

**Looking at the screenshots:** run `pnpm e2e`, then open
`e2e/screenshots/<scenario>/NN-step.png`, numbered in step order (for example
`e2e/screenshots/s9-old-jazz/04-clash-marked.png`). They're rewritten on every run and not
committed.

---

## Status

**Paused for a redesign (D39), design only.** After M3 you weren't happy with the direction. The
proposal is in [03](03-design-problems.md#redesign-after-m3-proposal-d39), waiting for your review.
Nothing below changes until then.

**M0 is done,** apart from the two OP-XY measurements.

**M1 is built and needs your try-out.** You can:

- add chords, bass, lead and drums lanes
- type chords over a span and get voicings from the lens
- edit notes in a piano roll, and drum hits in a step grid
- give each lane its own pattern length (1, 2 or 4 bars) and mute lanes
- play the loop through the browser sounds or over MIDI
- undo per lane
- reload without losing anything
- start new songs, open, duplicate, rename and delete them, and save and load song files

**M2 is built and needs your try-out.** You can:

- see the analysed chords lane read what all lanes add up to, with alternatives, per span
- see a chord you typed read back as typed, with the other reading as an alternative (S1: Am9, or Cmaj7)
- click a span of the analysed lane, type a chord and choose which lanes it reaches (Flow 4)
- after that, resolve marked clashes: nearest chord tone, keep, or redo the span
- see notes coloured by fit (chord tone, colour tone, clash), and switch colours off
- change the chord over stabs that are already there, keeping their note counts and top line (D35)

M2's scenario tests are all in (see Scenario tests above).

**M3 is built and needs your try-out.** You can:

- re-roll any lane (button or R): drums get a new groove from the lens with the backbeat kept, chords and bass a new rhythm on the same chords, a lead a skeleton variation
- go back to any of the last 8 rolls with the numbered chips, or undo a roll
- lock drum rows (padlock), single hits (Alt-click) and notes (Lock, or L) so re-rolls keep them
- build a chords or bass rhythm against another lane: double, sparser, fill gaps or answer, with that lane's hits shown above the editor
- spread a rhythm as N hits over M steps (R3)
- ask for a skeleton: one guide tone per chord for a lead, roots for a bass
- redo a span after an edit through the analysed chords lane

M3's scenario tests are all in.

**After your M3 try-out (D37, D38):** the rhythm tools are behind a ▸ Rhythm button in each lane header and the analysis behind an Analysis switch in the top bar, both off by default. The analysis now follows chord changes to the 16th instead of reading one chord per beat. A typed chord is a held block again.

Unit tests (144) and the S1, S3, S4, S7, S8, S9, S10 and S13 scenario tests pass. Not tested yet: MIDI out to the real OP-XY, and how
the preview sounds feel.

**Known rough edges:**

- Readings list chords that add tones nobody plays, such as D♭9 for D♭ F A♭ C♭. They should rank lower or drop out.
- **The chord analysis still feels clunky in use** (your try-outs of M2 and M3), and doesn't add much yet. It's now hidden by default. The one-chord-per-beat bug you found is fixed; the rest is to revisit.
- Some readings are odd when a held melody note joins a thin voicing: S7's 3-note Em7 stab (E G D) with the lead's F reads Dm11. The colours still show the F as a clash against the typed Em7.
- Which notes count in the analysis uses fixed weights (lead 0.6, passing notes 0.3, threshold 0.25 of a beat). There's no way to override it yet (FR-A9, Later).
- **The rhythm tools feel unintuitive, and their results neither good nor predictable** (your M3 try-out). Hidden by default for now; the direction is open.
- Rolls and rhythm sources are kept for the session only, like undo.
- Re-rolls cover whole patterns. Re-rolling only a selected span, and rolls for drums built against another lane, aren't there yet.
- The lens vocabularies (grooves, stab, comping and bass rhythms) are a first guess per genre, small and untested by ear.
- Shortening a pattern hides notes beyond it without deleting them. They come back when the pattern gets longer again.
- Song-wide settings (tempo, swing, key, lens) and mute aren't undoable. Only lane edits are.

## Working agreements for code

- **One milestone at a time,** and you try each one before the next starts.
- **Tests first for the engine.** Every theory rule gets a test with the example from the docs.
- **Scenario tests grow with the app.** Each step of a scenario becomes testable once its
  features exist.
- **Commits stay small** and say what changed. The input log keeps getting your words and the
  commit hash for each turn.
