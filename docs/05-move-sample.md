# Move sample

45 moves written against the template, to test three things with real examples:

1. Does one template fit all three domains (P1)?
2. Do parameters explode, as you feared?
3. How much work and how reliable is this content (A1, A7)?

Examples are in C major or A minor unless noted.

**What's been checked.** This was first written from my own knowledge. In December 2026 the harmony and melody moves,
and what jazz says about the rhythm moves, were checked against sources: see the
[jazz research](09-genre-research/jazz/README.md). **Nothing has been tested by ear.** The confidence column:

- **A** a source or a count supports the name and the content
- **B** the content is right, but the name, the genre or the use varies or has no source
- **C** my own label for something real, which needs checking before it teaches anyone anything

A genre marked ° has no source yet.

**Column guide:**

- **Main choice** is the one decision the move can't avoid. It could be shown as options to
  audition, or as a control.
- **Other input** is anything needed beyond that. A dash means none.
- **Bars** is the change in length.
- **Adv** is my guess on the familiar (1) to adventurous (5) axis. It depends on context and lens.

## What's in the app (M5)

The app has its own, plainer names. The texts are in `src/engine/moves/`.

| Here | In the app |
|---|---|
| H1 | *Slide instead* (plain, ♯11, or a soft major 7th), and *Slide in* before any chord |
| H2 | *Make it pull*, and *Pull* for the end of a chord |
| H3 | *Prepare it*, and *Two steps* |
| H4, H5, H6 | *Side door* · *Dodge home* · *Light, then shade* |
| H7 | *Climb up* |
| H8, H11 | *Turn it major* / *Turn it minor* · *A close relative* |
| H10 | *Another light* (♭VI and ♭III) |
| H13, H14, H15 | *Turning in colours* · *Stepping stone* · *A line inside* (down only) |
| H16 | *One low note under all*, and *Stay on one note* for a bass |
| H17, H20 | *Move the shape*, and *One shape for all of them* |
| H18 | *Stacked in fourths* and *Fourths with a third on top*, among 14 ways to spread the notes |
| H22 | *Only Am*, *Only Am F* |
| H23 | *More or less colour* |
| H24 | *Fill the empty bars*, and *Another way to C* |
| M1, M2, M3, M4 | *Walk* or *Slide to the next note* · *Up* or *Down and back* · *Hold on, then fall* · *Circle in* |
| M5, M6, M7, M8 | *Again, a step higher* · *Upside down* · *Again, an 8th later* · *Question and answer* |
| M9 | *A skeleton from the chords* (M3b) |
| R1 | *Push into the next chord* and *First notes early* |
| R2, R3, R4, R7, R9, R10, R11 | Already there since M3b, as patterns and families |
| R5 | *Soft snares in between* |

Without a row here, but in the app: an approach note from below or above, a note a half step off as a whole chord (*From just above*), a floating
chord as lead-in, turnarounds, broken chords, starting the loop on another chord, changing faster or slower, a walking bass and other ways for
a bass to reach the next chord, and taking parts of a beat away.

### What the check found

A separate agent played the moves on about a hundred loops and compared every text with the research. The moves' chords were right, apart from one
chain into a minor chord. Wrong were mostly what surrounded them:

- **The key.** Common loops like Dm7 G7 Cmaj7 A7 were read in D minor. A chord that pulls now counts more than which chord comes first, and a blues is at home on its first chord.
- **Colour from outside the key,** such as Gmaj7 in C. It now takes the notes of the key where there's a choice.
- **Stabs that come in early** weren't moved along with their chord.
- **A few shapes:** one note fewer dropped the 3rd, stacks of fourths had wrong notes, a walking bass stood still on plain minor chords, and the line inside a chord jumped an octave.
- **Texts that claimed too much:** genres without a source, and reasons that were true for one version of a move and not for another.

**Not built:** H9 (another key), H12 (Coltrane changes), H19 and H21 (they need more bars), M10, R6, R8 and R12.

---

## Harmony: discrete moves (23)

*Adv* here is for a pop listener's ear, with the value inside jazz in brackets. The chords were all spelled right from the
start. The check changed names, genres and missing options ([details](09-genre-research/jazz/check-harmony.md)).

