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

**M0 is done, apart from the two measurements.**

- Vite, React, TypeScript, Vitest and Playwright (Firefox) are set up. The dev server runs on port
  5310, because 5173 is taken by another service on your machine.
- The engine's theory core: spelled notes, chord symbols (29 qualities), chord tones, Roman numerals,
  and chord readings from sounding notes. 35 unit tests, using the examples from the docs, such as the
  P3 table and both readings of C E G B from S1.
- The app shell shows the empty Lanes view, plus a temporary "engine check" box. You type a chord,
  hear it through a first preview sound, and see its tones and how the engine reads them.
- A first scenario-style test opens the app in Firefox and saves a screenshot per step.

**Known rough edges for M2:** readings currently list chords that add tones nobody plays (D♭9 for
D♭ F A♭ C♭). They should rank lower or drop out.

## Working agreements for code

- **One milestone at a time,** and you try each one before the next starts.
- **Tests first for the engine.** Every theory rule gets a test with the example from the docs.
- **Scenario tests grow with the app.** Each step of a scenario becomes testable once its
  features exist.
- **Commits stay small** and say what changed. The input log keeps getting your words and the
  commit hash for each turn.
