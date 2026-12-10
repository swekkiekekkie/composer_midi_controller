# Hard design problems

My thinking on the problems your review opened up. These are proposals to attack, not
decisions. Each ends with what I'm least sure about.

---

## P1. How uniform are moves?

You suspect the UI can't be uniform around moves. I agree, and I think the fix is to
separate two things that I blurred together.

**Not everything is a move.** The ideas so far include at least six kinds of action:

| Kind | Harmony | Melody | Rhythm | Natural UI |
|---|---|---|---|---|
| **Direct edit** | Enter a chord | Drag a note | Toggle a hit | The canvas itself |
| **Discrete move** | Tritone sub | Add a suspension | Displace a hit | Pick from a browsable set |
| **Continuous control** | Spice dial | Density of decoration | Density / syncopation pad | Dial or pad |
| **Goal-seeking tool** | Detour planner | Contour drawing | Draw a tension curve | Its own small editor |
| **Generator** | Evolve | Skeleton from chords | Re-roll pattern | A button, repeated freely |
| **Analysis** | Numeral readings | Note colouring | Density and syncopation readout | Overlay or panel |

**What can be uniform is the life of a change, not its form.** Everything except direct
edit and analysis produces a **candidate**, and every candidate behaves the same way:

> appears as a ghost → plays in context → A/B against current → adjust → commit or discard → explain on request

So the app has one thing to learn (the candidate) and many different ways to produce
one. A detour planner and a tritone sub can look entirely different, and still feel like
the same app once you're auditioning the result.

**Three ways to contain parameters:**

1. **Split across layers**, your proposal. A tritone sub knows nothing about rhythm.
   See P2.
2. **Realisations instead of knobs.** Instead of showing parameters, show 2–4 concrete
   versions you can hear ("smooth bass", "keeps top note"). Choosing by ear also suits
   someone who doesn't know what the parameters mean yet. Knobs are available behind that.
3. **Pairings instead of bundles.** A move stays small, and congruent moves are offered
   afterwards. After a tritone sub, a small "pairs with: push the arrival" appears. It
   adds tension in the rhythm domain, as a separate change you can decline.

**Least sure:** whether "candidate" holds for the goal-seeking tools, and whether most
moves can really get by with realisations. A sample of moves would show this (see the
next steps in the conversation).

---

## P2. Where does chord rhythm live?

This one question touches your T11, R5, R6, R7 and A6. I think "chord rhythm" is really
three separate things:

| Level | Example | Layer |
|---|---|---|
| **Harmonic rhythm:** which chord occupies which span | "Dm for 2 beats, G7 for 2 beats" | Harmony |
| **Articulation:** how the chord is struck inside its span | Long pad, or offbeat stabs | Rhythm |
| **Anticipation:** an attack that lands early, taking the next chord | Push into bar 3 by a sixteenth | Rhythm |

**Proposal:** the harmony layer stays on a coarse grid (beats), and the rhythm layer
provides all the syncopation. An anticipation is simply a rhythm hit just before a chord
boundary that plays the upcoming chord. The chord lane's notes are then:

```
chord spans  ×  chord rhythm  ×  voicing  =  the notes you hear
```

This would resolve T11 without needing free chord placement in the harmony view, and it
means harmony moves don't need any rhythm parameters. Your tritone-sub-plus-syncopation
pairing becomes exactly two independent moves.

**Rhythm isn't a lane, it's a view of a lane.** Rather than a rhythm lane per
instrument, the focused lane switches between **pitch** and **rhythm** views. Lane count
stays the same, and clutter doesn't grow with the instrument count. Unfocused lanes show
a thin density strip, which is enough to see whether they're congruent.

**Each layer relates to rhythm differently**, so this isn't uniform either:

| Lane | Rhythm's role |
|---|---|
| Drums | Rhythm is all there is. A groove realised as hits. |
| Chords | Separable. Chord spans and rhythm combine cleanly. |
| Melody | Entangled. A motif *is* its pitches and rhythm together, so separating them damages it. Rhythm moves apply to the notes once and are baked. |

**How should grooves be shared between lanes?** This revises my earlier "shared groove
template" idea, because of R6.

