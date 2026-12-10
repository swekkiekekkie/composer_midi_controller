# Scenario walkthroughs

Seven imagined sessions, written to find where the concepts break before any UI gets
drawn. They assume the current proposals in [the design problems doc](03-design-problems.md),
so they test those proposals and don't confirm them. More will follow, because they've been the
best tool so far for making design decisions.

Each session lists what it exposed as **findings**, and the list at the end combines
them. The findings are the useful part, so skip to that if you're short on time.

**Rule: scenarios only use mechanisms that exist in the other docs.** A step that uses a move gives
its ID from [the move sample](05-move-sample.md) in brackets, like (H20). Anything else points to
where it's described, like (P5). A step that needs something no doc has yet is a finding in its own
right, and it's listed under [Gaps](#gaps-mechanisms-the-scenarios-use-that-no-doc-describes-yet).

---

## S1. Deep house stab loop

*Tests: stasis as a valid goal, sound-led work, how little of the app gets used.*

**Goal:** a 2-bar hypnotic chord loop, deliberately simple.

1. **Pick a lens and add lanes.** Deep house as the lens (P6). You add two lanes: drums and chord
   stabs (F1). The lens picks a fitting preview sound for each from the small browser set, and
   gives the drums a kick-and-hat pattern, so you're hearing something straight away. The real
   sounds come later, on the OP-XY.
2. **Choose a chord.** You select the stab lane and enter Am9, so the notes belong to the stabs.
   The lens suggests a four-note rootless voicing (P5): **C E G B**. With no bass underneath, that's
   literally Cmaj7. The analysed chords lane shows both readings: i9 in A minor first, because you asked for
   Am9, and I in C as the alternative.
3. **Shape the rhythm.** The lane knows it plays chord stabs, so it already plays a stab rhythm
   from the lens (gap). You audition a few, keep an offbeat one (R2), and then drag one stab late
   in bar 2 (the whole chord moves together). Density and syncopation (R6) are available as
   tweaks, but you didn't need them.
4. **Add a second chord?** You open the "parallel stab" move (H20), which moves the same
   voicing as a block, and you try moving it by different intervals:

   | Move the shape | Notes | Chord |
   |---|---|---|
   | Down 2 semitones | B♭ D F A | Gm9 |
   | Up 3 semitones | E♭ G B♭ D | Cm9 |
   | Down 5 semitones | G B D F♯ | Em9 |

   You keep Gm9, placed in bar 2.
5. **Push it.** The app offers "push the arrival" (R1). The stab before bar 2 moves a sixteenth
   early and takes the Gm9 notes. The chord span stays on the bar line (P2).
6. **Add bass.** You add a lane with the bass function. The stab hits show faintly, and suggested
   rhythms are built against them (R10). You choose one that fills the gaps, on the roots. Now the stab reads firmly as Am9,
   and later suggestions take that into account, though no note changed.
7. **Print.** Chords to track 3, pattern 1. Bass to track 4, pattern 1.

**Result:** three chords' worth of theory and one good loop. The app stayed quiet and didn't
push for anything more, as you asked (T14).

**Findings:**

- **Lanes are instruments with a function.** This session has stabs, bass and drums, not
  harmony, melody and rhythm. The bass is a melody, just a low one. The function decides what a lane
  generates, so the stab lane came up with stab rhythms by itself. See F1.
- **The analysed chords need a home.** The two readings of C E G B belong in an analysed chords lane that
  reads all the other lanes. See F15.
- **Sound came first.** This genre lives on sound, so a fitting preview sound had to be there
  before any chord. The real sound is chosen on the OP-XY. See F2.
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

This one goes past 4 bars, and long passages are deferred for now (F7). It stays as a test for
when they come back.

**Goal:** turn a plain 8-bar progression into something more interesting and longer.

1. **Start.** Lens: jazz, modern. Starting point in C:

   ```
   | Cmaj7 | Am7 | Dm7 | G7 | Cmaj7 | Am7 | Dm7 G7 | Cmaj7 |
   ```

2. **Tritone sub.** Select the G7 in bar 4 and browse substitutions (H1). The ghost shows D♭7 and
   you hear it in the loop. You compare, and keep it.
