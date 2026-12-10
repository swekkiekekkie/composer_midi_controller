# Tradeoffs, risks and possible solutions

Everything here is a proposal. "Leaning" is my current recommendation for you to
challenge. RU1–RU5 and the other IDs refer to [the brief](00-brief.md).

---

## Part 1: Design tradeoffs

### T1. Your control vs. the app's guidance (H4 vs. H5)

The app could sit anywhere from a blank editor to an auto-composer.

**Leaning:** the app proposes and you decide. It never changes the music unless
you commit something. There are four ways in, from most to least control:

1. Enter the chord yourself, and the app can analyse it.
2. Set a goal (destination and length), and the app offers routes.
3. State an intent ("delay arrival"), and the app offers moves.
4. Ask for a surprise, and the app offers wildcards.

### T2. Comprehensive vs. uncluttered (RU4 vs. RU5)

Showing the whole arsenal takes space, and hiding it means you never discover it.

**Leaning:** nothing is permanently on screen, and everything is one keypress
away. Comprehensiveness is a property of the catalogue and search, not of the
visible screen.

**The cost:** a search box only finds what you know to look for, which is a real
problem for a beginner. That's why browsing by intent and "unused tricks" have to
exist alongside it.

### T3. Relevant vs. comprehensive (RU3 vs. RU4)

Filtering for relevance is exactly what produces your "top 5" complaint.

**Leaning:** **rank, never hide.** Sort by fit, but keep the full list reachable.
Moves whose conditions aren't met appear greyed out with the reason ("needs a
dominant chord here"), and ideally with an offer to set that up.

Sort options along a **familiar ↔ adventurous** axis rather than best-to-worst.
Whether a surprise is good is your judgment, so the app shouldn't score it as
"less suitable".

### T4. Teaching vs. fluency (H5 vs. H7)

**Leaning:** no modes, only on-request depth (see ideation section 6).

**The cost:** if explanations never appear on their own, you could use a move for
months without learning why it works. I think that's acceptable and matches what
you asked for. The move names and note colours do some passive teaching anyway.

### T5. Theory-driven or sound-driven representation

Numerals explain function, but two passages with identical numerals can sound
entirely different depending on voicing and rhythm.

**Leaning:** show numerals and chord names, with voicing as a first-class layer
beneath them. Don't let the data model reduce a chord to its numeral.

### T6. Baked notes vs. a live stack of moves

| | Baked: a move produces concrete notes, recorded as history | Live stack: moves stay as editable layers, like a modifier stack |
|---|---|---|
| Benefit | Simple and robust. Any manual edit just works. | You can tweak or remove an earlier move later. |
| Problem | You can't adjust an old move without redoing it. | Later moves can break when an earlier one changes. Manual edits are hard to reconcile. |

**Leaning:** baked notes, a variation tree, and a record of which move produced
what (useful for the explanations). Analysis is recomputed from the notes, so
hand-entered and move-generated music are treated identically. The melody
skeleton might be the one exception, because its structure is the point.

### T7. Rule engine, LLM or a mix

This is one of the biggest decisions.

| | Rule engine and curated catalogue | LLM at runtime |
|---|---|---|
| Correctness | Predictable and testable | Can confidently state wrong theory, which matters because you can't yet catch it |
| Range | Only what's been authored | Handles anything, including free-form requests |
| Latency and cost | Instant, free, works offline | Slower, needs an API key and connection |
| Audition speed | Fits a fast audition loop | Works against it |

**Leaning:** a deterministic engine and curated catalogue at the core. An LLM can
help *write* the catalogue during development, with its output reviewed. Runtime
LLM becomes an optional later add-on for free-form questions and natural-language
requests, and it can only output moves the engine can validate.

### T8. Strict vs. free coupling between layers (X2 vs. X3)

**Leaning:** coupling influences generation and ranking only, and never blocks or
"corrects" what you do. It's visible through the tension lane, and you set it per
pair of layers.

