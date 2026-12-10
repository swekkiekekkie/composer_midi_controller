# UX flows and UI

A first draft of how the app is laid out and how the main tasks flow through it. It covers the
Proto requirements in [the requirements doc](06-requirements.md) (FR IDs below) and follows the
scenarios in [04](04-scenarios.md). Wireframes are text. We skipped the clickable mockup and the
throwaway prototype and are building the real app in slices ([the build plan](08-build-plan.md)),
so this doc is updated whenever your feedback on the app changes a flow.

**Redesign pending (D39).** After M3, [the redesign](03-design-problems.md#redesign-after-m3-proposal-d39)
proposes one Ideas panel for all help, previews for everything the app proposes, and markers in the
chord strip instead of the analysed chords lane. Flows 3, 4 and 5 and the Lanes view sketch below
will be rewritten once you've reviewed it. Until then they describe what's built.

---

## Principles

Collected from the earlier docs. Each screen below should be checked against them.

1. **Your selection is the query** (01 §7). What the app offers is about what you've selected.
2. **Nothing appears unless you ask** (D21). These two pull against each other, and I'd resolve
   them like this: selecting something shows a **small action bar** with a few buttons. Panels,
   lists and explanations only open when you click one of them.
3. **One focused lane at a time** (01 §7). Other lanes shrink to thin strips that still show their
   hits faintly, so you keep the context (P2).
4. **No single main view** (F4, F14). There are two equal views: **Lanes**, for editing, and
   **Scenes**, for arranging.
5. **Mouse first** (D7). Every action has a visible button. Keys are shortcuts for those buttons.
6. **It keeps playing** (J1). Browsing, previewing and switching patterns all work while the loop
   runs, and changes come in at the next loop boundary.

---

## Layout

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ TOP BAR   transport · song name ▾ · [Lanes|Scenes] · tempo · swing · key · lens · │
│           device · to-do · print                                                  │
├───────────────────────────────────────────────────────────────────────────────────┤
│                                                                                   │
│ MAIN AREA    the Lanes view or the Scenes view                                    │
│                                                                                   │
├───────────────────────────────────────────────────────────────────────────────────┤
│ ACTION BAR   appears when something is selected                                   │
├───────────────────────────────────────────────────────────────────────────────────┤
│ PANEL        opens from the action bar: moves, rhythm, why, planner               │
└───────────────────────────────────────────────────────────────────────────────────┘
```

The view switch lives in the top bar, next to play: it's only two choices, so it doesn't need its
own row. The song settings in the top bar are labelled fields with clear separation between them.
There's no loop length in the top bar: length belongs to each lane's pattern (D28). The song's
name sits next to play; click it to rename, and ▾ opens the song menu (Flow 11).

The panel sits at the bottom so the music stays visible above it while a ghost plays. It closes
when you keep or discard, or when you press its close button.

---

## The Lanes view

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ ▶ [Lanes|Scenes] │ Tempo 122 │ Swing 0% │ Key A minor │ Lens deep house ▾ │ OP-XY ▾ │
├────────────────────┬──────────────────────────────────────────────────────────────┤
│                    │ 1              2              3              4               │
│ Analysed chords    │ Am9            │ Am9          │ Gm9          │ Gm9           │
│                    │ (or Cmaj7)                                                   │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ Drums [M]   pat 1  │ ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ ┆ ░ · ░ · ░ · ░ · ░ · ░ · ░ · ░ │
│                    │   (a 2-bar pattern: bars 3–4 repeat it faintly)              │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ Stabs [M]      [×] │  B ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│   chords · app     │  G ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│   pat 1 ▾  [Clone] │  E ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│   Length [1|2|4]   │                                                              │
│   Sound ▾  Ch 1    │                                                              │
│   [↶ Undo][↷ Redo] │                                                              │
│   Rhythm lens ▾    │                                                              │
│   [⟳ Re-roll]      │                                                              │
│   Rolls 1 2 [3]    │  C ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│                    │      faint drum hits shown under the roll                    │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ Bass [M]    pat 1  │ ─   ─     ─   ─       ─   ─     ─   ─                        │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ + Add lane         │                                                              │
└────────────────────┴──────────────────────────────────────────────────────────────┘
```

- **Lane header:** name, mute, pattern picker, function, who plays it (app or device), and a Clone
  button. Click a header to focus that lane.
  - **Name:** double-click to rename. The function is shown under the name only when the name
    doesn't already say it, so a new chords lane reads "Chords" once, not twice. The function is
    fixed once the lane exists (D26).
  - **Mute [M]:** always visible, lit when on. A listening switch, not an edit, so undo doesn't
    touch it (D27).
  - **Remove [×]:** small, at the top right of the header, red on hover, and it asks first. It's
    kept away from undo and redo because it's far heavier (D30).
  - **Focused lane only:** pattern length (1, 2 or 4 bars, undoable, D28; picking a longer one leaves the new bars empty,
    while ×2 next to it doubles the pattern and repeats what's in it, D33), sound (only sounds that
    suit the function, D31), MIDI channel, that lane's undo and redo, and what the lane plays
    (Flow 5) behind a **▸ Rhythm** button, closed by default (D37): the rhythm source, Skeleton,
    Re-roll and the recent rolls.
- **Lengths:** lanes loop independently. Every editor spans the longest pattern that's playing, so
  bars line up across lanes, and a shorter pattern repeats faintly in the rest. You edit only the
  real bars, not the faint repeats.
- **Analysed chords lane:** at the top while **Analysis** in the top bar is on (off by default, remembered in the browser, D37), one row, with alternative readings in small text.
  Click a chord to edit it (Flow 4). A switch in its header colours notes by how they fit the
  harmony: chord tones in the accent colour, colour tones (tensions that sit well) teal, clashes
  red (FR-A6). Notes are measured against the chord you typed where there is one.
- **Focused lane:** a piano roll for chords, bass and lead lanes, and a step grid for drums. The
  piano roll covers the whole piano range and opens on the lane function's home register (D31).
- **Thin strips:** the other lanes, so you can see how they line up.

---

## The Scenes view

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ ▶ [Lanes|Scenes] │ Tempo 122 │ …                                 playing: Scene 3   │
├───────────────────────────────────────────────────────────────────────────────────┤
│              Chords     Bass      Lead      Drums                                 │
│ ▶ Scene 1      1         –         –         1                                    │
│   Scene 2      2         1         –         2                                    │
│   Scene 3      3         2         1 •       3          • changed since print     │
│   Scene 4      3b        2         1 •       3                                    │
│   + Scene                                                                         │
├───────────────────────────────────────────────────────────────────────────────────┤
│ Click a cell to pick a pattern. Click a scene name to play it from the next loop. │
└───────────────────────────────────────────────────────────────────────────────────┘
```

Double-clicking a cell opens that pattern in the Lanes view.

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
2. **Type.** Type `Am9` and press Enter, or click **Chord…** in the action bar and pick from a list.
3. **See.** The notes appear, voiced by the lens and played in the lane's rhythm (FR-T1). The
   analysed chords lane shows the reading, with alternatives.
4. **Over notes already there:** each stab keeps its number of notes, its timing, and the way the
   top notes move (up, down or staying); only the pitches change to fit the new chord (D35).

### Flow 3. Try a move (FR-M2–M5, FR-M11)

1. **Select** a chord, a span or some notes.
2. **Action bar:** `Bar 4 · G · Chords   [Moves] [Rhythm] [Why?] [Clone]`.
3. **Moves.** Click Moves, and the panel opens:

   ```
   ┌─ Moves for bar 4, G (Chords) ───────────────────────────────── [×] ┐
   │ [Substitute] [Approach] [Colour] [Push]                            │
   │                                                                     │
   │  ◉ D♭7    slides in by a half step               (H1)               │
   │  ○ Fm7 B♭7  a softer way home                    (H4)               │
   │                                                                     │
   │  ▶ ghost looping    [Original ⇄ Ghost]    [Keep]  [Discard]         │
   └─────────────────────────────────────────────────────────────────────┘
   ```

4. **Audition.** Clicking an option makes it the ghost straight away, drawn faintly over the lane
   and heard in the loop. The toggle switches between the original and the ghost.
5. **Keep or discard.** Keep turns the ghost into ordinary notes (FR-M4). Discard restores the
   original. Either way, the panel closes.

### Flow 4. Edit through the analysed chords lane (FR-A4, FR-A5)

1. **Click** bar 3 in the analysed chords lane and type `Fm7`.
2. **Choose lanes:**

   ```
   ┌─ Bar 3: Dm7 → Fm7 ──────────────────────────┐
   │ Apply to:  [✓] Chords   [✓] Lead   [ ] Bass  │
   │                    [Preview]  [Apply]  [×]   │
   └──────────────────────────────────────────────┘
   ```

3. **Apply.** Chosen chords lanes take the chord. Other chosen lanes keep their pitches (01): if a
   note now clashes, it's marked in its lane, and the action bar offers
   `1 clash with Fm7 in Lead, bar 3   [Nearest chord tone] [Keep] [Redo bar 3]`.

As built in M2: chords and lead lanes are ticked by default and bass lanes aren't, since the bass
usually decides the chord rather than following it. Preview comes with ghosts in M4. Redo came in
M3: a bass keeps its rhythm and moves to the new root, a lead gets one guide tone of the new chord
for the span.

### Flow 5. Shape a rhythm (FR-T1–T4, FR-E4)

1. **Focus** the lane. As built, it plays what you entered (a typed chord is a held block, D38)
   until you open its rhythm tools and re-roll.
2. **Rhythm** in the action bar opens the panel: other rhythms from the lens, **Re-roll**, the
   re-roll history (the last few rolls, each one clickable), and "build against: Drums ▾".
3. **Lock** hits or chord stabs by clicking their lock icon. Re-roll keeps them.
4. **Edit directly** at any time (Flow 10): click a note to move it alone, or double-click it to
   select its whole stab and drag that.

As built in M3:

- **Where it lives:** in the focused lane's header, behind a **▸ Rhythm** button under undo and
  redo. It starts closed (D37): a lane is just its notes until you ask for help. While it's
  closed, the padlocks, the faint hits of other lanes, Lock in the action bar, and the L and R
  shortcuts are hidden too.
- **Entering a chord** in an empty span gives one held block (D38). The lens's stab and comping
  rhythms come only when you re-roll.
- **Rhythm ▾** (chords and bass): `lens`, `against <lane>` with
  `[double|sparser|fill gaps|answer]`, or `spread` with `3 hits over 8 steps` (R3).
- **[⟳ Re-roll]** (or R) changes the notes straight away (F9). It keeps the chords: each new stab
  takes the pitches of the stab before it in the same chord span. Drums keep their anchors, such as
  the backbeat.
- **Rolls 1 2 3…:** the last 8 rolls, the current one lit. Click one to go back to it; undo also
  steps back through rolls, one at a time.
- **Locks:** a padlock on each drum row; Alt-click a drum hit; select notes and press Lock in the
  action bar (or L). Locked notes are outlined.
- **Faint hits:** the other lanes' hits show as small marks just above the editor (piano roll and
  drum grid). The lane you build against is picked out in the accent colour.
- **Skeleton** (lead and bass): one long note per chord. For a lead, a re-roll gives a skeleton
  variation.
- **No chords yet:** a chords lane plays a placeholder chord and says so in its header, until you
  type a chord over the notes.

### Flow 6. Clone and elaborate (FR-P1)

1. **Clone** in the lane header, or in the action bar. Pattern 2 is created as a copy, selected, and
   used in the current scene, so you keep hearing it.
2. **Elaborate** pattern 2 with any of the flows above. Pattern 1 is untouched.

### Flow 7. Compose scenes (FR-P2, FR-P3)

1. **Scenes** view. Click a cell and pick a pattern for that lane.
2. **Play a scene** by clicking its name. It starts at the next loop boundary.

### Flow 8. Ask why (FR-X1–X3)

1. **Select** anything and click **Why?** in the action bar.
2. **One line** appears in the panel, with **More** if there's a longer explanation.

### Flow 9. Print a pattern (FR-R1, Core)

1. **⎙** in the top bar lists patterns changed since their last print.
2. **Pick one,** then the target track and pattern.
3. **Checklist:**

   ```
   ┌─ Print Drums 4 → OP-XY track 1, pattern 4 ─────────────────────┐
   │ On the device:                                                  │
   │  [ ] select track 1, pattern 4                                  │
   │  [ ] length 64 steps, scale x1                                  │
   │  [ ] clear old notes                                            │
   │  [ ] quantise 0                                                 │
   │ Then press record on the OP-XY. The app follows and sends one   │
   │ pass.                                       waiting for clock…  │
   └─────────────────────────────────────────────────────────────────┘
   ```

4. **Done.** The pattern loses its "changed" marker.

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
6. **Undo:** Ctrl+Z, or the lane's own Undo button. Undo is per lane (FR-H1).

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

---

## Open UX questions

- **Action bar or right-click menu?** A right-click menu is tidier but harder to discover. I'd start
  with the bar and see. Right-click in the piano roll now deletes notes (D29), so a menu couldn't
  live there anyway.
- **Where do patterns get picked?** Both in the lane header and in the scene grid. Is that one too
  many places?
- **How much does the analysed chords lane show?** Always visible, or only when the reading differs
  from what the chords lane plays (P3)?
- **Harmonic rhythm** (FR-E11) has no control yet. Maybe spans you can drag in the analysed chords lane.
- **Where the to-do list lives.** A counter in the top bar that opens a list is my first guess.

---

## Next steps

You chose to skip the mockup and the throwaway prototype. The real app is built in milestones,
tracked in [the build plan](08-build-plan.md), and the scenarios become end-to-end tests as it goes
(D25).
