# Tradeoffs, risks and OP-XY facts

Updated after your first review. "Leaning" is my current recommendation and "You"
is your position. IDs refer to [the brief](00-brief.md). The harder open problems
get their own treatment in [the design problems doc](03-design-problems.md).

---

## Part 1: Design tradeoffs

### T1. Your control vs. the app's guidance (H4 vs. H5)

The app could sit anywhere from a blank editor to an auto-composer.

**Leaning:** the app proposes and you decide. It never changes the music unless you
commit something. Entry points so far, from most to least control:

1. Enter the chord yourself, and the app can analyse it.
2. Set a goal (destination and length), and the app offers routes.
3. State an intent ("delay arrival"), and the app offers moves.
4. Ask for a surprise, and the app offers wildcards.

**You:** agreed in principle. Probably more than four are needed, and this isn't final.

### T2. Comprehensive vs. uncluttered (RU4 vs. RU5)

**Leaning:** nothing is permanently on screen and everything is close at hand.

**Cost:** a search box only finds what you know to look for, and search can't be the
only path given mouse-only use (D7). Browsing by intent has to carry a lot of this.

**You:** needs more thought, and will stay relevant throughout UI design.

**After M3:** this was never settled, and the app got cluttered. The redesign proposes a rule:
nothing helpful is on screen permanently; help comes from one Ideas panel, for what's selected
(R2, R4 in [the redesign](03-design-problems.md#redesign-after-m3-d39-d40)).

### T3. Relevant vs. comprehensive (RU3 vs. RU4 vs. RU6)

Filtering for relevance produces your "top 5" complaint, while showing everything
produces endless lists.

**Leaning:** rank and never hide, ordered along a familiar ↔ adventurous axis. Moves
whose conditions aren't met appear greyed with the reason.

**You:** you like the axis, but endless lists are also bad UI. Needs more thought.

**New idea for this:** browse hierarchically. Show a small number of *families* with
one audible example each, and open a family to see its members. Nothing's hidden, and
no single level is long.

**After M3:** the rhythm tools used random rolls instead, and the results felt unpredictable.
The redesign makes families of named options the way all help is offered (R3).

### T4. Teaching vs. fluency (H5 vs. H7)

**Leaning:** on-request depth, no modes.

**You:** good to have identified. Modes could be good too. Will become clearer in
detailed UI design. Later: the app has to teach someone who doesn't know the concepts, and that
needs careful planning (D43). A first outline is in
[P9](03-design-problems.md#p9-teaching-someone-who-doesnt-know-the-concepts).

### T5. Theory-driven or sound-driven representation

**Decided (D6):** the data model doesn't reduce a chord to its numeral.

**Open:** everything else. See P5 in the design problems doc for a proposed split
between harmonic identity and voicing.

### T6. Baked notes vs. a live stack of moves

**You:** a live stack looks really problematic, so leaning baked (D3).

Notes as the only truth, with spans and rhythm as views of them, would keep everything
baked with no flatten step. See P2 in the design problems doc.

### T7. Rule engine, LLM or a mix

**Decided (D1):** no LLMs in the app, at most an optional feature way down the line.
The engine is deterministic, with a curated catalogue.

The catalogue authoring falls mostly on me (A7). That's a development-time activity
and doesn't conflict with this decision, but it makes A1 more serious.

### T8. Strict vs. free coupling between layers (X2 vs. X3)

**You:** leaning weaker. Coupling should be based in what's suggested, and nothing should
cascade (D9). Details still need concrete designs. See P2 and P3.

### T9. Inferring song context vs. declaring it (RU3)

**Leaning:** infer by default, with optional lenses that reorder options.

**The risk:** inference reinforces what's already there, which works against RU2.

**You:** noted, no decision.

### T10. Breadth vs. depth in the first catalogue

**Leaning:** moves as data, with a first catalogue that's wide but shallow.

**Still open.** Your reply here was about genres (now recorded under Musical scope),
so I don't have your view on breadth vs. depth yet. Those genres do help, since they
give the breadth a direction.

**After M3, leaning deep:** six lenses' worth of guessed rhythms came out mediocre everywhere.
The redesign proposes one genre built and checked by ear first.

### T11. Fixed grid vs. rhythmic freedom for chords

**Mostly settled by P2, which you liked:** harmony stays on a coarse grid and rhythm
provides the syncopation. Whether beats are fine enough for harmony remains to be checked.

### T12. Workflow openness vs. simplicity (M2)

**You:** flexible workflow, with assistance on any path. Relates to UI simplicity.

### T13. Uniform concept vs. forcing things into a mould (new, from you)

Uniformity makes an app easier to learn, but concepts that differ too much suffer in
a shared mould. See P1.

### T14. Encouraging interest vs. respecting repetition (new, from you)

The app shouldn't assume that more harmonic movement is better. A techno track on one
chord can be exactly right, so RU2 and "anti-formulaic" features can't work as a
constant push toward complexity. Lenses and the familiar ↔ adventurous axis have to
treat stasis as a legitimate destination.

### T15. Mirroring OP-XY limits vs. general composing (new, from you)

Designing around the device makes the app fit its main purpose, but the app should
also work without the device.

**You (D11):** no density meter. If you ask for more space than fits, the app stretches
the bars if density permits, and otherwise tells you it needs multiple patterns. See P4.

### T16. Small moves vs. one action per musical change (new, from you)

Small moves keep parameters down and let you combine them freely, but too small makes a
single musical change burdensome. **Leaning:** size moves by musical intention, and let
pairings be switched on during the preview. See P1.

### T17. Choosing by ear vs. direct parameters (new, from you)

Realisations limit visible controls, but you found them "meh". Open until I know what put
you off. See P1.

**After M3:** the build-against modes were exactly such parameters, and they didn't work for you
either. The redesign turns parameters into named options you hear (R3).

---

## Part 2: Risks

### Your risks

| Risk | Main mitigations |
|---|---|
| **RU1** Limited range | Free chord entry with analysis. Multiple theory traditions. A range test suite. |
| **RU2** Formulaic results, where unintended | Voicing as first class. Rhythm as a real part of chords. Non-functional families. Adventurous ordering. |
| **RU3** Inappropriate suggestions | Context-aware ranking, genre lenses, and very fast audition. |
| **RU4** Not comprehensive | Rank and never hide. A catalogue that grows as data. |
| **RU5** Cluttered UI | One focused lane. Selection-driven panels. On-request explanations. To be proven by scenarios and mockups. |
| **RU6** Endless lists | Hierarchical browsing by family. Lenses and the axis for ordering. |
| **RU7** Forcing a uniform mould | One catalogue for discrete moves, plus a small set of tools with custom UI. See P1. |
| **RU8** Surprising changes elsewhere | The no-cascades rule (D9). Each lane's notes change only when you change that lane. |

### Additional risks

**A1. Wrong theory taught confidently. High impact.**
You can't yet catch its mistakes, and I'd be the main author, so my errors go straight
into the app. Roman numeral analysis is also often truly ambiguous.
*Mitigations:* show multiple readings where they exist. Check catalogue content
against established sources, with sources recorded per entry. Separate "standard
theory" from "my interpretation". Your ear gets the final say through A/B.

**A2. Generated melodies are bland. High likelihood.**
*You:* should work hard to mitigate.
*Mitigations:* use generation for the skeleton, and let interest come from your
choices, contour and playing. Motif-based development over note-by-note generation.
Test early by ear, because this is the part most likely to disappoint.
*After M3:* generated rhythms disappointed too, and nothing checked them by ear. The redesign adds
a listening list to every milestone's definition of done.

**A3. "Interesting" can't be measured.**
*You:* could try using tension, and interesting isn't always the goal (T14).
*Mitigations:* a range test suite of 20–30 diverse real progressions, now weighted
toward your genres: can the model represent each, can analysis explain it, can moves
reach it? The test measures capability, so a boring-on-purpose house loop passes as
long as the app can produce it.

**A4. The tension model is pseudo-precise.**
*You:* agreed, it's an analysis as well as a control (X6), and feel matters more than
measures (X7).
*Mitigations:* present it as a rough sketch and validate by ear. It would also need to
vary by genre. The rest of the design shouldn't depend on it.

**A5. Scope explosion. Already happening.**
*You:* that's why there's so much design first, with iteration and discarded ideas
expected.
*Mitigations:* the eventual first build is still a small vertical slice.

**A6. Poor default playback misleads your judgment.**
*You:* rhythm should play a part in chords, and sound selection a small part.
*Mitigations:* voice leading, chord rhythm, velocity shaping and a fitting sound from
the first playable version.

**A7. Catalogue authoring is the real workload.**
*You:* it'll mostly fall on me. Noted, with the A1 consequences above.
*Mitigations:* a strict template. Write a sample before committing to volume.

**A8. OP-XY constraints affect the core workflow.**
Better understood now, see Part 3. Remaining unknowns are the exact density limit and
remote pattern selection.

**A9. Browser MIDI timing and access.**
Firefox is the main target (D5). Scheduling ahead with MIDI timestamps is the planned
approach. From memory, Firefox has treated Web MIDI access differently from Chromium,
with an extra permission flow, and I haven't verified the current behaviour. You've
confirmed Web MIDI recording works, though I don't know if that was in Firefox.

**A10. Route search produces poor paths.**
*You:* sounds like a problem.
*Mitigations:* build routes from authored strategies, not unconstrained search. That
also gives each route a meaningful label for teaching. It limits routes to what's been
authored, which is an accepted cost given D1.

**A11. Genre knowledge is broad and easy to get superficially wrong. New.**
Niche subgenre lenses risk being stereotypes, and much of what defines electronic
genres is sound and arrangement, which this app deliberately doesn't go deep on. Mashing
lenses could also produce meaningless averages.
*Mitigations:* start with a few well-researched lenses, using internet research. Combine
rhythm lenses by role and not by averaging (P6). We work out subgenres together, with your
ear as the test.
*After the house research (D41):* a second agent checked the app's content against the sources and
found 13 real mistakes, most of them in descriptions and in what was called "sourced". So a separate
check is now part of [the method](09-genre-research/README.md#how-to-research-a-genre). What's left of
the risk: nobody has listened yet, most transcriptions are of one producer, and the lenses outside
house aren't researched.

**A12. Coupling and pairing features add hidden automation. New.**
Pairing suggestions could feel like the app has opinions on everything, and could crowd
the UI.
*Mitigations:* a pairing is only ever an offer, and changes stay scoped to the focused
lane (R6).

**A13. Effective harmony is the most ambitious engine job. New.**
Deciding which melody and bass notes change the harmonic meaning is hard and often
ambiguous, and suggestions across the app would depend on it. A wrong reading misleads both
suggestions and teaching (A1).
*Mitigations:* test on real examples early, show multiple readings, let you override.
*After M3: happening.* Readings felt clunky and syncopated changes broke them (fixed in D37). The
redesign adds a reading test set of real examples, makes the override part of the first version,
and shows the analysis only where it differs from what you typed. *Built in M3b:* about 40 examples, each
with the reading a musician would give, all pass. I wrote those readings, so a wrong one is still
possible.

---

## Part 3: OP-XY facts

The brief lists what you've confirmed. What the design takes from those facts:

| Fact | Design implication |
|---|---|
| Print target is track + pattern | The app's variation model and print flow should both speak in these terms. |
| Up to 4 bars / 64 steps, track scale stretches, and off-step notes survive | The budget is **note density**, not timing resolution. A long progression at a stretched scale keeps its syncopation as long as it stays within density limits. |
| Recording works while armed, using incoming MIDI | The print flow is workable without any sysex or special protocol. |
| Quantisation 0–100, master groove parameter | The app should send timing as intended and tell you which device settings matter. Could quantise-at-100 undo the app's groove? Worth a note in the print flow. |
| OP-XY can be clock master, and can follow MIDI clock | **Since D50 the app leads:** it sends clock, Start and Stop, and the OP-XY follows. Your try-out showed why: without clock, an armed OP-XY starts on the first note at its own tempo. |
| Channels 1–8 play tracks 1–8; channel 1 is often also the selected track; tracks come with drums, drums, bass, pluck, lead, soft pluck, strings, pad | New lanes take the matching track's channel, drums on 2 first (D53). Recording says which track to select. |
| 24 voices device-wide | Rich chords + bass + melody + drums add up. The voice budget is another reason for H8. |
| 9 patterns per track, 99 scenes (from online sources) | Suits clone-and-elaborate, though ladders can use up 9 quickly. The app can hold more, and you print the keepers. |

**Still unknown:**

1. Exactly what density limit applies (notes per step, per pattern)?
2. Can MIDI messages select the target pattern or track remotely? Nothing found
   ([10](10-device-and-daw-research.md)), so the print flow asks you to set these up on the device.
3. What's the timing precision of recording from Web MIDI in Firefox, at quantise 0? With clock
   from the app, this is now a matter of trying the real thing.
4. Does the OP-XY send Start and Stop to the app while it follows the app's clock, and does it take
   clock over USB? (D50, to try.)

Sources for the online-sourced facts:
[OP-XY guide](https://teenage.engineering/guides/op-xy),
[sequencer](https://teenage.engineering/guides/op-xy/sequencer),
[arrange](https://teenage.engineering/guides/op-xy/arrange),
[auxiliary](https://teenage.engineering/guides/op-xy/auxiliary),
[Sound on Sound review](https://www.soundonsound.com/reviews/teenage-engineering-op-xy?amp),
[Perfect Circuit review](https://www.perfectcircuit.com/signal/teenage-engineering-op-xy-review),
[B&H listing](https://www.bhphotovideo.com/c/product/1856481-REG/teenage_engineering_te033as001_op_xy_dynamic_performance_sequencer.html),
[DJ Mag](https://djmag.com/tech/teenage-engineering-announces-new-portable-instrument-and-sequencer-op-xy),
[Plugin Boutique listing](https://www.pluginboutique.com/products/18266-OP-XY).
