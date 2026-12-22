# Functional requirements

A first draft, distilled from docs 00–05. Every requirement names its source, so you can trace
it back to where we decided it. It describes *what* the app does. *How* it looks is in
[the UX flows doc](07-ux-flows.md).

**Priority:**

- **Proto** is needed for the first prototype, which exists to validate the main ideas below.
- **Core** is needed for the app to be useful day to day, after the prototype.
- **Later** is wanted, but not soon.

**Sources** use the IDs from the other docs: D and the requirement IDs from [the brief](00-brief.md),
P from [design problems](03-design-problems.md), S and F from [scenarios](04-scenarios.md), and
H, M and R move IDs from [the move sample](05-move-sample.md). "01" means [ideation](01-ideation.md), and
"10" [the device and DAW research](10-device-and-daw-research.md).

---

## What the prototype must validate

These are the ideas everything else rests on. If one fails, the design changes, so the prototype
tests them before anything else is built.

| # | Idea | Why it's risky | Validated when |
|---|---|---|---|
| V1 | Lanes with a function produce fitting material by themselves (D15, D22) | Generated material may sound generic or wrong for the genre | A stab lane and a drum lane sound like house without touching a dial |
| V2 | Moves on a selection, auditioned as a looping ghost (P1) | The browse-audition-keep loop may feel slow or confusing | You can try three options on a chord in under a minute, by ear |
| V3 | Effective harmony read across lanes, shown in the chord strip (P3, D40) | The most ambitious engine job (A13) | A bass note changes the reading, and the reading makes sense to your ear |
| V4 | Clone and elaborate, then compose scenes (D10) | May feel heavier in an app than on the device | You build the S7 arrangement without friction |
| V5 | Built-in explanations teach without getting in the way (H5, H7) | Too much text, or too little to be useful | The one-line answers are enough most of the time (S9) |

Printing to the OP-XY is the app's purpose, but it isn't a design risk in the same way. It gets a
throwaway timing test first (02, part 3) and joins at Core.

---

## Song and lanes

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-L1 | A song has a key (read from the music or set), a tempo and a song-wide swing amount | P3, D18 | Proto |
| FR-L2 | Each pattern has its own length: any whole number of bars from 1 to 16 (chips 1, 2, 4, 8, 16, a stepper for the rest, and ×2 that cuts off at 16; shrinking keeps the notes past the end, hidden, with a one-line note saying how many).  There's no song-wide loop length. Lanes loop independently, and the editors line up on the longest pattern playing, with shorter patterns repeating faintly. Changing a length is an undoable edit to that lane | D19, D28, D76 | Proto |
| FR-L3 | You add lanes with a function: chords, bass, lead, drums | D15 | Proto |
| FR-L4 | More functions, such as pad or arpeggio | F1 | Later |
| FR-L5 | You select a lane, and anything you enter goes into it | D15 | Proto |
| FR-L6 | A lane's notes change only when you change that lane, or keep an idea for it | D9, D40 | Proto |
| FR-L7 | One lens for the whole song | P6 | Proto |
| FR-L8 | Lenses per lane, several at once, combined by role for rhythm: one is the base and keeps the time (P6) | D13, P6, D41 | Core |
| FR-L16 | Subgenres are built from a base genre, named parts of others, and things of their own | D41, P6 | Proto |
| FR-L9 | Each lane is played by the app or by the device, with an obvious toggle | F11 | Core |
| FR-L10 | A lane's function is chosen when you add it and can't be changed afterwards | D26 | Proto |
| FR-L11 | Mute per lane. Muting is a listening switch, not an edit: it isn't undone with the lane's notes, but it's saved with the song | D27 | Proto |
| FR-L12 | Rename a lane. The function is only shown separately when the name doesn't already say it | D15 | Proto |
| FR-L13 | Removing a lane asks for confirmation, and its control is kept apart from everyday ones like undo and redo | D30 | Proto |
| FR-L14 | Each function has a home octave range. The editor opens there, and the sound choices offered suit the function | D31 | Proto |
| FR-L15 | Lengthen a pattern by repeating its contents: ×2 doubles it (1 to 2 bars, 2 to 4) and copies its notes and chord spans into the new half, as one undo step. Picking a longer length on the switch leaves the new bars empty | D33 | Proto |

