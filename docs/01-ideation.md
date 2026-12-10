# Bluesky ideation

Nothing here is decided. Ideas are deliberately broad, and many should get cut.
The tags show the current standing after your review: **[core]** the design
probably depends on it, **[strong]** wanted, **[wild]** worth discussing but maybe
never built, **[later]** you demoted it for now, **[unproven]** you can't yet see
how it would work, **[cut]** rejected.

---

## 1. The central idea: everything is a "move"

Most chord tools answer "what chord comes next?". That question can't express
your example ("instead of resolving here, take a 2-bar detour"), and it pushes
the tool toward a short list of likely chords, which is how progressions end up
formulaic.

So the basic unit could be a **move**: a named, parameterised transformation of
a selected span of the music. **[core]**

```
Move: Tritone substitution
  Applies to:   a dominant chord that resolves down a fifth
  Does:         G7 → C   becomes   D♭7 → C
  Parameters:   keep/replace original, voicing, bass motion
  Length:       +0 bars
  Intents:      "add colour", "smoother bass", "less obvious"
  Style lenses: jazz, neo-soul, some pop
  Explanation:  (hidden until asked for)
```

A single concept then covers several of your requirements:

| Requirement | How a move covers it |
|---|---|
| Control (H4) | You pick the move and set its parameters. |
| Teaching (H5) | Each move carries its own explanation and audio comparison. |
| Non-append edits (H3) | Moves act on any span and can add or remove bars. |
| The whole arsenal (RU4) | The catalogue is browsable data, not a live top-N list. |
| Fit for the song (RU3) | Moves have conditions and can be ranked in context. |
| Melody and groove (M1, R2) | The same concept and UI apply to the other two layers. |

Moves are not the only way in. You can always type or play any chord, and the
app analyses it afterwards ("that's ♭VI, borrowed from the parallel minor"). If
the analysis only understood the app's own moves, you'd be limited to them,
which is RU1. **[core]**

**Status:** you like the concept but doubt it's universal, or that the UI can be
uniform around it. See [the design problems doc](03-design-problems.md), P1.

### What the harmony arsenal could contain

You've asked for all of these to go in, at my discretion. The list isn't complete.
The point is that the groups come from different theory traditions, not just
functional harmony.

- **Functional:** cadence types, deceptive resolution, predominant insertion,
  backdoor ii–V, cadence evasion
- **Secondary:** secondary dominants, secondary leading-tone chords, chains of
  dominants, ii–V to any target
- **Substitution:** tritone sub, relative sub, diminished sub, chord-quality swap
- **Borrowing:** modal interchange, ♭VI/♭VII/iv, Picardy third, parallel-mode shifts
- **Modulation:** pivot chord, direct, common-tone, chromatic, enharmonic,
  sequential, and fake-outs that return
- **Chromatic and non-functional:** chromatic mediants, neo-Riemannian P/L/R
  moves, Coltrane-style cycles, planing, side-slipping
- **Passing and connective:** passing diminished, chromatic approach chords,
  line clichés, walk-ups, gospel-style turnarounds
- **Bass and texture:** pedal points, inversions for bass lines, slash chords,
  ostinatos under moving chords
- **Colour:** extensions, alterations, sus, add, quartal voicings, upper-structure triads
- **Time and structure:** changing harmonic rhythm, pushed chords, odd phrase
  lengths, elision, repeats that change the second time
- **Sequences:** descending fifths, Pachelbel-type, ascending stepwise, Andalusian, omnibus
- **Stasis:** vamps, one-chord modal writing, withholding the tonic altogether
- **Club idioms (added for your genres):** minor-seventh and minor-ninth stabs,
  single voicing moved in parallel, dub chords with delay-style repeats, two-chord
  vamps, filter-led change where the harmony barely moves

---

## 2. Harmony ideas

