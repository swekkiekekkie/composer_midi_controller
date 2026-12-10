# Hard design problems

My thinking on the open design problems, updated after your review. **You** marks your
position, and everything else is still a proposal. Each section ends with what's still
open.

## Principle: no cascades (new, from you)

> Making a change in one part must not cause major, or even any, downstream changes in
> other parts. There are no global controls with far-reaching implications.

Coupling lives in **what's suggested**, not in changes spreading through the song. I now
treat this as a design rule, and it settles several things below. A change to one lane
changes that lane's notes and nothing else. It can change what the app *suggests* or how it
*reads* the music anywhere.

An explicit, whole-song action you ask for, like transposing everything, isn't a cascade.
Editing the analysed chords lane and choosing which lanes the change reaches is the same kind of action
([scenarios, F15](04-scenarios.md)). Song-wide swing is the one global setting you've asked for:
it changes how the song plays, not anyone's notes.

---

## P1. How uniform are moves?

**You:** agreed that not everything fits one mould.

**Not everything is a move.** There are at least six kinds of action:

| Kind | Harmony | Melody | Rhythm | Natural UI |
|---|---|---|---|---|
| **Direct edit** | Enter a chord | Drag a note | Toggle a hit | The canvas itself |
| **Discrete move** | Tritone sub | Add a suspension | Displace a hit | Pick from a browsable set |
| **Continuous control** | Spice dial | Density of decoration | Density / syncopation pad | Dial or pad |
| **Goal-seeking tool** | Detour planner | Contour drawing | Draw a tension curve | Its own small editor |
| **Generator** | Evolve | Skeleton from chords | Re-roll pattern | A button, repeated freely |
| **Analysis** | Chord readings | Note colouring | Density and syncopation readout | Overlay or panel |

**Two ways a change lands.** This isn't a mode, and there's no jam mode. It only says how each
kind of action applies its result:

| | Previewed | Immediate |
|---|---|---|
| Examples | Tritone sub, detour | Re-roll, dials, swapping a pattern |
| Applied | You hear a ghost, then keep or discard it | The notes just change |
| Going back | Discard the ghost | Undo, or "the one from three rolls ago" |

The practical point: re-rolling shouldn't make you confirm every roll. Whether a tool suits
live playing is your call, and the app doesn't police it.

**A practical split** from the move sample: a catalogue of discrete moves with one consistent
UI (35 of 44 sampled), plus a small, fixed set of tools with custom UI.

**Keeping parameters under control:**

1. **Split across layers. You: yes.** A tritone sub knows nothing about rhythm. See P2.
2. **Realisations instead of knobs. You: meh.** So this is no longer something to rely on,
   and the parameter question remains partly open (see doc 05).
3. **Pairings. You: makes sense, but with a warning.** Moves that are too small make a single
   musical change burdensome.

**Finding the right move size.** A musical change should take one action, even if it's several
technical edits. Two things could help:

- **Moves are sized by musical intention, not technical operation.** "Related ii–V before this
  chord" is one move, though it adds two chords.
- **Pairings can be taken during the preview.** While a tritone sub is previewing, a toggle
  adds "+ push the arrival" so that they commit as one action. They're independent moves
  underneath, but you don't have to make two trips.

**Open:**

- Why realisations felt "meh" to you. Was it the idea of listening through options, or losing
  direct control? The replacement depends on this.
- Whether a preview-time toggle is enough to balance move size.

---

## P2. Where does chord rhythm live?

**You:** you like splitting chord rhythm into three levels, spans in harmony and articulation
and anticipation in rhythm. Flattening felt weak. You like neither A nor B for sharing grooves.

### Replacing the flatten step

I think flattening was a symptom of storing chord lanes as three parts combined at playback. A
simpler alternative:

**Notes are the only truth. Spans and rhythm are views of them.**

- A lane that plays chords is stored as ordinary notes, plus markers for which chord spans where.
  (Not to be confused with the analysed chords lane in [scenarios, F15](04-scenarios.md), which
  reads all lanes together.)
- The **harmony view** shows those notes as chords. Changing a chord moves the notes in that span
  to the new chord's voicing, at the same times. The rhythm stays because it's just where the notes are.
- The **rhythm view** shows those notes as hits. A rhythm move changes when they play, and the
  pitches stay.
- An **anticipation** is just a hit before the boundary, holding the next chord's notes.
- The **piano roll** edits those notes directly, with no conversion. If you edit one so it doesn't
  match the chord, it stays as a deliberate exception, and it can change the reading.

There's no flatten step because nothing needs flattening. This also fits baked (D3), and it means
hand-played and generated material can be treated alike.

**The hard part** moves to voice mapping: when a chord changes, each existing note has to find its
place in the new voicing. That's simple for block chords and harder for arpeggios, or for a change
in note count.

### Sharing grooves: a third option

You don't want full links or full separation, and you don't want cascades. So the data must be
separate, and the relationship must live somewhere other than the notes.

**Option C: every lane owns its notes, and every lane's suggestions know about the others.**

