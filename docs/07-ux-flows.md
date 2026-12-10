# UX flows and UI

A first draft of how the app is laid out and how the main tasks flow through it. It covers the
Proto requirements in [the requirements doc](06-requirements.md) (FR IDs below) and follows the
scenarios in [04](04-scenarios.md). Wireframes are text for now. A clickable mockup is the next
step, so we can walk the scenarios through it before writing real code.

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
│ TOP BAR   transport · tempo · swing · lens · key · device · to-do · print         │
├───────────────────────────────────────────────────────────────────────────────────┤
│ VIEW SWITCH   [Lanes] [Scenes]                               playing: Scene 2     │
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

The panel sits at the bottom so the music stays visible above it while a ghost plays. It closes
when you keep or discard, or when you press its close button.

---

## The Lanes view

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ ▶ ■  122 BPM  swing 0%   Lens: deep house ▾   Key: A minor   ● OP-XY   To-do 0  ⎙  │
├───────────────────────────────────────────────────────────────────────────────────┤
│ [Lanes] [Scenes]                                               playing: Scene 1   │
├────────────────────┬──────────────────────────────────────────────────────────────┤
│                    │ 1              2              3              4               │
│ Analysed chords    │ Am9            │ Am9          │ Gm9          │ Gm9           │
│                    │ (or Cmaj7)                                                   │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ ▸ Drums   pat 1 ▾  │ ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ · ▪ ·      │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ ▾ Stabs   pat 1 ▾  │  B ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│   chords · app     │  G ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│   [Clone]          │  E ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│                    │  C ┤   ▬▬        ▬▬           ▬▬        ▬▬                   │
│                    │      faint drum hits shown under the roll                    │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ ▸ Bass    pat 1 ▾  │ ─   ─     ─   ─       ─   ─     ─   ─                        │
├────────────────────┼──────────────────────────────────────────────────────────────┤
│ + Add lane         │                                                              │
└────────────────────┴──────────────────────────────────────────────────────────────┘
```

- **Lane header:** name, pattern picker, function, who plays it (app or device), and a Clone
  button. Click a header to focus that lane.
- **Analysed chords lane:** always at the top, one row, with alternative readings in small text.
  Click a chord to edit it (Flow 4).
- **Focused lane:** a piano roll for chords, bass and lead lanes, and a step grid for drums.
- **Thin strips:** the other lanes, so you can see how they line up.

---

## The Scenes view

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ [Lanes] [Scenes]                                                                  │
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
   with a preview sound from the lens. A drum lane comes with a starting pattern from the lens.
4. **Play.** Press ▶. Whatever exists loops.

### Flow 2. Enter chords (FR-E1, FR-E2, FR-A1–A3)

1. **Select.** Focus a chords lane and drag over bars 1–2 in it.
2. **Type.** Type `Am9` and press Enter, or click **Chord…** in the action bar and pick from a list.
3. **See.** The notes appear, voiced by the lens and played in the lane's rhythm (FR-T1). The
   analysed chords lane shows the reading, with alternatives.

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

3. **Apply.** The chosen lanes change. If a note now clashes, it's marked in its lane, and the
   action bar offers `1 clash in Lead, bar 3   [Nearest chord tone] [Keep] [Redo this bar]`.

### Flow 5. Shape a rhythm (FR-T1–T4, FR-E4)

1. **Focus** the lane. It already plays a rhythm from its function and lens.
2. **Rhythm** in the action bar opens the panel: other rhythms from the lens, **Re-roll**, the
   re-roll history (the last few rolls, each one clickable), and "build against: Drums ▾".
3. **Lock** hits or chord stabs by clicking their lock icon. Re-roll keeps them.
4. **Edit directly** at any time: drag a whole stab, or one note with Alt.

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

---

## Open UX questions

- **Action bar or right-click menu?** A right-click menu is tidier but harder to discover. I'd start
  with the bar and see.
- **Where do patterns get picked?** Both in the lane header and in the scene grid. Is that one too
  many places?
- **How much does the analysed chords lane show?** Always visible, or only when the reading differs
  from what the chords lane plays (P3)?
- **Harmonic rhythm** (FR-E11) has no control yet. Maybe spans you can drag in the analysed chords lane.
- **Where the to-do list lives.** A counter in the top bar that opens a list is my first guess.

---

## Next steps

1. **Clickable mockup** of the Lanes view, with flows 2, 3 and 4 working on fake data, so you can
   click through S1 and S9. No sound and no engine: it only tests layout and flow.
2. **Walk the scenarios** through it, step by step, and note where it breaks.
3. **Then the prototype** for V1–V5, starting with the riskiest engine part: effective harmony (V3).