| ID | Move | Example | Main choice | Other input | Bars | Adv | Lenses | Conf |
|---|---|---|---|---|---|---|---|---|
| H1 | Tritone substitution | Dm7 G7 → C becomes Dm7 D♭7 → C | Plain 7, with 9 and 13, with ♯11 | – | 0 | 3 (2) | Jazz from bebop on, bossa, blues, funk, neo-soul | A |
| H2 | Secondary dominant | Am7 → Dm7 becomes A7 → Dm7 | Plain, with 9 or 13 (before major), with ♭9 or ♭13 (before minor) | – | 0 | 2 (1) | Jazz, pop°, gospel° | A |
| H3 | Related two–five | A7 → Dm7 becomes Em7 A7 → Dm7 | Em7 (more common), Em7♭5 (darker) | – | 0: the A7 gives up half its time. +1: extra bar | 2 (1) | Jazz | A |
| H4 | Backdoor | Dm7 G7 → C becomes Fm7 B♭7 → C | B♭7 only, Fm7 B♭7, F then Fm7 B♭7 | – | 0 | 3 (2) | Jazz (mostly songs from before 1950), soul° | A |
| H5 | Deceptive resolution | G7 → C becomes G7 → Em7 or G7 → Am | iii, vi, ♭VI, IV. Jazz lens: iii first. Others: vi first | – | 0 | 2, ♭VI 3 | Most | A |
| H6 | Minor iv | F → C becomes Fm → C | Fm, Fm6, Fm(maj7), F then Fm | – | 0 | 2 | Pop, soul°, jazz | A |
| H7 | ♭VI–♭VII–I | Approach C with A♭ B♭ C | Triads, with sevenths (A♭maj7 B♭7) | – | 0/+1 | 2 | Rock°, pop°, film and game music. **Not jazz** | A |
| H8 | Picardy third | In A minor, the final Am becomes A major | Triad, with added colour | – | 0 | 2 | Classical, film° | B |
| H9 | Pivot chord modulation | C to G via Am = vi of C, ii of G: Am D7 G | Per available pivot. Jazz lens adds "home turns minor": Cmaj7, Cm7 F7, B♭maj7 (not a pivot in the strict sense) | **Destination key** | +1/+2 | 3 (2) | Most | A |
| H10 | Chromatic mediant | C → A♭, E, A or E♭ major | One per target. Jazz lens: enter it through its own V7 | – | 0 | 4 (3) | Film°, postbop, neo-soul° | B |
| H11 | One-step triad changes (P, L, R, slide) | C → Cm (P), Em (L), Am (R), C♯m (slide) | The four, or chains | – | 0 | L and R 1, P 2, slide 4, chains 3–4 | Film°, electronic°, contemporary jazz (slide and chains) | A for P, L, R and slide, B for the lenses |
| H12 | Coltrane changes (major-third cycle) | Dm7 G7 C C becomes Dm7 E♭7, A♭maj7 B7, Emaj7 G7, Cmaj7. Or from home: Cmaj7 E♭7, A♭maj7 B7, Emaj7 G7, Cmaj7 | In place of a ii–V–I, or from home | **Span** | 0 (in place of four bars), +4 as a new passage | 5 | Jazz after Coltrane, around 1959–60 | A |
| H13 | Tadd Dameron turnaround | Cmaj7 Am7 Dm7 G7 becomes Cmaj7 E♭maj7 A♭maj7 D♭maj7, 2 beats each | All maj7, all dominant after C, mixed (E♭7 A♭maj7 D♭7) | – | 0 | 4 (3) | Jazz from bebop on | A for the name, B for which version is the original |
| H14 | Passing diminished | Up: Cmaj7 Dm7 becomes Cmaj7 C♯dim7 Dm7. Down: Em7 Dm7 becomes Em7 E♭dim7 Dm7 | Up, down | – | 0 | 2 | Swing and older songs, gospel° | A |
| H15 | Line cliché | Down: Am Am(maj7) Am7 Am6 (A G♯ G F♯). Up from the 5th: Am F/A Am6 (E F F♯) | Down, up | – | 0 | 2 | Jazz, pop°, film° | A |
| H16 | Pedal point | Keep G in the bass: C/G F/G G | Tonic, dominant | **Held note** | 0 | 3 (2) | Jazz from the late 1950s on (postbop, modal), electronic° | A |
| H17 | Planing (parallel chords) | Em9 E♭m9 Dm9. Postbop: Fmaj7♯11 E♭maj7♯11 D♭maj7♯11 | Exact (one chord type), or within the scale (the type changes) | **Interval, direction** | 0 | 3–4 | Postbop and contemporary jazz, neo-soul°, house | A |
| H18a | So What voicing | Dm7 as D G C F A, from low to high | Per position, in scale steps or semitones | – | 0 | 3 (2) | Modal jazz on. Needs 5 notes, root included | A |
| H18b | Quartal voicing | Dm7 as D G C F, all fourths | 3, 4 or 5 notes | – | 0 | 3 | Modal jazz, postbop | A |
| H19 | Descending-fifths sequence | C F B° Em Am Dm G C. Jazz: Cmaj7 Fmaj7 Bm7♭5 E7 Am7 Dm7 G7 Cmaj7 | Triads, sevenths, all dominant | **Length** | +2/+4 | 2 (1) | Baroque°, jazz, pop° | A |
| H20 | Parallel stab | Move C E G B as a block | One per interval | **Interval** | 0 | 2–4 | House, techno°, dub°. Not jazz. Sourced in the house report | C |
| H21 | Dodged ending, then again | Jazz: Dm7 G7 Em7 A7, then Dm7 G7 C. Pop: Dm7 G7 Am, then Dm7 G7 C | Per dodging chord: Em7 A7, Am, A♭ | **Extra bars** | +2/+4 | 2 (1) | Jazz, pop° | B |
| H22 | Reduce to vamp | Dm7 G7 C Am becomes Dm7 G7 repeated, or one chord | Which chords to keep | – | 0 | 1 | House, techno°, funk, modal jazz, fusion | B |