3. **Ask why.** You ask on the D♭7 (its explanation in 05): G7 is G B D F and D♭7 is D♭ F A♭ C♭. They share the
   tritone B/F (C♭ = B), and the bass now falls by a semitone into C. There's a button to hear
   your bars with and without it.
4. **Decline a pairing.** While the D♭7 was previewing, a small "+ push the arrival" toggle (R1, a
   pairing from P1) was on offer. You left it off.
5. **Secondary dominant.** Select Am7 in bar 2 (H2). A7 pulls harder into Dm7, so you keep it.
6. **Detour.** You want to avoid resolving at bar 8. Select the final Cmaj7, and open the
   detour planner (H24): same destination, 4 extra bars. It offers routes grouped by strategy:

   | Strategy | Route to Cmaj7 |
   |---|---|
   | Backdoor (H4) | Fm7 → B♭7 → … |
   | Falling major-seventh colours, Dameron-style (H13) | E♭maj7 → A♭maj7 → D♭maj7 → … |
   | Major-third cycle, Coltrane-style (H12) | E♭7 → A♭maj7 → B7 → Emaj7 → G7 |
   | Fake modulation (gap) | A7 → Dmaj7 → … then back |

   You keep the Dameron-style route and adjust the last bar to return through ii–subV:

   ```
   | Cmaj7 | A7 | Dm7 | D♭7 | Cmaj7 | A7 | Dm7 G7 | E♭maj7 |
   | A♭maj7 | D♭maj7 | Dm7 D♭7 | Cmaj7 |
   ```

7. **Voice it.** The lens suggests rootless four-note voicings (P5, P6). The classic version of the
   last line would be Dm9 (F A C E), G13 (F A B E), Cmaj9 (E G B D), with barely any movement
   between chords. You can see the voices move.
8. **Add feel.** Set the song's swing (R7), give the chords a comping rhythm (gap), then add a
   bass lane with a walking line (gap).

**Findings:**

- **The planner's routes needed hand editing.** You'll want to change one chord in a route. So
  a route needs to become ordinary chords the moment it's accepted, consistent with "baked".
- **Melody, if it existed, would break here.** Adding 4 bars changes what's under it. The app
  should detect that and let you choose: generate a new melody now, or put it on a to-do list for
  later. See F5.
- **Swing is missing from your groove definition.** Density, syncopation and repetition don't
  describe swing, and jazz depends on it. It's a song-wide setting. See F6.
- **Walking bass is a composition in its own right.** It's a melody with a bass function, more than
  rhythm plus roots. See F1.
- **12 bars fits the device at low density.** At x4 it's 48 steps, with one note event per beat.
  The walking bass sits exactly at that limit. Deferred for now. See S6 and F7.

---

## S3. Melody first

*Tests: M2, harmonisation without a matrix, what happens when no key is established.*

**Goal:** you have a melody in your fingers and want chords for it.

1. **Capture it.** With only a click playing (capture, P7), you play this on the OP-XY keyboard over 4 bars:

   ```
   | D  F  A  | G  E   | F  E  D | C♯ ... |
   ```

2. **Key.** The app reads D minor from the melody alone (P3), with the C♯ pointing to a dominant. It
   also lists F major as a weaker reading, until you choose or ignore it.