| | A: Each lane owns its rhythm, with copy/derive | B: Lanes link to shared grooves, with "make unique" |
|---|---|---|
| Your R6 (no automatic spread) | Guaranteed | Needs care: editing a shared groove changes every linked lane |
| Congruence | Through analysis and explicit "derive from drums" | Built in |
| Mental model | Simple | Matches OP-XY-style cloning, but links can surprise |

**Leaning: A.** Congruence comes from a one-off "derive this rhythm from another lane",
where you choose how: same, sparser, offset, or filling the gaps. Pairings can offer
"also apply to drums?" as an explicit choice.

**What this does to "baked" (D3).** Chord spans × rhythm × voicing is a small piece of
liveness, since changing a chord under an existing chord rhythm has to re-render. I'd
call that acceptable: moves are baked *within* each of those three, and only those three
combine. The risk is hand-editing the resulting notes in the piano roll, because edits
to rendered notes don't map back. It may need an explicit one-way "flatten to notes",
done on a clone so the original is still there.

**Least sure:** the flatten step feels like the weak point here, and I'd also like you
to check the claim that beat-level harmonic rhythm is fine-grained enough.

---

## P3. Coupling, in both directions and with real range

You objected that one three-way control per pair is too limiting. I now think there are
two distinct concepts here, and neither is a single setting.

**As analysis: several measurable relationships.**

| Relationship | Between | Reads as |
|---|---|---|
| Onset overlap | Any two lanes | Do they hit together or interlock? |
| Density correlation | Any two lanes | Do they get busy at the same time? |
| Tension correlation | Any two lanes | Do they rise and fall together? |
| Chord-tone ratio | Melody, harmony | How inside or outside is the melody? |
| Rate of change | Melody, harmony | Is the melody busy while chords are static, or the reverse? |
| Register distance | Any two pitched lanes | Do they crowd each other? |

These vary over time, so they're curves or per-bar values rather than a single number
for the song. Shown only on request.

**As control: a musical relationship chosen when generating.**
Rather than a global setting, whenever you generate or derive something you can say how
it relates to another lane. It's a choice in that action, so it takes no permanent UI
space, and it can differ per span:

> double · follow · simplify · answer (call and response) · fill the gaps · counter · hold against · ignore

These are musical ideas you can hear and learn, and they give a wider range than a
slider. Contrast moves then aren't a separate concept. They're just these options on an
existing passage.

**Tension** works the same way: read off as a curve, and drawable as a target.

**Least sure:** whether these measures match what you hear. They need checking on real
music before any UI relies on them. The analysis side could come much later than the
control side.

---

## P4. Variations with scenes, patterns and clones

Your OP-XY suggestion looks better than the tree I proposed. It's simpler, and it matches
the print target (track + pattern) directly.

```
              Chords   Melody   Drums
Scene 1         A        A        A
Scene 2         A′       A        A      ← chords cloned, then a tritone sub applied
Scene 3         A′       B        A
Scene 4         C        B        B
```

- **Clone / make unique** is how you try something. A′ remembers it came from A.
- **Swap** a lane's pattern within a scene while the loop keeps running. That's your
  A/B, and it's also fun to jam with.
- **Candidates vs. clones:** a candidate is a temporary preview. Committing either
  replaces the pattern, or saves as a clone. Linear undo still exists for mistakes.
- **Interesting side effect:** melody A over chords A′ just works, because melodies are
  baked notes, and note colouring shows what changed. It's a form of the "keep the pitch"
  discovery from the ideation doc.

**What we give up compared with a tree:** a full record of every branch you explored. If
you need that, lineage labels get you part of the way there.

**OP-XY limits as soft budgets (T15):**

- **Density meter** per pattern, against the device's limit once we know it.
- **Length:** a detour that takes a pattern past 4 bars implies stretching the scale. It's
  fine as long as the density fits, since off-step notes survive. Otherwise the app could
  offer to split it across two patterns.
- **Voices:** a live count against 24, since it's a good reason to think about chord size.
- **Pattern count:** a soft warning at 9 per track.

Composing without the device means these become gentle indicators you can ignore.