## Harmony: other kinds (2)

| ID | Move | Kind | What you use | Conf |
|---|---|---|---|---|
| H23 | Spice dial | Continuous | One dial on a selection, keeping the note count | C |
| H24 | Detour planner | Goal-seeking | Start, destination and length, then routes | C |

---

## Melody: discrete moves (8)

| ID | Move | Example | Main choice | Other input | Bars | Adv | Lenses | Conf |
|---|---|---|---|---|---|---|---|---|
| M1 | Passing tone | E → G becomes E F G | By scale, by half steps (E F F♯ G) | – | 0 | 1 | All | A |
| M2 | Neighbour tone | E E becomes E F E | Upper, lower | By scale or half step (E D♯ E) | 0 | 1 | All | A |
| M3 | Suspension | Dm7 → G7: C stays over G7, then falls to B | 4–3, 9–8, 7–6 | – | 0 | 2 | Pop, soul, gospel, jazz ballads | A |
| M4 | Enclosure | Target E over C: F D♯ E | Above first, below first | – | 0 | 3 | Jazz: bebop, hard bop, cool, swing a little less | A |
| M5 | Sequence | C D E, then B C D: the same shape, a step lower | By scale, exactly, fitted to each chord | **Steps, repeats** | 0/+ | 2 | All | A |
| M6 | Upside down (melodic inversion) | C E D becomes C A B | By scale, exactly (C A♭ B♭) | – | 0 | 3 | None in particular | A for the term, C for its use |
| M7 | Shift it (rhythmic displacement) | Play a motif again, an 8th later | Each offset, whole beats too | **Offset**, and one repeat or all | 0 | 3 | Jazz, breakbeat, techno | A |
| M8 | Question and answer | Two bars ending on D over C, then the same start, ending on C | How it ends: same start with a new end, a new phrase in the same rhythm, or another lane answers | – | 0/+ | 2 | All | A for the idea, B for which notes |

**What each needs to work:**

- **M1** fills the gap and keeps going the same way. **M2** steps away and comes back.
- **M3:** the held note has to be a chord note before the change. It hangs over the stronger beat, then falls a step.
- **M4:** the two notes come just before the target. By default above by scale and below by half step, and for at most one
  target in three or four.
- **M5 and M6:** the rhythm stays the same, or nobody hears the link. A sequence has nothing to do with a sequencer, and
  M6 isn't chord inversion.
- **M7:** the original has to be heard first, so in a loop you shift one of the repeats.
- **M8:** the ending makes it an answer. Open first (the 2nd, 5th or 7th of the key), then closed (usually 1).

**For jazz, worth adding next:** an approach note (a half step below the target), one melody note that comes early, a broken
chord from the 3rd, the same rhythm with new notes, and one half step added to a run so it lands on the beat. In harmony: a 6
for a maj7, iii for I, II7 before ii7, V9sus for a ii–V, ♭IImaj7 for V7, and C6 Cdim7 C6.

## Melody: other kinds (2)

| ID | Move | Kind | What you use | Conf |
|---|---|---|---|---|
| M9 | Skeleton from chords (a guide-tone line) | Generator | One long note per chord: the nearest 3rd or 7th (starting on either), or all 3rds, or all 7ths. All 3rds leap more. Over one chord there's nothing to follow | A |
| M10 | Contour drawing | Goal-seeking | Draw a line. Long and stressed notes snap to chord notes, the rest to the scale. Snapping everything gives broken chords | C |

