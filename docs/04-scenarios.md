# Scenario walkthroughs

Seven imagined sessions, written to find where the concepts break before any UI gets
drawn. They assume the current proposals in [the design problems doc](03-design-problems.md),
so they test those proposals and don't confirm them.

Each session lists what it exposed as **findings**, and the list at the end combines
them. The findings are the useful part, so skip to that if you're short on time.

---

## S1. Deep house stab loop

*Tests: stasis as a valid goal, sound-led work, how little of the app gets used.*

**Goal:** a 2-bar hypnotic chord loop, deliberately simple.

1. **Pick a lens.** Deep house on all layers. The app starts a kick-and-hat loop and a
   stab sound, so you're hearing something straight away.
2. **Choose a chord.** You enter Am9, and the lens suggests a four-note rootless voicing:
   **C E G B**. With no bass underneath, that's literally Cmaj7. The bass decides what it
   means, so the app shows both readings: i9 in A minor and I in C.
3. **Shape the rhythm.** Switch the lane to its rhythm view. On the pad you set low
   density and medium syncopation, with a 2-bar cycle. You re-roll four times while
   listening, and keep an offbeat pattern with one late hit in bar 2.
4. **Add a second chord?** You open a family called "parallel stab", which moves the same
   voicing as a block, and you try moving it by different intervals:

   | Move the shape | Notes | Chord |
   |---|---|---|
   | Down 2 semitones | B♭ D F A | Gm9 |
   | Up 3 semitones | E♭ G B♭ D | Cm9 |
   | Down 5 semitones | G B D F♯ | Em9 |

   You keep Gm9, placed in bar 2.
5. **Push it.** The app offers "push the arrival". The stab before bar 2 moves a sixteenth
   early and takes the Gm9 notes. The chord span stays on the bar line.
6. **Add bass.** In the new bass lane, the stab hits show faintly, and suggested rhythms are built
   against them. You choose one that fills the gaps, on the roots. Now the stab reads firmly as Am9,
   and later suggestions take that into account, though no note changed.
7. **Print.** Chords to track 3, pattern 1. Bass to track 4, pattern 1.

**Result:** three chords' worth of theory and one good loop. The app stayed quiet and didn't
push for anything more, as you asked (T14).

**Findings:**

- **Bass isn't in our model.** We've been saying harmony, melody and rhythm, but this session
  has stabs, bass and drums. See F1.
- **Sound came first.** The lens had to choose a sound before any chord, and this genre lives
  on it. See F2.
- **Voicing came first, and the chord name followed from it.** Moving a shape as a block turns
  P5's order upside down. See F3.
- **Most time was in the rhythm view.** So the "harmony lane as the main screen" in my
  sketch is wrong for this genre. See F4.
- **Most of the interest would come from filter sweeps and effects on the device.** That's
  outside the app, and I think that's correct, but the app must not act as though the
  result is unfinished.

---

## S2. Modern jazz reharmonisation

*Tests: moves in sequence, the detour planner, explanations, device limits on long forms.*

**Goal:** turn a plain 8-bar progression into something more interesting and longer.

1. **Start.** Lens: jazz, modern. Starting point in C:

   ```
   | Cmaj7 | Am7 | Dm7 | G7 | Cmaj7 | Am7 | Dm7 G7 | Cmaj7 |
   ```

2. **Tritone sub.** Select the G7 in bar 4 and browse substitutions. The ghost shows D♭7 and
   you hear it in the loop. You compare, and keep it.
3. **Ask why.** You ask on the D♭7: G7 is G B D F and D♭7 is D♭ F A♭ C♭. They share the
   tritone B/F (C♭ = B), and the bass now falls by a semitone into C. There's a button to hear
   your bars with and without it.
4. **Decline a pairing.** While the D♭7 was previewing, a small "+ push the arrival" toggle was on
   offer. You left it off.
5. **Secondary dominant.** Select Am7 in bar 2. A7 pulls harder into Dm7, so you keep it.
6. **Detour.** You want to avoid resolving at bar 8. Select the final Cmaj7, and open the
   detour planner: same destination, 4 extra bars. It offers routes grouped by strategy:

   | Strategy | Route to Cmaj7 |
   |---|---|
   | Backdoor | Fm7 → B♭7 → … |
   | Falling major-seventh colours (Dameron-style) | E♭maj7 → A♭maj7 → D♭maj7 → … |
   | Major-third cycle (Coltrane-style) | E♭7 → A♭maj7 → B7 → Emaj7 → G7 |
   | Fake modulation | A7 → Dmaj7 → … then back |

   You keep the Dameron-style route and adjust the last bar to return through ii–subV:

   ```
   | Cmaj7 | A7 | Dm7 | D♭7 | Cmaj7 | A7 | Dm7 G7 | E♭maj7 |
   | A♭maj7 | D♭maj7 | Dm7 D♭7 | Cmaj7 |
   ```