## Entering and editing notes

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-E1 | Enter a chord by name into a chords lane over a span | S1 | Proto |
| FR-E2 | The entered chord gets a voicing that fits the lens and the section's note count | P5, H8 | Proto |
| FR-E3 | A piano roll per lane: add, move, resize and delete notes | U1 | Proto |
| FR-E4 | Move or delete a whole chord stab as one unit | D22 | Proto |
| FR-E5 | A step grid for drum lanes, with accents | S4 | Proto |
| FR-E6 | Notes are the only truth. Chord spans are markers over them | P2 | Proto |
| FR-E7 | Play notes or chords in from the OP-XY or another keyboard, into the selected lane, with partial quantise. Less wanted since the OP-XY doesn't send its keys (D55, D57) | S3, 01, D57 | Later |
| FR-E8 | Always-on capture: keep the last few bars you played, even if nothing was armed | S5, D57 | Later |
| FR-E9 | Chord capture into a "last played" slot that you place yourself | S11, D57 | Later |
| FR-E10 | A chord you played or placed by hand keeps its exact voicing. Moves keep it or ask first | F21 | Core |
| FR-E11 | Set harmonic rhythm (how often chords change) by hand | S3 | Core |
| FR-E12 | Piano roll selection: a click selects one note, a double-click selects its whole stab, and a drag over empty space selects every note in the rectangle | D29, D22 | Proto |
| FR-E13 | Right-click deletes a note. Holding the right button and sweeping deletes every note passed over | D29 | Proto |
| FR-E14 | Copy, cut and paste notes (Ctrl+C, Ctrl+X, Ctrl+V), also between lanes. Paste lands at the mouse position, or straight after the copied notes | D29 | Proto |
| FR-E15 | Pasting into a lane with another function moves the notes by whole octaves into that lane's range | D31 | Proto |
| FR-E16 | Placing a note plays it on the lane's sound, whether or not the loop is playing: adding a note, clicking one, dragging notes to another pitch, adding a drum hit, entering a chord (its new voicing). Removing stays quiet | D32 | Proto |
| FR-E17 | Entering a chord over existing notes keeps the number of notes in each stab and the contour of the top notes, only changing pitches to fit the new chord. With no notes there, it adds the lens voicing as now | D35 | Proto |

## Analysis

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-A1 | Read the effective harmony from all sounding lanes, summarised per span | P3 | Proto |
| FR-A2 | Show multiple readings where the harmony is ambiguous, most likely first | S1, A1 | Proto |
| FR-A3 | The chord strip marks a typed chord where the music makes it sound like something else ("sounds like G7"), and shows faintly the chords your other lanes imply where you typed nothing. A chord that comes in early isn't marked | D40 (was D17, F15) | Proto |
| FR-A4 | Click a mark to read why. "Call it G7" renames your chord without changing notes | D40 (was the analysed chords lane, D17) | Proto |
| FR-A5 | After you change a chord, the app says which lanes now clash with it. Clicking that opens Ideas for that lane with the fix first: to the nearest chord tone. Leaving it is fine, and any other idea redoes the bar | D17, S9, D40 | Proto |
| FR-A6 | Notes are coloured by how they fit the harmony (measured against the chord you typed where there is one, so a held melody note can still show as tense). Off until you switch it on in the ⋯ menu next to Lanes/Scenes, which also explains the colours. While on, selecting one note says what it is to its chord | 01, F13, D40 | Proto |
| FR-A7 | Read a key from a melody alone, with weaker alternatives listed | S3 | Core |
| FR-A8 | The reading follows the scene you're hearing | F12 | Core |
| FR-A9 | Correct a reading: "That's not it" makes the app use your chord, or the next reading, for as long as the music there stays the same. Marking single notes as structural may follow later | P3, S3, D40 | Proto |