**Least sure:** how long patterns should relate to scenes in the app. Is a 16-bar journey
one long pattern or several scenes? Your workflow on the device should decide this.

---

## P5. Chord identity, voicing and note count

Your spice dial concern reveals a broader rule. I'd separate:

| Part | Example | Notes |
|---|---|---|
| **Identity** | G7, or D♭7 | Root, quality, extensions |
| **Voicing** | G B F | The actual notes, and how many |
| **Reading** | V7 of C, or a shell of a blues I | Derived from context, and can be multiple |

A section gets a **texture**: a typical note count and register. Every move and dial
respects it by default, so colour *replaces* notes rather than adding them.

Three-note example, in C:

```
Plain triads:    C E G   →  D F A   →  G B D   →  C E G
Spiced, still 3: C E B   →  D F C   →  G B F   →  C E B     (Cmaj7, Dm7, G7, Cmaj7: fifths dropped)
Tritone sub:                            D♭ F C♭               (shares the B/F tritone with G7)
```

That last line shows why this also helps teaching: the reason for a tritone sub is
visible right in a three-note voicing.

The constraint has to stay soft. Some colours don't fit in a small count, and a thicker
chord at a climax can be a deliberate choice. In those cases a move should say what it
needs, and you decide. Lenses can suggest a typical texture for a genre.

This gives your T5 a concrete form: numerals are a *reading* derived from notes and
context, and never the stored chord.

**Least sure:** how to choose which note to drop automatically. It's a real voicing
problem that varies by genre, and realisations (P1) may be the honest answer.

---

## P6. Genre lenses

Your request for niche subgenres and mashups changes what a lens needs to be. It can't
be just a sort order.

**A lens is a bundle of knowledge:**

- Which moves are idiomatic, and which are characteristic surprises
- Typical harmonic vocabulary and rate of change, including how much stasis is normal
- Texture: note count and register
- Groove starting points: density, syncopation, and repetition period
- Sound suggestions for the in-browser engine or the OP-XY
- How the tension model should be read for that genre

**Lens per layer, which solves mashing.** Averaging "techno" and "jazz" gives nonsense
(A11). Assigning them gives something you can picture: **jazz harmony, breakbeat rhythm,
house sound.** Multiple lenses on one layer can still blend for neighbouring styles. A
lens only ever orders and suggests, so nothing's ever blocked.

**Hierarchy** handles niche subgenres: a child lens, such as *jazz → modal* or *house →
deep*, states only what it changes.

**Honest limitation:** I can write up jazz harmony with reasonable confidence, since it's
a well-documented tradition. Club music is defined more by sound, arrangement and culture
than by written theory, and I'd be on thinner ground there. This is where I'd need your
ear the most.

**Least sure:** whether the app's mood axes and lenses overlap. They might both be
facets of the same ordering system.

---

## P7. Jamming as a design principle

You want it to be fun and interactive, more than a live instrument. I think that can be
one strong rule: **the music never has to stop.**

- The loop keeps playing while you browse.
- Previews and swaps come in at the next bar or loop boundary, as on the OP-XY.
- Re-rolling, dials and the groove pad take effect while it plays.
- Chord pads play over the loop, and what you play can be captured.

This has useful side effects. Audition, jamming and A/B all become the same activity, and
it answers some of the UI load, because you judge by listening and read less. It does put
a hard requirement on the engine: changes must never glitch or drop out.

**Least sure:** reading explanations while music loops may be annoying. One-key pause
may be all that's needed.

---

## P8. Assistance on every path (W1)

Flexible order means the app can't assume what exists. One simple framing is that
assistance depends only on what's present:

| Exists so far | Offered |
|---|---|
| Nothing | Starting points, filtered by lens |
| Chords only | Skeleton melody, chord rhythm, groove to match |
| Melody only | Harmonisation routes |
| Groove only | Chord rhythms and melody rhythms derived from it, then chords |
| Fragments | Analysis of what's there, and moves for the selection |

Since this is only about what's present, no fixed workflow has to be designed, which
keeps the UI simple. Whether it feels guided enough is something scenarios should test.