7. **Voice it.** The lens suggests rootless four-note voicings. The classic version of the
   last line would be Dm9 (F A C E), G13 (F A B E), Cmaj9 (E G B D), with barely any movement
   between chords. You can see the voices move.
8. **Add feel.** Swing and a comping rhythm for chords, then a walking bass.

**Findings:**

- **The planner's routes needed hand editing.** You'll want to change one chord in a route. So
  a route needs to become ordinary chords the moment it's accepted, consistent with "baked".
- **Melody, if it existed, would break here.** Adding 4 bars in the middle: what happens to the
  other lanes? See F5.
- **Swing is missing from your groove definition.** Density, syncopation and repetition don't
  describe swing, and jazz depends on it. See F6.
- **Walking bass is a composition in its own right.** It's more than rhythm plus roots. See F1.
- **12 bars is long for the device.** See S6 and F7.

---

## S3. Melody first

*Tests: M2, harmonisation without a matrix, what happens when no key is established.*

**Goal:** you have a melody in your fingers and want chords for it.

1. **Capture it.** With only a click playing, you play this on the OP-XY keyboard over 4 bars:

   ```
   | D  F  A  | G  E   | F  E  D | C♯ ... |
   ```

2. **Key.** The app reads D minor from the melody alone, with the C♯ pointing to a dominant. It
   also lists F major as a weaker reading, until you choose or ignore it.
3. **Clean up.** Timing gets a partial quantise, and you can drag anything by hand.
4. **Harmonise.** Select the whole melody and open harmonise. First question: how often do
   chords change? You pick once per bar. The routes, each one audible:

   | Route | Chords | What the melody becomes |
   |---|---|---|
   | Plain | Dm → Em7♭5 → Dm → A7 | Mostly chord tones |
   | Warm start | B♭maj7 → Em7♭5 → Dm → A7 | D is now the 3rd of B♭, A the 7th |
   | Andalusian descent | Dm → C7 → B♭maj7 → A7 | G/E are the 5th/3rd of C7, E becomes a ♯11 over B♭ |
   | Dark ending | Dm → C7 → B♭maj7 → E♭7 | C♯ = D♭ is the 7th of E♭7, a tritone sub for A7 |

5. **Inspect a note.** You click the final C♯ and see a short list of chords it could belong to,
   with its role in each. Pick one and the route updates.
6. **Note colours.** Every note recolours as you switch routes, but no melody note moves.

**Findings:**

- **No matrix needed.** Routes plus a small per-note popover cover what the matrix was for,
  and that fits your doubt about it. See F8.
- **Harmonisation has one hard first question,** which is harmonic rhythm. The melody doesn't
  determine it, and it strongly changes the result.
- **Which notes matter?** The engine must decide which notes are structural, for routes and for
  effective harmony alike. A wrong guess gives routes that sound off. You may need a way to mark notes.
- **It reuses the planner,** as hoped: routes grouped by strategy, then accepted as chords.

---

## S4. Groove-first breakbeat

*Tests: your groove concept, disposable patterns, starting with no pitch at all.*

**Goal:** start from a feel and build outward.

1. **Lens.** Breakbeat on rhythm, nothing on harmony yet.
2. **Draw the curve.** Over 2 bars you draw low-to-high, with a peak just before the end of bar 2.
   You set density medium-high and syncopation high.
3. **Re-roll.** Patterns arrive while it plays. Several have a kick where the snare should be,
   and they don't feel like breakbeat at all, even though they match the curve.
4. **Lock.** You anchor the snare on 2 and 4, and re-roll only the kick and hats. Now it works.
   You also lock one kick you like.
5. **Ghost notes.** Quiet snare hits add most of the feel, but the curve didn't ask for them,
   because it only describes where hits are, not how loud.
6. **Fill.** Every fourth bar gets a variation at the end. That's "repetition" with a position.
7. **Add a chord lane.** The drum hits show faintly in its rhythm view, and suggested stab rhythms
   are built against them. You choose one that answers the snare. There are no chords yet, so it plays
   a placeholder chord.
8. **Print.** Drums need mapping to the OP-XY's kit notes.

**Findings:**

- **Curve and pad aren't sufficient for drums.** A pattern can match the numbers and still fail
  the genre. Roles and anchors like the backbeat are needed, and they could come from the lens.
  See F6.