---

## Rhythm: discrete moves (5)

| ID | Move | Example | Main choice | Other input | Bars | Adv | Lenses | Conf |
|---|---|---|---|---|---|---|---|---|
| R1 | Push the arrival (anticipation) | The chord of bar 2 lands on the last 8th of bar 1 (jazz), or the last 16th (house, funk). It's already the new chord | Which changes | **Amount** | 0 | 2 | Most. In jazz, the favourite place for a chord | A |
| R2 | Offbeat placement | Hits on the "and" of each beat | Straight, with exceptions | – | 0 | 1–2 | House, dub, reggae, some jazz | A |
| R3 | Evenly spread hits (Euclidean) | 3 hits in 8 steps gives the tresillo `x..x..x.` | Per rotation | **Hits, steps** | 0 | 2–4 | Breakbeat, Afro-Cuban, funk bass. In techno a few producers use it; it isn't how the genre was made. A clave is not one | A |
| R4 | Fill at cycle end (in jazz: a set-up) | Busier final bar of four | Per pattern | **Length** | 0 | 2 | Breakbeat, house, jazz. In techno hardly | B |
| R5 | Ghost notes | Add very quiet hits between main ones. In breaks mostly just before and after beat 3, and before the next bar | Per pattern | **Amount** | 0 | 2 | Breakbeat, funk. In jazz they're called comping and change every bar | A |

## Rhythm: other kinds (5)

| ID | Move | Kind | What you use | Conf |
|---|---|---|---|---|
| R6 | Density and syncopation | Continuous | A pad, plus repetition. A tweak on top of the rhythm the lane's function and lens produce, not the main way in | C |
| R7 | Swing | Continuous | One amount, song-wide, on 8ths (jazz) or 16ths (house, funk). In jazz the right amount depends on the tempo: about 70% at 120 bpm and 58% at 290 | A |
| R8 | Tension curve | Goal-seeking | Draw it, and patterns are matched | C |
| R9 | Re-roll | Generator | *Replaced by named ideas with "More like this" (D40)* | C |
| R10 | Fit to another lane | Generator | Which lane to build against, and how (double, sparser, fill gaps, answer…). It reads that lane's current notes, with no ongoing link | C |

## Rhythm: added from your review (2, not in the counts below)

Genre-specific moves of the kind you described. They come from the lens, so a lens doesn't only order
moves but also contributes its own.

| ID | Move | Example | Main choice | Other input | Bars | Adv | Lenses | Conf |
|---|---|---|---|---|---|---|---|---|
| R11 | Periodic variation | Extra kicks at the end of every 2nd bar, a bigger change every 4th or 8th | Small, medium or large per period | **Periods** (2, 4, 8…) | 0 | 1–2 | House most. Techno switches parts on and off instead. In jazz the comments also differ from each other | B |
| R12 | Backspin | The loop "spins back" before a drop, now and then | Where it happens | – | 0 | 2 | DJ-ish genres | C |

R4 (fill at cycle end) becomes one case of R11. R12 is mostly an audio effect, so it may not be possible
with notes alone. It would need pitch bend or an effect on the OP-XY, and I don't know yet what MIDI can
trigger there.

---

## Full explanations

Three samples at full depth, using the template I'd propose: what it does, why it works, when
to use it, and how it goes wrong.

### H1. Tritone substitution

- **What it does:** replaces a dominant chord with the dominant a tritone away. G7 becomes D♭7.
- **Why it works:** the two notes that make G7 recognisable are its 3rd and 7th, B and F. D♭7 contains the same two (F and C♭, and C♭ sounds as B), so it can do the same job. F falls to E, and B steps up to C or just stays if home is Cmaj7. The bass now falls a semitone, D♭ to C, instead of a fifth.
- **When to use it:** when a V–I sounds too obvious, or when you want a smooth, descending bass, as in Dm7 D♭7 C. It works best when the dominant really goes home.
- **How it goes wrong:** the new chord is outside the key, which can stick out in plain diatonic music. Check the melody. Over D♭7, the notes B, F, G, A♭, B♭ and E♭ fit. A D was a plain 5th over G7 and is now a ♭9, and a held C or G♭ clashes. That can sound rich or sound like a mistake, so listen to both.

### H6. Minor iv

- **What it does:** swaps the major IV for a minor iv borrowed from the parallel minor. F → C
  becomes Fm → C. With a 6 on top (Fm6) it's the older jazz colour.