- **Separate storage.** Changing drums never changes chord notes. Nothing propagates.
- **Visible context.** A lane's rhythm view shows other lanes' hits faintly, so you can see and
  feel how they fit together while you work.
- **Suggestions read the current song.** Offered rhythms for the chords are built against the drums
  as they are at that moment, so the relationship stays current without any link.
- **Offers after changes.** After a rhythm move on one lane: "also try this on drums?". You can ignore
  it, and nothing happens unless you take it.
- **Optional reference groove** (more speculative). A groove that plays nothing and writes nothing,
  and only informs suggestions. Changing it changes zero notes.

This is close to your "coupling based on what's suggested". What differs from option A is that A
kept lanes related only through deliberate copying, whereas here the relationship is present in
every suggestion.

### Open

- Whether C feels like enough connection, or still too separate. It needs testing in a session.
- Whether a reference groove adds anything over reading the actual drum lane.
- Whether beat-level harmonic rhythm is fine enough.

---

## P3. Coupling and harmonic context

**You:** measurable relationships could exist, but you doubt their usefulness, since feel matters far
more. Then you raised a more important idea: chords transcend what the chord instrument plays.

### Measures: demoted

The table of relationship metrics is now low priority. A few may still be useful **inside the
engine** to shape suggestions, without ever being shown. Showing them can wait until someone wants them.

### Harmonic context: what the music is actually doing

Your point, with examples. The chord lane plays the same thing in each row:

| Chord lane plays | Other lanes add | Heard as | Effect on what's next |
|---|---|---|---|
| C E G | Melody on B♭ | C7 | Now leans toward F |
| C E G | Bass on A | Am7 | Function shifts toward minor |
| C E G | Bass on G | C/G | Can act as a dominant-like arrival, wants G7 → C |
| C E G B | Bass on A | Am9 | Same stab as Cmaj7, different meaning |

So I'd separate three things:

| Level | What it is | Changed by |
|---|---|---|
| **Played** | The notes in each lane | Only you, one lane at a time |
| **Base chords** | The chords you say the music is based on. They may be played by a chord lane, or by nothing at all | Only you |
| **Effective harmony** | What it adds up to, from every sounding lane in context | Computed, read-only |

Effective harmony is what drives suggestions and explanations for **every** lane: the next chord,
the next melody note, the bass options. Adding a B♭ to the melody changes no notes anywhere, but
chord suggestions now lean toward F. That's coupling exactly as you described: it's real, and
nothing cascades.

**This has useful consequences:**

- **No shared plan that lanes follow.** That idea would have implied cascades.
- **Melody first needs no special case (S3).** With no chords, effective harmony comes from the
  melody alone, and base chords are simply empty until you add them.
- **Implied harmony works.** Bass and melody with no chord lane can still follow base chords nobody plays.
- **Extends the "reading" in P5.** A reading is now across all lanes, not just one.
- **Explanations get more interesting.** "Your B♭ turns this C into a C7, which is why it wants to go to F."

**The hard parts:**

- **Which notes count?** A passing B♭ on a weak beat shouldn't turn C into C7, but a long one on a strong
  beat should. The engine has to judge this using duration, metric position and approach. It'll
  sometimes be wrong, so you'll need a way to override it.
- **Stability.** The reading mustn't flicker with every note. It should summarise by span.
- **Showing it quietly.** Perhaps base chords as written, plus a small marker only where effective harmony
  differs. Details belong to UI design.
- **A1 applies strongly here.** Multiple readings are common, and this is the engine's most ambitious job.

### How relationships get requested

Musical choices stay available when you ask for something: double, follow, simplify, answer, fill the
gaps, counter, hold against, ignore. They only shape what's offered.

### Open

- How much of this engine is really feasible. I'd test it early on real examples, as it's now central.
- Whether base chords should be a visible lane of their own, or a property of the chord lane.

---

## P4. Variations: the elaboration ladder

**You:** the scene and clone model is fine, and you described how you actually work, which is more
specific than what I'd proposed.

### Your workflow

Patterns act like commits:

```
Pattern 1: simple  →  clone  →  Pattern 2: more elaborate  →  clone  →  Pattern 3: more still
                                      └→ clone → Pattern 4: a variation
```

Then you compose scenes by combining different elaboration levels across tracks, and scenes form a song.

```
              Chords   Bass   Lead   Drums
Scene 1         1       –      –      1        Sparse opening
Scene 2         2       1      –      2
Scene 3         2       2      1      3
Scene 4         3       3      2      3        Everything elaborated
Scene 5         1       3      –      2        Pull back
```

This is close to how a whole song's arc can come together, and it fits your M1 (start simple, then refine).

**Implications:**

- **Clone-then-elaborate should be the main loop,** a single, obvious action. Moves then go onto the clone.
- **Earlier patterns are kept and stay useful.** They're musical material for later scenes, more than a mere history.
- **The ladder lines up with printing.** Each pattern you keep maps to track + pattern on the device.
- **Scene changes touch nothing else.** A clone is independent of its parent, which satisfies no cascades.
- **"Simplify" matters as much as "elaborate"** for making a sparser variation.
- **Linear undo still exists** for mistakes between clones.

