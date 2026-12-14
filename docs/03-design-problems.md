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
After you change a chord, the app says which lanes clash with it, and changes nothing in them (D40).
Song-wide swing is the one global setting you've asked for:
it changes how the song plays, not anyone's notes.

---

## Redesign after M3 (D39, D40)

After trying M3 you weren't happy with where the app was going. It felt cluttered, the rhythm
tools were unintuitive and unpredictable, and the analysis didn't add much. Comparing this doc and
[02](02-tradeoffs-and-risks.md) with what was built turned up seven problems that the planned
milestones wouldn't fix on their own. This section is the redesign. **You approved it, and it's
built** (milestone M3b), waiting for your try-out. Your answers to its open questions, and where the
build differs from the proposal, are [at the end](#your-answers-and-what-was-built-d40d42).

### The seven problems

| # | Problem | What the docs said | What was built |
|---|---|---|---|
| 1 | The app replaces instead of proposing | T1: the app proposes, you decide | Re-roll overwrites any lane, even notes you entered yourself |
| 2 | Rhythm results are dice | T3: browse families, each with one audible example | Random picks from small guessed vocabularies, plus a mode picker of parameters (T17 "meh") |
| 3 | The analysis repeats you | P3: show it quietly, mark only where it differs | A full lane that mostly echoes your chords in jargon |
| 4 | Nothing limits clutter | T2: "needs more thought", never settled | Every feature added permanent controls |
| 5 | Rolls break "notes are the only truth" | P2: a rhythm change keeps the pitches | A roll saves the whole notes, so an old roll brings back an old chord |
| 6 | Your real workflow comes last | P4: clone and elaborate is the main loop | Clones are in M5, so tools are judged without the context they're for |
| 7 | Done means tests pass, not that it sounds good | A2: test early by ear. T10: leaned wide and shallow | Six genres, four modes, a skeleton and spreads, all mediocre |

They share one cause: engines and controls were built before deciding how the app should help.
The redesign starts there.

### Four rules

**R1. Your notes are yours.** The app never changes notes without you hearing the change first and
keeping it. Everything it proposes arrives as a **preview**: it plays in place of what's there,
drawn as ghost notes over your own, until you keep it or let it go. Only direct edits and undo
change notes straight away. This replaces P1's "immediate" column: re-rolls, generators and moves
all preview. Keeping is one click or Enter, so a preview costs no more than a roll did.

**R2. Ask, don't show.** Help appears when you ask for it, for what you've selected, in one place.
Nothing helpful sits on screen permanently. There's one entry point: select something (notes, a
chord, a few bars, a drum row, a whole lane, or empty bars) and press **Ideas** (or I). The
**Ideas panel** opens in the action bar's place, and only one panel is open at a time.

**R3. Offers you can browse, not dice.** Ideas come as a short list of **named** options grouped
into families (T3), for example *Stab rhythms*: Offbeat · Pushed · Charleston · Answer the snare ·
Fill the drum gaps. The list is the same for the same situation. Arrow keys or hovering preview
each option while the loop plays. **More like this** on an option adds a few close variations
below it, which stay in the list. So "the one from two rolls ago" is simply still there (S8), with
no roll history needed. Parameters like "sparser" stop being a mode picker and become options or
variations you hear.

**R4. Quiet by default.** The screen shows your lanes, your notes and the chords you typed. The
analysis speaks only where it adds something (see below). Settings that are rarely changed (sound,
channel, remove) go into a lane's **⋯** menu.

### What this does to each part

**Rhythm tools.** These go: the Rhythm panel in the header, the rhythm source picker,
the build-against modes, Re-roll, the roll chips and locks. Their engine stays (generate.ts,
rhythm.ts) and feeds the Ideas panel instead:

| You select | Families offered (examples) |
|---|---|
| Chord notes, a span or a whole chords lane | Stab rhythms, Comping, Push into the next chord (R1), Simplify |
| Some bars of a drums lane, or some rows | Grooves for those rows, Fill at the end (R4), Variation every N bars (R11) |
| A bass lane, or bars of it | On the roots, Fill the gaps of (other lane), Lock with the kick, Spread N over M |
| A lead lane, or bars of it | Skeleton (guide tones), Passing tones, Enclosure (when moves exist) |
| Empty bars of any lane | Starting points for its function, from the lens |