- **Locking is essential for re-rolling.** Without it you lose what you liked on every roll.
- **Accents are missing from the model.** See F6.
- **Rhythm without pitch needs a placeholder,** and it must be obvious that it's one.
- **Re-rolling doesn't suit the candidate process.** Ghost, compare and commit on every roll would
  kill the flow. See F9.

---

## S5. Free jam

*Tests: "the music never has to stop", chord pads, turning play into material.*

**Goal:** no plan, just playing.

1. **Set up.** Pick a lens and a groove. A loop runs.
2. **Pads.** A grid of chords appears: the key's chords, some borrowed ones, and a few "spicy"
   pads chosen for the current chord. Colours run familiar to adventurous.
3. **Play.** You play chords in time, voice-led so they connect smoothly, and it sounds good
   without effort.
4. **Keep it.** You realise the last 8 bars were good and hit "keep that". The app was always
   listening, so nothing needed arming beforehand.
5. **Refine.** It's now a pattern, editable as usual.
6. **Jam with the device.** You'd like to play over what's already on the OP-XY, with it as clock
   master.

**Findings:**

- **Always-on capture is an important feature here,** and cheap to build. A jam you can't
  retrieve is frustrating.
- **Capture keeps your notes exactly as played.** Only the chord markers are inferred, and a
  pushed chord may get marked in the wrong place. See F10.
- **The pad grid is the arsenal in another form.** It needs the same ranking and lenses.
- **Who plays what?** If a lane has been printed, the device plays it. If the app plays it too,
  you get doubled notes and flams. See F11.
- **No selection exists in a jam,** so "the selection is the query" doesn't apply. Current playing
  position takes its place.

---

## S6. Printing a long progression to the OP-XY

*Tests: the print flow, on the 12 bars from S2.*

1. **Target.** Chords, 12 bars, to track 1, pattern 2.
2. **Fit.** At one step per sixteenth, 12 bars would be 192 steps against a limit of 64. At one
   step per quarter it's 48 steps, and off-step notes survive. The app stretches the scale if the
   density permits. If not, it tells you this passage has to go across multiple patterns.
3. **Prepare the device.** Unless remote control exists, the app shows a short checklist: select the
   track and pattern, set scale and length, clear old notes, set quantise to your preference.
4. **Record.** The OP-XY as clock master. You press record and play on the device, and the app
   follows the start and sends exactly one pass.
5. **Finish.** The app ends all notes cleanly at the loop point, then marks the lane as printed.
6. **Check it.** Listen back on the device. The app could mute its own copy for this.

**Findings:**

- **Each print is several manual steps per lane.** That's acceptable for a final print but not for
  frequent changes, so the app should make it easy to keep working without the device copy
  (F11). Remote pattern selection would help here if it exists.
- **Scale choices matter.** I don't know the available values, so I can't tell whether 12 bars fits
  neatly. See F7.
- **Notes crossing the loop point** need a decision: cut or wrap them.
- **Quantise settings on the device could erase groove** you worked on in the app.

---

## S7. Clone and elaborate, then build scenes

*Tests: your actual pattern workflow (P4), no cascades, effective harmony, combined lenses.*

**Goal:** a 4-bar idea grown into a small arrangement. Lenses: techno and Latin on rhythm.

1. **Simple chords.** Chords pattern 1, long triads:

   ```
   | Am | Am | F | G |
   ```

2. **Simple drums.** Drums pattern 1, with four on the floor and offbeat hats from the techno lens.
3. **Clone and elaborate drums.** Drums 2 adds a clave-based percussion part from the Latin lens,
   and the kick stays. Drums 3 adds ghost notes and a fill in bar 4.
4. **Clone and elaborate chords.** Chords 2 has the same chords, with a stab rhythm built against
   the current drums. Chords 3 adds colour, keeping three notes: A C G, F A E, and so on.
5. **Variation.** Chords 3b is a clone of 3 with Em7 in bar 4 in place of G.
6. **Lead.** Lead 1 is sparse, holding an F across bar 4. No notes change anywhere, but over G
   that F makes G7. The loop back to Am now reads as a deceptive resolution, and it's what the
   app explains if you ask. Suggestions in every lane now take this into account.
7. **Clash.** You try Chords 3b with Lead 1. The F is now a ♭9 over Em7. Nothing changes
   automatically. The note is coloured as tense, and you judge it by ear. You could clone the lead
   and change it, or leave it.
8. **Compose scenes.**

   ```
                 Chords   Bass   Lead   Drums
   Scene 1         1       –      –      1
   Scene 2         2       1      –      2
   Scene 3         3       2      1      3
   Scene 4         3b      2      1      3
   Scene 5         1       2      –      2
   ```

9. **Print.** Only the patterns used in scenes, each to its track + pattern.

**Findings:**