- **Why it works:** Fm's A♭ falls a semitone to G, the 5th of C. A chromatic pull appears where
  the music was previously plain, which reads as a sudden, bittersweet shade before the bright
  arrival.
- **When to use it:** just before resolving to I, often after a normal IV, as in F then Fm then C.
- **How it goes wrong:** it's a well-known sentimental gesture, so it can sound clichéd if it's
  overused. An A natural in the melody will clash with the A♭, so it may need adjusting.

### R1. Push the arrival

- **What it does:** moves a chord's attack a little before the beat it belongs to. The span
  doesn't change, and only the attack lands early.
- **Why it works:** you expect the change on the strong beat. Arriving early creates forward motion
  and a little surprise, and the strong beat is then left empty, leaving the arrival hanging.
- **When to use it:** on selected changes, particularly at phrase boundaries. It's a natural pair
  for a chord with more tension, such as a tritone sub.
- **How it goes wrong:** if every change is pushed, the ear re-hears the pushed position as the
  beat and the effect disappears. Watch what the bass and kick do, too: if they stay on the beat,
  you get a real clash, which might be just what you want or might sound sloppy.

---

## What the sample shows

### Do parameters explode?

| Group | Moves | Main choice only | Plus one or two inputs |
|---|---|---|---|
| Harmony, discrete | 23 | 16 | 7 |
| Melody, discrete | 8 | 5 | 3 |
| Rhythm, discrete | 5 | 1 | 4 |
| **Total** | **36** | **22** | **14** |

**Not at this level, on paper.** Across 36 discrete moves, none needed more than three inputs (a main
choice plus up to two others), and 22 needed only the main choice. Your layer split contributes a lot to
this, because no harmony move here needs a rhythm parameter.

Three reasons not to trust that too far:

- **Voicing is hidden.** Almost every harmony move also implies voicing decisions. I've assumed the engine
  makes these well with the section's texture, and if it doesn't, they'd become more inputs. You found
  choosing between versions by ear "meh", so that's not a safe way to absorb them.
- **Harmony's inputs are mostly targets and shapes,** like a key or an interval. Rhythm's are mostly
  amounts, so rhythm may need a different kind of control, like a dial.
- **I wrote it to make this point,** so someone else's selection may look different.

### Does one template fit?

**Partly.** It fits the 36 discrete moves reasonably well, and doesn't fit the other 9:

| Kind | Count | Template fit |
|---|---|---|
| Discrete | 36 | Good |
| Continuous | 3 | Poor: no "result" to pick, only a position |
| Goal-seeking | 3 | Poor: needs its own editor |
| Generator | 3 | Poor: output changes each time |

So roughly 80% of the catalogue can be uniform, and the rest are distinct tools. This supports your
suspicion and suggests the split now in P1: a catalogue of discrete moves with one consistent UI, plus
a small, fixed set of tools with custom UI.

**Are the moves the right size?** You warned against moves so small that one change gets burdensome. The
sample has a mix: H3 and H12 are sized as musical ideas, while M1 and M2 are quite small and might be tedious
applied note by note. Melody decoration may need to apply across a selection in one action.

**Other cracks the sample exposed:**

- **Moves don't all act on chords.** H16 (pedal) and H15 (line cliché) act on one voice, and H18
  and H20 act on the voicing. That backs F1 and F3 in the scenarios doc.
- **Domain boundaries blur.** M7, rhythmic displacement, could equally be a rhythm move. If rhythm
  moves apply to any lane, then melody may not need its own version, though its result is baked.
  The harmony/melody line is just as vague: a bass line is a melody, and a melody with two voices is
  a little harmony (F1). So the domains here sort the catalogue, and they don't describe lanes.
- **Rhythm moves change with the lane's function.** R1 on chords takes the next chord's notes, and on drums it
  means something different. The same name may hide several behaviours.
- **Adv depends heavily on context.** A chromatic mediant is adventurous in pop and ordinary in film
  music. A fixed number won't work, and the lens needs to supply it.

### What does this say about the catalogue work?

- **A table row is easy, and that's misleading.** The real cost is in three places: the rule for
  when a move applies, the engine logic producing good versions, and a reviewed explanation. I
  only wrote three explanations here.
- **Swing and bebop are well covered, and the rest is thin.** Modern jazz and the electronic genres need more moves of their
  own. Much of what makes techno and deep house work isn't a move at all, but sound, or parts switched on and off.
- **Reliability:** the check found no wrongly spelled chord, but plenty of wrong emphasis. One name was my own invention,
  one move had the wrong length, and the dodged ending jazz uses most was missing. So "I know this" isn't enough for teaching
  text (A1).
