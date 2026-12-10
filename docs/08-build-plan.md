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

`generators/` and `moves/` don't exist yet. They arrive in M3 and M4.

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

**Engine: voicing** (`src/engine/voicing/`)

| File | What it does |
|---|---|
| `voicing.ts` | Turns a chord into notes (P5). It keeps the tones that matter most for the texture's note count (3rd and 7th last, the 5th first, the root first of all in rootless textures), lists close-position stacks in the texture's range, and picks the one that moves least from the previous chord. A slash bass goes underneath. |
| `voicing.test.ts` | Am9 in deep house as C E G B (S1), Cmaj7 in three notes as C E B (H8), range limits, voice leading, slash bass. |

**Engine: model** (`src/engine/model/`)

| File | What it does |
|---|---|
| `types.ts` | The song model: `Song`, `Lane` (with its function, fixed once created, D15 and D26, and a mute switch, D27), `Pattern` (with its own length of 1, 2 or 4 bars, D28), `Note`, `ChordSpan` and `ChordRef`. All plain JSON-safe data. Notes are the only truth; chord spans are markers over them (P2). Also the length helpers: a pattern's length in ticks, and the song's cycle, which is its longest pattern. |
| `time.ts` | Musical time in ticks (96 per quarter, 24 per 16th step), pattern lengths of 1, 2 or 4 bars (D19, D28), snapping and "bar.beat" formatting. |
| `registers.ts` | Each lane function's home register (chords around C3–C6, bass around E1–G3, and so on) and the preview sounds that suit it. A register is a home, not a limit: it decides where the piano roll opens, and how many octaves pasted notes move when they go into a lane with a different function. |
| `ids.ts` | Short random ids for model objects. |
| `song.ts` | Creates songs (named, "Untitled" by default) and lanes. A new lane gets a name from its function, a free MIDI channel, the lens's preview sound, a pattern as long as the song's longest (4 bars in an empty song), and for drums the lens's starting pattern (Flow 1). |
| `notes.ts` | Editing notes: add, delete, move, resize, find a whole stab from one note (D22), toggle drum hits and accents, set a pattern's length (notes past it are kept, silent and hidden, and come back when it grows), double a pattern by repeating its notes and chord spans into the new half (D33), and copy and paste (positions relative to the block, notes past the pattern's end left out, and moved by octaves into the target's register when the lane functions differ). Each function returns a new lane, so the old one can be kept for undo. |
| `chords.ts` | Entering a chord over a span (P2). It re-voices the notes that were there and keeps their timing, or adds one held chord to an empty span. Overlapping spans are trimmed or split, and notes ringing in from before are cut. Also clears spans and converts between `Chord` and the stored `ChordRef`. |
| `serialize.ts` | Saving songs as JSON and loading them, with a structure check that refuses damaged data. Older saves are upgraded: version 1's song-wide loop length becomes each pattern's length, version 2 songs get the name "Untitled", and lanes saved before mute existed load unmuted. |
| `model.test.ts` | Lane creation (a new lane as long as the longest pattern), doubling a pattern, the version 1 upgrade, chord entry (keeping rhythm, splitting spans), stabs, drum hits, copy and paste (including chords into bass), saving. |

**Engine: lenses** (`src/engine/lenses/`)

| File | What it does |
|---|---|
| `lenses.ts` | The lenses as data (P6): deep house, house, techno, breakbeat, and old and modern jazz. In M1 each lens gives a chord texture (note count, rootless or not, range), a preview sound per lane function and a one-bar starting drum pattern. |
| `drums.ts` | The drum rows (kick, rim, snare, clap, closed and open hat, ride) with their General MIDI notes, plus the normal and accent velocities. |

**Engine: playback** (`src/engine/playback/`)