- **The ladder holds up as the main loop.** Each step felt like one small decision, and earlier
  patterns found use again in scene 5.
- **No cascades held, and it created useful moments.** The Em7 clash in step 7 is informative because
  nothing fixed it behind your back. See F13.
- **Effective harmony depends on the combination.** The same lead pattern means different things
  against different chord patterns, so the reading belongs to a **scene**, not to a pattern. Moves
  suggested in a pattern need to know which scene they're being heard in. See F12.
- **Combining lenses by role worked** at least on paper.
- **Scenes need a place in the UI.** This grid is a real, primary working view. See F14.

---

## Combined findings

### New problems

**F1. Lanes and layers aren't the same thing. This is the biggest finding.**
We've used "harmony, melody, rhythm" as if they were the tracks. In practice, a session has stabs, pads,
bass, lead and drums. Harmony, melody and rhythm are better treated as *kinds of content*, and each
instrument lane has a mix of them.

Bass is the clearest test: it follows harmony, it can be a melody (walking), and it's strongly
rhythmic. A pedal point or inversion is also a harmony decision that lands in the bass.

*Proposal:* instrument lanes with a **role** (chords, bass, lead, drums). The role decides what views
and moves the lane offers. No lane follows another. Harmonic meaning is worked out across all of them
(effective harmony, P3).

**F2. Sound has to be available from the first second.**
Choosing a sound isn't a late step, because in house it decides whether a chord works at all. It should
come with lenses and starting points, while still staying shallow (S1).

**F3. Sometimes voicing comes first.**
Parallel stabs and quartal shapes begin with a shape, and the chord name is only a result. P5 needs to
support both directions: choosing a chord and voicing it, or moving a voicing and naming the result.

**F4. No single main view.**
Different genres spend their time in different views. The main screen should depend on the focused lane
and view, and shouldn't assume a harmony-led workflow.

**F5. Changing length affects other lanes.**
Inserting bars in the chords needs an answer for everything else, and no cascades means other lanes
don't change. They keep looping at their own length, and the app can show that they no longer line up,
with an offer to extend them. This affects melody the most.

**F6. The groove model needs extending.**
Your definition (density, syncopation, repetition) gave the right core, but the scenarios needed more:

| Added | Why |
|---|---|
| Swing / microtiming | Jazz and house feel (S2) |
| Accents and ghost notes | Much of a drum feel (S4) |
| Roles and anchors, like a backbeat | A pattern can fit the curve and fail the genre (S4) |
| Locks | Re-rolling must keep what you like (S4) |
| Where variation occurs | Fills belong at phrase ends (S4) |

**F7. Long sections remain unresolved.**
Your workflow is now clear (S7), and stretching or splitting is decided (V3). Still open: whether a passage
across multiple patterns behaves as one unit while you edit it. That and the rest depend on the OP-XY's scale
values and density limit.

**F9. Two speeds of change, not one.**
Ghost, compare and commit suits a tritone sub but ruins re-rolling, dials and jamming. So there are
considered changes and live changes, now described in P1.

**F10. Capture needs light interpretation.**
With notes as the only truth (P2), played material is kept exactly, and only the chord markers are guessed.
A wrong guess affects chord-based moves and labels but never loses what you played. You'd need a way to
correct the markers.

**F11. Each lane needs to know who's playing it.**
For any lane: is it the app or the device? This needs simple handling, as doubled lanes will sound bad,
and it's probably just an obvious per-lane toggle.

**F12. Effective harmony belongs to a scene.**
The same pattern means different things in different scenes, so the app needs to know what context you're
hearing. Suggestions could be based on the scene you're currently playing. Any pattern used in several
scenes will have several readings.

**F13. Clashes are information.**
No cascades means combinations can clash. The app shows this through note colour and can offer a fix, and
never applies one by itself.

**F14. The scene grid is a primary view.**
It's where arrangement happens, so it needs a real place in the UI alongside the lane editor.

### Concepts that held up

- **F8. Routes replace the matrix.** Detours and harmonisation shared one idea without a big visual grid.
- **Pairings as optional offers** were easy to ignore in S2.
- **Clone and elaborate** worked as a main loop in S7.
- **Stasis was fine.** S1 used very little, and nothing in the concepts forced more on it.
- **The P2 split** handled pushes in S1 and S2 cleanly, and notes as the only truth removed the
  flatten step.

### Not tested yet

- A session where you change your mind often, which would stress history.
- Whether suggestions built against other lanes (P2, option C) feel connected enough.
- Old jazz or techno. S1 and S2 aren't representative of those lenses.
- Learning over time, with repeated sessions.
- Any actual sound. None of this has been heard, so every "it works" here is on paper.