### Device limits: no meters

**You:** a density meter is a bad visual concept. Instead, limits appear only when they matter:

- You ask for more space than fits (like a 4-bar detour).
- If density allows, the app **stretches the bars** by changing the scale.
- If it doesn't, the app **tells you**, and says it has to go over multiple patterns.

I'd apply the same treatment to voices and pattern counts: silent until you actually run into them.

**Deferred (you):** long passages are parked for now. We design for loops of at most 4 bars at full
precision (64 sixteenth steps) and come back to stretching and splitting later. What we know so far:
at x4, 48 steps give 12 bars, with one note event per step ([scenarios, S6](04-scenarios.md)).

### Open (deferred)

- Whether long passages spanning several patterns need to behave as a single unit while you edit them.
- Whether app-side patterns can exceed the 9 per track, with only those you keep being printed. I'd assume yes.
- The OP-XY's other scale values.

---

## P5. Chord identity, voicing and note count

**You:** good.

| Part | Example | Notes |
|---|---|---|
| **Identity** | G7, or D♭7 | Root, quality, extensions |
| **Voicing** | G B F | The actual notes, and how many |
| **Reading** | V7 of C | Derived from all lanes in context (P3), and can be multiple |

A section gets a **texture**: a typical note count and register. Every move and dial respects it by
default, so colour *replaces* notes rather than adding them.

```
Plain triads:    C E G   →  D F A   →  G B D   →  C E G
Spiced, still 3: C E B   →  D F C   →  G B F   →  C E B     (Cmaj7, Dm7, G7, Cmaj7: fifths dropped)
Tritone sub:                            D♭ F C♭               (shares the B/F tritone with G7)
```

The constraint stays soft. Some colours don't fit in a small count, and a thicker chord at a climax can be
deliberate. A move should say what it needs, and you decide. Texture is also set per section, and changing it
applies only when you ask, so it doesn't break the no-cascades rule.

**Voicing can also come first.** Moving a stab shape as a block gives a chord name
as a result, so both directions must work.

**Open:** which note to drop automatically. It's a real voicing problem that varies by genre.

---

## P6. Genre lenses

**You:** good, with multiple lenses per layer, like a rhythm that's both Latin-ish and techno-ish. We'll work
out subgenres together, possibly with internet research. Mood axes are cut.

**A lens is a bundle of knowledge:**

- Which moves are idiomatic, and which are characteristic surprises
- Typical harmonic vocabulary and rate of change, including how much stasis is normal
- Texture: note count and register
- Groove starting points and rhythmic roles
- A fitting sound from the small in-browser set. The OP-XY is the main sound source, and you
  choose sounds there, so the lens doesn't control them

**Lens per layer, and more than one per layer.** A lens only orders and suggests, and it never changes
existing notes, so lenses can be swapped freely without breaking no cascades.

**Combining without averaging.** Your example shows what combining should mean. Averaging Latin and techno
gives mush, but layering them works, because each one contributes different roles:

| Role | From techno | From Latin |
|---|---|---|
| Kick | Four on the floor | – |
| Hats | Offbeat pulse | – |
| Percussion | – | Clave-based pattern |
| Bass rhythm | – | Tumbao-like syncopation |

So a rhythm lens would provide things per **role**, and combining means choosing which lens supplies each
role, or letting them both. Harmony is different: there, lenses combine as a union of vocabularies, with
weights for ordering. The combination rule isn't uniform across domains either, which matches P1.

**Hierarchy** handles niche subgenres: a child lens, such as *jazz → modal* or *house → deep*, states only what
it changes.

**Limitation:** I'm better placed on jazz harmony, since it's a well-documented tradition, than on club music,
which is defined more by sound, arrangement and culture. Lens content will need research when we get to it,
and your ear to check it.

**Open:** whether a combined lens needs conflict handling, like two lenses that want different kicks.

---

## P7. Jamming

**You:** the music never **has to** stop. That doesn't mean it must not stop.

The rule is that nothing in the app *requires* stopping:

- The loop can keep playing while you browse.
- Previews and swaps come in at the next bar or loop boundary, as on the OP-XY.
- Re-rolling, dials and the groove pad take effect while it plays.
- Chord pads play over the loop, and what you play can be captured.

Play and stop remain ordinary controls, and stopping loses nothing. You might well stop to read an
explanation or to think, so nothing auto-starts or forces playback.

**No jam mode (you).** Jamming isn't a main use case. If something doesn't work well mid-jam, you
just don't use it then, and the app doesn't need special handling for it. Pausing and jumping around in
the music aren't priorities either.

---

## P8. Assistance on every path (W1)

**You:** agreed.

Assistance depends only on what's present:

| Exists so far | Offered |
|---|---|
| Nothing | Starting points, filtered by lens |
| Chords only | Skeleton melody, chord rhythm, a groove to match |
| Melody only | Harmonisation routes |
| Groove only | Chord rhythms and melody rhythms that fit it, then chords |
| Fragments | Analysis of what's there, and moves for the selection |

This is the same principle as effective harmony (P3): suggestions read whatever currently exists.