### T9. Inferring song context vs. declaring it (RU3)

You could tell the app the style, or it could infer it from what's there.

**Leaning:** infer by default (key, chord vocabulary so far, harmonic rhythm),
with optional style lenses you can switch on. A lens changes the ordering and
never removes options.

**The risk:** inference reinforces whatever's already there, which works against
RU2. That's another reason to keep the familiar ↔ adventurous axis.

### T10. Breadth vs. depth in the first version

A small catalogue done well would feel good but wouldn't test your central worry,
which is range.

**Leaning:** define moves as data from the start, and make the first catalogue
*wide but shallow*: perhaps 30–50 moves across all the harmony families, rather
than 10 polished ones.

### T11. Fixed grid vs. rhythmic freedom for chords

Chords sitting on bar lines is simple but formulaic. Free placement is flexible
but harder to edit.

**Leaning:** a bar-based view with chords snapping to a fine grid, so pushes and
syncopated changes are possible without extra concepts. Model time signature
generally, even if the first UI only supports 4/4.

### T12. Workflow openness vs. simplicity (M2)

Any order (chords first, melody first, groove first) means no guided path to lean
on, and an empty screen is intimidating.

**Leaning:** all layers are always available and no step depends on another, plus
a few starting points: "start from a progression", "start from a melody", "start
from a groove", and blank.

---

## Part 2: Risks

### Your risks

| Risk | Main mitigations |
|---|---|
| **RU1** Limited range | Free chord entry with analysis. Multiple theory traditions in the catalogue. A range test suite (below). |
| **RU2** Formulaic results | Voicing as first class. Harmonic rhythm and phrase length as moves. Repeats that change. Non-functional families. Adventurous ordering. "Unused tricks". |
| **RU3** Inappropriate suggestions | Context-aware ranking, plus very fast audition, because ranking alone will never be fully right. |
| **RU4** Not comprehensive | Rank and never hide. A full catalogue via search and browsing. A catalogue that grows as data. |
| **RU5** Cluttered UI | One focused lane. Selection-driven panels. Search instead of toolbars. On-request explanations. |

### Additional risks I see

**A1. Wrong theory taught confidently. High impact.**
You'd be relying on the app in an area where you can't yet catch its mistakes, and
Roman numeral analysis is often truly ambiguous.
*Mitigations:* show multiple readings where they exist, review catalogue content
against established sources, and let your ear have the final say through A/B.

**A2. Generated melodies are bland. High likelihood.**
This is a hard problem and I expect melody to be the weakest area. Algorithmic
melody tends to be correct and dull.
*Mitigations:* don't rely on generation for the result. Use it for the skeleton
and let the musical interest come from your choices, your contour and your own
playing.

**A3. "Interesting" can't be measured.**
There's no automated test for RU2.
*Mitigations:* a **range test suite**: 20–30 deliberately diverse real progressions
(pop, jazz, soul, film, modal, chromatic). Can the model represent each? Can the
analysis explain it? Can a chain of moves reach it from a plain start? This makes
RU1 testable and exposes catalogue gaps. RU2 still needs regular listening.

**A4. The tension model is pseudo-precise.**
A curve looks authoritative, but harmonic tension is subjective and depends on
style. Combining several factors into one number is a heuristic.
*Mitigations:* present it as a rough sketch. Let you draw over it. Never use it to
judge you. Validate it by ear on the test suite. If it doesn't hold up, it should
be dropped, and the rest of the design shouldn't depend on it.

**A5. Scope explosion. Very high likelihood.**
This is three composition systems, a theory engine, a catalogue, sound, MIDI and a
sophisticated UI, for a hobby project.
*Mitigations:* a vertical slice with harmony only, reaching the OP-XY end to end,
then expand. Melody and groove are designed for now, not built.