| File | What it does |
|---|---|
| `events.ts` | Works out which notes fall in a window of time, with each lane looping at its own pattern length, muted lanes left out, and applying song-wide swing (D18) to notes exactly on the offbeat. Window edges are fractional ticks, so it takes every pass a window touches (an earlier version skipped the first step of a pass whenever a window ended less than a tick after the loop end). Pure, so all timing logic is tested without audio. |
| `events.test.ts` | Windows, loop wrap, the first step with fractional window edges, every note exactly once over many small windows, lanes of different lengths looping independently, shortened patterns, notes cut at the pattern end, muted lanes, swing on 16ths and 8ths. |

**State** (`src/state/`)

| File | What it does |
|---|---|
| `store.ts` | The Zustand store: the open song and its id in the library, focused lane, selection and undo history. Every lane edit goes through `changeLane`, which records it for that lane's undo. Song-wide settings (name included) and mute sit outside lane history. Loading another song clears focus, selection and undo history. A vanilla store, so the audio transport can read it without React. |
| `history.ts` | Undo and redo per lane (F17). Each lane has its own past and future, so undoing in the drums never takes back a chord. |
| `clipboard.ts` | Copy, cut and paste of notes, across lanes. Paste goes to the step under the mouse in the focused lane's editor, otherwise straight after the copied block. Repeated pastes keep going, so Ctrl+V several times fills the pattern. |
| `persist.ts` | Automatic saving of the open song into its library slot shortly after every change, and right away when switching songs or leaving the page. On start it reopens the last song, brings in the single song saved before the library existed, or makes a new one. A song that can't be read is never overwritten. Tracks whether the last save worked, for the "Not saved" warning. |
| `library.ts` | The song library (D34): one stored entry per song plus an index of names, dates, lens and lane count, and the id of the open song. Behind a small key-value interface, so it can move from local storage to IndexedDB later. Every storage access is guarded: reads fall back to nothing, writes report failure. |
| `songs.ts` | The song menu's actions: new, open, duplicate, delete, save to file (a download, as Firefox has no save-to-file API) and load from file (added as a new song, never overwriting; a non-song file is refused with a message). Each switch writes the pending autosave first. |
| `library.test.ts` | The library over an in-memory storage (including full and missing storage, and ordering of saves in the same millisecond), and the song actions: bringing in the old single save, reopening the last song, new and open again, never overwriting an unreadable song, duplicate and delete, loading files, safe file names. |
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
| `TopBar.tsx` | One row: play, the song menu and the Lanes/Scenes switch on the left, the song's settings as labelled fields in the middle (tempo, swing and its grid, key, lens; no loop length, which is per pattern, D28), and the sound output on the right. |
| `LanesView.tsx` | The analysed chords row (a placeholder until M2), one row per lane, and "+ Add lane". The focused lane shows its editor; the others show a thin strip. |
| `LaneHeader.tsx` | A lane's name, renamed by double-clicking. The function is shown only when the name doesn't already say it, and can't be changed (D26). A mute button is always visible (D27). Remove is a small, separate button in the top right, red on hover, because it's destructive. When focused, also the pattern length (1, 2 or 4 bars, undoable) with ×2 beside it to double the pattern and repeat its contents (D33), the sound (only those that suit the function), MIDI channel, and undo and redo for this lane. |
| `AddLane.tsx` | "+ Add lane", which opens the four function choices when clicked. |
| `ChordStrip.tsx` | The row of beat cells above a chords lane, with chord spans as labelled blocks. Drag across beats, or click a chord, to select a span for the action bar. Past a shorter pattern's end the chords repeat faintly and can't be selected. |
| `PianoRoll.tsx` | The note editor for chords, bass and lead lanes. It covers the whole piano range, so no note is ever out of sight, with black-key rows darker than white-key rows, like a keyboard, and opens on the notes or on the function's home register. Click a note to select it (Shift adds), double-click to select its whole stab (D22), drag to move, drag the right edge to resize. Drag on empty space draws a selection rectangle, and a plain click there adds a note. Adding or clicking a note plays it, and dragging notes to another pitch plays them there (D32). Right-click deletes; sweeping with the right button held deletes several. Each gesture is one undo step. Shows the other lanes' note starts faintly (P2), scrolls to notes that appear out of view, and tells the clipboard where the mouse is. When the pattern is shorter than the song's longest, the bars after it are shaded behind an accent line and show the notes repeating faintly; editing happens in the first pass only. |
| `DrumGrid.tsx` | The step grid for drums lanes, with row labels in the shared gutter. Click toggles a hit, Shift-click toggles its accent. A new hit plays. Cells are labelled buttons, so tests can click them. Steps past a shorter pattern's end show its repeat faintly and are disabled. |
| `LaneStrip.tsx` | The thin view of an unfocused lane: its notes in miniature, with bar lines and the playhead, and a shorter pattern's repeats drawn faintly. Click to focus. |
| `ActionBar.tsx` | Appears at the bottom when something is selected. For a span: the chord input (Flow 2) and Clear; an entered chord plays its new voicing. For notes: Delete. |
| `useKeyboard.ts` | Shortcuts for visible buttons: Space to play, Delete, Escape, Ctrl+Z / Ctrl+Shift+Z for undo and redo in the focused lane, Ctrl+C / X / V for copy, cut and paste, Ctrl+A to select all notes in the lane, Ctrl+S to save to a file and Ctrl+O to open a song (these two also while typing, so the browser's own dialogs never appear). |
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
| `e2e/steps.ts` | Saves a numbered screenshot per scenario step to `e2e/screenshots/<scenario>/` (D25). |
| `e2e/s13-start-over.spec.ts` | S13: rename the song, add a lane, New song, open the first one again from the list (Ctrl+O), save to a file and load it back as a new song, a non-song file refused, the open song surviving a reload, and deleting a song. |
| `e2e/s1-deep-house.spec.ts` | S1 as far as M1 goes: lens, a drums lane with the lens pattern set to 2 bars in its header, a chords lane, Am9 entered as four notes. Placing a drum hit and entering the chord each start a sound (counted by wrapping the audio context). Then note editing: select one note, right-click delete, drag-select, copy and paste. Then undo and redo in that lane, muting the drums, the song surviving a reload, the chords shortened to 1 bar repeating faintly, and ×2 doubling them back to 2 bars with Am9 twice. |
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
| M4 | Moves | Select a chord, browse moves, hear the ghost, keep or discard, ask why | FR-M1–M6, M11, X1–X3 | V2, V5 |
| M5 | Patterns and scenes | Clone and elaborate, build scenes, switch while playing | FR-P1–P3 | V4 |
| M6 | Core | Printing, capture, planner extensions and the rest of Core | Core rows | – |

**Two quick measurements** go alongside M0, as throwaway scripts outside the app (02, part 3):

1. Firefox Web MIDI: does access work, and how tight is the timing when the OP-XY records at quantise 0?
2. Can MIDI select the OP-XY's track or pattern remotely?

These need you and the device, so I'll write the scripts and you run them.

---

## Status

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

Unit tests (90) and the S1 and S13 scenario tests pass. Not tested yet: MIDI out to the real OP-XY, and how
the preview sounds feel.

**Known rough edges:**

- Readings list chords that add tones nobody plays, such as D♭9 for D♭ F A♭ C♭. They should rank lower or drop out. For M2.
- Entering a chord over existing notes turns every stab into the full chord. It should keep each stab's note count and the top-note contour (D35, FR-E17). Planned right after M2.
- A chords lane plays entered chords as held blocks. Stab rhythms from the lane's function come in M3 (FR-T1).
- Shortening a pattern hides notes beyond it without deleting them. They come back when the pattern gets longer again.
- Song-wide settings (tempo, swing, key, lens) and mute aren't undoable. Only lane edits are.

## Working agreements for code

- **One milestone at a time,** and you try each one before the next starts.
- **Tests first for the engine.** Every theory rule gets a test with the example from the docs.
- **Scenario tests grow with the app.** Each step of a scenario becomes testable once its
  features exist.
- **Commits stay small** and say what changed. The input log keeps getting your words and the
  commit hash for each turn.