## Moves and previews

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-M1 | Moves are data, written to the template in 05 | 05, A7 | Proto |
| FR-M2 | Moves that apply to a selection are listed in the Ideas panel, as families. The panel has two halves per lane: chords and their rhythm, or something new and what you can do with what's there | P1, T3, D40, D49 | Proto |
| FR-M3 | Everything the app proposes plays as a preview in the loop, drawn as ghost notes. "As it is" compares with the original; Keep puts it in the song. A preview never starts the sound by itself | 01, P1, D40, D42 | Proto |
| FR-M4 | Kept moves become ordinary notes straight away | D3, S2 | Proto |
| FR-M5 | Decoration moves act on the whole selection in one action | F18 | Proto |
| FR-M6 | A first catalogue of moves, broad enough that you rarely want something that isn't there. The twelve planned ones (H1, H2, H4, H5, H20, R1, R2, R5, M1, M4, M9, R11) are part of it. What's in: [05](05-move-sample.md#whats-in-the-app-m5) | 05, D48 | Proto |
| FR-M7 | Pairings can be switched on during a preview | P1 | Core |
| FR-M8 | Ordering from familiar to adventurous. Moves that don't apply are hidden with what else changes nothing, and say what they need when you show them (built in M5) | T3, D44 | Core |
| FR-M9 | Search the whole catalogue by name | 01 §7 | Core |
| FR-M10 | Lenses contribute their own moves | D22, R11 | Core |
| FR-M11 | Plain-word labels on every move and route | S11 | Proto |

## Generators and tools

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-T1 | **Ideas** (button or I) lists named options for what you selected, or for the whole focused lane, grouped in families, from the lens: grooves, drum rows, stab rhythms, bass lines, chords to start from. The same situation always gives the same list. A typed chord is a held block (D38) | D22, D40 | Proto |
| FR-T2 | What you didn't select never changes: beats, notes or drum rows. You can select several separate stretches of beats (Shift adds or takes out), and an idea, a chord or Clear works on all of them (D44). This replaces locks. Variations leave the rows alone that define the genre, such as the kick | S4, F6, D40 | Proto |
| FR-T3 | "More like this" adds close variations below an option. They stay in the list, so you can always go back to one. This replaces re-rolls and their history | F17, D40 | Proto |
| FR-T4 | Options built against another lane name it ("Fill the gaps of Chords"). Its hits show faintly while one previews | R10, P2, D40 | Proto |
| FR-T5 | Skeleton from chords for a lead (guide tones), and roots for a bass: first in their Ideas list | M9, D40 | Proto |
| FR-T15 | Each option says in one plain sentence what you'll hear, which genre it was borrowed from, and the record it was transcribed from, if any | D41, A1 | Proto |
| FR-T17 | The selected idea stays selected when the selection changes, worked out for the new one. The list holds only ideas that change something there. If the selected one doesn't, it stays with a warning, and there's nothing to keep | D44 | Proto |
| FR-T18 | A groove taken from a record can bring the swing measured there. It's offered while you try the groove, and your tempo stays | D45 | Proto |
| FR-T16 | A genre's usual tempo and swing are offered in the drums' Ideas, with yours one click away. A lens never sets them by itself | D41, D21 | Proto |
| FR-T6 | Detour planner within one loop: named ways through empty bars to the chord after them, or another way than the chords you selected (built in M5 as a family) | H24, S11 | Proto |
| FR-T7 | Density and syncopation as tweaks on a lane's rhythm | R6 | Core |
| FR-T8 | Harmonise a selected melody, reusing the planner's routes | S3 | Core |
| FR-T9 | Spice dial that respects note count | H23, H8 | Core |
| FR-T10 | Variation with a period longer than the loop is offered as a clone | F19 | Core |
| FR-T11 | When something is outside what notes can do, the app says so | F20 | Core |
| FR-T12 | Chord pads, opened when you ask | S5, D21 | Later |
| FR-T13 | Walking bass | S2 | Later |
| FR-T14 | Tension curve | R8 | Later |

## Patterns and scenes

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-P1 | Each lane holds patterns. Clone the current one in a single action, or keep an idea on a clone. An empty pattern, renaming and removing are in the lane's ⋯ | D10, D47 | Proto |
| FR-P2 | Scenes: in each scene every lane has a pattern and a mute flag (muting a lane in a scene is the rest). The scene bar always shows; New is an empty scene (all lanes muted), Clone copies the edited one, Rename, Delete. No separate scenes screen | F14, D47, D77 | Proto |
| FR-P3 | Switching patterns or scenes while playing takes effect at the next loop boundary: a pattern at the end of its own loop, a scene when the longest pattern ends (a pass, whose length is fixed when it begins). Muting is heard at once. On the Song tab a click on a scene changes nothing you hear; only a cue does. What's waiting shows. A pattern just made is heard at once | P7, D47 | Proto |
| FR-P6 | Play scenes one after another, as a song: a list of (scene, repeats), repeats being whole cycles of the scene. The Scene | Song tab decides what Play does: on Scene it loops the edited scene, on Song it plays the song, which stops at its end or loops. A scene plays twice by being in the song twice (no repeats, D81); the Song tab edits the blocks and balances the lanes in a mixer | V2, D77, D81 | Core (built) |
| FR-P4 | More than 9 patterns per lane in the app. Only those you print need to fit the device | P4 | Core |
| FR-P5 | When a lane no longer fits another (after a length change), offer to regenerate now or add a to-do | D24 | Core |

## Playback and sound

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-S1 | Loop playback with play and stop. Nothing requires stopping. Every note plays on every pass, including the first step | J1 | Proto |
| FR-S2 | MIDI out to the OP-XY, one channel per lane, scheduled ahead with timestamps | D4, A9 | Proto |
| FR-S3 | A small browser sound set: keys, stab, pad, bass, pluck and a drum kit, matched to the lens | D4, D23 | Proto |
| FR-S4 | Without the device, everything plays through browser sounds, with one notice. Unplugged while chosen: the music goes on through the browser sounds, a notice says so for a few seconds, and the record and kit dialogs close. Plugged back in: the device you chose is taken again, with a notice | S12, D56 | Proto |
| FR-S10 | After a reload, the app connects to the MIDI device you chose last by itself, if the browser still allows it without asking (D21); choosing the browser sounds is remembered as well | D56 | Proto |
| FR-S11 | Leaving a device for another output while playing sends it all notes off and, with sync, Stop, so nothing hangs on it | D56 | Proto |
| FR-S12 | Playback in a tab you can't see stays steady (it schedules further ahead), and after the computer sleeps it carries on from where it is instead of playing everything it missed at once | D56 | Proto |
| FR-S5 | Follow the OP-XY's clock, for when the device leads. Since D50 the app leads; this is for later, if leading from the app turns out not to be enough | S6, D50 | Later |
| FR-S6 | **Sync** (D50): with a MIDI output chosen, the app sends MIDI clock (24 pulses per quarter, straight; swing is in the notes), also while stopped, so the device shows the app's tempo. Play sends Start just before a pulse, and the loop begins on that pulse; Stop sends Stop. One switch next to the output, on unless you switch it off, remembered in the browser | J2, J3, D50 | Proto |
| FR-S9 | When the MIDI device won't take what's sent (another program or tab holding it, say), the output chip shows a warning that says so, instead of the app going quiet. Choosing the device again tries again | J1 | Proto |
| FR-S8 | With browser sounds, MIDI settings (a lane's channel) are hidden. They're kept in the song | D53 | Proto |
| FR-S7 | Start and Stop from the device (the MIDI input with the same name as the output) start and stop the app, and aren't sent back. Start and Continue both start from the top | J3, D50 | Proto |

## Printing to the OP-XY

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-R1 | ~~Print a pattern to a track and pattern, with a device checklist~~. Replaced by FR-R5: printing for MIDI devices in general can't be designed without other devices | S6, D50, D53 | – |
| FR-R5 | **Record into the OP-XY**, only offered when the output's name says OP-XY: a red ● on the focused lane solos it and opens a dialog with the track to select (the one that plays the lane's channel), the pattern length in steps, and how to arm (record ● then play ▶, together). **Record** plays exactly one pass of that lane, with clock, Start and Stop (turning Sync on if it was off), and says when it's done. While it's open, Space records too, and a Start from the device is ignored, so nothing loops into the device. Closing it unsolos the lane | D53 | Proto |
| FR-R6 | A new lane's MIDI channel follows the OP-XY's tracks: drums 2 then 1, bass 3, chords 4 then 8, 6, 7, lead 5 then 6, 7, then any free one. Existing songs keep their channels | D53 | Proto |
| FR-R2 | Notes crossing the loop point end at it, as in playback (decided with FR-R5) | S6, D53 | Proto |
| FR-R3 | ~~Print state per pattern, with "changed since print" markers~~. Dropped with printing (D53) | F22, D53 | – |
| FR-R4 | Fit longer passages using the device's scale, with a density check while you edit | S6, F7 | Later |

## Drums on the OP-XY (D54, built)

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-K1 | A drums lane holds a **kit map**: which OP-XY note each drum row plays. It's saved with the lane and only changes what goes out over MIDI; notes keep their rows (FR-E6), and browser sounds don't use it | DM1, D54 | Proto |
| FR-K2 | With an OP-XY as output, an unmapped row sends nothing. With another MIDI device, rows send their General MIDI notes, as now | DM1, D54 | Proto |
| FR-K3 | With an OP-XY as output, each row's name has a small icon: faint and crossed when unmapped, plain when mapped (hover: "Kick plays C3 on the OP-XY"). Nothing shows with browser sounds | DM2, D54 | Proto |
| FR-K4 | **Map one row:** click its icon for a dialog with the OP-XY's keyboard, F3 to E5, laid out like the device (black keys; the lower row square, F♯ A♯ C♯ D♯ one and a half wide). A key clicked plays on the OP-XY, on the lane's track, and becomes the row's note; the last one counts. Rows already mapped show as white outline icons on their keys. A note-on that comes in from the device maps too (the OP-XY only sends them as a controller). Done, ×, or Escape closes | DM3, D54, D55 | Proto |
| FR-K5 | **Map the kit:** one button opens the same dialog for the rows the pattern uses, unmapped first, one after another ("2 of 5"), with Next or Skip. If it's playing, each row joins in on the OP-XY as soon as it's mapped | DM4, D54, D55 | Proto |
| FR-K6 | **Remap** by clicking a mapped row's icon again and choosing another key; Unmap in the dialog, or right-click the icon | DM5, D54 | Proto |
| FR-K7 | A drums lane moved onto a channel another drums lane has mapped takes that map, if it has none (same track, same kit). New lanes get a free channel, so they start empty | D54 | Proto |
| FR-K8 | Recording into the OP-XY (FR-R5) names the rows the pattern uses that aren't mapped, since they won't be recorded | D54 | Proto |

## Sounds (P10, D62–D64, D66; batch 1 built)

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-SN1 | A lane's sound is an **instrument family** with settings, saved with the lane and undoable. Families per role: chords (electric piano, organ, piano, synth stab, strings and pads, brass stab), bass (sub, synth bass, organ bass, FM bass, acid, reese), lead (pluck, synth lead, bell, hoover), drums (one kit with a character: 808, 909, 707, dusty, funk, minimal) | SO1, SO2, SO4, D63 | Core |
| FR-SN2 | **Controls per family,** 0–100: its own first (Bark, Tremolo, Snap, Grit, Air, Pluck, Shape, Tune…), then those of Brightness, Length, Attack, Warmth, Width, Space (a shared reverb) and Echo (a shared delay in note values) that suit it, some renamed for it (a kit's Decay, Drive and Room) (D67) | SO4, D63, D67 | Core |
| FR-SN3 | Drums: each row has Tune, Decay and Level; the kit has Grit and Room | SO4, D63 | Core |
| FR-SN4 | **Each genre's own sounds:** a few named sounds per lane role, each a family with settings, from the research; stand-ins say what they stand in for. The first is what a new lane gets, and *Genre's sound*. Changing lens changes what's offered, never a lane's sound (D9) (D67) | SO1, SO5, D63, D67 | Core |
| FR-SN5 | **The Sound panel:** the lane's sound as a chip in its header (the genre sound's name when it matches one); a click opens a panel at the bottom: on the left the genre's sounds and all instruments, on the right, a quarter wide, the controls and *Genre's sound* (D67) | SO4, D63, D67 | Core |
| FR-SN6 | **Heard at once:** a moved control is heard while playing; while stopped, letting go plays a short chord or note on the lane, never the loop (D32, D42) | SO3, D63 | Core |
| FR-SN7 | **No lag:** families are rendered ahead into short recordings, cached, re-pitched between roots; live voices while rendering; live filter, drive and envelopes per lane, one shared reverb and delay; acid live | SO3, 11 | Core |
| FR-SN8 | Songs from before keep sounding much the same: keys becomes electric piano, stab synth stab, pad strings and pads, pluck pluck, bass synth bass, the kit 909 | D63 | Core |
| FR-SN10 | For the genres to come (D66): drum characters *Hardgroove* and *DnB*; drum rows for toms, congas, bongos, cowbell and crash; a *Glide* on the sub | D66 | Core |
| FR-SN9 | Acoustic instruments (piano, upright bass, brushed drums) as small sample sets with a clear licence, with a jazz lens | SO5, 11 | Later |

## Sharing and other apps

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-D1 | The app is published as a static site (GitHub Pages) that friends can open. Songs stay in their own browser. **Built (D72):** every push to `main` deploys it | SH1, D51, D72 | Core |
| FR-D2 | **Export to FL Studio…** in a lane's ⋯: a dialog that downloads the pattern's `.mid` at once and shows your recording of dragging it from the browser's downloads onto FL, with where to drop it. The same in every browser: FL refuses a file dragged straight out of Chrome or Edge (D59, D60), and its Ctrl+V and Ctrl+Shift+V can't take notes from a browser (10) | SH2, SH4, D51, D57, D58, D60 | Proto |
| FR-D3 | **Save as MIDI file** in a lane's ⋯, in every browser: a Standard MIDI File with the pattern's notes as written (no swing), the song's tempo, 4/4, and the pattern's length. Chords, bass and lead: one track on the lane's channel | SH3, SH5, D51, D57, D58 | Proto |
| FR-D4 | **Drums in a MIDI file:** a track per drum the pattern plays, named after it, every hit on C5, so FL's import makes a channel per drum playing its sample as it is. Or, chosen in the export dialog, one kit on General MIDI notes on channel 10, for FPC and the like | D58 | Proto |

## Explanations

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-X1 | Ask "why?" on any chord, note or move, including ones you entered yourself | 01 §6 | Proto |
| FR-X2 | A one-line answer first, with a longer one only on request. A move already says in one line what it does, so its "Why?" gives why it works, when to use it and what to watch out for | E1, S9 | Proto |
| FR-X3 | Nothing explains itself unless you ask | D21, H7 | Proto |
| FR-X4 | Hear your bars with and without a change | 01 §6 | Core |
| FR-X5 | Every term the app shows can be looked up where you see it, in words for someone who doesn't know the concepts: a faint dotted line, and a small card when you click | D43, D46, E5 | Proto |
| FR-X6 | A page per genre next to your music: what makes it what it is, how to build it up, what to listen for, what's often said but isn't true, and how sure it is | D46, P9 | Proto |

## History and saving

| ID | Requirement | Source | Priority |
|---|---|---|---|
| FR-H1 | **Undo for the whole song** (D61): Undo and Redo in the top bar, and Ctrl+Z / Ctrl+Shift+Z, take back the last edit anywhere and show the lane and pattern it was in. A later edit elsewhere survives undoing an earlier one. Was per pattern (F17, D47) | F17, D47, D61 | Proto |
| FR-H2 | Automatic saving in the browser | F22 | Proto |
| FR-H3 | A to-do list, where each item takes you to the spot | D24, F22 | Core |
| FR-H4 | Save a song to a file and load one from a file. Loading adds a new song and never overwrites one; a file that isn't a song is refused with a message | F22, D34 | Proto |
| FR-H5 | Recently rejected ghosts stay available for a while | F17 | Later |
| FR-H6 | A song library: new song (the current one stays), open from a list (most recently edited first, with lens and lane count), duplicate, delete, rename. Every song saves itself; a reload reopens the last song; undo doesn't carry across songs | D34 | Proto |

---

## Constraints

Not features, but every feature has to respect them.

- **Firefox** is the main browser (D5).
- **Usable by mouse alone**, with the keyboard as acceleration (D7).
- **No LLM.** The engine is deterministic, with a curated catalogue (D1).
- **No cascades** (D9). Since D40 there's no exception left: a chord edit changes its own lane, and the rest is offered.
- **No meters.** Limits appear only when you run into them (D11).
- **Nothing appears unasked** (D21).
- **Timing** must be tight enough that the OP-XY records what you heard (A9).
- **A static site** (D51): no server, so everything stays in the browser, and anything that needs an install is optional.

## Open questions

- **The name for a lane's "function".** Role, function or intent?
- **How the detour planner fits in 4 bars.** Within one loop it only fills gaps, which is enough
  for S11 but not for H3's "2 extra bars". That waits for long passages (D19).
- **Which moves are still missing** is for your list of complaints (D48).
- **The OP-XY's default kit layout as a quick start** (FR-K1–K8)? Not built; it would need the layout.
- **Should the device be able to lead** (FR-S5)? Only if the app leading isn't enough in practice.
