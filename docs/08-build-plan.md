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
| Saving | Browser storage (localStorage, behind a key-value interface that could move to IndexedDB) | Automatic saving (FR-H2) |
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
    generators/    rhythms as steps: parsing, spreading, building against a lane, variations
    ideas/         what the Ideas panel offers for a selection (D40)
    moves/         the catalogue as data, plus code that applies each move
    lenses/        genre knowledge as data
  audio/           scheduler with lookahead, Web Audio synths, Web MIDI out
  teach/           the explained words and the pages about genres, as data
  state/           the Zustand store, undo for the whole song, saving
  ui/              React components: top bar, lanes, piano roll, panels, scene grid
e2e/               one Playwright test per scenario
```

**The rule:** `engine` never imports from anywhere else. The UI and audio read the engine, never
the other way round. That keeps the hard part testable without a browser.

### Files

Kept up to date as files are added or changed. Tests sit next to the code they test, as
`*.test.ts`.

**Engine: theory** (`src/engine/theory/`)

| File | What it does |
|---|---|
| `pitch.ts` | Pitch classes, MIDI numbers and spelled notes (a letter plus an accidental), so D♭ and C♯ stay different. Parses note names in ASCII or with ♭/♯, formats them, transposes while keeping the letter right (a 7th above D♭ is C♭), and gives a default spelling for a bare pitch class. |
| `chord.ts` | Chord identity (P5): root, quality and optional slash bass. Holds the table of 29 qualities, each with its degrees, accepted suffixes and how it looks after a Roman numeral. Parses symbols like `Am9`, `Em7♭5`, `C6/9` and `C/G`, formats them back, and lists a chord's spelled tones. |
| `key.ts` | Keys (tonic plus major or minor) and Roman numerals as a reading of a chord in a key, like `i9`, `♭II7` or `iiø7`. A numeral is never stored as the chord (D6). |
| `degrees.ts` | Notes counted from another note ("the ♭6 of C"), spelled so you can read them. |
| `theory.test.ts` | Tests for all three, using chords from the docs (S1, S2, P3). |

**Engine: analysis** (`src/engine/analysis/`)

| File | What it does |
|---|---|
| `readings.ts` | Lists the chords a set of sounding notes could be, most likely first, with a short list of named penalties (missing root, bass not the root, missing 3rd or 7th, and so on). The first building block of effective harmony (P3). |
| `readings.test.ts` | The P3 table and both readings of C E G B from S1. |
| `harmony.ts` | Effective harmony (P3, FR-A1, FR-A2): what all sounding lanes add up to, per span. Chords and bass decide the chord, and a melody only colours it. The loop is cut where the chords lanes change, to the 16th. A bass moves under a chord without changing it, unless it settles on another note for half a bar and that makes another chord. Typed chords go first where what sounds fits inside them; one whose notes come in less than a beat early counts from there, also around the end of the loop. A held melody note may add to a chord but never moves its root. With no chords, bass and melody are read together a bar at a time. Where you said "that's not it", your chord replaces the reading you rejected (FR-A9). The file's header lists the nine steps. Partial last repeats (a 3-bar lane in a 4-bar cycle) no longer add notes, typed chords or overrides that start past the cycle (D76); `collect` is exported for its test. |
| `harmony.test.ts` | The steps of the analysis one by one: S1's C E G B alone and over an A bass, held and passing melody notes, muted lanes and drums ignored, base chords, harmonic rhythm, silence between stabs. |
| `examples.test.ts` | The reading test set: about 40 short examples in your genres, each with the reading a musician would give. I wrote those readings, so tell me when one looks wrong. |
| `marks.ts` | What the chord strip says (FR-A3): a mark where a typed chord gets another root, bass or kind from what's around it, and the chords your lanes imply where nothing is typed. Also the one sentence that says why. Added colour and a chord that comes in early get no mark. |
| `clashes.ts` | Notes that clash with the chord under them, moving them to the nearest chord tone, and which lanes clash after you change a chord (FR-A5). |
| `marks.test.ts` | Marks, implied chords, the sentences, "that's not it" and renaming a chord, and clashes after a change. |
| `fit.ts` | How a note fits the chord around it (FR-A6): in the chord, a colour that sits well on it, or a clash. Measured against the chord typed over it where there is one, else the most likely reading. A pattern shorter than the song plays under several chords, and the worst fit counts. Also describes a note in words ("B, 9th"). |
| `fit.test.ts` | Fit categories, S9's E clashing with Fm7, the typed chord taking precedence (S7's F over Em7), worst fit across repeats, notes in words. |

| `roles.ts` | Which key a few chords are in, and what each chord does there: the answer to "Why?" for a chord (FR-X1). Also asks a chord what kind it is, for the moves (`roles.test.ts`). |

**Engine: sound** (`src/engine/sound/`, M7)

| File | What it does |
|---|---|
| `families.ts` | The instrument families (P10, D67): name, the lane roles they suit, a one-line hint, their controls in order (own first, then the shared ones that suit them, some renamed), defaults; filling in and clamping settings; which settings mean rendering again; old sound names as families (`families.test.ts`). |
| `genreSounds.ts` | Each genre's own named sounds per lane role, from the research, with stand-ins marked; what a new lane starts with; whether a lane sounds like one (`genreSounds.test.ts`). |

**Engine: export** (`src/engine/export/`, D58)

| File | What it does |
|---|---|
| `midiFile.ts` | A pattern as a Standard MIDI File: variable-length numbers, track chunks with name, tempo and 4/4, notes cut at the pattern's end and note-offs before note-ons on the same tick, format 0 for one track and 1 for several. Chords, bass and lead as one track; drums as a track per row on C5 (for FL's channel rack), or one kit on General MIDI notes, channel 10. The file name from song, lane and pattern. |
| `midiFile.test.ts` | Reads the files back: notes, tempo, length, cut notes, repeated notes, drums per row and as a kit, file names. |

**Engine: moves** (`src/engine/moves/`, M5): the catalogue. Each move has a plain name, what it needs, and why, when and what to watch out for. The numbers are those in [05](05-move-sample.md).

| File | What it does |
|---|---|
| `chords.ts` | Moves that replace one chord or lead out of it, and ways through empty bars. They only say which chords come where. |
| `colour.ts` | One step richer or plainer, old-fashioned, undecided. |
| `spread.ts` | Fourteen ways to spread the same chord's notes. |
| `place.ts` | The chords of a lane, typed or read, what's around each, and putting others there without losing your rhythm. |
| `melody.ts` | Moves on a melody: between notes, one idea twice, timing, less. Also the scale that fits at a moment. |
| `bass.ts` | Moves on a bass line: into the next chord, movement, length. |
| `drums.ts` | Moves on a beat: played differently, something taken away, one row moved. |
| `why.ts` | The shape of an explanation. |
| `moves.test.ts` | The moves as the scenarios use them, and rules for all of them: nothing outside the selection changes, the rhythm stays, every move has its texts. |

**Engine: generators** (`src/engine/generators/`)

| File | What it does |
|---|---|
| `rhythm.ts` | Rhythms as 16th steps, with nothing random. Parses step strings (the letters are listed above `parseSteps`; `n` is a stab that already plays the next chord), repeats a phrase over a pattern, spreads N hits over M steps (R3), builds hits against another lane (R10: double, fill, answer), and lists close variations with a description of each. |

**Engine: ideas** (`src/engine/ideas/`, M3b): what the Ideas panel offers. Each idea is a whole new version of the lane, worked out from the song as it is now.

| File | What it does |
|---|---|
| `ideas.ts` | The way in: `ideasFor(song, lane, selection)` gives the families for that lane. Also finds the same idea for another selection (D44). Puts fixes for clashes first for bass and lead. Says which half of the panel an idea is in, and which to open with. |
| `types.ts` | What an idea, a family and a selection (scope) are. The cycle comment notes that lengths no longer always divide it. |
| `scope.ts` | Only what you selected changes, in one or several stretches: the notes and hits inside it, and replacing them without touching the rest. A held chord stays for the beats you didn't select. Also which chord an early note belongs to. |
| `build.ts` | Shared pieces: a named rhythm as an idea with its variations ("More like this"), rhythms built against another lane, and leaving out options that sound the same. |
| `pitches.ts` | The chords under a lane without counting the lane itself, and which pitches a bass or lead plays on them. |
| `chords.ts` | Chords to start from in empty bars, stab rhythms that keep your notes, pushes, and simpler versions of what's there. |
| `chordMoves.ts` | The moves on chords as families, for the chords you selected, plus moving a shape and changing the whole loop. The order depends on the genre. |
| `laneMoves.ts` | The moves on a melody, a bass line and a beat as families, for each stretch you selected. |
| `bass.ts` | Roots, the lens's bass lines (each hit names a chord tone), rhythms against other lanes, even spreads. |
| `lead.ts` | Skeletons (one long note per chord), broken chords, and rhythms from other lanes. |
| `drums.ts` | Grooves, single rows, changes at the end and every few bars. Variations leave the lens's anchor rows alone (F6). |
| `ideas.test.ts` | Every idea, in every lens: the same list every time, inside the pattern, nothing outside the selection changed. Then each lane's own rules, such as early stabs playing the next chord and bass notes on tones of their chord. |

**Engine: voicing** (`src/engine/voicing/`)

| File | What it does |
|---|---|
| `voicing.ts` | Turns a chord into notes (P5). It keeps the tones that matter most for the texture's note count (3rd and 7th last, the 5th first, the root first of all in rootless textures), lists close-position stacks in the texture's range, and picks the one that moves least from the previous chord. A slash bass goes underneath. Also the other way in, for re-voicing (D35): the tones for a given note count (doubling the most important when there are more notes than tones), the chord tones near a pitch, and a close-position stack built down from a chosen top note. |
| `voicing.test.ts` | Am9 in deep house as C E G B (S1), Cmaj7 in three notes as C E B (H8), range limits, voice leading, slash bass. |

**Engine: model** (`src/engine/model/`)

| File | What it does |
|---|---|
| `types.ts` | The song model: `Song`, `Lane` (with its function, fixed once created, D15 and D26, and a mute switch, D27), `Scene` (a pattern and a mute flag per lane, D77), `Section` (a block of the song), `Pattern` (with its own length of 1, 2 or 4 bars, D28, and readings you corrected, FR-A9), `Note`, `ChordSpan` and `ChordRef`. All plain JSON-safe data. Notes are the only truth; chord spans are markers over them (P2). Also the length helpers: a pattern's length in ticks, and the song's cycle, which is its longest pattern. |
| `time.ts` | Musical time in ticks (96 per quarter, 24 per 16th step), pattern lengths of 1, 2 or 4 bars (D19, D28), snapping and "bar.beat" formatting. Long patterns, step 1a (D76): a pattern is any whole number of bars from 1 to 16 (`MAX_PATTERN_BARS`, `isPatternBars`; `LoopBars` is `number`); `LOOP_BAR_OPTIONS` is the header's quick picks, 1, 2, 4, 8, 16 (step 2). |
| `kitMap.ts` | The kit map (D54): which OP-XY note each drum row of a lane plays. The note to send (to an OP-XY: the mapped one or nothing; elsewhere the row's own), mapping and unmapping, the rows a pattern plays and which aren't mapped, the order *Map kit* goes through, cleaning a saved map, and note names (`kitMap.test.ts`). |
| `ranges.ts` | Separate stretches of a pattern (D44): joining them, taking a piece out, and asking what they hold (`ranges.test.ts`). |
| `registers.ts` | Each lane function's home register (chords around C3–C6, bass around E1–G3, and so on) and the preview sounds that suit it. A register is a home, not a limit: it decides where the piano roll opens, and how many octaves pasted notes move when they go into a lane with a different function. |
| `ids.ts` | Short random ids for model objects. |
| `song.ts` | Creates songs (named, "Untitled" by default) and lanes. A new lane gets a name from its function, the MIDI channel of the OP-XY track with that sound (drums 2 then 1, bass 3, chords 4 then 8, lead 5; D53), the lens's preview sound, a pattern as long as the song's longest (4 bars in an empty song), and for drums the lens's starting pattern (Flow 1). A new lane's default length is the song cycle, but at most 4 bars (D76). |
| `scenes.ts` | Patterns and scenes (M4, D77): a scene owns its cells, a pattern and a mute flag per lane, and the lanes' `currentPatternId` and `muted` are their projection for the edited scene, kept in step by `project` after every operation (a randomised test holds it). New (empty), clone, rename, remove scenes; add and remove lanes and patterns through the song (`scenes.test.ts`). |
| `arrangement.ts` | Everything about time in a song, shared by playback and exports: `sceneCycleTicks`, `sectionTicks`, `songTicks`, the static `timeline`, `exportSections`, `resolveScene`, `isolateLane` (solo and stems), the arrangement edits (add, remove, move, repeats, duplicate) and which patterns the blocks use (`arrangement.test.ts`, and `migration.test.ts` for version 4 songs becoming version 5). |
| `notes.ts` | Editing notes: add, delete, move, resize, find a whole stab from one note (D22), toggle drum hits and how loud they are (accented, quiet, normal), clear drum rows, set a pattern's length (notes past it are kept, silent and hidden, and come back when it grows; `hiddenPastEnd` counts them for the lane header's note), double a pattern by repeating its notes and chord spans into the new half (D33), and copy and paste (positions relative to the block, notes past the pattern's end left out, and moved by octaves into the target's register when the lane functions differ). Each function returns a new lane, so the old one can be kept for undo. `setPatternLength` refuses lengths that are not whole numbers from 1 to 16; `doublePattern` doubles, then cuts off at 16 bars (a pattern already at 16 is returned unchanged) (D76). |
| `chords.ts` | Entering a chord over a span (P2). Over notes already there (D35), each stab keeps its onset, its number of notes, and each note's length, velocity and id; the top note becomes the chord tone nearest the old top, moving the same way as before from the previous stab's top where a tone allows, and the rest is stacked closely below. An empty span gets one held chord from the lens, led from what came before (D38: no automatic rhythm). Also renames a chord without changing notes, and stores a reading you corrected (FR-A9). Overlapping spans are trimmed or split, and notes ringing in from before are cut. Also clears spans and converts between `Chord` and the stored `ChordRef`. |
| `serialize.ts` | Saving songs as JSON and loading them, with a structure check that refuses damaged data. Older saves are upgraded: version 1's song-wide loop length becomes each pattern's length, version 2 songs get the name "Untitled", locks from before the redesign are dropped (the notes stay), and lanes saved before mute existed load unmuted. Version 3 songs, from before M4, get one scene. `lengthBars` is clamped on load for every version (rounded, 1 to 16, notes kept; D76). |
| `model.test.ts` | Lane creation (a new lane as long as the longest pattern), doubling a pattern, chord entry over existing stabs (note counts, top-line contour, top kept close, ids kept, slash bass), the version 1 upgrade, chord entry (keeping rhythm, splitting spans), stabs, drum hits, copy and paste (including chords into bass), saving. |

**Engine: lenses** (`src/engine/lenses/`). The content comes from [genre research](09-genre-research/README.md).

| File | What it does |
|---|---|
| `types.ts` | What a lens is made of (P6): texture, sounds, grooves, drum rows, fills, chord rhythms, bass lines, chords to start from, and its usual tempo and swing. Every item says how well it's supported (`evidence`) and, where there is one, which record to hear it in (`heard`). |
| `compose.ts` | Builds a subgenre (D41): a base genre, named parts of others (changed first where needed, such as jazz at twice the speed), things of its own, and what it leaves out. |
| `house.ts` | House, deep house, garage house (NY/NJ), soulful house and jazzy house. The place to start reading. |
| `breaks.ts` | Breakbeat, with the famous breaks and the swing each has on its record, and House breaks: broken beats under house's chords and bass (D45). |
| `others.ts` | No lens, techno, old and modern jazz. Still the patterns from M3. |
| `lenses.ts` | The list of lenses, and finding one by id. |
| `drums.ts` | The drum rows (kick, rim, snare, clap, closed and open hat, ride, tambourine, shaker) with their General MIDI notes, and the three levels of loudness. |
| `lenses.test.ts` | The data is well-formed, every house groove keeps its four kicks except the one that says it doesn't, and composing: order, where parts came from, and never claiming more than the original. |

**Engine: playback** (`src/engine/playback/`)

| File | What it does |
|---|---|
| `events.ts` | Works out which notes fall in a window of time, inside a pass whose length (the cycle) the caller gives, with each lane looping at its own pattern length from the start of the pass and cut at its end, muted lanes left out, and applying song-wide swing (D18) to notes exactly on the offbeat. The end of a note moves along too, so swung notes never overlap. Window edges are fractional ticks, so it takes every pass a window touches (an earlier version skipped the first step of a pass whenever a window ended less than a tick after the loop end). Pure, so all timing logic is tested without audio. |
| `clock.ts` | MIDI clock (FR-S6): a pulse on every 4th tick (24 per quarter), straight, which ticks of a window get one, the time between pulses at a tempo, where on the pulse grid play can start, and what a message from the device asks for (Start and Continue play, Stop stops). |
| `clock.test.ts` | 24 pulses per quarter, every pulse exactly once over many small windows, spacing by tempo, starting on the grid, reading transport messages. |
| `switching.ts` | What is heard when (FR-P3, D77): time in passes with a frozen cycle and frozen pattern lengths (a length edit applies at the next pass, D76); `nextPassEnd` is where a waiting lane changes, its own pass end or the cycle end, whichever is first; a pattern at the end of its loop, a scene (scene mode) at the end of the pass, a pattern you've just made at once, mutes at once from the sounding scene. In song mode the arrangement: each block its repeats, then the next, a cue, wrapping or `ended`; a block deleted or changed while it sounds is followed (`switching.test.ts`). |
| `events.test.ts` | Windows, loop wrap, the first step with fractional window edges, every note exactly once over many small windows, lanes of different lengths looping independently, shortened patterns, notes cut at the pattern end, muted lanes, swing on 16ths and 8ths. |

**State** (`src/state/`)

| File | What it does |
|---|---|
| `store.ts` | The Zustand store: the open song and its id in the library, focused lane, selection (notes, or stretches of beats with optional drum rows), undo history, the open Ideas panel with its preview and the variations you asked for, note colours (off by default, remembered in the browser), and the tempo and swing from before you tried a genre's. `heardSong` is the song with the preview in it, which playback uses; any edit, undo or change of focus drops the preview, while selecting something else keeps it for the new selection. Keeping a preview is one undo step. Every lane edit goes through `changeLane`, which records it in the song's one undo history (D61); undo and redo show the lane and pattern the step was in. Song-wide settings and mute sit outside lane history. A vanilla store, so playback can read it without React. |
| `history.ts` | Undo and redo for the whole song (D61): one list of steps, each holding only what it changed (one pattern, or a lane's name, sound and channel) and where (lane and pattern), so undoing an earlier edit leaves later ones elsewhere alone. Steps of a removed lane or pattern are dropped; undo and redo skip any that can't apply. Also where the next step is, for the buttons. |
| `clipboard.ts` | Copy, cut and paste of notes, across lanes. Paste goes to the step under the mouse in the focused lane's editor, otherwise straight after the copied block. Repeated pastes keep going, so Ctrl+V several times fills the pattern. |
| `persist.ts` | Automatic saving of the open song into its library slot shortly after every change, and right away when switching songs or leaving the page. On start it reopens the last song, brings in the single song saved before the library existed, or makes a new one. A song that can't be read is never overwritten. Tracks whether the last save worked, for the "Not saved" warning. |
| `library.ts` | The song library (D34): one stored entry per song plus an index of names, dates, lens and lane count, and the id of the open song. Behind a small key-value interface, so it can move from local storage to IndexedDB later. Every storage access is guarded: reads fall back to nothing, writes report failure. |
| `songs.ts` | The song menu's actions: new, open, duplicate, delete, save to file (a download, as Firefox has no save-to-file API) and load from file (added as a new song, never overwriting; a non-song file is refused with a message). Each switch writes the pending autosave first. |
| `library.test.ts` | The library over an in-memory storage (including full and missing storage, and ordering of saves in the same millisecond), and the song actions: bringing in the old single save, reopening the last song, new and open again, never overwriting an unreadable song, duplicate and delete, loading files, safe file names. |
| `harmony.ts` (state) | Computes the song's effective harmony once per song version, for the chord strip, the action bar and the note colours. |
| `store.test.ts` | Undo for the whole song: the last edit anywhere, shown where it was, later edits elsewhere surviving, a removed lane's steps forgotten, through a clone into its original; muting without touching history, tempo limits, a lens change that changes no notes, and previews: heard but not in the song, kept as one undo step, dropped by any edit. |

**Engine: sound, the mix** (`src/engine/sound/`)

| File | What it does |
|---|---|
| `mix.ts` | A lane's level as one pure function used everywhere: the fader position 0–100 to a gain (-40 dB to 0 dB, linear in dB, 0 silent, no boost), its dB label, `volumeOf(lane)` (what you set, else the instrument's default), and CC 7 values and the per-channel levels for an OP-XY. |
| `volumeDefaults.ts` | Where each instrument family's fader starts, measured so every family is equally loud (the quietest, the pluck, sets the target). |
| `mix.test.ts`, `volumeDefaults.test.ts`, `deviceLevels.test.ts` | The taper, saving and cleaning `volume`, the defaults table, and which lane sets a shared channel. |

**Audio** (`src/audio/`)

| File | What it does |
|---|---|
| `context.ts` | The shared Web Audio context, created on first play, with the master from `master.ts` in front of its output. |
| `master.ts` | The master chain, `buildMaster(ctx)`, written for any audio context so an offline render builds the same one: `MASTER_GAIN`, a gentle compressor, then a limiter (a second, hard compressor) so a loud mix cannot clip. Constants are exported from here only. |
| `mixSync.ts` | Keeps each lane's fader at its volume while the song changes (a drag is heard at once, also on a quiet passage), and passes the changes to an OP-XY (never during a record pass). |
| `deviceMix.ts` | A lane's volume as CC 7 on its channel for an OP-XY: only lanes whose volume you set, at play start and on change, unity when you reset one. |
| `measure.ts` | A dev tool: plays one phrase per family through its patch offline and measures its loudness; behind the default volumes and the master's tuning (`e2e/levels.spec.ts`, `e2e/levels-guard.spec.ts`). |
| `sounds.ts` | The browser preview sounds (D23): keys, stab, pad, pluck and bass as small synth voices, plus a synthesised drum kit (kick, rim, snare, clap, hats, ride, tambourine, shaker). |
| `sounds.ts` | The synth patches behind the families, built in any audio context so they can be rendered ahead or played live, shaped by the families' own controls: Width (detune), Snap and Pluck (the filter's sweep), Shape (saw into square), Bark (a fast-fading bite), Air (a breathy top), Grit (fewer bits). |
| `render.ts` | Rendering ahead (FR-SN7): each family into recordings with `OfflineAudioContext`, one every three semitones (drums per row), one at a time in the background, cached by family, Width and root; what's ready, and preparing what a lane will play. |
| `buses.ts` | A chain per lane (Brightness as a filter and shelf, Warmth as drive, Tremolo as a slow wave on the level, a fader for the lane's Volume before the sends, Space and Echo as sends), one shared reverb (a generated tail) and one delay (a dotted 8th at the song's tempo). |
| `voice.ts` | One note of a lane: its recording re-pitched, looped seamlessly for long notes, shaped by Attack and Length, into the lane's chain; the live patch while the recording isn't ready. |
| `benchmark.ts` | `soundBenchmark()` in the console: how long rendering takes, and how many voices fit, live against recordings. |
| `audition.ts` | Hearing notes as you place them (D32), drums through the kit map on an OP-XY: a short preview of one or more pitches on a lane's sound, through the browser sounds or the lane's MIDI channel, whether or not the loop plays, and also in muted lanes, since you're editing them. |
| `midi.ts` | Web MIDI out and in. Access is requested only when you choose "Connect MIDI…" (D21), and an OP-XY is picked automatically if it's found. The chosen output is opened at once, and every send is guarded: if the device won't take it (on Windows a port usually can't be shared with another program or tab), the reason is kept for the output chip's warning. The connection's edge cases (D56): an unplugged port (Firefox keeps it in the list, marked disconnected) means browser sounds, a notice, and dialogs that need it closing; the output you chose last is remembered by name, taken again when it's plugged back in, and connected to again after a reload if the browser's MIDI permission is still granted; the device you switch away from gets all notes off and Stop. Sends timestamped notes per lane channel, all-notes-off on stop, and one-byte real-time messages (clock, Start, Stop). The Sync switch (D50), on unless you switch it off, remembered in the browser. Listens to the input with the same name as the chosen output for Start, Continue and Stop, only while sync is on. While a MIDI output is chosen, the browser sounds stay silent, so nothing is doubled. |
| `transport.ts` | Play, stop and the loop clock. Every 25 ms it schedules the next 120 ms of events, reading the song fresh each time, with the preview in it, so edits and previews are heard while it plays. Only Play, or Start from the device, starts the sound (D42). Time runs on `performance.now()`, the clock of MIDI timestamps, and browser sounds go through a smoothed offset to the audio clock. With sync on (D50) it sends MIDI clock all the time, also while stopped; Play sends Start just before a pulse on that grid and the loop begins on it; Stop sends Stop. Start and Stop from the device play and stop without being sent back, and an echo of our own within 300 ms is ignored. Solo (only one lane heard, not saved) and one pass for recording into the OP-XY (D53): it schedules up to the pattern's end, sends Stop just before the pulse that would start a second pass, and stops itself once that's passed. While a lane is soloed for recording, a Start from the device is ignored. Tells the screen which lanes and scene are waiting for the loop to end. Re-anchors on tempo changes so the loop doesn't jump. In a hidden tab it schedules 1.5 s ahead instead of 0.12 s, because Firefox slows timers there; more than half a second behind (after sleep), it carries on from now rather than playing what it missed (D56). A change to this file (or `midi.ts`) while the dev server runs reloads the page, since swapping it in place left two copies of the playback state: Space played one while the buttons watched the other. Exposes the play position in ticks since play started; each editor wraps it to what it shows. |

**UI** (`src/ui/`, plus `src/App.tsx` and `src/main.tsx`)

| File | What it does |
|---|---|
| `main.tsx` | Opens the last song from the library, creates the store, starts autosave, connects to the MIDI device used last time if the browser allows it without asking, and renders the app. |
| `App.tsx` | The page: top bar, then either the Scene tab (scene bar, lanes, action bar) or the Song tab (a window-high screen that does not scroll), the reader and the word card, keyboard shortcuts. |
| `TopBar.tsx` | One slim row (D52): play, the song menu, undo and redo for the whole song (D61, their tooltips name the lane), the view's ⋯ menu (note colours, with what they mean) and **?** (words and genres) on the left; in the middle, tempo and swing as live controls with a short label beside them, swing's grid as an 8ths/16ths switch, then key and lens as chips (no loop length, which is per pattern, D28); on the right the output chip (with ⚠ and the reason when the device won't take what's sent, and a short notice under it when the device goes or comes back), and a Sync chip while a MIDI output is chosen, whose tooltip says what it does and where the OP-XY's setting is. A chip shows the chosen option as text, with the real list laid over it unseen, so it's only as wide as its value. |
| `LanesView.tsx` | One row per lane, and "+ Add lane". The focused lane shows its editor; the others show a thin strip, chords lanes with their chords above it. Long patterns, step 3: wraps the rows in `.lanes-scroll`, which scrolls sideways above 4 bars (`--cycle-bars`, `--bar-px` and the sticky headers are in `styles.css`). |
| `engine/device/opxy.ts` | Long patterns, step 4: what the OP-XY can take. `opxyRecordProblem(lane)` returns why the lane's current pattern can't be recorded (over 64 steps) or null; pure, only asked while an OP-XY is the output. |
| `followPlayhead.ts` | Long patterns, step 3: while playing, scrolls the lanes box so the playhead stays in view (to about 25% from the left); a wheel, touch or scrollbar drag stops it until the next Play; only runs while the playhead is shown. |
| `PatternPicker.tsx` | A lane's patterns as small buttons for the lane header (compact when the lane isn't focused). One that's waiting for the end of the loop blinks. |
| `SceneBar.tsx` | The scene bar (Flow 7): a chip per scene with a strip of its lanes, New, Clone, Rename, Delete; on the Scene tab only. |
| `SongScreen.tsx` | The Song tab (D80, D81): header (Loop, Follow, length, zoom), the scene library (a drop zone that removes a dragged block), the bar ruler and the timeline of blocks at a fixed `--song-bar-px` per bar, follow-the-playhead scrolling, the `AddBlock` popover, keyboard, cue, drags, then the mixer. No repeats, no tools row. |
| `Mixer.tsx` | The mixer (D81): a vertical strip per lane with `LaneVolume` (exported from `LaneHeader.tsx`, `vertical`), M and S, and a *Listening* note with Clear. M and S are transport state (`listenMuted`, `solo`), applied after the scheduler by `listened()` in `transport.ts`. |
| `useFollowScene.ts` | Follow: the edited scene goes along with the sounding block, on either screen. |
| `SceneLanes.tsx`, `sceneColour.ts`, `songLength.ts` | A scene's lanes as a fixed-size vertical column of cells (a short row on the scene bar's chips);  a scene's colour from its place in the list (one helper and `--scene-N` variables, easy to remove); "5 bars · 0:10". |
| `EditableName.tsx` | A name you double-click to change. |
| `Explained.tsx` | A text with the words we can explain marked, and the card for the one you clicked (Flow 12). |
| `Reader.tsx` | The panel with a page per genre and all the words. |
| `lookup.ts` | What's being looked up right now. |
| `kitMapping.ts` | Mapping drum rows to the OP-XY (D54, D55): which row the kit dialog is for, the rows *Map kit* still has to go, a clicked key (played on the OP-XY and mapped), a note from the device (mapped the same way), Next or Skip, Unmap, Done and Escape. |
| `KitDialog.tsx` | The kit dialog: the OP-XY's keyboard, F3 to E5, laid out like the device (black keys, square below, F♯ A♯ C♯ D♯ one and a half wide above), mapped rows as outline icons on their keys, the chosen key outlined, and "2 of 5" with Next or Skip for *Map kit*. |
| `DrumIcon.tsx` | A small outline drawing per drum row (kick drum, rim and stick, snare, clap, hats closed and open, ride, tambourine, shaker). |
| `exportMidi.ts` | Building and saving a pattern as a MIDI file (a download); `openExport` opens the Export dialog on that format. |
| `ExportDialog.tsx` | The one Export dialog (Flow 13b, D78): format, scope, loops, quality, size, peak. Its MIDI format is Export to FL Studio (Flow 13, D58, D60): the download at once, with your recording of dragging it from the downloads (`public/help/download-and-drag.gif`) and where in FL to drop it. For drums: a channel per drum or one kit. |
| `record.ts` | Which lane is being recorded into the OP-XY, opening (stop, solo) and closing (unsolo), and record-or-stop, shared by the dialog's buttons and Space, so nothing loops the lane into an armed OP-XY. |
| `RecordDialog.tsx` | The dialog for recording into the OP-XY (Flow 9, D53): the track to select, the pattern length in steps, how to arm, which drum rows aren't mapped and so won't be recorded, then Record for one pass, "Recording one pass…", and "Done". |
| `LaneHeader.tsx` | A lane's name, renamed by double-clicking. With an OP-XY as output, a red ● on the focused lane opens recording (D53), and a drums lane has *Map kit*, which opens the kit dialog for the rows the pattern plays (D54); the MIDI channel in ⋯ shows only with a MIDI output, and moving drums onto a channel another drums lane has mapped takes its map. The function is shown only when the name doesn't already say it, and can't be changed (D26). A mute button is always visible (D27). When focused: Ideas, its patterns with Clone, and the pattern length (chips 1 2 4 8 16, a − N + stepper, ×2 that cuts off at 16, and a `.lane-note` line when notes past a shortened end are hidden: D33, D76). Undo and redo are in the top bar (D61). Behind ⋯: sound, MIDI channel, naming, adding and removing patterns, Save as MIDI file, Export to FL Studio…, and removing the lane. |
| `AddLane.tsx` | "+ Add lane", which opens the four function choices when clicked. |
| `ChordStrip.tsx` | The row of beat cells above a chords lane, with chord spans as labelled blocks. Drag across beats, or click a chord, to select it for the action bar. Says "sounds like G7" on a chord where that's so, and shows implied chords in faint italics (`marks.ts`). A previewed idea's chords show as outlines. Past a shorter pattern's end the chords repeat faintly. |
| `PianoRoll.tsx` | The note editor for chords, bass and lead lanes. It covers the whole piano range, so no note is ever out of sight, with black-key rows darker than white-key rows, like a keyboard, and opens on the notes or on the function's home register. Click a note to select it (Shift adds), double-click to select its whole stab (D22), drag to move, drag the right edge to resize. Drag on empty space draws a selection rectangle, and a plain click there adds a note. Adding or clicking a note plays it, and dragging notes to another pitch plays them there (D32). Right-click deletes; sweeping with the right button held deletes several. Each gesture is one undo step. Colours notes by how they fit the harmony when that's on. A previewed idea shows as ghost notes, with your own notes it would replace faded, and the hits of the lane it's built against as faint columns. It scrolls to notes that appear out of view, and tells the clipboard where the mouse is. When the pattern is shorter than the song's longest, the bars after it are shaded behind an accent line and show the notes repeating faintly; editing happens in the first pass only. |
| `DrumGrid.tsx` | The step grid for drums lanes, with row labels in the shared gutter. With an OP-XY as output, an icon before each row name: ⊘ unmapped, ◉ mapped, ◌ while its key is being picked; click for the kit dialog, right-click to unmap (D54). Click toggles a hit, Shift-click changes how loud it is. Click a row's name to select the row (Shift for more), for Ideas or Delete. A new hit plays. A previewed idea shows outlines where it adds a hit and fades what it removes. Cells are labelled buttons, so tests can click them. Steps past a shorter pattern's end show its repeat faintly and are disabled. |
| `LaneStrip.tsx` | The thin view of an unfocused lane: its notes in miniature, with bar lines and the playhead, and a shorter pattern's repeats drawn faintly. Notes are coloured by fit when colours are on. Click to focus. |
| `ActionBar.tsx` | The bottom bar, always there (P11, D70): what Ideas acts on, **All ideas (N)**, three ideas to try by name (a name opens Ideas with it previewing), then what the selection allows; with no lane, how to start. Before D70 it appeared only when something was selected. For beats in a chords lane: the chord field (Flow 2), Clear and Ideas, why the chord sounds like something else with "Call it …" and "That's not it" (Flow 4), and which lanes clash after a change. For notes and drum rows: Delete and Ideas, "Why?" for one chord or one note. The Ideas panel takes its place while open. |
| `SoundPanel.tsx` | The Sound panel (Flow 15, D67): on the left the genre's named sounds (★ on what new lanes start with) and all instruments; on the right, a quarter wide, the sound's controls as sliders (one undo step per drag) and *Genre's sound*; a short chord when you let go while stopped. |
| `IdeasPanel.tsx` | The Ideas panel (Flow 3): families in columns, two halves with a switch, previews by click or arrow keys, As it is, More like this, Keep, one line about the option, "Why?", only what changes something in the selection (with the rest one click away), and for drums the genre's tempo and swing. |
| `columns.ts` | Spreads the families over the panel's columns as evenly as possible, without breaking one (`columns.test.ts`). |
| `previewed.ts` | Which notes a preview adds and takes away in a lane, for drawing ghosts. |
| `BarRuler.tsx` | The thin ruler above bass, lead and drums editors: drag to select beats, Shift for more. |
| `selectBeats.ts` | Selecting beats by dragging, with Shift to add or take out. Shared by the ruler and the chord strip. |
| `MoreMenu.tsx` | A ⋯ button with a small panel, for a lane and for the view. |
| `positions.ts` | Stretches of a pattern in words ("bars 1–2"). |
| `typing.ts` | Whether a key press is going into a text field or an open list. A slider, a checkbox or a button doesn't count, so Space still plays after you've touched one. |
| `useKeyboard.ts` | Shortcuts for visible buttons: Escape steps back (a panel, the selection, then the lane's focus, D74), Space to play (with the record dialog open: record one pass, or stop it), Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y for undo and redo in the whole song, Delete, Escape, Ctrl+C / X / V for copy, cut and paste, Ctrl+A to select all notes in the lane, I for Ideas, Ctrl+S to save to a file and Ctrl+O to open a song (these two also while typing, so the browser's own dialogs never appear). |
| `SongMenu.tsx` | The song's name (click to rename) and the ▾ menu: New song, Open…, Duplicate, Save to file…, Load from file… (through a hidden file input). Shows "Not saved" when the browser won't store the song, and an error when a file isn't a song. Stops playback before switching songs. |
| `OpenDialog.tsx` | The Open list: songs most recently edited first, with lens, lane count and when edited, the open one marked. Click to open, × to delete after a confirm. |
| `songList.ts` | Whether the Open list is showing, shared by the song menu and the keyboard shortcut. |
| `grid.ts` | Shared editor geometry, so every lane lines up: tick and pixel conversion, a width-measuring hook, the cycle every editor spans (the longest pattern), the offsets of a shorter pattern's repeats, and the playhead hook. |
| `styles.css` | App-wide colours and layout: top bar, lane rows, the shared editor gutter, action bar. |
| `editors.css` | Piano roll and chord strip styles. |
| `drums.css` | Drum grid and lane strip styles. |

**Teaching** (`src/teach/`, D46). Plain data and texts, from [the research](09-genre-research/README.md).

| File | What it does |
|---|---|
| `words.ts` | The words, each with a sentence, often more, where to hear it, and what belongs with it. |
| `genres.ts` | A page per genre. |
| `link.ts` | Finds the words in a text, once each and the longest first, and looks up where something can be heard. |
| `teach.test.ts` | Every word points to words and ideas that exist, marking works, and every lens has a page. |

**Tests and tooling** (repo root and `e2e/`)

| File | What it does |
|---|---|
| `e2e/steps.ts` | Saves a numbered screenshot per scenario step to `e2e/screenshots/<scenario>/` (D25), emptying the folder when the test starts so only the latest run is there. |
| `e2e/helpers.ts` | Shared scenario steps done with the mouse: a pretend OP-XY (an output that records every message with its time, an input that sends Start, Stop and keys, a cable that can be pulled and put back, a port that can refuse messages, and a browser that remembers the MIDI permission), a fresh start, adding and focusing lanes, entering a chord, clicking a note in, selecting beats, switching note colours, and opening, picking and keeping ideas. Also reading back notes, drum hits and what the chord strip says. |
| `e2e/s26-song-mode.spec.ts` | S26 and S26b: three scenes on the Scene tab, into the song on the Song tab (add with the popover, drag a card in; blocks are bars x px wide; a 68-bar song scrolls and follows), a scene twice as two blocks, reorder by key and drag, copy, remove by key and by dragging onto the library, played through to its end, Loop, a cue, Follow, selecting a block picks its scene for the Scene tab, a scene deleted with the confirm naming its use, and all of it after a reload. |
| `e2e/s42-song-tab-and-mixer.spec.ts` | S42 to S44: the tab is the mode (Scene loops past the song's length, Song stops at its end, switching while playing hands over at the pass end, counted from the pretend OP-XY's notes); the mixer (fader and the lane header slider agree both ways, M and S change which channels get notes, Clear, none of it saved); the layout with 8 scenes and 8 lanes at 1280x720 (page does not scroll, the + popover changes no heights and stays in the window, Escape and outside click close it, cells are as big on every block and zoom, the selection ring is no scene colour). |
| `e2e/s24-lane-volume.spec.ts` | S24 in full: a volume slider in every lane header, read out in dB, silent at 0, not moved by undo, kept with the song, reset by Backspace or double-click without removing selected notes, and eight lanes in a row. |
| `e2e/s25-lane-volume-opxy.spec.ts` | S25: with the pretend OP-XY, a lane's volume is CC 7 on its channel (only once you set it), again at play start, unity when reset, and nothing during a record pass. |
| `e2e/levels.spec.ts`, `e2e/levels-guard.spec.ts` | Not scenarios: the loudness probe that prints every family's level, and the checks that the master keeps a loud mix under -0.5 dBFS, the default volumes balance every family, and a typical mix is not too quiet. They render offline and play nothing. |
| `e2e/s2-reharmonise.spec.ts` | S2 in 4 bars: Cmaj7 Am7 Dm7 G7, D♭7 for G7 with the long answer to "Why?", A7 for Am7, and the chords opened up. |
| `e2e/s11-way-there.spec.ts` | S11 steps 3–4: Cm and E♭maj7 typed, three ways through the two empty bars tried, and the slide kept. |
| `e2e/s4-groove-first.spec.ts` | S4 steps 1 and 3–7: breakbeat drums over 2 bars, a groove previewed, a variation kept, only the kick row changed, softer hats added, a fill, and a chords lane answering the drums with a placeholder chord. |
| `e2e/s8-changing-your-mind.spec.ts` | S8 in full: a house loop, "Why?" for its G, D♭7 kept in its place, four grooves walked through with nothing changed yet, the first one found again and kept, the genre's tempo and swing tried and put back, and Ctrl+Z in the drums leaving D♭7 alone. Then the chords cloned, Fm7 B♭7 in the clone from *Another way to C*, and swapping between them. |
| `e2e/s3-melody-first.spec.ts` | S3 as far as it goes: the melody entered by hand, the chords it implies in an empty chords lane (Dm in bar 1), those chords previewed and kept as an idea, and note colours. |
| `e2e/s7-lead-over-chords.spec.ts` | S7 steps 1–3 and 5–8: Am Am F G and techno drums; a held F making "sounds like G7" with its reason; the chords cloned, Em7 in the clone, the F clashing and fixed, the original untouched; a second drum pattern from an idea kept on a clone; three scenes made with the scene bar (a muted lane is a rest, New is empty, Delete asks), switched while it plays; all still there after a reload. |
| `e2e/s10-techno-one-chord.spec.ts` | S10 steps 1–3: drums, bass and a stab lane from the techno lens, one Fm7 for 4 bars with nothing to say about it, and the bass spread as 3 hits over 8 steps, all on F. |
| `e2e/s9-old-jazz.spec.ts` | S9 in full: C6, A7, Dm7, G7 typed; a skeleton for the lead (E C♯ F B); the F circled in and passing notes in bars 1 and 2; "Why?" for the A7, and E♭7 for it; Fm7 in bar 3, the clash it leaves, fixed, and then only that bar redone. |
| `e2e/s13-start-over.spec.ts` | S13: rename the song, add a lane, New song, open the first one again from the list (Ctrl+O), save to a file and load it back as a new song, a non-song file refused, the open song surviving a reload, and deleting a song. |
| `e2e/s14-idea-in-places.spec.ts` | S14 in full: two beats with Shift, one idea on both, the idea following to another bar, "No change here", only the added beat kept, what changes nothing shown on request, and one chord and one rhythm on two chords at once. |
| `e2e/s15-house-breaks.spec.ts` | S15 in full: the House breaks lens, a famous break with its own swing and your own tempo kept, chords and a rhythm from house, and a long, low bass. Then Space plays and stops, with the button and the playhead following, right after choosing a lens and touching swing. |
| `e2e/s16-look-it-up.spec.ts` | S16 in full: a word in a description, another from its card, the page of the genre, and finding a word, with the idea you were trying still selected. |
| `e2e/s1-deep-house.spec.ts` | S1 steps 1–6: lens, drums, Am9 as four held notes (C E G B), each placed note heard (counted by wrapping the audio context), note editing, undo, mute, a reload, a 1-bar pattern repeating and doubled with ×2. Then stab rhythms previewed, "More like this", kept, and one stab dragged late; the shape moved down to Gm9 in bar 2, with "Why?", and the stab before it already on Gm9; a bass that fills the gaps of the stabs; and Dm9 entered over the stabs, keeping their note counts. |
| `e2e/s23-ask-bar.spec.ts` | S23 in full: the bar with no lane, then with a lane (the whole pattern, how many ideas, three to try, no Ideas button in the lane), a name opening Ideas with it previewing, the bar following another lane's selected bars, Escape stepping back to the whole lane (with the hint to narrow it) and then to nothing focused, and a click on empty space letting go of the lane. |
| `e2e/s22-shape-a-sound.spec.ts` | S22 in full: the sound chip with deep house's *Warm Rhodes*, its own controls first, another instrument with its own, shaping while playing, undo of one change, the genre's sound, techno offering its own sounds while the lane keeps its own, Escape, and the sound kept after a reload. |
| `e2e/s21-into-fl-studio.spec.ts` | S21 in full: Save as MIDI file (a real file, a track per drum), Export to FL Studio downloading at once with your recording and where to drag it, and one kit downloaded again as one track. |
| `e2e/s20-device-comes-and-goes.spec.ts` | S20 in full: the OP-XY unplugged while playing (browser sounds, the notice, nothing more sent), plugged back in and taken again, the record dialog closing when it's unplugged, all notes off and Stop when switching away while playing, the browser sounds kept after a reload, and the OP-XY connected again by itself after one. |
| `e2e/s19-drums-on-the-kit.spec.ts` | S19 in full: no icons with browser sounds; every row unmapped and the drums silent on the OP-XY; the kick's keyboard with 24 keys, a key heard on track 2, the last one clicked counting, the kick's icon on it, and only the kick heard, on that note; *Map kit* with the kick on its key, a key and Next, a note from the device mapping the next row, and skipping the rest; another key, unmapping, Escape; the record dialog naming what isn't mapped; the map kept after a reload. |
| `e2e/s18-record-into-opxy.spec.ts` | S18 in full: no ● and no channel with browser sounds, the OP-XY's channels, the dialog, one pass of the drums alone with Start and Stop one bar apart and exactly 96 pulses between, a Start from the device ignored and Space recording one more pass while the dialog is open, and all lanes back after closing. |
| `e2e/s17-in-sync.spec.ts` | S17 in full, with a pretend OP-XY that records every message with its time: clock while stopped at the right spacing, Start just before the pulse the first notes fall on, Stop, Start and Stop from the device not sent back, nothing with Sync off, and a warning on the output chip when the device refuses what's sent. S17b: song mode in sync, with no Start or Stop between blocks, a steady clock across the boundary, and Stop just before the pulse after the song's last tick. |
| `vite.config.ts` | Vite and Vitest settings. The dev server is on port 5310, or on `PORT` if that's set, so tests can run next to a server you're using. |
| `playwright.config.ts` | Runs the scenario tests in Firefox against the dev server, on the same port, with Firefox's volume at zero so they make no sound (D52). |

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
| M3b (done) | Rework (D40) | Select something and press Ideas: named options, previewed in the loop, kept with one click. The chord strip says where the music sounds different from what you typed. House and four subgenres, researched | FR-A3–A6, A9, T1–T5, T15, T16, L16, M3 | V1, V3 again |
| M4 (done) | Patterns and clones | Clone a pattern and elaborate the clone with Ideas, switch patterns, build scenes | FR-P1–P3 | V4 |
| M5 (done) | Moves | Moves as families in the Ideas panel, previewed, and ask why | FR-M1–M6, M8, M11, T6, X1–X3 | V2, V5 |
| M7 (batch 1 built) | Sounds | A few instrument families per lane, each shaped with a handful of controls, the genre setting the start (P10, D64). In batches: the benchmark and rendering with the Sound panel on today's sounds; chords; bass with acid and reese; the drum kit; leads; each lens's starting sounds | FR-SN1–SN8 | – |
| M6 (done) | The OP-XY and export | Sync with the OP-XY, recording a lane into it, drums mapped to its kit, the connection's edge cases, MIDI export and Export to FL Studio. The rest of Core moves to later milestones, to be split (D65) | FR-S4, S6–S12, R5, R6, K1–K8, D2–D4, H1 (global) | – |

Clones come before moves since [the redesign](03-design-problems.md#redesign-after-m3-d39-d40), because
ideas work best on a copy.

**A milestone is done when its listening list sounds right to you,** not when the tests pass.

**The educational part** (D43, D46, [P9](03-design-problems.md#p9-teaching-someone-who-doesnt-know-the-concepts)) grows along: a first version with
words and genre pages is in since M4. "Why?" on a chord, note or move is in since M5. After that: hearing your bars with and without a change (M6, FR-X4),
and more, depending on what you find you miss.

**Not placed yet:** turning the techno and jazz research into lenses. Breaks at house tempo are built (D45); a better jazz would be next, starting
with more research into jazz-funk.

**Two quick measurements** go alongside M0, as throwaway scripts outside the app (02, part 3):

1. Firefox Web MIDI: does access work, and how tight is the timing when the OP-XY records at quantise 0?
2. Can MIDI select the OP-XY's track or pattern remotely?

These need you and the device, so I'll write the scripts and you run them.

---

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
| M3b (done) | The same steps as M3, rewritten for the Ideas panel and the chord strip |
| M4 (done) | S7 step 8, and steps 3 and 5 with changes by hand or from Ideas. S8 step 6. S16 |
| M5 (done) | S1 steps 4–5. S2 as a 4-bar version. S4 steps 5–6. S8 and S9 in full. S11 steps 3–4 with the chord typed |
| M6 | S17 and S18 (done). S1, S3, S7, S10, S11 and S12 in full. S4, S5 and S6 as far as they go |
| Not within M0–M6 | S2 in full (long passages, walking bass), S4 step 2 (tension curve), S5 pads, S6 in full (long passages, the device's scale) |

**The device in tests:** steps that send to the OP-XY use a mocked MIDI output that records every
message; steps that play into the app (capture, clock) use a mocked MIDI input. Steps that need
ears on the real device are left out.

**Looking at the screenshots:** run `pnpm e2e`, then open
`e2e/screenshots/<scenario>/NN-step.png`, numbered in step order (for example
`e2e/screenshots/s9-old-jazz/05-clash-offered.png`). They're rewritten on every run and not
committed.

---

## Status

### For next session (D71)

- **Published (D72):** https://swekkiekekkie.github.io/composer_midi_controller/. Pushing to `main` deploys (`.github/workflows/pages.yml`);
  work so far is on `m3b-ideas`, pushed as `main`.
- **The key setting:** in the whole session you never selected a key, and everything worked fine. **Reviewed:** wherever there are
  chords, the app uses your key or else its own guess, so a set key only matters when the guess is wrong (rare: `Am F C G` is read as A
  minor; if you hear C major, "Why?" and *richer* follow the guess). Without chords it decides two things: the key *Chords to start
  from* come in (else A minor or C major), and the stand-in chord rhythms play over (else Cm7). Roman numerals aren't shown anywhere.
  **Proposal, to decide:** take Key out of the top bar; keep `song.key` in the model. Show the app's reading where it matters, with a
  quiet way to correct it: "Heard in A minor · Hear it in another key" under a chord's "Why?", and an "In A minor ▾" picker on *Chords
  to start from* (which would also start in the key the other lanes imply). Frees space in the full top bar.
- **Hardgroove and schranz:** an agent is building the research and both lenses on its own branch; merge it, then run the method's
  independent check on hardgroove, schranz and drum and bass (A11), before calling them done.
- **Drum and bass is merged** (lens, research in docs/09-genre-research/drum-and-bass/, words, a genre page). Weakest: no record
  transcribed, bass lines mostly ours, chords from one lesson. Unheard.
- **Ideas:** the ask bar is built; you still find it not visible enough for something so central. Next: the open panel with the
  idea's description in a right-hand column (P11 step 4), then look again at visibility. Multi-lane ideas postponed.
- **Sounds:** 17 more instruments and kits are in, all unheard; listen, especially to the schranz kit, the hoover and acid. Offered:
  one agent per genre to review and widen that genre's named sounds against its research.

**M6 has started with sync to the OP-XY (D50).** Built and tested with a pretend OP-XY; not tried on the real one yet. You can:

- connect MIDI and leave **Sync** on: the OP-XY gets the app's clock, so it shows and plays the app's tempo, also while stopped
- arm recording on the OP-XY and press ▶ in the app: both start on the same beat; ■ stops both
- press play or stop on the OP-XY, which starts and stops the app, if the device sends them
- switch Sync off for notes only, as before
- **record a lane into the OP-XY (D53):** the red ● on the focused lane, arm the device as the dialog says, and Record plays one pass of that lane alone
- new lanes take the OP-XY's tracks: drums on 2, bass 3, chords 4, lead 5. With browser sounds the channel setting is hidden
- **map the drums to the OP-XY's kit (D54, D55):** rows start unmapped (⊘) and silent on it; click ⊘ for the OP-XY's keyboard and click keys until one fits, or *Map kit* for one row after another

**Try it like this.**

| # | Do | Listen for |
|---|---|---|
| 1 | On the OP-XY: COM, M1, the MIDI settings: clock in (or both). Connect MIDI in the app. Change the tempo in the app | Does the OP-XY's tempo follow? |
| 2 | Arm recording on the OP-XY (rec + play), press ▶ in the app, let it go round twice, ■ | Did it record in time, on the steps, at quantise 0? |
| 3 | Press play on the OP-XY, then stop | Does the app start and stop with it? |
| 4 | A new drums lane, 1 bar. *Map kit*, clicking keys on the app's OP-XY keyboard until each row sounds right. Then ● on it, do what the dialog says, Record | Is the pattern on track 2, once, on the steps, with the sounds you picked? |

**MIDI export and Export to FL Studio are built (D58–D60).** Save as MIDI file in a lane's ⋯ works everywhere; Export to FL Studio…
downloads the file and shows your recording of dragging it into FL, which works in Firefox and Chrome. Drums go out as a track per drum, or
as one kit. Still to try: how the drums land in FL.

**The ask bar (D70):** the bottom bar is always there, with **All ideas (N)** and three ideas to try; the lane's Ideas button is gone. Next for Ideas:
the open panel with a description column on the right (P11 step 4).

**More instruments and kits (D68):** organ, piano, brass; sub, organ bass, FM bass, acid (accented notes recorded apart), reese; synth lead, bell,
hoover; kits 808, 707, dusty, funk, minimal, hardgroove, DnB, schranz; extra percussion rows. The genre sounds use them. Nobody has listened yet.

**After your try-out (D67):** each genre offers its own named sounds, each family has its own controls, and the panel has choices on the left and
*Shape* on the right, a quarter wide.

**M7 batch 1 is built (D66):** rendering ahead, each lane's chain with a shared reverb and delay, the Sound panel, and the benchmark, on today's six
sounds as families. You can:

- click the sound under a lane's Ideas button and pick another instrument
- shape it with Brightness, Length, Attack, Warmth, Width, Space and Echo, also while it plays
- undo a drag in one go, and go back to the genre's sound
- run `await soundBenchmark()` in the browser's console to see your machine's headroom

**Try it like this.** Deep house: chords, Am9 for two bars, a stab rhythm. Play, open the sound, and move Length and Space. Then Strings and pads with
Brightness low. Listen for clicks or gaps when the sound changes, and for the first notes after picking an instrument (they play live while
the recordings are made).

**Genres to come (D66):** two surveys, of [hardgroove](09-genre-research/survey-hardgroove.md) and [drum and bass](09-genre-research/survey-drum-and-bass.md),
and a [proposed order](09-genre-research/README.md#roadmap-genres-to-come-d66): techno with hardgroove first, then drum and bass, then jungle in breakbeat.

**Sounds are designed (D64):** [P10](03-design-problems.md#p10-sounds-a-few-instruments-you-shape-d62d64) and Flow 15, as milestone M7, built in
batches you can hear as they land:

1. The benchmark from [11](11-browser-sound-research.md), rendering ahead with a cache, the shared reverb and delay, and the Sound panel, first with
   today's six sounds as families. Old songs carry over.
2. The chord families. 3. The bass families, acid live. 4. The drum kit and its characters. 5. The leads. 6. Each lens's starting sounds, from the
   research, after its check.

**Next, to discuss:** how to make Ideas easier to find (D63), after your try-out of M7 batch 1. Also: M6 has done the OP-XY part and exporting; the rest of Core is too much for one milestone, so it's to be split.
Playing in from a keyboard moved to Later (D57). Also publishing on GitHub Pages, your list of complaints (D48), and more browser sounds.

**M5, moves, is approved (D50): you like it a lot.** Your list of complaints is still to come (D48). You can:

- press Ideas on a chord and play another one there, lead into the next, give it more or less colour, spread its notes, or move its shape
- fill empty bars on the way to a chord, or find another way than the chords you selected
- start the loop on another chord, stay on one, or change faster or slower
- build a melody: a skeleton or broken chords, then walk between its notes, circle into one, say it twice
- let a bass lead into the next chord, walk, or jump octaves
- play the same beat differently, or take parts away (good on a clone, for scenes)
- ask "Why?" about a move, a chord or a note

**Try it like this.**

| # | Do | Listen for |
|---|---|---|
| 1 | Deep house. Type Am9 for two bars, keep a stab rhythm, select bar 2, *Move the shape* | Which height makes it a loop? |
| 2 | House. Type C, Am, Dm, G. Select the G: *Slide instead*. Then select bars 3 and 4: *Another way to C* | Does it come home better, or just differently? |
| 3 | Cm in bar 1 and E♭maj7 in bar 4, nothing between. Ideas: *Fill the empty bars* | Can you hear the difference between the ways? |
| 4 | Add a lead. *The 3rds*, then *Walk to the next note*, then *Question and answer* | Is it a melody you'd keep? |
| 5 | Clone a beat, and take the kick away in the clone. Switch between them in Scenes | Do you miss it at the right moment? |

**M4, patterns and scenes, is approved (D48): it's great.** You can:

- clone a pattern, go on with the copy, and switch between them while it plays
- keep an idea on a clone
- undo in one pattern without touching another (since D61: one history for the song)
- make scenes: which pattern each lane plays, or that it rests (since D77, muted)
- switch scenes while it plays; the new one comes in when the loop ends
- click a word you don't know, and read a page about the genre you're in (D46)

**Try it like this.** Make a loop you like. Clone the drums and make them busier. Clone the chords and change one chord. In Scenes, make a quiet
start, a full part and a step back, and switch between them while it plays.

**M3b, the rework, is approved (D46):** the ideas are quite good and make pretty good sounding music. You can:

- press Ideas (or I) for what you selected, walk through named options, hear them in the loop, and keep one
- ask for more like one of them
- select several separate beats with Shift, and try one idea on one selection after another (your feedback, D44)
- choose between five house lenses, each with its own grooves, rhythms, bass lines and chords to start from, and two for breaks (D45)
- see in the chord strip where your lanes make a chord sound like something else, read why, and say "that's not it"
- fix a clash after changing a chord
- switch note colours on, with what they mean next to the switch

**Listening list.** About ten minutes. For each: add drums, chords and bass, press play, and keep ideas
until you have a loop.

| # | Lens | Try | Listen for |
|---|---|---|---|
| 1 | House | Groove *Skipping hat*, chords *Two minor chords*, stabs *Threes*, bass *Offbeat* | Does it sound like house, or like a demo of house? |
| 2 | Deep house | *Stripped*, *One shape, three chords*, *Electric piano*, *Skippy roots and 5ths*. Tempo and swing: *Deep* | Does the chord that comes in early feel right? |
| 3 | Garage house | *Jersey*, *Two plain chords*, *Sparse, leaning ahead*, *Root and octave*. Once at *Garage*, once at *Quick and upbeat* | Does it shuffle? Is the quick one what you meant by "garage-y"? |
| 4 | Soulful and jazzy house | *Shaker and tambourine* with *Lifting to home*; *Rim and quiet snares* with *Minor 9th and a 13th* | These are the least certain |
| 5 | House breaks | The groove you start with, *Falling, in minor*, *Electric piano*, *Long notes*. Then swap the groove for *A bar without kick*, and for *Amen, two bars* | Does it still feel like your kind of music, with another beat? |
| 6 | House breaks or Breakbeat | *Impeach the President* and *Funky President*, with and without their own swing. Next to the records | Is the swing what makes them? |

The earlier milestones, as they were when built:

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

**M2 and M3 are built and tried out.** You found the analysis clunky and the rhythm tools unintuitive, so M3b
replaced both: the analysed chords lane, re-rolls, roll history and locks are gone. What they were is in
git and in [the input log](input-log.md).

Not tested yet: sync with the real OP-XY, and how the preview sounds feel.

**Known rough edges:**

- **The house and breaks content is checked on paper only.** For House breaks the modern beats are single lessons, and nobody has transcribed a bass line at that tempo. Soulful and jazzy house rest on the thinnest sources.
- **The moves are checked on paper only,** like everything else. I can't hear them. A separate check of the notes and texts found 33 things, all fixed, with tests for the worst ([what it found](05-move-sample.md#what-the-check-found)).
- **A move on one chord picks its own place** when you have several selected. Select one chord to decide yourself.
- **Melody moves know one note at a time.** With chords in a lead, only timing and octave moves work.
- **The key is guessed from the chords** unless you set one in the top bar. A loop can be in two keys at once, and then "Why?" and *richer* follow the app's guess.
- **The techno and jazz lenses still have the old M3 patterns.** The [research](09-genre-research/README.md) is done, and has to be turned into lenses.
- **The swing percentage isn't the one musicians use.** 100% in the app is 75% on their scale, so "70% swing" is 80 here.
- The analysis still uses fixed weights. "That's not it" is the way out when it's wrong.
- Variations you asked for are kept for the session only, like undo.
- Songs saved before M3b open fine, but their locks are dropped. Their notes don't change.
- Choosing, cloning and removing patterns and scenes can't be undone. Removing asks first.
- A pattern longer than the one it replaces may come in partway, because it stays in step with the other lanes.
- Scenes can be played one after another as a song (D77). Scene and song edits, like muting and choosing patterns, can't be undone; deleting a scene asks first.
- Shortening a pattern hides notes beyond it without deleting them. They come back when the pattern gets longer again.
- **Sync sends every lane** to the device, each on its own channel, on every pass. For a clean copy of one lane, use ● (D53).
- **The recording in the export dialog is 3.7 MB,** loaded only when the dialog opens.
- **Exported notes are straight:** the song's swing isn't in the MIDI file, since FL has its own.
- **The connection's edge cases** (D56) are tested with a pretend OP-XY only. How Firefox on your machine reports unplugging is what counts.
- **A drum row's key on the OP-XY isn't undone,** like the lane's mute: Unmap or another key changes it back.
- **The top bar is full at 1280 px.** A long lens name or a warning on the output chip may push it onto two rows.
- **Songs from before D53 keep their channels** (1, 2, 3… in the order lanes were added), so on the OP-XY they may play the wrong tracks. Set them in the lane's ⋯.
- **The OP-XY's Start and Stop** reach the app only if the device sends them while following the app's clock, which isn't documented.
- Song-wide settings (tempo, swing, key, lens) and mute aren't undoable. Only edits in patterns, and a lane's name, sound and channel, are.

## Working agreements for code

- **One milestone at a time,** and you try each one before the next starts.
- **Tests first for the engine.** Every theory rule gets a test with the example from the docs.
- **Scenario tests grow with the app.** Each step of a scenario becomes testable once its
  features exist.
- **Commits stay small** and say what changed. The input log keeps getting your words and the
  commit hash for each turn.


## Long patterns, steps 1a, 1b and 2 (model, playback and the length control, done)

Pattern lengths are whole bars from 1 to 16 in the model, saves, `setPatternLength`, `doublePattern`, the new-lane default and the harmony reading (D76, `docs/12-feature-designs/long-patterns.md`). `src/engine/model/length.test.ts` holds the tests. Step 1b (playback, done): restart-at-the-longest for lengths that don't divide the cycle (`eventsInWindow` was already origin-relative from song mode and cuts at the cycle; `nextPassEnd` is new, pure and used by `partsOf`), and a length edit while playing applies at the next pass: `Sounding.lengths` freezes every pattern's length when a pass begins (`switching.ts`), so neither the cycle nor a lane's loop moves mid-pass, in scene mode and song mode. Tests in `events.test.ts` and `switching.test.ts`. Step 2 (the length control, done): chips 1 2 4 8 16, a − N + stepper, ×2, and the hidden-notes line (`hiddenPastEnd` in `notes.ts`, tested in `length.test.ts`; e2e S27). Step 4 (the OP-XY gate, done): `src/engine/device/opxy.ts` (`OPXY_MAX_PATTERN_STEPS`, `opxyRecordProblem`, tested in `opxy.test.ts`), used by `record.ts` and the lane header's record button and `.lane-note`; e2e S41. Editors above 4 bars are cramped until step 3.


Step 3 (scrolling lanes view, done): above 4 bars the lanes area is one horizontal scroll box with sticky headers, bars keep their 4-bar width (240 px), and the playhead is followed; up to 4 bars nothing changes. The editors were not rewritten: they measure the wider lane body. Scenario `e2e/s40-scrolling-lanes.spec.ts` (the song is given 8 and 16 bar lengths through a saved file, as the length control is a separate step).

## Song mode (built, D77)

A song is a list of blocks, each a scene (`repeats` is always 1 since D81); Play either loops the edited scene or plays the song (`docs/12-feature-designs/song-mode.md`, and `00-reconciliation.md` for how it fits with the other designs). Built in five steps, each green on its own: the model and migration (version 5: a scene owns a pattern and a mute flag per lane, `arrangement`; since D81 no `playMode`: the Scene | Song tab decides, and saved repeats are expanded into blocks on load); the scene bar and per-scene lane controls with the Scenes screen deleted; the scheduler (passes with a frozen cycle, `ended`, solo applied after `partsOf`, a cue); the song strip (since D80 the Song screen, since D81 the Song tab with a mixer and no repeats); polish (Follow, these docs; the Ideas panel's "heard where" line went in D81, as the Scene tab never plays the song). Solo (`S`) is a transport switch on every lane. Not built: undo for scene and song edits (confirm before delete instead), drag-to-add from outside the page, a scene colour picker. Not checked by hand: sound, a real OP-XY (the pretend one in S17b only), and the drags (done with synthesised mouse events in S26).

## Audio export (built, D78)

Design and as-built notes: `docs/12-feature-designs/mp3-export.md`. Phases 0 to 5 are done (D78, D79); the WAV `smpl` loop chunk and loops from a block's repeats are not built.

| File | What it does |
|---|---|
| `src/audio/rig.ts`, `schedule.ts` | The chain as an object (live or offline, `bypassMaster` for stems) and the one note-scheduling loop live and export share. |
| `src/audio/exportRender.ts` | The render: timeline, events, every recording made, offline rig, scheduled, rendered, cut after the tail, folded for a loop or normalized if asked, peak measured; in windows where `OfflineAudioContext.suspend` exists (`canChunk`), with progress and a real cancel. `planFor` gives the dialog its length. |
| `src/audio/exportTail.ts` | The sound chain's facts for the tail (reverb length, echo feedback, how long a note rings). |
| `src/audio/mp3/encode.ts`, `mp3.worker.ts`, `encodeMp3.ts` | LAME in a worker: the float-to-16-bit and block loop (tested with the real library), the worker that loads `@breezystack/lamejs` lazily, and the main-thread function with progress, abort and `Mp3Unavailable` (the fallback). |
| `src/engine/export/arrangement.ts`, `wav.ts`, `names.ts`, `measure.ts` | Pure: scope to timeline and events, the tail, the WAV file, file names, peak and trimming. |
| `src/engine/export/finish.ts`, `chunks.ts` | Pure: `foldTail` (loop-ready) and `normalize` (-1 dBFS); the 8 s pause points on 128-frame quanta and the split of notes by the window they start in. |
| `src/ui/exportHub.ts`, `download.ts`, `ExportDialog.tsx` | The dialog's state (remembered format and quality), the download anchor, the dialog. |
| `src/ui/CreditsDialog.tsx`, `credits.ts`, `public/licenses/LGPL-3.0.txt` | Credits and licences, opened from View options. |
| `e2e/export-chunked.chromium.spec.ts` | Only with `CHROMIUM_PATH` set (a `chromium` project in `playwright.config.ts`): the windowed render equals the one-go render (to 4e-7), progress climbs, cancel stops it, the dialog shows a percentage. |
| `e2e/s28-export-audio.spec.ts` | S28: scene and lane as WAV (header, duration, peak), as MP3 (frame sync, size per kbps, 128 vs 192), the credits, the WAV fallback when the encoder file is blocked, a loop-ready WAV of exactly the body's length with Normalize landing at -1 dBFS, Export all lanes, and an opt-in timing run (`EXPORT_PERF=1`). |


## Compatibility with the deployed saves

Songs saved by the build on GitHub Pages (fd68643, `version: 4`) are held in `src/engine/model/__fixtures__/compat/` (28 seeded random songs made with the old store/model, plus 11 hand-made version 1-4 saves) with the notes the old engine played per scene. `compat.test.ts` checks that each loads, round-trips, is structurally sound, loses nothing, becomes one block per scene in order, and that every scene sounds the same under the current engine. The README there says how to regenerate. Not covered: real user data, UI-made saves, the library/localStorage paths and forward compatibility (old build reading new saves).