**A6. Poor default playback misleads your judgment.**
Stiff block chords can make a good progression sound bad, which undermines all the
listening decisions.
*Mitigations:* good default voicings, voice leading and some velocity shaping from
the start. Playing through the OP-XY helps too.

**A7. Catalogue authoring is the real workload.**
Each move needs a transformation, conditions, parameters and an explanation. That
content effort may exceed the coding, and its quality determines the whole product.
*Mitigations:* a strict template, and LLM-assisted drafting with review. Build
some moves and see how long they take before committing to a large number.

**A8. OP-XY constraints may affect the core workflow.**
Details below. This could require a design change, so I'd resolve it early.

**A9. Browser MIDI timing.**
JavaScript timers jitter, and this would show up in recordings.
*Mitigations:* scheduling ahead of time using MIDI timestamps. Web MIDI also limits
browser choice: Chromium and Firefox have it, Safari doesn't, as far as I know.
I haven't checked this against current browser versions.

**A10. Harmonic ambiguity makes the planner hard.**
Route search can produce a huge number of technically valid but musically poor
paths.
*Mitigations:* build routes from authored strategies and not from unconstrained
search. That also gives each route a meaningful label for teaching.

---

## Part 3: OP-XY facts

| Fact | Status | Design implication |
|---|---|---|
| 16 tracks, 8 of them instrument tracks | Reported in product and guide pages | Print targets are mostly the 8 instrument tracks. |
| Selectable MIDI channel per track | Reported | One-lane-to-one-channel mapping looks workable. |
| USB MIDI (USB-C), plus MIDI via the multi-out | Reported | Direct browser connection should work. Sources conflict on the MIDI input jack, but USB should sidestep that. |
| Patterns of up to 4 bars / 64 steps. Track scale stretches steps. | Sources differ on wording. 64 steps is the safer figure. | **Long progressions may need splitting across patterns and scenes, or a coarser track scale.** |
| 9 patterns per track, 99 scenes, 96 scenes in a song, 9 songs per project | Reported | Enough room, but printing could mean per-pattern steps. |
| 24 voices device-wide | Reported, no per-track figure found | Rich chords plus drums plus melody could hit this limit. Worth showing? |

**Not established, and important:**

- Does incoming USB MIDI get recorded into the sequencer, and how?
- What timing resolution do recorded notes keep? Does it quantise, and does that
  lose groove nuance?
- Can the OP-XY be clock master, so the app starts in sync with recording?
- Are there usable MIDI messages for choosing patterns or tracks remotely, or is
  every step manual on the device?

You own the device, so you may know some of these already. The rest could be
tested quickly with a small script later.

Sources:
[OP-XY guide](https://teenage.engineering/guides/op-xy),
[sequencer](https://teenage.engineering/guides/op-xy/sequencer),
[arrange](https://teenage.engineering/guides/op-xy/arrange),
[auxiliary](https://teenage.engineering/guides/op-xy/auxiliary),
[Sound on Sound review](https://www.soundonsound.com/reviews/teenage-engineering-op-xy?amp),
[Perfect Circuit review](https://www.perfectcircuit.com/signal/teenage-engineering-op-xy-review),
[B&H listing](https://www.bhphotovideo.com/c/product/1856481-REG/teenage_engineering_te033as001_op_xy_dynamic_performance_sequencer.html),
[DJ Mag](https://djmag.com/tech/teenage-engineering-announces-new-portable-instrument-and-sequencer-op-xy),
[Plugin Boutique listing](https://www.pluginboutique.com/products/18266-OP-XY).

---

## Part 4: Open questions

Tracked in the conversation as we go, and to be turned into a decision log once
you've weighed in.

1. Is "move" the right central concept?
2. Rule engine with curated catalogue, or a runtime LLM?
3. OP-XY as the main sound source?
4. What does "rhythm" output: a drum track, the rhythm of chords and melody, or both?
5. How important is live playing ("MIDI controller")?
6. What musical styles do you most want to end up writing?
7. What do you already know about OP-XY MIDI recording?