**Detour planner (destination-first). [core]**
Your H3 example as a feature. Choose a start, a destination and a length ("from
bar 3, land on vi at bar 7"). The app finds the routes and groups them by
strategy, such as secondary-dominant chain, borrowed-chord colour, chromatic
descent or fake modulation. You control *where* and *how long*, and the guidance
covers *how*. It also shows that a route isn't a single next chord.

**Build backward. [strong]**
Pin the arrival and work back from it. Composers often do this, and most tools
make it awkward. It needs no extra machinery once the detour planner exists.

**Audition in context with ghost previews. [core]**
Select a move and it appears as a ghost on the timeline. It loops with a bar or
so of lead-in and lead-out. Press A/B to compare, then commit or discard. Every
ranking will sometimes be wrong, so the fast answer to RU3 is hearing the option
in place within a second.

**Variations through scenes, patterns and clones. [core, replaces the variation tree]**
Keeping alternatives remains essential, because exploring is only cheap if nothing
gets lost. A branching tree looks hard to make usable, so you suggested the OP-XY's
model: scenes made of swappable per-track patterns, with clone / "make unique". See
[the design problems doc](03-design-problems.md), P4.

**Spice dial. [strong]**
One control on a selection, running from plain triads through sevenths and
extensions to altered and substituted chords, along a *curated* path. It's a
quick way to find how far a passage can go. It must keep the note count per chord
consistent (your H8): adding a seventh to a three-note passage means dropping
another note, not adding a fourth one.

**Voice-leading and top-line control. [strong]**
The same numerals can sound dull or beautiful depending on voicing. Treat voicing
as first class: show the voices moving, drag the top note, and choose smooth or
wide. This fights RU2 directly, and it links to melody.

**Harmonic map, including Tonnetz. [later]**
An optional view, based on a circle of fifths or a Tonnetz, showing the
progression as a journey. It suits teaching, makes distance from home visible,
and could offer direct manipulation for detours. You liked the Tonnetz and lattice
views in general, but as an optional view for later.

**Unused tricks. [later]**
The app tracks what you've used in this song and overall, and can show "you've
never used this one". It's a direct countermeasure to falling into habits, which
a suggestion engine would otherwise make worse.

**Your own toolbox. [later]**
Star moves you like, so the app adapts as you learn without needing a separate
expert mode.

**Learn from real songs. [later]**
Each move has examples from known music ("this is the trick in X"). Chord
analyses only, no audio or melodies. Those references help a concept stick.

**Evolve. [wild]**
Generate 8 mutations of a passage, audition them, keep the best, repeat. Useful
when you have no idea what you want, as it needs no theory knowledge.

**Form and repetition. [strong]**
Sections, plus repeats with small differences ("second time, reharmonise the last
2 bars"). A lot of what makes music interesting lies in how repeats change, and
that gets lost if the tool only thinks in loops.

---

## 3. Melody ideas

**Skeleton first, then elaboration. [core]**
A melody is held as structural tones plus decoration. Start with one guide tone
per chord (your M1), then apply moves to it. This gives melody the same structure
as harmony: a simple start that you refine.

The melody arsenal could contain:

- **Decoration:** passing tones, neighbours, suspensions, anticipations,
  appoggiaturas, escape tones, enclosures, chromatic approaches
- **Motif:** sequence, inversion, retrograde, augmentation, diminution,
  rhythmic displacement, fragmentation
- **Phrase:** call and response, question and answer, climax placement, phrase
  extension, rests and space
- **Contour:** arch, descent, step-versus-leap balance, register shifts

**Note colouring by function. [strong]**
Show each note's relationship to the current chord: chord tone, tension, avoid
note. It's visible without reading any explanation, so you learn passively, and
it can be switched off.

**"Keep the pitch" or "follow the chord". [core]**
Changing a chord never changes the melody, so "keep the pitch" is what happens by
default, and following the chord is an offer. Keeping the pitch might turn a plain
root into a #11, which is one of the best ways to discover what those colours sound
like.

**Draw the contour. [strong]**
Sketch a line over the bars and it snaps to chord or scale tones, with density as
a parameter. It's a very direct way to control a melody without theory.

**Play it in. [strong]**
Play a line on the OP-XY keyboard and the app captures it. Useful for M2,
and also the most direct route to something that sounds like you.

**Harmonisation matrix. [unproven]**
For each important melody note, show which chords could sit under it and what
role the note would play (root, 3rd, 9th, #11, and so on). A route through the
matrix is a harmonisation. Internally this is the detour planner with the melody
as a constraint, so melody-first and harmony-first could share one engine.

You can't see how this would work or be pleasant, and showing it as a literal matrix
may well be overwhelming. M2 still needs a solution, but this form of it isn't
settled. The route idea may work with no visible matrix at all: select a melody
span and audition a few harmonisations as you would detours.

---

## 4. Groove ideas

**The groove is the asset, the notes are disposable. [core]**
This follows your R1/R2 directly. A groove is stored as its parameters: tension
curve, density, syncopation level, repetition period and how much each cycle
varies. Concrete patterns are just re-rollable realisations of it. If you dislike
the notes, re-roll them and keep the feel.

**Groove pad. [strong]**
Two axes, density and syncopation, plus a repetition control. The cycle length
is 1, 2 or 4 bars. Very little UI for a lot of range.

**Draw the tension curve. [strong]**
Draw the shape over the cycle (for example low, low, rising, peak on the "and of
4") and the app finds patterns that match. This is the closest fit to how you
described groove.

**Tap it in. [strong]**
Tap a rhythm on the OP-XY or the computer, and the app extracts the *curve* rather
than the notes. You get a groove you felt, in reusable form.

**Grooves that relate through suggestions. [core, form unresolved]**
Lanes keep their own notes and never drive each other, but each lane's rhythm
suggestions are built against the others as they currently are. See
[the design problems doc](03-design-problems.md), P2.

---

## 5. Keeping the three parts related but not locked

**A tension lane shared by all three. [core, needs care]**
A single vocabulary across layers:

| Layer | What raises tension |
|---|---|
| Harmony | Distance from tonic, dominant function, dissonance, unresolved motion |
| Melody | Non-chord tones, high register, leaps, long held dissonances |
| Groove | Density, syncopation, breaking the established pattern |

Plot these as thin stacked curves. It's then visible when parts rise together or
pull apart, and neither is treated as wrong.

**Effective harmony. [core, new from you]**
What a lane plays and what the music means are different things. A melody on B♭ over
a C chord makes it sound like C7, and suggestions everywhere should respond, though no
note changes. See [the design problems doc](03-design-problems.md), P3.

**Coupling through suggestions. [strong, form unresolved]**
Coupling shapes what's offered and never changes existing notes. When you ask for
something, you can say how it should relate to another lane, such as answer, fill the
gaps or counter. Displaying measured relationships is low priority.

Examples of the contrasting end:

- a sparse melody over busy chords
- harmony that speeds up while the groove stays steady
- melody peaks falling where harmony is at rest

**Contrast moves. [strong]**
Divergence belongs in the arsenal too, as moves you can pick deliberately.

---

## 6. Teaching without smothering

**Nothing shown until you ask. [core]**
The default is silent, with a consistent way of asking on whatever is selected.
Whether modes also have a place is open (your E3).

**Layered depth. [strong, form unresolved]**
You pointed out that one numeric scale may be too little. The form could differ per
feature, such as unfoldable components in one place and popups in another. The table
below is one illustration, not the design.

| Level | What you see | When |
|---|---|---|
| 0 | Chord symbols and move names only | Always |
| 1 | One-line summary | Hover or `?` |
| 2 | Panel: what it does, why it works, when to use it, how it goes wrong | `?` again |
| 3 | Hear-the-difference demos, song examples, related moves | From the panel |

Names at level 0 teach a little on their own: after seeing "backdoor ii–V" often
enough, the term sticks without you ever opening an explanation.

**Teach by ear. [core]**
Each explanation has a button to hear the passage with and without the move, in
*your* song. That beats any abstract example.

**"Why does this work?" on anything. [strong]**
Explanations work on any chord in the song, including ones you typed yourself,
not only on suggestions.

**Teaching that adapts to your usage. [unproven]**
Estimate how often you've used a technique and adjust how much is offered. You like
the idea but see downsides.

---

## 7. UI directions

The main way to reduce clutter, as I see it: **your selection is the query.**
Nothing is on screen until you select something, and what appears is about that
selection.

```
┌──────────────────────────────────────────────────────────────────┐
│ C major · 92 BPM · ▶ ⟳         A  [B]  C        ● Print to OP-XY │
├──────────────────────────────────────────────────────────────────┤
│ tension   ▁▂▃▅▇▃▁▂▃▅▆▇█▃▁                                        │
│ groove    ▪▪▫▪▫▪▪▫  (collapsed context strip)                     │
│ melody    ~~~~~~~~  (collapsed context strip)                     │
│                                                                  │
│ HARMONY (focused lane)                                           │
│ │ I      │ vi     │[V/ii ░░ ii  ]│ V      │ I      │             │
│ │ Cmaj7  │ Am9    │[A7   ░░ Dm9 ]│ G13    │ C6/9   │             │
│                  ↑ selected span, ghost preview                   │
├──────────────────────────────────────────────────────────────────┤
│ What do you want here?                               search: /   │
│ [Delay arrival] [More tension] [Darker] [Brighter] [Smoother]    │
│ [Surprise] [Detour…] [Simplify] [All moves…]                     │
└──────────────────────────────────────────────────────────────────┘
```

- **One focused lane at a time.** The others shrink to thin context strips. This
  matches your X1 and removes most of the visual load, since you only see full
  detail on the layer you're working on.
- **Intent first, name second.** A beginner doesn't know to look for "tritone
  substitution" but does know they want "less obvious". An experienced user can
  search the name. Both index the same catalogue.
- **Command palette for the whole arsenal.** Press `/` and search everything, the
  way code editors expose thousands of commands with no toolbar. Comprehensive
  (RU4) and uncluttered (RU5) stop competing once the catalogue isn't on screen.
- **Mouse first-class, keyboard as acceleration.** Everything must work well by
  mouse alone or mouse + keyboard (your D7). Single-key shortcuts for audition, compare
  and commit are an extra. This also means the search box can't be the only route
  to the arsenal.

The sketch above is illustrative only. You found it hard to picture the whole thing
at this stage, which is a good reason to test with concrete scenarios and mockups.

---

## 8. OP-XY and sound

**Use the OP-XY as the sound source. [core candidate]**
Play everything through the OP-XY over USB while composing. You then judge a
progression on the actual sounds it'll end up on, which solves most of S2 with
almost no sound engine. A small in-browser sound engine is a requirement so the app
works without the device: something like soft keys, pad, stab, pluck and bass, a
simple drum kit, and a brightness control. Sound selection affects how a progression
is perceived, so it does play a small part in the app.

**Print flow. [core]**
One lane at a time: choose a target track and pattern, arm it, count in, and send. The app
keeps track of which lanes have changed since they were last printed.

**Chord capture. [strong]**
Play a chord on the OP-XY and the app identifies it and places it in the
progression, so the device acts as an input as well.

**Live chord pads. [strong]**
A surface for triggering the progression's chords live. Live performance itself
matters little to you, but jamming should be fun, and this helps that.

---

## 9. Other wild ideas

- **Natural-language requests. [cut]** No LLM integration.
- **Morph. [strong, placement unknown]** Interpolate between two versions of a passage.
- **Mood axes. [cut]** They overlap with lenses.
- **Anti-cliché flags. [strong]** An optional note that "this is the four-chord loop",
  as information and not criticism. Making clichéd music stays fully allowed.
- **Guided lessons. [unproven]** Short exercises built on your own progression. You're
  unsure.
- **Genre lenses. [core, new from you]** A lot of encoded genre knowledge, from broad
  flavours to niche subgenres, with several lenses active on any layer. See
  [the design problems doc](03-design-problems.md), P6.