- **Locks become selection.** What you didn't select doesn't change. S4's "lock the snare, re-roll
  kick and hats" becomes: select the kick and hat rows, then Ideas. A lock icon isn't needed.
- **Building against another lane** is a family of options that name the lane ("Fill the gaps of
  Stabs"), not a mode. The other lane's hits show faintly only while such an option is previewing.
- **Rhythm options keep the pitches** of what's selected (P2). They're computed from the current
  notes each time the panel opens, so nothing stale comes back (problem 5).

**Analysis.** The analysed chords lane goes as a permanent row. In its place:

- **Markers in the chord strip.** Where the effective harmony differs from the chord you typed, a
  small mark appears on that chord: "sounds like C7". Where nothing is typed but other lanes imply a
  chord (a melody or bass alone), the implied chord shows faintly in the strip, in italics.
  Clicking a marker gives the short "why" (V5), plus **That's not it** to override the reading
  (FR-A9, moved up from Later, since A13 is happening).
- **Clashes still get marked** after you change a chord. The "nearest chord tone / keep / redo"
  offer stays, as a preview like everything else.
- **Note colours** become an option in the ⋯ menu of the view, off by default.
- **A reading test set first.** About 30 short real examples in your genres, each with the reading
  a musician would give, kept as unit tests. Moves and suggestions build on the analysis only once
  it passes them (A3, A13). It's quiet, but it has to be right.
- **Editing through the analysed lane** (Flow 4) becomes editing the chord in the strip; the
  "which lanes does it reach" choice becomes an offer after the change: "Lead has 1 clash with Fm7".

**Moves (M4) become families in the same panel.** P1's "discrete moves catalogue with one UI"
*is* the Ideas panel. Tools with their own editor (the detour planner, a contour) open from an
option in it. That keeps one place to look, however many moves there are (RU4, RU5, RU6).

**Lenses only order and name things** (P6 as written). A lens never generates without being asked.
It decides which options come first and what they're called in that genre.

**Clones before moves.** Ideas work best on a copy: clone a pattern, then elaborate the clone (P4).
So patterns and clones move ahead of moves, and an option can say "on a clone" so the original
stays as it was.

### One genre deep before wide

Rhythm vocabularies and moves get built and checked by ear for **one genre first**, until it sounds
right to you, before the others grow. The other lenses stay as they are (texture and sound) but
get no new content until then (A11, T10 now leaning deep).

### Listening as part of done

Each milestone ends with a **listening list**: three or four short loops made with the new
features, which you play and judge. Scenario tests and screenshots stay, but a milestone is done
when the listening list sounds right to you, not when the tests pass.

### Your answers, and what was built (D40–D42)

| Question | Answer |
|---|---|
| The button's name | **Ideas** |
| The first genre | **House in general**, with subgenres built from parts of other genres (P6, D41) |
| Previews while stopped | **Silent.** Nothing but Play starts sound (D42) |
| Note colours | **Kept**, off until you switch them on, with the explanation next to the switch |
| The skeleton and the bass on the roots | You weren't sure. **My pick:** in the panel like the rest, first in the list, so there's still only one place to look |

**Where it differs from the proposal above:**

- **One idea, several places (D44, after your first try-out).** A selection can be several separate
  stretches of beats. An idea is one version of the whole pattern, of which you use only the beats you
  selected, so it means the same thing wherever you try it. It stays selected while you select other
  beats. The list leaves out what changes nothing there, and one click shows those too (mine: otherwise
  you'd wonder where a known option went).
- **No preview on hovering.** With the loop playing, moving the mouse to the Keep button would play
  everything on the way there. A click or the arrow keys preview.
- **Moves are families in the panel** since M5, in their own half of it (see P1).
- **"Redo this bar"** after a clash isn't a button of its own: select the bar and pick any idea.
- **"On a clone"** waits for clones (M4).
- **"That's not it"** remembers the reading you rejected. If the music changes so that the app
  would read something else, your correction no longer applies.
- **A chord may come in early.** In many house rhythms the stab just before the bar line is already
  the next chord. Rhythms say so per hit, and the analysis counts the typed chord from there.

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

**Overtaken by the redesign (R1, R3):** in practice, immediate re-rolls replaced notes you'd made
yourself. Now everything the app proposes previews, and keeping it is one click, so there are no
confirmations to wade through. Browsing named options replaces rolling.

**As built in M5 (D49):** everything is a family in the Ideas panel, also what this table calls a continuous control or a goal-seeking tool.
The spice dial became *A bit richer* and *Much richer*. The detour planner became *Fill the empty bars* and *Another way to C*. Five choices:

- **Two halves per lane,** because one list of sixty can't be overseen. For chords: *Chords* (which ones) and *Rhythm* (when). For other lanes:
  *New* and *Change what’s there*. It opens on the half you most likely want: the chords when you selected a chord, the rhythm for the whole lane.
- **Names say what you'll hear,** with the chord: *Slide instead: D♭7*. The musicians' word is in "Why?".
- **Every version is its own option,** so there are no settings per move. From familiar to adventurous, within a family.
- **A move on one chord needs a place.** With several selected, it takes the last one where it fits and says so ("In bar 4, on G").
- **What can't be used says what it needs,** behind *Show 12 that change nothing here*.

**A practical split** from the move sample: a catalogue of discrete moves with one consistent
UI (36 of 45 sampled), plus a small, fixed set of tools with custom UI.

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
- ~~Whether beat-level harmonic rhythm is fine enough.~~ It wasn't: a change pushed off the beat
  broke the reading. Since D37 the analysis follows the notes to the 16th. Typed chords stay on
  beats, and pushes live in the notes (as above).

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
  differs. Details belong to UI design. *Built instead as a full lane, which you found added little;
  the redesign goes back to markers.*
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

### As built (M4, D47)

- A lane has numbered patterns and a **Clone** button. A clone goes right after its original, and you go on with it.
- **Undo belongs to the pattern you're in.** Otherwise an undo in scene 1 could change what scene 4 plays. *Since D61, one history for the song: Undo takes back the last edit anywhere and shows the pattern it was in.*
- **A scene is a row in a grid:** per lane a pattern, or a rest. There's always one scene, and you don't notice it until you make
  a second one.
- **Switching waits for the end of the loop.** A pattern waits for its own, a scene for the longest. A new clone doesn't wait, or you'd
  be editing something you don't hear yet.
- **Keep on a clone** in the Ideas panel, so the original stays (R1's promise).
- **What you read and what's suggested follows the scene you're in** (F12), because lanes that rest don't count.

**Open:** playing scenes one after another as a song. And whether numbers are enough as names, or you'd like to see which pattern came from
which.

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

**Building a subgenre from parts (your idea, D41).** "Jazzy house is some of house plus some of jazz."
Research into house supports it, refined like this, and it's how the app does it:

1. **One genre is the base.** It keeps the time: tempo, swing, kick, backbeat and offbeat hat. The parts
   aren't equal: when two house producers let jazz drumming replace the kick, they said themselves
   that it was no longer house.
2. **Others add named parts,** chosen by hand per role (grooves, drum rows, chord rhythms, bass lines,
   chord loops). Jazzy house takes jazz's chords and some of its phrasing, not its walking bass.
3. **A part may need changing first.** Jazz swings 8ths and house swings 16ths, so jazz phrasing is
   borrowed at twice the speed.
4. **It has things of its own, and leaves things out.** Garage's shuffle comes from neither parent,
   and deep house drops the big fills.
5. **You can see where a part came from.** The Ideas panel says "From Deep house".

The app only offers combinations that exist and that we researched. It doesn't invent genres.
Sources and the full reasoning are in [genre research](09-genre-research/house/README.md).

**Limitation:** I'm better placed on jazz harmony, since it's a well-documented tradition, than on club music,
which is defined more by sound, arrangement and culture. House is researched now, though on paper only: your ear
still has to check it. The other lenses in the app still hold what I made up without sources; their research is done.

**Settled:** two lenses that want different kicks. The base wins. The other kick can be offered by name,
saying what it does to the genre, but they're never blended.

**After researching techno, breakbeat and jazz** (proposals; only breakbeat is built, D45):

- **Techno is a base of its own,** not a kind of house. It shares the beat, but not the tempo, swing, clap or bass.
- **Breakbeat can be a looser base.** It decides the snare and an uneven kick. Each style sets its own tempo, and the swing comes with
  the beat. The first to build would be breaks at house tempo, with house's chords and bass.
- **Jazz shouldn't be split into old and modern,** but by what keeps the time and whether the chords travel: jazz-funk, bebop, modal,
  bossa and swing. Often jazz is the guest, on a base that isn't jazz.
- **"Keeps the time" isn't always the kick.** In jazz it's the ride cymbal. So what a base owns is the timekeeping, whoever plays it.
- **Some styles can't be made of notes,** such as industrial techno. The app should say so and not offer them.

**What building House breaks taught** (D45): a second family fits the same recipe, a base plus chosen parts. Two things were new. A part may
need other words in its new place (house describes its bass by how it treats a kick on every beat, and here there isn't one). And swing can
belong to a single groove, not only to a genre.

**Open, for you:** the split of jazz. Also open: combining lenses yourself, per lane or per role (FR-L8).

---

## P7. Jamming

**You:** the music never **has to** stop. That doesn't mean it must not stop.

The rule is that nothing in the app *requires* stopping:

- The loop can keep playing while you browse.
- Previews and swaps come in at the next bar or loop boundary, as on the OP-XY.
- Browsing ideas, dials and the groove pad take effect while it plays.
- Chord pads play over the loop, and what you play can be captured.

Play and stop remain ordinary controls, and stopping loses nothing. You might well stop to read an
explanation or to think, so nothing auto-starts or forces playback. Previews stay silent while stopped (D42).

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

---

## P9. Teaching someone who doesn't know the concepts

**You:** the house research will likely be the basis for the educational part. That needs a lot of
writing, and careful planning of how the app can be useful and educational to someone who doesn't know
all the concepts involved, which includes you (D43, E5).

**You, later (D46):** you found the research enlightening and educational, have no good ideas yet for how to present it, and some of it can
be built now. So there's a first version, described [below](#first-version-d46). The rest is still an outline.

**The problem.** The app uses words like backbeat, ghost note, push, rootless and minor 9th. If you
don't know them, a list of well-named options is still a list of unknown words. But explaining
everything on screen is the clutter you disliked (H7, D21).

**What's decided already:** nothing explains itself unless you ask (D21), one line first and more on
request (FR-X2), and hearing it in your own song beats any abstract example (01 §6).

**What the house research adds:**

- **Material.** What each style is, where each trait comes from, which record shows it, and what people
  often get wrong.
- **Honesty.** Each claim says how sure it is. The teaching should too: "this is how one record does it"
  isn't "this is the rule".
- **A gap.** It says what's true, not how to teach it. What to learn first, and in which order, needs its
  own work.

**Outline:**

1. **A list of concepts.** Every term the app shows, each with a plain sentence, what you need to know
   before it, how you can hear it in the app, and its source. It can start from
   [the house overview](09-genre-research/house/README.md), which already explains some. About 40–60
   for house is my guess.
2. **One text per concept, used everywhere.** "Ghost note" is written once, and shows up wherever the
   term does: in an idea's description, in "why?", and in the lens's own page.
3. **Three depths, all on request:** the sentence, then a short explanation with something to hear, then
   the background with records and sources.
4. **A page per genre:** what makes it this genre, what to listen for, and records to start with.
5. **You're the test reader.** If you have to look something up elsewhere, the text failed.

### First version (D46)

- **Words.** About 78 terms, each with one plain sentence, often a bit more, and where in the app you can hear it. In descriptions they have a
  faint dotted line. Click one for a small card. Words inside the card work the same way.
- **A page per genre,** behind **?** in the top bar. It opens on the genre you're in: what makes it what it is, how to build it up, which records to
  hear and for what, what's often said but isn't true, and how sure all that is.
- **It sits next to your music.** The lanes make room, the song keeps playing, and reading changes nothing.
- **One text per word,** in `src/teach/`. Where you can hear something is looked up in the lenses, so it can't point to what's gone.

**Since M5,** "Why?" is there for a chord, a note and every move: one line for a chord or note, with *More*; for a move, why it works, when to use it and what to watch out for.

**Not built:** hearing with and without (FR-X4), following what you already know (E2), and lessons (E4).

**Open, for you:**

- Is clicking a word enough, or do you want to sit down and read, like a short course per genre?
- Do the pages say enough? They're much shorter than the overviews in the research.
- Which word did you still have to look up somewhere else? That's the test.

---

## P10. Sounds: a few instruments you shape (D62–D64)

**You:** sounds should be shaped with parameters, not only chosen. Not too much choice, which overwhelms, but sensible defaults
and many ways to shape. You won't review every sound. It has to suit current and future genres, not only be feasible. No break
chopping. What you wanted from the research is what each genre's typical instruments sound like (D63).

**The research:** [house](09-genre-research/house/sounds.md), [breakbeat](09-genre-research/breakbeat/sounds.md),
[techno](09-genre-research/techno/sounds.md), and [how the browser can play richer sounds](11-browser-sound-research.md).
Not yet checked by a second agent; the defaults below get corrected when it is.

### Five rules

1. **Instruments, not genres.** A sound is an *instrument family* (electric piano, organ, sub bass…) with settings. A genre
   only picks the family and the settings to start from. Jazz, later, reuses the same families with other defaults.
2. **Few choices, much shaping.** A lane offers the families that suit its role, the genre's own first. Each family has the
   same few shared controls and one or two of its own, named for what you hear.
3. **The genre sets the start, never the present.** A new lane gets the lens's sound for its role. Changing lens changes no
   lane's sound (D9, P6); the panel offers the lens's sound with one click.
4. **Shaping is heard at once.** Moving a control while it plays is heard within a moment. While stopped, letting go of a
   control plays a short chord or note on the lane, as placing a note does (D32); it never starts the loop (D42).
5. **Nothing changes on the device.** Browser sounds are for hearing here. MIDI out sends notes as now, and the OP-XY plays
   its own sounds (D4, D23).

### The families

What each sounds like comes from the research; the controls are how you move around in that.

**Chords**

| Family | What makes it sound right | Its own controls |
|---|---|---|
| **Electric piano** | A soft tine with a bell-like bite when played hard, about a second of decay, often chorus or tremolo. Deep, jazzy house; Detroit; trip-hop | *Bark* (how much the attack bites), *Tremolo* |
| **Organ** | Steady tone from drawbars, a key click, no decay while held; short and stabbed in house, the M1-style organ | *Drawbars* (soft pipe ↔ bright and full), *Click* |
| **Piano** | The bright, hard 90s house piano (M1 style), short stabs, chords in the upper middle | *Hardness* |
| **Synth stab** | Detuned saws or a sampled-sounding minor chord, a fast filter closing, no sustain. House stabs, rave stabs, techno stabs, dub chords (with *Echo*) | *Snap* (how fast and far the filter closes), *Grit* (bit-reduced, as sampled in the 90s) |
| **Strings and pads** | A string machine or a warm detuned pad, slow attack, chorus, held. Soulful house strings, rave strings, Detroit strings (short), house breaks pads | *Ensemble* (chorus depth), *Air* (a breathy top) |
| **Brass stab** | A short horn or brassy synth stab. Soulful house, Detroit | *Blare* |

**Bass**

| Family | What makes it sound right | Its own controls |
|---|---|---|
| **Sub** | A near-sine wave, felt more than heard, often one note; ducked by the kick in techno | *Click* (a little attack so it's heard on small speakers) |
| **Synth bass** | A round analogue bass (Juno-type): saw or square through a low-pass, a short pluck. House, deep house | *Pluck* (filter envelope), *Shape* (square ↔ saw) |
| **Organ bass** | The M1 "Organ 2" bass, C1–C2. Garage house, early 90s | *Body* |
| **FM bass** | The DX100-type bass of early Detroit: a clean attack with a metallic edge | *Metal* (FM depth) |
| **Acid** | The 303: saw, high resonance, accents and slides, often distorted. Played live, since its slides depend on the next note | *Resonance*, *Accent*, *Slide* |
| **Reese** | Two detuned saws beating against each other, dark and moving. Darker breaks, techno | *Detune*, *Movement* |

**Lead**

| Family | What makes it sound right | Its own controls |
|---|---|---|
| **Pluck** | A short, bright synth note for arpeggios and riffs | *Snap* |
| **Synth lead** | A mono saw or square line with glide, often with reverb (Detroit, minimal riffs) | *Glide*, *Shape* |
| **Bell** | An FM bell, glassy, for Detroit and jazzy touches | *Metal* |
| **Hoover** | The rave hoover: detuned, chorused, pitch dipping into each note | *Dive* |

**Drums:** one kit, with a *Character* and each row shaped on its own.

| Character | What it is |
|---|---|
| **808** | Boomy kick, snappy snare, clean hats. Early house, house breaks |
| **909** | Punchy kick, noisy snare, bright hats. House, techno, acid |
| **707** | Lighter, thinner. Early Chicago |
| **Dusty** | Sampled from records: soft, gritty, swung. Garage, soulful house, deep house |
| **Funk** | A dry natural kit, as the famous breaks were played. Breakbeat |
| **Minimal** | Few, dry, short sounds. Minimal and dub techno |

Each row (kick, snare, hats…) has *Tune*, *Decay* and *Level*. The kit has *Grit* (drive and bit reduction, for rave and big
beat) and *Room*.

That's six families for chords, six for bass, four for lead, and one kit with six characters. A lane shows its genre's two or
three first; the rest are one click further.

**Left out:** acoustic instruments (a real piano, upright bass, brushed drums). Synthesis does them badly; they want small sample
sets, which come with a jazz lens. Until then jazz uses Electric piano, Organ and the Funk kit.

### Shared controls

*Since D67, each family keeps only those that suit it, after its own.* From 0 to 100, with a default per family and genre:

| Control | What you hear | How |
|---|---|---|
| **Brightness** | Dull ↔ bright | A filter on the lane, at once |
| **Length** | Short stab ↔ long ring | How long notes ring after they start or end, at once |
| **Attack** | Hits ↔ swells in | At once |
| **Warmth** | Clean ↔ driven, thicker | Saturation on the lane, at once |
| **Width** | Narrow ↔ wide, detuned | The sound is made again in the background |
| **Space** | Dry ↔ in a room or hall | A reverb send, shared by all lanes |
| **Echo** | None ↔ echoes on the beat | A delay send, its time in note values (a dotted 8th by default) |

The family's own controls are made again in the background as well. Until a new version is ready, the old one keeps playing.

### What each genre starts with

From the research tables (S sourced, D derived, M mine). Shorthand: settings that differ from the family's default.

| Lens | Chords | Bass | Lead | Drums |
|---|---|---|---|---|
| House | Piano, short, bright (S) | Synth bass, short (D) | Pluck (S) | 909, dry (S) |
| Deep house | Electric piano, Length ~1 s, Space (S) | Synth bass, round; or Sub (S) | Electric piano (M) | Dusty, soft hats (S) |
| Garage house | Organ, short (S) | Organ bass (S, M) | Organ (M) | Dusty, gritty (S) |
| Soulful house | Strings and pads, or Piano (S, M) | Synth bass, round (M) | Brass stab (S) | Dusty (S) |
| Jazzy house | Electric piano, Tremolo, Space (D) | Synth bass, round (D) | Electric piano (M) | 909 with a soft ride (D) |
| House breaks | Strings and pads, soft, dark (S) | Sub, long (S) | Synth lead (S) | 808 (S) |
| Breakbeat | Organ, short (S) | Synth bass, short round (M) | Synth lead (M) | Funk (S) |
| Techno | Synth stab, short (S) | Sub (S) | Synth lead (S) | 909 (S) |
| Jazz (old, modern) | Electric piano (M, until a piano) | Synth bass, round (M, until an upright) | Electric piano (M) | Funk (M, until brushes) |

When the techno lens gets its subgenres, they start from the research too: dub (Synth stab with Echo, Sub, Minimal kit), acid
(Acid bass, 909), Detroit (Strings and pads, short; FM bass; Bell), minimal (no chords, Synth lead, Minimal kit). Rave breaks
would get the Hoover and Synth stab with Grit.

### Where you shape it: the Sound panel

See [Flow 15](07-ux-flows.md). In short: the lane header shows the lane's sound as a chip ("Electric piano ▾"). A click opens the
**Sound panel** at the bottom, where Ideas opens, with the families as chips (the genre's first, marked) and the controls as
sliders. *Genre's sound* puts back what the lens starts with. One panel at a time, like Ideas.

### How it's built

From [the browser research](11-browser-sound-research.md):

- **A family is a small synth patch,** written once. It's rendered in the browser with `OfflineAudioContext` into short
  recordings: one every three semitones over the lane's range, the others re-pitched from the nearest. Playing a note then
  plays a recording, which costs almost nothing.
- **Rendered when first needed and cached,** keyed by family, its render settings and pitch. While a sound renders, today's live
  voice plays instead, so there's never silence.
- **Live per lane:** a filter (Brightness), saturation (Warmth), envelopes (Length, Attack). **Shared:** one reverb (Space) and
  one delay (Echo).
- **Acid stays live,** one voice per lane.
- **Drums** are rendered per row from the kit's character, tune and decay.
- **First, measure:** the benchmark in the research (render speed, how many voices Firefox takes, a long run for leaks), so we
  know the limits before the families come.

**Saved with the lane:** the family and its settings, as part of the lane like its name and channel, and undoable. Songs from
before keep sounding much the same: keys becomes Electric piano, stab Synth stab, pad Strings and pads, pluck Pluck, bass Synth
bass, and the kit 909.

### For the genres to come (D66)

The surveys of [hardgroove](09-genre-research/survey-hardgroove.md) and [drum and bass](09-genre-research/survey-drum-and-bass.md) ask
the families for a little more, which later batches add rather than new families:

- **Drum characters:** *Hardgroove* (a pitched, driven kick, tight and gritty percussion) and *DnB* (a tight kick, a snappy, bright
  snare, crisp hats).
- **Drum rows:** toms, congas, bongos, cowbell and a crash, beyond today's nine.
- **Sub:** a *Glide* control. **Reese:** *Movement* already covers the rolling bass.
- **Later:** a *Growl* for neurofunk basses, and a *Wobble* rate for wobble bass.

### As built, batch 1 (D66)

- Today's six sounds are families: Electric piano, Synth stab, Strings and pads, Pluck, Synth bass, the drum kit. All seven shared
  controls work; the families' own controls come with the next batches.
- Rendered ahead into recordings every three semitones (drums per row), in the background, cached for the session. Width renders
  again; the other controls act at once through each lane's chain (filter, drive, envelope) and the shared reverb and delay.
- **Measured** with `soundBenchmark()` in headless Firefox here: the recordings today's sounds need take about half a second;
  recordings cost about a sixth of a live patch; 600 notes at once still render 9 times faster than real time from recordings (1.5
  times live). Offline rendering stands in for the audio thread, so it's a guide, not a promise.
- Deep house starts its chords on the electric piano now (sourced); the other lenses' starting sounds come in batch 6.

### After your try-out (D67)

- **Each genre offers named sounds,** a few per lane role, each a family with settings, from the research tables
  (`src/engine/sound/genreSounds.ts`): deep house's chords are *Warm Rhodes*, *Soft pad* and *Mellow stab*; techno's *Short minor stab*
  and *Dub chord*. The first is what new lanes start with, and *Genre's sound*. Where the research names an instrument that comes in a
  later batch (an organ, a piano, a sub, brass), the nearest stands in and says so.
- **Each family has its own controls,** shown first, and only the shared ones that suit it, some renamed for it:

  | Family | Its own | Shared it keeps |
  |---|---|---|
  | Electric piano | Bark, Tremolo | Brightness, Length, Warmth, Space, Echo |
  | Synth stab | Snap, Grit | Brightness, Length, Width, Space, Echo |
  | Strings and pads | Air | Attack, Brightness, Length, Width (as *Ensemble*), Space, Echo |
  | Pluck | Snap | Brightness, Length, Width, Space, Echo |
  | Synth bass | Pluck, Shape | Brightness, Length, Warmth |
  | Drum kit | Tune, Grit | Brightness, Length (as *Decay*), Warmth (as *Drive*), Space (as *Room*) |

  Tremolo and Tune act at once; the others change how the sound is made, so it renders again in the background.
- **The panel:** what you choose from on the left (the genre's sounds, ★ on what new lanes start with, then all instruments), and
  *Shape* on the right, a quarter wide: the sound's name and what it is, *Genre's sound*, and its controls stacked. The lane's chip
  shows the genre sound's name when it sounds just like one.
- **For Ideas, later (yours):** the same right-hand column for an idea's explanation, now in the bottom line.

### Batch 2 onwards, in parallel (D68)

- **Plug-in files:** a family's data is in `src/engine/sound/catalog/`, its patch (the synth) in `src/audio/patches/`, behind one
  interface: build a note in any audio context; how long it rings; how long a recording is; whether it's a drum. Families can bring
  their own controls.
- **Drum kits are instruments of their own** (808, 707, dusty, funk, minimal, hardgroove, DnB, schranz, next to the 909 kit), instead
  of one kit with a *Character* control: simpler to pick, and each kit's sounds can differ in every way.
- **Extra percussion rows:** toms, congas, bongos, cowbell and crash. The grid shows them when the genre uses them, the pattern has
  hits on them, or you ask for *more*.
- **Acid** is rendered like the others, so it has no slides yet; slides need a live voice that knows the next note.

### Open

- **Sound ideas in Ideas:** the genre's other typical sounds as a family in the Ideas panel, previewed like any idea. Part of
  how Ideas gets easier to find, which is the next thing to discuss (D63).
- **Acoustic instruments** come with a jazz lens, as small sample sets with a clear licence.

---

## P11. Ideas: easier to find (D63, D69, D70)

**You:** Ideas, the most fun part of the app, isn't easy enough to find. A button in the focused lane and another in the bottom line
once you've selected something is weak and confusing: the lane's button distracts from the bottom one. Having Ideas open all the
time won't work either: it isn't always needed, the space is valuable, and the Sound panel uses it too. Maybe only the bottom line,
which says what you have selected and offers ideas for it, and hints at what's possible; wording that entices is hard. Selecting
several lanes for ideas is new and promising, with the risk of too little variation (RU2).

**Self-criticism against 02 (D69):**

- **RU5 (clutter) is creeping back.** The focused lane's header has Ideas, Patterns/Clone, Sound, Kit, Bars, ●, M and ⋯; the top bar is
  full at 1280 px; two panels take turns at the bottom. Two ways into Ideas is the clutter R2 meant to stop.
- **A11 (superficial genre knowledge) is higher now:** new genres are being built fast, unheard and not yet checked.
- **A2/RU2 (bland, formulaic):** the sounds made playback much better (A6), but nobody has judged the Ideas results by ear since M5.
  Ideas across lanes would raise this risk.
- **Teaching (H7):** an idea's description and *Why?* sit in a thin bottom line that's easy to miss.
- **Tested only against pretend devices,** or not by ear: sync, recording, the kit map, the sounds.

**Proposal (mine):**

1. **One way in: the ask bar.** The lane header loses its Ideas button. The bottom line is always there while a lane is focused,
   one line high, and says what Ideas would act on, with the button: `Chords · bars 3–4   [Ideas for this ▸]`.
2. **"Try:"** after it, the first two or three idea names for the selection: `Try: Another way to C · Fill the empty bars …`. A
   click opens Ideas with that one previewing. The ideas' own names do the enticing, so no sentence is needed. With nothing focused:
   *Pick a lane, some beats, or a few notes. Ideas shows what it could become.*
3. **Selection actions** (the chord field, Delete, Why?) stay in the same bar.
4. **The Ideas panel, opened,** takes the bottom as the Sound panel does: the list on the left; on the right, a quarter wide, the
   idea's description, *Why?*, and the genre's tempo and swing (yours).
5. **Ideas across lanes,** second: e.g. Chords and Bass for "another chord loop, the bass following"; Drums and Bass for "the bass
   locked to the kick". Its own small design, with a listening test for variation.

**Open:** the "Try:" names appear unasked (D21) — one line replacing a button, nothing changes until you click.

**Built (D70):** steps 1–3, with your addition: **All ideas (N)**, in the accent colour, with the number of ideas that change
something in what you're on, so it's clear there's more than the three to try. The bar has a 2 px accent edge. You still find it not
very visible for something so central; next: step 4 (the open panel with its description column on the right), and then see.
Multi-lane ideas (step 5) are postponed.

**Deselecting (D74):** Escape steps back one level at a time: an open panel, the selection, then the lane's focus. A click on the empty
space below the lanes also lets go of the lane. With nothing focused the bar shows *Pick a lane, some beats, or a few notes. Ideas shows
what it could become.* With a whole lane as the target it adds a faint *Select some beats or notes to narrow it down.*