3. **Clean up.** Timing gets a partial quantise, and you can drag anything by hand.
4. **Harmonise.** Select the whole melody and open harmonise (gap: it would
   reuse H24's routes). First question: how often do
   chords change? You pick once per bar. The routes, each one audible:

   | Route | Chords | What the melody becomes |
   |---|---|---|
   | Plain | Dm → Em7♭5 → Dm → A7 | Mostly chord tones |
   | Warm start | B♭maj7 → Em7♭5 → Dm → A7 | D is now the 3rd of B♭, A the 7th |
   | Andalusian descent | Dm → C7 → B♭maj7 → A7 | G/E are the 5th/3rd of C7, E becomes a ♯11 over B♭ |
   | Dark ending | Dm → C7 → B♭maj7 → E♭7 | C♯ = D♭ is the 7th of E♭7, a tritone sub for A7 |

5. **Inspect a note.** You click the final C♯ and see a short list of chords it could belong to,
   with its role in each (P3). Pick one and the route updates.
6. **Note colours.** Every note recolours as you switch routes, but no melody note moves.

**Findings:**

- **No matrix needed.** Routes plus a small per-note popover cover what the matrix was for,
  and that fits your doubt about it. See F8.
- **Harmonisation has one hard first question,** which is harmonic rhythm. The melody doesn't
  determine it, and it strongly changes the result. You can always set or tweak it, but the UI for
  that is still to design.
- **Which notes matter?** The engine must decide which notes are structural, for routes and for
  effective harmony alike. A wrong guess gives routes that sound off. You may need a way to mark notes.
- **It reuses the planner,** as hoped: routes grouped by strategy, then accepted as chords.

---

## S4. Groove-first breakbeat

*Tests: your groove concept, disposable patterns, starting with no pitch at all.*

**Goal:** start from a feel and build outward.

1. **Lens.** Breakbeat on rhythm, nothing on harmony yet (P6).
2. **Draw the curve.** Over 2 bars you draw low-to-high, with a peak just before the end of bar 2
   (R8). You set density medium-high and syncopation high (R6).
3. **Re-roll.** Patterns arrive while it plays (R9). Several have a kick where the snare should be,
   and they don't feel like breakbeat at all, even though they match the curve.
4. **Lock.** You anchor the snare on 2 and 4, and re-roll only the kick and hats (R9's
   locks). Now it works.
   You also lock one kick you like.
5. **Ghost notes.** Quiet snare hits (R5) add most of the feel, but the curve didn't ask for them,
   because it only describes where hits are, not how loud.
6. **Fill.** Every fourth bar gets a variation at the end (R4, now part of R11). That's "repetition" with a position.
7. **Add a chord-stab lane.** The drum hits show faintly in its rhythm view, and suggested stab rhythms
   are built against them (R10). You choose one that answers the snare. There are no chords yet, so it plays
   a placeholder chord.
8. **Print.** Drums need mapping to the OP-XY's kit notes.

**Findings:**

- **Curve and pad aren't sufficient for drums.** A pattern can match the numbers and still fail
  the genre. Roles and anchors like the backbeat are needed, and they could come from the lens and
  the lane's function. It's the same point as the stab rhythm in S1. See F6.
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
2. **Pads.** You open the chord pads (gap). A grid appears with the key's chords, some borrowed ones, and a few "spicy"
   pads chosen for the current chord. Colours run familiar to adventurous.
3. **Play.** You play chords in time, voice-led so they connect smoothly, and it sounds good
   without effort.
4. **Keep it.** You realise the last 4 bars were good and hit "keep that" (capture, P7). The app was always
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
- **The pads open when you ask.** Picking a lens and a groove isn't a request for pads, because
  you might have meant to do something else. See F16.
- **Who plays what?** If a lane has been printed, the device plays it. If the app plays it too,
  you get doubled notes and flams. See F11.
- **No selection exists in a jam,** so "the selection is the query" doesn't apply. Current playing
  position takes its place.

---

## S6. Printing a long progression to the OP-XY

*Tests: the print flow, on the 12 bars from S2.*

Like S2, this goes past 4 bars, which is deferred (F7). The print steps themselves still apply
to a 4-bar loop.

1. **Target.** Chords, 12 bars, to track 1, pattern 2.
2. **Fit.** At one step per sixteenth, 12 bars would be 192 steps against a limit of 64. With the
   scale at x4, one step is a quarter note, so 12 bars is 48 steps and fits in one pattern. The
   cost is density: at most one note event per step. Each event can still sit anywhere inside its
   step, and a full chord counts as one event. These chords change at most twice a bar, so they
   fit. If a lane were too dense, the app would tell you the passage has to go across multiple
   patterns.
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
- **x4 makes 12 bars fit, but it limits density.** One event per quarter suits these chords, and a
  walking bass (one note per beat) sits exactly at the limit. A comping rhythm with two hits in one
  beat wouldn't fit. So the app should warn you while you edit, not only at print time. Still to
  confirm on the device: the other scale values, and whether an event can really sit anywhere in
  its step. See F7.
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

2. **Simple drums.** Drums pattern 1, with four on the floor and offbeat hats from the techno lens
   (P6).
3. **Clone and elaborate drums (P4).** Drums 2 adds a clave-based percussion part from the Latin lens,
   and the kick stays. Drums 3 adds ghost notes (R5) and a fill in bar 4 (R11).
4. **Clone and elaborate chords.** Chords 2 has the same chords, with a stab rhythm built against
   the current drums (R10). Chords 3 adds colour (H23), keeping three notes (P5 texture): A C G, F A E, and so on.
5. **Variation.** Chords 3b is a clone of 3 with Em7 in bar 4 in place of G.
6. **Lead.** Lead 1 is sparse, holding an F across bar 4. No notes change anywhere, but over G
   that F makes G7. The loop back to Am now reads as a deceptive resolution, and it's what the
   app explains if you ask. The analysed chords lane shows G7 in bar 4 for this combination, and suggestions
   in every lane now take it into account.
7. **Clash.** You try Chords 3b with Lead 1. The F is now a ♭9 over Em7. Nothing changes
   automatically. The note is coloured as tense, and you judge it by ear. You could clone the lead
   and change it, or leave it. Or you could set Em7 in the analysed chords lane and choose to apply it to the
   lead only, which moves the F to a chord tone (F15).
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
- **No automatic cascades held, and it created useful moments.** The Em7 clash in step 7 is
  informative because nothing fixed it behind your back. When you did want a change to spread, the analysed
  chords lane let you choose where it went. See F13 and F15.
- **Effective harmony depends on the combination.** The same lead pattern means different things
  against different chord patterns, so the reading belongs to a **scene**, not to a pattern. Moves
  suggested in a pattern need to know which scene they're being heard in. See F12.
- **Combining lenses by role worked** at least on paper.
- **Scenes need a place in the UI.** This grid is a real, primary working view. See F14.

---

## Combined findings

### New problems

**F1. Lanes are instruments with a function. This is the biggest finding.**
We've used "harmony, melody, rhythm" as if they were the tracks. In practice, a session has stabs, pads,
bass, lead and drums. Each is an **instrument lane** with a **function** (name not settled: function,
role or intent). The function decides what the lane generates and offers. A chord-stab lane comes up
with stab rhythms by itself, and a bass lane suggests lines against the other lanes.

Harmony and melody don't split cleanly either. A bass line is a melody, just a low one. A melody can
have two overlapping voices, which is already a little harmony. So the app shouldn't sort lanes into
harmony and melody. It reads the notes in every lane, and the function shapes the suggestions.

*Proposal:* you add lanes with a function (chords, bass, lead, drums, and so on). You enter notes into
a selected lane, and they belong to it. Harmonic meaning is worked out across all lanes (effective
harmony, P3) and shown in the analysed chords lane (F15). No lane follows another unless you send a change
there yourself.

**F2. Sound has to be available from the first second.**
In house, the sound decides whether a chord works at all (S1). The OP-XY is the main sound source, and
you choose its sounds there, so the app doesn't control them. The browser only needs a small set of
preview sounds with enough variety to fit each genre, and the lens picks one (your decision for now).

**F3. Sometimes voicing comes first.**
Parallel stabs and quartal shapes begin with a shape, and the chord name is only a result. P5 needs to
support both directions: choosing a chord and voicing it, or moving a voicing and naming the result.
It's the same flexibility as melody coming first (S3). Any part can be the starting point.

**F4. No single main view.**
Different genres spend their time in different views. The main screen should depend on the focused lane
and view, and shouldn't assume a harmony-led workflow.

**F5. Changing length affects other lanes.**
Inserting bars in the chords needs an answer for everything else, and no cascades means other lanes
don't change. They keep looping at their own length, and the app can show that they no longer line up.
This affects melody the most. The app should detect that a lane broke and let you choose: generate a new
version now, or put it on a to-do list and deal with it later.

**F6. The groove model needs extending.**
Your definition (density, syncopation, repetition) gave the right core, but the scenarios needed more:

| Added | Why |
|---|---|
| Swing / microtiming | Jazz and house feel (S2). Swing is a song-wide setting, not per lane |
| Accents and ghost notes | Much of a drum feel (S4) |
| Roles and anchors, like a backbeat | A pattern can fit the curve and fail the genre (S4) |
| Locks | Re-rolling must keep what you like (S4) |
| Where variation occurs | Fills belong at phrase ends (S4) |

Dials alone are never enough (S1, S4). A lane's function and lens should produce an idiomatic rhythm by
default: a stab lane plays stab rhythms, a drum lane has a backbeat. Density and syncopation are tweaks
on top. You can also edit directly: drag or delete a single note, or move a whole chord stab at once.

Rhythm also gets moves, and a lens contributes its own. For example, four-on-the-floor genres add
extra kicks every 2, 4 or 8 bars, with a small change at short periods and a bigger one at long
periods (R11). DJ-ish genres do a backspin now and then (R12).

**F7. Long sections: deferred.**
For now we design for loops of at most 4 bars at full precision, and come back to this later. S2 and S6
stay as tests for when we do. What we know: at x4, 48 steps give 12 bars, with at most one note event
per step (a chord counts as one, and it can sit anywhere inside its step). Still open: whether a passage
across multiple patterns behaves as one unit, and the OP-XY's other scale values.

**F9. Not every change needs a preview.**
A tritone sub is previewed as a ghost, and you keep it or discard it. A re-roll or a dial just changes
the notes, and undo takes you back. That's the whole practical implication: no confirming every roll.
There's no jam mode. If something doesn't suit live playing, you don't use it then (P1, P7).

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
No automatic cascades means combinations can clash. The app shows this through note colour and can offer a
fix, and never applies one by itself.

**F14. The scene grid is a primary view.**
It's where arrangement happens, so it needs a real place in the UI alongside the lane editor.

**F15. The analysed chords get their own lane.**
An analysed chords lane shows the harmony the app reads from all the other lanes together. You can edit it, and
when you do, you choose which lanes the change reaches. That's a cascade, but you trigger it for each
edit and pick the lanes, so nothing spreads behind your back.

When an edit there clashes badly with an existing melody, the app shows you where and offers ways to
resolve it, such as moving a note to the nearest chord tone (S7, step 7). You pick one, or leave it.

Open: since effective harmony belongs to a scene (F12), the analysed chords lane probably shows the
current scene's reading.

**F16. Nothing appears unless you ask for it.**
Choosing a lens and a groove doesn't mean you want chord pads. You might be about to do something else
(S5). Tools open when you open them. A clear UI matters more than a clever one.

### Concepts that held up

- **F8. Routes replace the matrix.** Detours and harmonisation shared one idea without a big visual grid.
- **Pairings as optional offers** were easy to ignore in S2.
- **Clone and elaborate** worked as a main loop in S7.
- **Stasis was fine.** S1 used very little, and nothing in the concepts forced more on it.
- **The P2 split** handled pushes in S1 and S2 cleanly, and notes as the only truth removed the
  flatten step.

### Gaps: mechanisms the scenarios use that no doc describes yet

| Gap | Used in | Likely home |
|---|---|---|
| A lane's default rhythm from its function and lens (stabs, comping) | S1, S2 | A generator in 05, or part of the lens (P6) |
| Walking bass | S2 | A generator, close to M9 (skeleton from chords) |
| Fake modulation as a detour strategy | S2 | A harmony move next to H9 |
| Harmonise a melody | S3 | A goal-seeking tool reusing H24's routes |
| Chord pads | S5 | A tool of its own (P7) |
| Analysed chords lane | S1, S7 | F15, to be written up in 03 |

### Not tested yet

- A session where you change your mind often, which would stress history.
- Whether suggestions built against other lanes (P2, option C) feel connected enough.
- Old jazz or techno. S1 and S2 aren't representative of those lenses.
- Learning over time, with repeated sessions.
- Any actual sound. None of this has been heard, so every "it works" here is on paper.

---

## Later: scenarios as end-to-end tests

An idea from you for when we get to prototyping: turn every scenario into an end-to-end test procedure,
so the prototype has to support all of them. The test takes a screenshot after every step, so each
scenario can be checked visually, step by step. This is one more reason to keep the scenarios concrete,
with numbered steps that each have a visible result.
