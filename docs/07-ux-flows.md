# UX flows and UI

A first draft of how the app is laid out and how the main tasks flow through it. It covers the
Proto requirements in [the requirements doc](06-requirements.md) (FR IDs below) and follows the
scenarios in [04](04-scenarios.md). Wireframes are text. We skipped the clickable mockup and the
throwaway prototype and are building the real app in slices ([the build plan](08-build-plan.md)),
so this doc is updated whenever your feedback on the app changes a flow.

The flows follow [the redesign](03-design-problems.md#redesign-after-m3-d39-d40): one Ideas panel for
all help, previews for everything the app proposes, and marks in the chord strip.

---

## Principles

Collected from the earlier docs. Each screen below should be checked against them.

1. **Your selection is the query** (01 §7). What the app offers is about what you've selected.
2. **Nothing appears unless you ask** (D21). These two pull against each other, and I'd resolve
   them like this: selecting something shows a **small action bar** with a few buttons. Panels,
   lists and explanations only open when you click one of them. All help is in one panel, **Ideas**.
3. **One focused lane at a time** (01 §7). Other lanes shrink to thin strips that still show their
   hits faintly, so you keep the context (P2).
4. **No single main view** (F4, F14). There are two equal tabs, and the tab is the mode (D81): **Scene**, where you edit one scene and hear it on a loop, and **Song**, where you edit the song and hear it.
5. **Mouse first** (D7). Every action has a visible button. Keys are shortcuts for those buttons.
6. **It keeps playing** (J1). Browsing, previewing and switching patterns all work while the loop
   runs, and changes come in at the next loop boundary.

---

*Since D73 the app calls a lens a **genre**; this doc keeps "lens" for the same thing.*

## Layout

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ TOP BAR   transport · song name ▾ · ↶ ↷ · [Scene|Song] · tempo · swing · key · genre · output    │
├───────────────────────────────────────────────────────────────────────────────────┤
│ SCENE BAR    Scene 1  Scene 2 …            + New · Clone · Rename · Delete        │
├───────────────────────────────────────────────────────────────────────────────────┤
│                                                                                   │
│ MAIN AREA    the lanes (Scene tab), or the library, timeline and mixer (Song tab)  │
│                                                                                   │
├───────────────────────────────────────────────────────────────────────────────────┤
│ ACTION BAR   appears when something is selected, or                               │
│ IDEAS PANEL  takes its place when you press Ideas                                 │
└───────────────────────────────────────────────────────────────────────────────────┘
```

There are two tabs, switched with **Scene | Song** in the top bar (D80, D81, remembered in this browser): the Scene tab, with the
scene bar above the lanes, and the Song tab, which replaces the lanes, scene bar and action bar. **The tab is the mode:** Play loops the edited scene on the Scene tab and plays the
song on the Song tab, so what you edit is what you hear, with no mixed states. Switching the tab while it plays does not stop it: the other mode takes over when the current pass ends. The old Scenes screen stays gone (D77). The song settings sit in one slim row with no boxes (D52): what you change while listening,
tempo and swing (with its **8ths/16ths** switch), stays a live control with a short grey label beside
it; what you set once, key, lens and output, is a quiet chip showing its value, which opens its list
on a click.
There's no loop length in the top bar: length belongs to each lane's pattern (D28). The song's
name sits next to play; click it to rename, and ▾ opens the song menu (Flow 11). The **⋯** next to
Scene | Song holds view options: for now note colours, with what each colour means. The **?** next to it opens the pages about genres and words
(Flow 12). At the right, the **output** chip chooses browser sounds or a MIDI device; with a device chosen, a small **Sync** chip sits
next to it (Flow 9, D50).

The panel sits at the bottom so the music stays visible above it while a ghost plays. It closes
when you keep something, or with Escape or its close button, which drop the preview. The focused lane stays in view above it.

---

## The Scene tab (the lanes)

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ ▶ Song ▾ [Scene|Song] ⋯ ?  122 BPM │ Swing ━○ 30% [8ths|16ths] │ No key ▾  Deep house ▾  Browser sounds ▾ │
├────────────────────┬──────────────────────────────────────────────────────────────┤
│ Drums [M]          │ ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ ┆ ░ · ░ · ░ · ░ · ░ · ░ · ░ · ░ │
│                    │   (a 2-bar pattern: bars 3–4 repeat it faintly)              │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ Stabs [M]      [⋯] │ │ Am9         │ Am9          │ Gm9  sounds like Gm9/A │ Gm9  │ │
│   [    Ideas    ]  │  B ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│   Bars [1|2|4|8|16] −3+ ×2  │  G ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│   [↶ Undo][↷ Redo] │  E ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│                    │  C ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ Bass [M]           │ ─   ─     ─   ─       ─   ─     ─   ─                        │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ + Add lane         │                                                              │
└────────────────────┴──────────────────────────────────────────────────────────────┘
```

- **Lane header** (D77), three rows for every lane, focused or not: name, function, **M**, **S**, and when focused ● and ⋯; the volume slider; the
  pattern buttons **[1][2][+]**. Click a header to focus that lane. Who plays it (app or device) comes later. Below them, the focused lane has Clone, Sound and
  the length; a line of small print (`.lane-note`) is for things to say about the lane.
  - **Name:** double-click to rename. The function is shown under the name only when the name
    doesn't already say it, so a new chords lane reads "Chords" once, not twice. The function is
    fixed once the lane exists (D26).
  - **Mute [M]:** always visible, lit when on, and per scene: *Mute in Verse*. A muted lane in a scene is the rest that scenes used to have, and it keeps its
    pattern, so un-muting comes back to it. Muting is heard at once, even while the loop runs. Not an edit, so undo doesn't touch it (D27, D77).
  - **Solo [S]:** hear only this lane while you listen. Not saved, not part of the scene.
  - **Pattern buttons [1][2][+]:** the lit one is what the lane plays in the scene you are editing, muted or not (choosing one while it's muted doesn't un-mute it).
    **+** is a new empty pattern. While it plays, a pattern you pick comes in at the end of its own loop and blinks until then.
  - **Focused lane only:** **Clone**, its **Sound**, pattern length
    (chips 1, 2, 4, 8, 16 and a stepper − N + for the exact bars, 1 to 16, undoable, D28, D76; ×2 at more than 8 bars is cut off at 16, and its tooltip says so; after shrinking, a quiet line in the header says "N notes after bar B are hidden. Make the pattern longer to get them back.", with no dialog, and undo restores them; picking a longer one leaves the new bars empty, while ×2 doubles
    the pattern and repeats what's in it, D33). Undo and redo are in the top bar, for the whole song (D61).
  - **●** (red, only with an OP-XY as output): record this lane into it (Flow 9, D53).
  - **⋯:** what you rarely change: the preview sound (only those that suit the function, D31), the MIDI channel (only with a MIDI output, D53), the pattern's name, removing a pattern, and **Remove lane**, red and asking first, far from undo and redo (D30).
- **Lengths:** lanes loop independently. Every editor spans the longest pattern that's playing, so
  bars line up across lanes, and a shorter pattern repeats faintly in the rest. You edit only the
  real bars, not the faint repeats.
- **Above 4 bars the lanes scroll (D76):** up to 4 bars the editors fit the screen, as before. Longer than that, a bar keeps the width it has at 4 bars and the lanes
  area scrolls sideways as one box, so bars stay lined up across lanes. The lane headers stay put at the left; the scene bar and song strip don't scroll. While playing,
  the view follows the playhead (it jumps so the playhead sits about a quarter in from the left when it leaves the screen); scrolling by hand stops that until the next
  Play. It follows only while the playhead is shown (not when another scene is sounding). Bar numbers are all shown, every 4th bold. The piano roll still scrolls
  up and down by itself.
- **Chord strip:** above every chords lane, also when it isn't focused, so you can see the chords
  while you work on the bass. Where the other lanes make a chord sound like something else, it says
  so in small print. Where you typed nothing, the chord your lanes imply shows faintly in italics.
  Extra colour isn't worth a mark (a 9th in the melody over Am7 is still Am7), and neither is a chord
  that comes in a little early.
- **Ruler:** bass, lead and drums lanes have a thin ruler instead. Drag across it to select beats. In both, Shift adds separate beats or chords.
- **Note colours** (view ⋯, off by default, FR-A6): in the chord, not in it but sits well, or rubs
  against it. While they're on, selecting one note says what it is to its chord. With **Why?** it does so without them too.
- **Focused lane:** a piano roll for chords, bass and lead lanes, and a step grid for drums. The
  piano roll covers the whole piano range and opens on the lane function's home register (D31).
- **Thin strips:** the other lanes, so you can see how they line up.

---

## The scene bar (Scene tab) and the Song tab (D77, D80, D81)

**Scene tab** keeps the scene bar above the lanes, so a scene can be edited in context: a chip per scene (a tiny strip, one bar per lane, lit when the lane is heard there),
**+ New**, **Clone**, **Rename**, **Delete**. Click a chip to edit that scene; while it plays, the old one says *playing* and the new one *next* until the pass ends.
**New** is an empty scene: every lane keeps its pattern but is muted, and you build it up by un-muting. **Delete** asks first, and says how many blocks of the song it takes with it.
Play loops this scene. A lane's **M** here is the scene's own mute (composition, saved); **S** is solo for listening.

**Song tab: layout rationale.** The first Song screen carried too much (Turn 51), and the second still had a tools row, repeat counts, a horizontal activity strip that stretched with the block, and two ways of saying
what Play does (Turn 52). Now there are four quiet zones and no row of tools: a header with Loop, Follow, the length and zoom; the scene library at the left; the timeline of blocks; and
the lower half of the screen, a mixer. The upper and lower halves are each about half the height, nothing scrolls the page, and 8 lanes fit side by side.

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│ ▶ Song ▾ ↶ ↷ [Scene|Song] ⋯ ?        tempo · swing · key · genre · output           │
├─────────────────────────────────────────────────────────────────────────────────────┤
│ ⟲ Loop  Follow                                              36 bars · 1:12    [−][+]│
├────────────┬────────────────────────────────────────────────────────────────────────┤
│ Scenes +New│ 1   2   3   4   5   6   7   8   9  10  11  12  13  14  15  16  17 …    │ ← bar ruler
│ ▮ Scene 1  │ ┌──────────────┐┌──────────────┐┌──────────────┐┌──────────────┐ ┌─┐   │
│ ▮ 4 bars   │ │▮ Scene 1   × ││▮ Scene 2     ││▮ Scene 1     ││▮ Scene 3     │ │+│   │
│ ▮ Scene 2  │ │▮ ▶ 4 bars    ││▮ 4 bars      ││▮ 4 bars      ││▮ 4 bars      │ └─┘   │
│ ▮ 4 bars   │ └──────────────┘└──────────────┘└──────────────┘└──────────────┘       │
│ ▮ Scene 3  │   ▮ = a column of one cell per lane (lit: heard in the scene)           │
├────────────┴────────────────────────────────────────────────────────────────────────┤
│ Mixer   M and S here are for listening and are not saved               Listening: 1 muted [Clear]│
│ ┌─────┐┌─────┐┌─────┐┌─────┐                                                        │
│ │-3 dB││-8 dB││ 0 dB││-4 dB│  a vertical fader per lane (the lane's own volume)     │
│ │  ┃  ││  ┃  ││  ┃  ││  ┃  │                                                        │
│ │ [M][S]│ ...                                                                       │
│ │Chords││Bass ││Lead ││Drums│                                                        │
│ └─────┘└─────┘└─────┘└─────┘                                                        │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

- **The tab is the mode.** On the Song tab, Play plays the blocks one after another from the selected block (or the top); the song stops at its end, or starts again with **Loop** (remembered in this browser, not in the song). On the
  Scene tab, Play loops the edited scene. There is no separate "Scene loop | Song" switch, and nothing about the mode is saved in the song (the tab is remembered in this browser). Switching tabs while playing: Play goes on and the
  other mode takes over at the end of the current pass (a scene loop becomes the song from the first block that shows that scene; a song becomes a loop of the edited scene).
- **No repeats.** A scene plays twice in a row by being in the song twice: add it again, with **+**, by dragging its card, or **D** on a selected block. Order changes by dragging blocks (a line shows where it will land; Alt copies; Shift+arrows move
  the selected one). A song saved with repeats opens with that many blocks in place of each such block, so it sounds the same.
- **Truthful width.** A block is as wide as its scene lasts: the scene's cycle (its longest audible pattern, in bars) at one fixed width per bar (`--song-bar-px`, 80 px; **− +** at the top right zooms between 32 and 160 and is remembered).
  Nothing stretches to the screen: a one-block song leaves the right empty, and a long song scrolls sideways, following the playhead while it plays (a wheel or touch scroll stops that until the next Play). The ruler counts bars, with a faint
  line at each bar behind the blocks.
- **Which lanes play** is a **vertical column of small cells**, one per lane in the lane order, lit when the lane is heard in the scene and faint when it is a rest. It has a fixed size, at the left edge of every block and every card, and does not grow
  with the block's width.
- **Colours.** A scene's colour is the stripe on its card and the top edge of its blocks (eight colours by place in the list, none of them amber). **Selected** is never a scene colour: the edited scene's card and the selected block get a **white ring**.
  **Playing** is amber (the block fills with it as it goes). The colours are kept apart by a test (`sceneColour.test.ts`).
- **Scene library:** a card per scene (colour, name, length, the cells). Click it to edit that scene (the Scene tab then shows it); drag it onto the timeline, or double-click it, to add it. **+ New** makes an empty scene; Clone, Rename and Delete are on the Scene tab.
  While a block is being dragged the library turns into a drop zone that takes it out of the song.
- **Blocks:** click to select: that picks its scene as the scene to edit, which is how you get from a block to the Scene tab (there is no "Edit in Scene" button), and while stopped it is where Play starts (a ▶ marks it). While playing, double-click or Enter
  cues a block: it blinks and comes in when the current block ends; stopped, double-click plays from it. Delete or Backspace, the small **×** on the selected block, or dragging it onto the library, takes it out. Keys, with the timeline focused: ← → select,
  Shift+← → move, D copy, Delete remove, Enter cue or play, F follow. Space, undo and Escape work on both tabs.
- **The +** after the last block is a small square button. It opens a **popover** with the scenes to add (and "All scenes, in order"), fixed next to the button, flipping up or left to stay in the window, closing on a click elsewhere or Escape. It never changes the height of the timeline or scrolls the page.
- **Mixer:** one vertical strip per lane, side by side (scrolling sideways past what fits): the dB readout (always there, fixed width), a vertical fader, **M** and **S**, the lane's name. The fader is the lane's own volume, exactly the slider in the lane's header on the Scene tab, with
  the same double-click reset, so the two always agree and it reaches the device as before. **M and S are for listening:** they apply over the whole song, are not saved and not undone, and are not the scenes' own mute cells (those are composition, edited on the Scene tab). A line says
  *Listening: 1 muted* or *soloed* with **Clear** while any is on. Only level, mute and solo so far.
- **Follow** makes the Scene tab show the scene that sounds while the song plays; the song's total length and time are in the header.
- **Playhead:** the editors show the playhead only for the scene that sounds; if you are editing another one, it is hidden.

---

## Flows

Each flow is a short list of steps with what you see. They line up with the scenarios, so they can
become the end-to-end tests later (04, last section).

### Flow 1. Start a song (FR-L1, FR-L3, FR-L7, FR-T1)

1. **New song.** The screen is empty apart from the top bar and **+ Add lane**.
2. **Lens.** Pick a lens from the top bar. Nothing else changes yet (D21).
3. **Add lane.** Click + Add lane and pick a function: chords, bass, lead or drums. The lane appears
   with a preview sound from the lens. A drum lane comes with a starting pattern from the lens. The
   function can't be changed later (D26). The new lane's pattern is as long as the longest one
   already there, and you can change it in the lane header (D28).
4. **Play.** Press ▶. Whatever exists loops.

### Flow 2. Enter chords (FR-E1, FR-E2, FR-A1–A3)

1. **Select.** Focus a chords lane and drag over bars 1–2 in it.
2. **Type.** Type `Am9` and press Enter, or click Set. The field is ready as soon as you select, and typing replaces the old chord.
3. **See.** The notes appear, voiced by the lens, as one held chord (D38). The strip only adds
   something if your other lanes make it sound like another chord.
4. **Over notes already there:** each stab keeps its number of notes, its timing, and the way the
   top notes move (up, down or staying); only the pitches change to fit the new chord (D35).

### Flow 3. Try ideas (FR-T1–T5, FR-M1–M6)

1. **Select** beats, notes or drum rows (click a row's name), or nothing for the whole lane. Hold Shift to
   add more beats, anywhere in the pattern, or to take them out again. Ctrl works too.
2. **Ideas,** from the bottom bar, or press I. The bar is always there (P11, D70): what Ideas would act on ("Chords · bars 3–4", or
   the focused lane's whole pattern), **All ideas (N)**, and three ideas to try by name; a name opens Ideas with it previewing:

   ```
   Chords · whole pattern   [ All ideas 48 ▸ ]   Try: Threes · Two, two, two · Held      | (the selection's actions)
   ```

   With nothing focused it says: *Pick a lane, some beats, or a few notes. Ideas shows what it could become.* The lane header has no
   Ideas button any more. The open panel:

   ```
   ┌─ Ideas for Chords  whole pattern  [Chords|Rhythm] [As it is] [More like this] [Keep] [×] ┐
   │ Stabs                 Long chords           Push into the next chord  Simplify  │
   │  Threes, an 8th late   Electric piano        A 16th early         Shorter stabs │
   │   Threes, an 8th late 2  Held, then two short  An 8th early                       │
   │  Around one chord                                                                │
   ├──────────────────────────────────────────────────────────────────────────────────┤
   │ A chord every three 16ths, starting halfway between beats 1 and 2.                │
   └──────────────────────────────────────────────────────────────────────────────────┘
   ```

3. **Preview.** Click an option, or walk through them with the arrow keys. It shows as ghost notes over
   your own, and your notes it would replace fade. If the song is playing, you hear it; if not, it
   stays quiet (D42). Hovering does nothing. The line below says what it does, where it's borrowed from
   and which record to hear it in.
   **Two halves.** *Chords* and *Rhythm* for a chords lane, *New* and *Change what’s there* for the others. With a chord selected it opens on
   Chords, and with a clash on Change what’s there.
   **Why?** behind that line says why a move works, when to use it and what to watch out for (Flow 8). It stays open while you walk on.
4. **Compare** with **As it is**.
5. **More like this** adds close variations below the option. They stay there.
6. **Try it elsewhere.** Select other beats while the panel is open, and the same idea moves there.
7. **What's in the list:** only ideas that change something in what you selected. `Show 6 that change
   nothing here` shows the rest. If the idea you had selected changes nothing in the new selection, it stays
   selected and the line below says **No change here**, with the reason. Keep is off then.
8. **Keep** (or Enter) puts it in the song as one undo step and closes the panel. Escape or × drops it.

What's offered depends on the lane:

| Lane | Families |
|---|---|
| Drums, *New* | Grooves (famous breaks apart), each drum row, at the end, every few bars. Also the genre's usual tempo and swing, and a famous break's own swing while you try it |
| Chords, *Chords* | Chords to start from (empty bars only), fill the empty bars, another way to the next chord, play another chord here, lead into the next chord, more or less colour, spread the notes differently, move the shape, the whole loop |
| Chords, *Rhythm* | Stabs, long chords, piano riffs, with the other lanes, push into the next chord, simplify |
| Drums, *Change what’s there* | The same beat played differently, take something away, move one row |
| Bass, *New* | On the roots, then lines by how they treat the kick, with the other lanes, spread evenly |
| Bass, *Change what’s there* | Into the next chord, more movement or less, length and height |
| Lead, *New* | A skeleton from the chords, broken chords, with the other lanes, spread evenly |
| Lead, *Change what’s there* | Between your notes, say it twice, timing and height, less |
| Bass or lead with a clash | Fix the clash, first under *Change what’s there*. If the notes are short and on their way to the next one, it's last |

A chords rhythm keeps your notes and changes only when they play (P2). With no chords yet, it plays a
placeholder chord and says so. A new chord over a rhythm keeps that rhythm, and a stab that comes in early goes along with its chord.

### Flow 4. Read and correct a chord (FR-A3–A5, FR-A9)

1. **Click** a chord that says "sounds like G7". The action bar says why:
   `You typed G. Lead plays F, so it sounds like G7.   [Call it G7] [That's not it]`
2. **Call it G7** renames your chord and changes no notes. **That's not it** makes the app use yours,
   for as long as the music there stays the same.
3. **After changing a chord,** lanes that now clash are named: `Lead: 1 note clashes now`. Click it to open
   Ideas for that lane and bar, with the fix first. Or leave it.

### Flow 5. Shape a rhythm by hand (FR-E4, FR-E5)

1. **Chords, bass, lead:** edit in the piano roll (Flow 10). Double-click a note to select its whole stab
   and drag that.
2. **Drums:** click a cell for a hit. Shift-click changes how loud it is: accented, quiet, normal. Click a
   row's name to select the row, for Ideas that leave the others alone or to delete its hits.

### Flow 6. Clone and elaborate (FR-P1)

1. **Clone** in the lane header. Pattern 2 is a copy, right after the first, and it's what the lane plays now in this scene.
2. **Elaborate** pattern 2 with any of the flows above. Pattern 1 is untouched, and so is its undo.
3. **Or from an idea:** **Keep on a clone** (Shift+Enter) in the Ideas panel does both at once.
4. **Compare:** click 1 and 2. While it plays, the other comes in at the end of the loop, and its number blinks until then. An idea you're trying
   goes along.

### Flow 7. Compose scenes, and a song (FR-P2, FR-P3, FR-P6)

1. **Scenes.** On the **Scene** tab, pick a scene in the scene bar. In the lanes, click a lane's pattern buttons to choose what it plays *in that scene*, and **M** to mute it there: a muted lane is a rest. Play loops this scene.
2. **+ New** makes an empty scene (everything muted) to build up by un-muting; **Clone** copies this one. Change the copy.
3. **Play another scene** by clicking its name while it plays. The old one says *playing* and the new one *next*, until the pass ends. Then all lanes change together, from the start of the scene.
4. **A song.** Switch to the **Song** tab. Drag a scene card onto the timeline, or press **+** after the last block and pick a scene; add a scene again to have it twice, and drag blocks to reorder them. Click a block to choose where Play starts and press Play: the blocks
   play one after another, and the song stops at its end, or starts again with **Loop**. Click a block, then the **Scene** tab, to change that scene.
5. **While it plays,** double-click a later block to cue it. The editors stay on the scene you chose, unless **Follow** is on.
6. **Balance.** The mixer under the timeline has a fader per lane (the same volume as in the lane's header) and M and S to listen to the song without a lane, or to one lane alone. Those two are not saved.

### Flow 8. Ask why (FR-X1–X3)

1. **Select** one chord or one note and click **Why?** in the action bar.
2. **One line** appears there: what the chord does between the ones around it, or what the note is to its chord. **More** says more.
3. **In Ideas,** *Why?* does the same for the move you're trying, in three parts.

### Flow 9. Play along with the OP-XY, and record into it (FR-S6, FR-S7, FR-R5, D50, D53)

**What "printing" meant.** The app plays a pattern into the OP-XY while it records, so the pattern ends up on the device as its
own notes. The original idea (S6) was a general print flow with the OP-XY leading. Since D50 the app leads, and since D53 it's a
simple Record, only with an OP-XY.

**Sync, built:**

1. **Once, on the OP-XY:** clock in, in COM, then M1, the MIDI settings (clock "in" or "both").
2. **Connect:** Output, *Connect MIDI…*. The OP-XY is picked by itself, and **Sync** is on.
3. **Stopped:** the app already sends clock, so the OP-XY shows the app's tempo.
4. **Record:** arm the OP-XY (rec + play) and press ▶ in the app. The OP-XY starts with it, at the same tempo, and records what
   the app plays. ■ stops both.
5. **The other way:** play and stop on the OP-XY start and stop the app, if the device sends them (to try, [10](10-device-and-daw-research.md)).
6. **Sync off:** notes only, as before. Hovering the switch says what it does.

**Record into the OP-XY, built (D53).** Plain recording has two snags: every lane plays into the device, and a loop that keeps
going records its notes again on every pass. So there's a simple Record, only while the output is an OP-XY:

1. **●** in the focused lane's header (red, next to M). Playback stops, and only this lane is heard.
2. **A dialog** says what to do on the device:

   ```
   ┌─ Record Drums into the OP-XY ─────────────────────────────── × ┐
   │ 1. Select track 2, which plays MIDI channel 2. Out of the box   │
   │    it has drums.                                                 │
   │ 2. Set the pattern to 16 steps (1 bar), and quantise to 0 if    │
   │    you want the groove kept exactly.                             │
   │ 3. Arm recording: press ● record, then ▶ play, together, in     │
   │    that order. It waits for the app.                             │
   │ Only Drums plays while this is open.                             │
   │                                                     [● Record]   │
   └──────────────────────────────────────────────────────────────────┘
   ```

3. **● Record** plays exactly one pass of the lane, with clock, Start and Stop, so the OP-XY records it at the app's tempo and
   stops at its end. "Recording one pass…", then "Done", with *Record again* and *Close*.
4. **Close** (or Escape) and all lanes are heard again.

While the dialog is open, **Space** does what its button does: Record one pass, or Stop. A Start from the device is ignored then,
so the lane is never looped into an armed OP-XY.

Which track: MIDI channels 1–8 play tracks 1–8, and new lanes take the channel of the OP-XY track with the right sound (drums 2,
bass 3, chords 4, lead 5). A lane on channel 9–16 can't be recorded until you move it to 1–8.

**A future idea (yours):** a picture of the OP-XY with the buttons to press.

### Flow 10. Edit notes by hand (FR-E3, FR-E4, FR-E12–E15, D29)

In the focused lane's piano roll:

1. **Add:** click empty space. A one-step note appears and plays (D32). Clicking a note plays it
   too, and dragging notes to another pitch plays them at the new pitch. Drum hits and entered
   chords play the same way.
2. **Select:** click a note to select just that note, not its chord. Double-click selects the whole
   stab. Drag over empty space to select every note inside the rectangle. Ctrl+A selects all.
3. **Move and resize:** drag selected notes to move them, or drag a note's right edge to resize.
4. **Delete:** right-click a note. Hold the right button and sweep to delete several. Delete or
   Backspace removes the selection, as does Delete in the action bar.
5. **Copy and paste:** Ctrl+C or Ctrl+X, then Ctrl+V. The notes land at the mouse position, or
   straight after the copied notes if the mouse isn't over the roll. Paste works across lanes: into
   a lane with another function, the notes move by whole octaves into that lane's range (D31).
6. **Undo:** Ctrl+Z, or ↶ in the top bar, takes back the last edit anywhere in the song and shows where it was (FR-H1, D61).

---
### Flow 11. Start over, open, keep a file (FR-H4, FR-H6, D34, S13)

1. **Rename:** click the song's name at the top left.
2. **New song** (song menu ▾): a blank song opens, named "Untitled" (or "Untitled 2", …). The song
   you were in stays in the library, saved. Ctrl+N can't be used; the browser keeps it.
3. **Open…** (Ctrl+O): a list of your songs, most recently edited first, with lens, lane count and
   when each was last edited. Click one to open it; × deletes one after a confirm. Switching songs
   stops playback, and undo starts fresh.
4. **Duplicate:** a copy named "… copy" opens, to try something risky.
5. **Save to file…** (Ctrl+S) downloads `name.composer.json`. **Load from file…** adds a file's
   song to the library as a new song and opens it.
6. **If the browser won't store songs** (private window, storage full), a red "Not saved" shows next
   to the name. Save to a file to keep the song.

### Flow 12. Look something up (FR-X5, FR-X6, D46)

1. **A word** with a faint dotted line: click it for a small card. What it means, where you can hear it in the app, and what belongs with it.
   Escape or a click elsewhere closes it.
2. **?** in the top bar opens a panel on the right, on the page of the genre you're in. The lanes make room, and it keeps playing.
3. **Words** in that panel lists them all, with a search field.

### Flow 14. Map the drums to the OP-XY's kit (FR-K1–K8, D54, D55, built)

With an OP-XY as output, the drum rows start unmapped and don't play on it, since its kits can't be relied on to have a kick
where the app sends one. The OP-XY doesn't send its own keys over MIDI (D55), so you pick them on a copy of its keyboard.

1. **See it.** Each row name gets a small icon, only while the output is an OP-XY: ⊘ unmapped, ◉ mapped (hover: "Kick plays F3
   on the OP-XY"), ◌ while you pick. Rows with ⊘ stay silent on the device; with browser sounds nothing changes.
2. **Pick a key.** Click a row's ⊘. A dialog shows the OP-XY's keyboard, F3 to E5:

   ```
   ┌─ ◎ Kick on the OP-XY ─────────────────────────────────────────────────── × ┐
   │ Click a key to hear it on the OP-XY, on track 2, and use it for Kick.        │
   │ ┌──────────────────────────────────────────────────────────────────────────┐ │
   │ │ [ F♯ ][G♯][ A♯ ][ C♯ ][ D♯ ][ F♯ ][G♯][ A♯ ][ C♯ ][ D♯ ]                 │ │
   │ │ [F ][G ][A ][B ][C ][D ][E ][F ][G ][A ][B ][C ][D ][E ]                 │ │
   │ └──────────────────────────────────────────────────────────────────────────┘ │
   │                                                       Unmap  [Done]         │
   └──────────────────────────────────────────────────────────────────────────────┘
   ```

   Every key is black, the lower ones square, F♯ A♯ C♯ D♯ one and a half wide, as on the device. Click a key: it plays on the
   OP-XY, on the lane's track, and is the row's note. Try as many as you like; the last one counts, outlined. Rows already
   mapped sit on their keys as white outline icons (a kick drum, a snare, cymbals…).
3. **Map the kit.** **Map kit** in the drums lane's header (with how many rows the pattern plays are unmapped) opens the same
   dialog for those rows, unmapped first: "1 of 3", a key, **Next** (or **Skip**), the next row. While it's playing, you hear
   the beat build up on the OP-XY.
4. **Remap.** Click a ◉ and pick another key. **Unmap** in the dialog, or right-click the icon.
5. **Record** (Flow 9) says when rows the pattern uses aren't mapped: "Kick isn't mapped, so it won't be recorded."

A note that comes in from the device while the dialog is open maps the row too: the OP-XY sends one in controller mode, and other
devices may always.

**Where it's kept (your answer):** one map per drums lane, saved in the song, because each drums lane goes to its own OP-XY track
and kit. A drums lane moved onto a channel another one has mapped takes that map. Notes keep their rows; the map only changes the
note sent, and only to an OP-XY.

**Open:** offering the OP-XY's default layout as a quick start. A picture of the whole OP-XY, later (D53).

### Flow 15. Shape a lane's sound (FR-SN1–SN9, P10, D64, D67, built in part)

Built with today's six instruments (M7 batch 1, D67). The design is [P10](03-design-problems.md#p10-sounds-a-few-instruments-you-shape-d62d64).

1. **See it.** The focused lane's header shows its sound as a chip: `Electric piano ▾`.
2. **Open the Sound panel.** Click it. The panel opens at the bottom, where Ideas does (and closes Ideas if it's open):

   ```
   ┌─ Sound for Chords ───────────────────────────────── × ┬─ Warm Rhodes ──── [Genre's sound] ┐
   │ DEEP HOUSE                                            │ A soft electric piano, about a    │
   │  ★ Warm Rhodes   Soft pad   Mellow stab               │ second of ring, in a room.        │
   │ ALL INSTRUMENTS                                       │ Bark       ━━━○━━━━━━   30        │
   │  Electric piano   Synth stab   Strings and pads  Pluck│ Tremolo    ━○━━━━━━━━   15        │
   │                                                       │ Brightness ━━━━━○━━━━   50  …     │
   └───────────────────────────────────────────────────────┴───────────────────────────────────┘
   ```

   On the left, the genre's own named sounds (★ on what new lanes start with), then all instruments that suit the lane. On the
   right, a quarter wide, *Shape*: the sound's own controls first, then the shared ones it keeps (D67).
3. **Pick a sound.** A genre sound sets the instrument and its settings; an instrument comes as it is. Switching lens changes what's
   offered here, never the lane's sound.
4. **Shape it.** Drag a control. While it plays you hear it change; while stopped, letting go plays a short chord or note on the
   lane. Width and the family's own controls take a moment, while the sound is made again; the old one plays until then.
5. **Back to the genre's.** *Genre's sound* puts back the family and settings the lens starts this lane with.
6. **Close** with × or Escape. Every change is one undo step, in the top bar's history.

With a MIDI output chosen, the chip and panel are still there for when you play through the browser; the OP-XY's sounds are
chosen on the device.

### Flow 13. A pattern into FL Studio, or any DAW (FR-D2–D4, D51, D57–D60, built)

Dragging is as good as pasting (D57), and FL's own paste can't take notes from a browser
([10](10-device-and-daw-research.md#fl-studio-copying-a-pattern-d51)). In a lane's ⋯:

1. **Save as MIDI file** downloads the pattern as `Song - Lane - 1.mid`: the notes as written (no swing), the song's tempo, its
   length in bars. Any DAW opens it.
2. **Export to FL Studio…** opens the Export dialog (Flow 13b) on its MIDI file format, and the file downloads at once. It says to open the browser's downloads (the arrow at
   the top right) and drag the file from there onto FL, with your recording of doing just that. *Download again* is there too.
   That works in Firefox and Chrome (D59). A file dragged straight out of the page, which Chrome and Edge can make, lands on the
   desktop but FL refuses it, so there's no such tile (D60).
3. **Drums arrive differently** (D58). Chosen in the dialog:
   - **A channel per drum** (the default): a track per drum the pattern plays, every hit on C5. Drop it on the **channel rack**,
     and FL makes a channel for each, named Kick, Snare…, each playing its sample as it is.
   - **One kit (FPC):** one track on General MIDI drum notes, for the **piano roll** of a kit instrument.
   Chords, bass and lead go onto a channel's **piano roll**.

### Flow 13b. Export as a sound file, or a MIDI file (D78, built)

One **Export** dialog, from the song menu (**Export…**) and from a lane's ⋯ (**Export audio…**, with the lane chosen).
Everything stops while it is open; Escape closes it and drops whatever is rendering.

1. **Format**: MP3 (the default, quality 128, **192**, 256 or 320 kbps), WAV (16-bit, lossless; what FL takes without re-encoding), or
   MIDI file (a lane's pattern, with Flow 13's drum choices, your recording, and the download at once when it was opened by
   *Export to FL Studio…*). The choice is remembered in this browser. A future FL Studio project would be one more format.
2. **What**: *Whole song* (greyed out until the song has blocks), *This scene* with a **Loops** stepper (1 by default), or
   *One lane in this scene* with a lane list. A lane is as long as the whole scene, so stems of one scene line up in a DAW.
3. It shows the length and the tail the reverb and echo will need, the file name (`Song - Scene - Lane.mp3`), about how big,
   and *Rendered with the app's own sounds, not your connected device.* A lane says it skips the master compressor and limiter.
   Under the loops: **Loop-ready (tail wraps to the start)** (scene and lane only, off by default; it switches the format to WAV
   with the line *WAV only: an MP3's encoder padding would put a gap in the loop*, and the file is exactly the scene's length),
   and **Normalize to -1 dBFS** (off by default; any scope).
4. **Export**: *Preparing sounds 3/12*, then *Rendering…* in Firefox (no percentage: it can't pause a render; a minute of music
   takes a couple of seconds) or *Rendering 45%* in Chromium and Safari (and Cancel stops the render), the time so far on every step,
   then for MP3 *Encoding MP3 40%*, then the file downloads and the dialog says the **peak in dBFS** and
   warns when it clips (with Normalize: *Peak -4.6 dBFS, normalized to -1.0 dBFS*). If the MP3 encoder can't load, a WAV is saved
   instead, with a line saying so. **Export all lanes** (next to Export) saves a file per lane of this scene, one after another
   (*Lane 2/5, Bass: Rendering…*); the browser may ask whether to allow multiple downloads, and the dialog says so.
5. Over 8 minutes it warns that it will take a while; over 15 it won't start.
6. **Credits and licences** (View options, ⋯ at the top) names LAME and the library, with the licence and the source.


---

## Open UX questions

- **Action bar or right-click menu?** A right-click menu is tidier but harder to discover. I'd start
  with the bar and see. Right-click in the piano roll now deletes notes (D29), so a menu couldn't
  live there anyway.
- **Harmonic rhythm** (FR-E11) has no control yet. Maybe spans you can drag in the chord strip.
- **The lens near Ideas** (D52): it mostly decides what Ideas offers, so it might sit in the Ideas panel instead of, or
  as well as, the top bar. You'll come back to it.
- **Where the to-do list lives.** A counter in the top bar that opens a list is my first guess.

---

## Next steps

You chose to skip the mockup and the throwaway prototype. The real app is built in milestones,
tracked in [the build plan](08-build-plan.md), and the scenarios become end-to-end tests as it goes
(D25).
