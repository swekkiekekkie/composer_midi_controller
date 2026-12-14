# Scenario walkthroughs

Imagined sessions, written to find where the concepts break before any UI gets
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

**Since the redesign (D40)** the app works differently from some steps below. The steps are updated to
it; the findings stay as they were, because they're why it changed. Three things to know: re-rolls and
locks became **Ideas** (named options for what you select, previewed before you keep them), the
analysed chords lane became marks in the chord strip, and milestones M4 and M5 swapped places (clones
before moves).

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
   literally Cmaj7. The strip says Am9, because you asked for it, and adds nothing.
3. **Shape the rhythm.** The chord is held until you ask. You press Ideas, walk through the stab
   rhythms (R2) with the arrow keys, ask for more like one of them, and keep it. Then you drag one stab
   late in bar 2 (a double-click selects the whole chord, so it moves together, D29).
4. **Add a second chord?** You select bar 2 and look at *Move the shape* (H20), which moves the same
   voicing as a block, and you try moving it by different intervals:

   | Move the shape | Notes | Chord |
   |---|---|---|
   | Down 2 semitones | B♭ D F A | Gm9 |
   | Up 3 semitones | E♭ G B♭ D | Cm9 |
   | Down 5 semitones | G B D F♯ | Em9 |

   You keep Gm9, placed in bar 2.
5. **Push it.** Under *Push into the next chord* (R1) you pick *The last one already*. The stab before bar 2 stays where it is
   and takes the Gm9 notes. The chord span stays on the bar line (P2).
6. **Add bass.** You add a lane with the bass function. Its Ideas include rhythms built against the
   stabs (R10), and their hits show faintly while one previews. You keep the one that fills the gaps, on
   the roots. Now the stab reads firmly as Am9, though no note changed.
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
3. **Ideas.** You walk through the breakbeat grooves while it plays, and ask for more like one of them.
   Variations leave the backbeat alone, so the kick never lands where the snare should be.
4. **Only the kick.** You like the rest, so you select the kick row and look at Ideas for that row. What
   you didn't select stays.
5. **Ghost notes.** Quiet snare hits (R5) add most of the feel, but the curve didn't ask for them,
   because it only describes where hits are, not how loud.
6. **Fill.** Every fourth bar gets a variation at the end (R4, now part of R11). That's "repetition" with a position.
7. **Add a chord-stab lane.** Its Ideas include stab rhythms built against the drums (R10), whose hits
   show faintly while one previews. You choose one that answers the snare. There are no chords yet, so it plays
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
4. **Record.** *Since D50 and D53:* you press ● on the lane, arm the OP-XY (record, then play) and
   press Record. The app sends Start, exactly one pass of the lane alone, and Stop, with clock
   throughout, so the device records at the app's tempo. (Written first with the OP-XY as clock
   master and the app following.)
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
   app explains if you ask. The chord strip says "sounds like G7" in bar 4 for this combination, and
   suggestions in every lane now take it into account.
7. **Clash.** You try Chords 3b with Lead 1. The F is now a ♭9 over Em7. Nothing changes
   automatically. The note is coloured as tense, and you judge it by ear. You could clone the lead
   and change it, or leave it. Or you click "Lead: 1 note clashes now" and keep the first idea, which
   moves the F to a chord tone.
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

## S8. Changing your mind all evening

*Tests: history, undo across lanes, clones as save points, re-roll history.*

**Goal:** a 4-bar house loop, while you keep second-guessing yourself.

1. **Start.** Lens: house (P6). Two lanes, drums and chords (F1). In the chords lane you enter:

   ```
   | C | Am | Dm | G |
   ```

2. **Try an ending.** You select the G in bar 4 and audition two ghosts (P1). One is D♭7 (H1), a
   chord that slides into the C at the top of the loop by a half step. The other replaces bars 3–4
   with Fm7 B♭7 (H4), a softer, darker way back to C. You keep D♭7.
3. **Four drum grooves.** You walk through four other grooves in Ideas (R9). The first was the best, and you
   want it back. It's still in the list, under the same name.
4. **Undo.** You press undo. Which change does it take back: the groove, or the D♭7 from before that? You
   expected the groove, because that's the lane you're in.
5. **Regret.** Ten minutes later you want the Fm7 B♭7 version after all, but D♭7 has been under a
   lot of other edits since.
6. **Save points.** From now on you clone before anything risky (P4). Chords 1 keeps D♭7, and
   Chords 2 gets the H4 ending. You swap between them in the scene while it loops, to compare.

**Findings:**

- **Undo per lane feels more natural than one global history.** With no cascades, each lane's
  changes are independent, so the lane you're in is the obvious scope. See F17. *Overtaken by D61: you
  chose one history for the song, with Undo in the top bar; a drum experiment goes on a clone.*
- **Re-rolls need their own short history.** "The one from two rolls ago" was the actual question
  in step 3, and undo answers it badly. P1 already hints at this.
- **A clone is the save point,** and swapping patterns in a scene is the comparison. It's the same
  action as previewing, at a larger scale. That makes P4 carry more weight than expected.
- **A ghost you didn't keep is gone.** In step 5 you wanted a rejected option back. Keeping recent
  rejected ghosts for a while might be cheap and useful. See F17.

---

## S9. Old jazz: a melody built on the chords

*Tests: building a melody from chords (M1), decoration across a selection, keep pitch, F15.*

**Goal:** a 4-bar swing tune with a simple lead line, by someone who doesn't know the theory.

1. **Lanes and chords.** Lens: jazz, old (P6). Song swing on (R7). Two lanes, chords and lead. In
   the chords lane you enter:

   ```
   | C6 | A7 | Dm7 | G7 |
   ```

   They're held. Comping rhythms are in Ideas if you want them.
2. **Skeleton.** In the lead lane's Ideas you pick the skeleton on the 3rds (M9). You get one long note per
   bar, each the note that best defines its chord: **E | C♯ | F | B**. It sounds plain but already
   fits.
3. **Decorate.** You select the F in bar 3 and pick *Circle in, from above* (M4): G, E, then F, in the time the F had.
   Then you try *Walk to the next note* (M1) on the whole line, in one action, and keep it for bars 1 and 2.
4. **Change a chord.** In the chords lane, you swap A7 for E♭7 (H1). The lead doesn't change (01,
   keep the pitch). The C♯ is now the same pitch as D♭, which belongs to E♭7, so its colour stays
   "fits". You hear a new chord under an unchanged line, and it works.
5. **Another chord in bar 3.** In the chord strip you set bar 3 to Fm7. The E from the enclosure in the
   lead now clashes with the E♭ in Fm7, and the app says so: "Lead: 1 note clashes now". You click it, and the
   first idea moves it to E♭. You could also leave it, or pick another idea for that bar.
6. **Ask.** You ask on the A7 why it's there. The short answer: "it borrows the pull of a dominant
   to lead into Dm7". You don't open the longer explanation.

**Findings:**

- **Skeleton then decorate is the easiest melody path for you,** because each step is one choice
  and the theory stays hidden. It needs M1 and M4 to act on a whole selection. See F18.
- **Keeping the pitch made the chord swap a discovery,** as hoped in 01.
- **The analysed chords lane worked as an editing surface** for a change that should reach two
  lanes. The resolution offer was short and concrete.
- **The resolution options need defining:** nearest chord tone, keep, regenerate this span. Are
  there more? See F15.
- **Explanations at level 1 were enough here.** One sentence, no panel.

---

## S10. Techno: one chord and a lot of patience

*Tests: stasis, lens moves (R11, R12), variation longer than the loop.*

**Goal:** a hypnotic techno loop on a single chord, with variation over time.

1. **Lanes.** Lens: techno (P6) on everything. Three lanes: drums, bass and stab. The drums lane
   starts with four on the floor and offbeat hats (R2).
2. **One chord.** In the stab lane you enter Fm7 and keep it for all 4 bars. The analysed chords
   lane shows one chord. Nothing suggests adding more (T14).
3. **Bass.** In the bass lane you ask for 3 hits spread over 8 steps (R3), all on F (H16, a held
   bass note). It locks against the kick.
4. **Variation.** You ask for periodic variation on the drums (R11): small extra kicks every 2nd
   bar, a bigger change every 4th. Then you ask for an even bigger change every 8th bar. That
   doesn't fit in a 4-bar pattern. The app says so and offers to make it a clone instead: Drums 2,
   with the big change, to alternate with Drums 1 in scenes.
5. **Movement.** The interest should come from the stab slowly opening up. That's a filter on the
   OP-XY, outside the app, and the app doesn't treat the loop as unfinished.
6. **Backspin.** You ask for a backspin (R12) at the end of Drums 2. The app says it can't do that
   with notes, and that it would need an effect on the device.

**Findings:**

- **Stasis held again.** One chord, and the app had nothing to push.
- **Variation longer than the loop turns into the ladder.** An 8-bar period became a clone plus
  scenes (P4), which fits how you work and stays inside the 4-bar limit. See F19.
- **The app should say plainly when something is outside notes,** like a backspin or a filter
  sweep, instead of offering a poor imitation. See F20.
- **Lens moves showed up where they belong:** R11 in the drum lane's moves, offered by the techno
  lens.

---

## S11. A chord found on the device, then building backward

*Tests: chord capture (01), building backward (01), the planner over short lengths, voicing first.*

**Goal:** you stumble on a chord you love while playing the OP-XY, and want a loop that arrives at
it.

1. **Capture.** Noodling on the OP-XY with the app open, you play E♭ G B♭ D. The app names it,
   E♭maj7, and keeps it in a "last played" slot. It doesn't place it anywhere until you choose
   where (F16).
2. **Place it.** In the chords lane you put it in bar 4, exactly as you played it. You enter Cm in
   bar 1 and leave bars 2–3 empty.
3. **Plan the way there.** You select bars 1–4 and open the detour planner (H24) with a fixed start
   and a fixed destination. It offers routes for the two empty bars:

   | Route | Bars 2–3 | In plain words |
   |---|---|---|
   | The standard way in | Fm7 → B♭7 | The most common two-chord lead-in |
   | Borrowed brightness | A♭maj7 → B♭ | Warmer, more open |
   | Chromatic slide | Fm7 → E7 | The last chord slides down a half step into E♭maj7 (H1) |

4. **Pick by ear.** You don't know what any of this means, so you audition all three and keep the
   chromatic slide. The route names stick a little.
5. **Voicing.** The new chords are voiced to lead smoothly into your captured voicing, which stays
   untouched (P5).

**Findings:**

- **Chord capture needs a target,** and asking for one fits F16. A "last played" slot is a simple
  answer.
- **Captured voicing is precious.** Moves acting on it should keep it, or ask before changing it.
  See F21.
- **Build backward is just the planner with a fixed end,** as 01 predicted. It worked inside a
  single 4-bar loop.
- **Plain-word route labels teach by repetition.** You learnt a name by picking it, without
  reading anything.

---

## S12. The next evening, without the device

*Tests: saving, working without the OP-XY, print state, the to-do list (D24).*

**Goal:** continue the S7 song on a laptop, with the OP-XY at home.

1. **Open.** The app opens the song where you left it, with nothing to load or save by hand.
2. **No device.** *(Built since D56.)* The app notices the OP-XY is missing. Lanes that the device played (F11) now play
   through the browser's preview sounds. A small notice says so, once.
3. **To-do list.** Yesterday's to-do list has one item: "Lead 1 clashes with Chords 3b in scene 4"
   (S7). You open it, it takes you to bar 4 of the lead, and you pick the nearest chord tone (F15).
4. **New pattern.** You clone Drums 3 into Drums 4 and add a bigger variation (R11).
5. **Print state.** The scene grid marks Lead 1 and Drums 4 as changed since the last print.
6. **Back home.** You connect the OP-XY, and the app lists those two patterns to print. You print
   them one at a time (S6).

**Findings:**

- **Saving was never discussed.** It should be automatic, with no save button to forget. See F22.
- **Working without the device must be graceful:** fall back to browser sounds, say so once, and
  carry on.
- **Print state belongs to patterns, not lanes,** because patterns are what get printed. See F22.
- **The to-do list needs a place in the UI,** and each item should take you to the spot. See F22.

## S13. Starting over without losing anything

*Tests: the song library, new, open, duplicate, saving to and loading from a file (FR-H4, FR-H6).*

**Goal:** you've been trying things out and want a clean start, but keep what you made.

1. **Name it.** You click the song's name at the top left and call it "Groove".
2. **New song.** From the song menu (▾) you pick New song. An empty song called "Untitled" opens.
   "Groove" is still in the library, saved as it was.
3. **Back again.** Ctrl+O shows both songs, most recently edited first. You click "Groove" and it
   opens where you left it. Undo starts fresh: it never reaches into another song.
4. **A file for safety.** Save to file downloads `Groove.composer.json`. On another computer (or after
   clearing the browser), Load from file brings it back as a new song. It never overwrites one.
5. **Tidy up.** In the Open list you delete "Untitled", after a confirm.

**Findings:**

- **Saving stays automatic** (F22). "Save" means a file, for backup and moving songs between
  browsers. There's no unsaved state to warn about.
- **Ctrl+N can't be used:** the browser keeps it for a new window. New song is in the menu only.

---

## S14. One idea in several places

*Tests: separate beats in one selection, an idea that follows the selection, and a list without what does
nothing (FR-T2, FR-T17, D44). From your first try-out of the Ideas panel.*

**Goal:** a house beat with a little extra in a few places, not everywhere.

1. **Two beats.** In the ruler above the drums you click beat 4 of bar 1, and Shift-click beat 4 of bar 3.
2. **One idea for both.** You open Ideas and pick *Skipping hat*. Its extra hits show in both beats and nowhere
   else. *The basics*, which you already have, isn't in the list.
3. **Try bar 2 instead.** You select bar 2. *Skipping hat* is still selected, and its hits are now there.
4. **No change here.** You select only the snare row, on beat 1. *Skipping hat* has no snare there. It stays
   selected, says that it changes nothing here, and can't be kept.
5. **Add beat 4.** Shift-click. Now there's one quiet snare to add. You keep it, and that's all that changes.
6. **What changes nothing.** In a chords lane with held chords, *Held* isn't in the list. You click "Show … that
   change nothing here", and there it is.
7. **Two chords at once.** You click the Dm7 in bar 2 and Shift-click the one in bar 4, type D13, and both
   change. Then one stab rhythm goes on both.

---

## S15. A broken beat under house chords

*Tests: a lens built on another base than house, and a famous break with its own swing (D45, FR-T18).*

**Goal:** something like house, but with a beat that stumbles.

1. **Lens and drums.** You pick *House breaks* and add drums. The beat is broken from the start: a kick on 1, and the
   others between the beats.
2. **A famous break.** In Ideas, under *Famous breaks*, you try *Impeach the President*. The line below names the record. The
   swing it has there is offered. You click it, and your tempo stays. You keep the break.
3. **Chords from house.** In an empty chords lane you keep *Falling, in minor* (Am G F Dm), and then the rhythm *Electric
   piano*, which says it comes from deep house.
4. **A bass with room.** You keep *Long notes*. Where the chord changes, a long note moves to the new root.

---

## S16. Looking something up while you work

*Tests: teaching that's there when you ask and nowhere else (D46, FR-X3, FR-X5).*

**Goal:** you're trying a drum idea and don't know a word in its description.

1. **A word.** The description says "soft snares", with a faint dotted line. You click it. A small card explains ghost notes, and says where in the
   app you can hear one.
2. **Another word.** In the card you click *Swing*. Escape closes it. The idea you were trying is still selected.
3. **The genre.** You press **?**. Next to your music opens the page about breaks: what makes them what they are, and which seconds of which record to
   listen to.
4. **All words.** You go to *Words*, look for "early" and find *Push*. You close the panel and go on.

---

## S17. Recording into the OP-XY in sync

*Tests: MIDI clock, Start and Stop both ways (FR-S6, FR-S7, D50). From your try-out, where the OP-XY recorded at its own tempo.*

**Goal:** record a loop from the app into the OP-XY, with both at the same tempo.

1. **Connect.** You choose *Connect MIDI…*. The OP-XY is picked, and **Sync** next to it is on.
2. **Same tempo.** Still stopped, the OP-XY shows 120, the app's tempo, because the app already sends clock.
3. **Record.** You arm the OP-XY (rec + play) and press ▶ in the app. The OP-XY starts on the same beat and records the chords
   at the app's tempo.
4. **Stop.** ■ in the app stops both.
5. **From the device.** You press play on the OP-XY, and the app starts. Stop on the device stops it.
6. **Without sync.** You switch Sync off: the app sends notes only, and the OP-XY's play button no longer starts it.

**Findings:**

- **Recording in a loop records every pass.** Fine for a first try, but a clean copy wants one pass of one lane: that's printing (Flow 9).
- **Every lane goes to the device,** each on its own channel. Which ones the OP-XY records depends on its settings, so printing sends one lane.
- **Step 5 depends on the device.** Whether the OP-XY sends Start while it follows clock isn't documented ([10](10-device-and-daw-research.md)).

---

## S18. Recording a lane into the OP-XY

*Tests: Record, only with an OP-XY, one pass of one lane (FR-R5, FR-R6, FR-S8, D53).*

**Goal:** get a 1-bar drum pattern onto the OP-XY's drum track, cleanly.

1. **Browser sounds.** No ● on the lane, and the lane's ⋯ has no MIDI channel.
2. **The OP-XY.** You connect it. The drums lane is on channel 2 and the chords on 4: the OP-XY's drum and pluck tracks. The
   drums are 1 bar.
3. **●.** On the drums lane. The dialog says: select track 2, set the pattern to 16 steps, press record then play.
4. **Record.** One pass: the drums alone, Start, and Stop exactly one bar later, with no clock pulse of a second pass.
   "Done".
5. **Space.** A Start from the device does nothing. Space records one more pass, and stops by itself.
6. **Close.** All lanes are heard again.

**Findings:**

- **A lane on channel 9–16** has no OP-XY track; the dialog says so, and Record waits until it's on 1–8.
- **Which track records** is the device's choice: select it there. Channel 1 is avoided for drums because it often follows the selected track.

---

## S19. Drums that land on the right sounds

*Tests: the kit map (FR-K1–K8, D54).*

**Goal:** a house beat from the app played on the OP-XY's own kit.

1. **Silent at first.** You connect the OP-XY and press play. Chords and bass play on it; the drums don't. Every row name has a ⊘.
2. **Find a kick.** You click ⊘ next to Kick. The OP-XY's keyboard opens in the app. You click keys, each heard on the OP-XY,
   until you like a kick.
3. **Map it.** The last key you clicked is the kick's, with its icon on it. Done. The kick comes in, on the beat.
4. **The rest.** *Map kit* opens the keyboard for the next unmapped row the pattern plays, with the kick's icon on its key: a
   key, Next, the next row, or Skip. The beat builds up while it plays.
5. **A better clap.** Later you click ◉ next to Clap and pick another key.
6. **Record.** ● on the drums: the dialog says Shaker isn't mapped, so it won't be recorded.

**Findings:**

- **The OP-XY doesn't send its keys** (D55), so the app shows its keyboard. A note that does come in maps too.
- **The map belongs to a lane,** not to the app: two drums lanes can play two kits.

---

## S20. The OP-XY comes and goes

*Tests: the MIDI connection's edge cases (FR-S4, FR-S9–S12, D56).*

**Goal:** keep working while the cable comes out, goes back in, and the page reloads.

1. **Unplugged while playing.** The music goes on through the browser sounds. A notice says "OP-XY is gone: playing through the
   browser sounds" for a few seconds. Nothing more is sent to the device.
2. **Plugged back in.** It's taken again, with "OP-XY is back", and the music goes to it.
3. **Unplugged with the record dialog open.** The dialog closes.
4. **Browser sounds while playing.** The OP-XY gets all notes off and Stop.
5. **A reload.** The browser sounds stay chosen.
6. **Back to the OP-XY, and a reload.** The app connects to it again by itself.

**Findings:**

- **Firefox keeps an unplugged device in its list,** marked disconnected. The app used to see it as still there, which is why
  unplugging went unnoticed.
- **A tab in the background** gets its timers slowed to once a second, so playback there schedules further ahead.

---

## S21. A pattern into FL Studio

*Tests: MIDI export and getting it into FL (FR-D2–D4, D58). For your friends with FL Studio.*

**Goal:** the drums and chords of a loop, in FL.

1. **Save as MIDI file.** In the drums' ⋯. `Untitled - Drums - 1.mid` downloads, with a track per drum.
2. **Export to FL Studio.** The file downloads as the dialog opens. It says to drag it from the browser's downloads onto FL's
   channel rack, with your recording of doing that.
3. **One kit.** You choose *One kit (FPC)*: the dialog now says the piano roll of a kit, and *Download again* gives one track.

**Findings:**

- **FL refuses a file dragged straight out of Chrome** (D59, D60), though the desktop takes it. Download and drag works everywhere.
- **Drums in FL** are usually a channel per sound, so they get a track per drum, on C5.

---

## S22. Shaping a lane's sound

*Tests: the Sound panel (FR-SN1, SN2, SN5, SN6, SN8, Flow 15).*

**Goal:** chords that sound right for deep house, then a little different.

1. **The chip.** The chords lane's header says *Warm Rhodes*, deep house's own. A click opens the Sound panel: deep house's sounds and
   all instruments on the left; on the right the electric piano's controls, its own first (Bark, Tremolo).
2. **Another instrument.** *Strings and pads*: it swells in (Attack 45), and *Air* is its own.
3. **Shape it while it plays.** Darker (Brightness 20), more room (Space 80).
4. **Undo,** in the top bar: the Space comes back, the Brightness stays.
5. **The genre's sound** brings the electric piano back.
6. **Techno.** The panel offers techno's sounds now (*Short minor stab*, *Dub chord*); the lane keeps its electric piano.
7. **Escape** closes the panel. After a reload, the sound you chose is still there.

---

## S23. Finding Ideas

*Tests: the ask bar (P11, D70).*

**Goal:** someone new finds the app's main tool without being told.

1. **No lane yet.** The bottom bar says: *Pick a lane, some beats, or a few notes. Ideas shows what it could become.*
2. **A chords lane.** The bar says *Chords · whole pattern*, **All ideas 48**, and three to try. The lane itself has no Ideas button.
3. **Try one.** Clicking a name opens Ideas with that idea playing as a preview.
4. **Another lane, some bars.** The bar follows: *Drums · bars 3–4*, with that lane's ideas.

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

**F9. Not every change needs a preview.** *(Overtaken by D40: everything the app proposes previews, and keeping
it is one click.)*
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

**F15. The analysed chords get their own lane.** *(Overtaken by D40: marks in the chord strip.)*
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

**F17. Undo follows the lane, and rejected options linger a while.**
With no cascades, the natural undo scope is the lane you're working in (S8). Re-rolls get their own
short history. Recently rejected ghosts could stay available for a while, so changing your mind
back is cheap. Clones remain the real save points (P4).

**F18. Melody decoration acts on a selection.**
Applying a passing tone note by note is too small a move (H10). Decoration moves apply across
whatever is selected in one action (S9).

**F19. Variation longer than the loop becomes the ladder.**
With 4-bar loops (D19), anything with a longer period becomes a clone plus scenes (S10). That
reuses P4, so no new concept is needed.

**F20. Say so when something is outside notes.**
Filter sweeps, backspins and sound changes happen on the device. The app should say that plainly
instead of imitating them badly (S10).

**F21. Captured voicings are kept.**
A chord you played keeps its exact notes. Moves that touch it should keep the voicing or ask
first (S11).

**F22. The song outlives the session.**
Automatic saving, a graceful fallback without the device, print state per pattern, and a to-do list
with a place in the UI (S12).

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
| Undo scope and re-roll history | S8 | F17 |
| Resolution options after an analysed chords edit | S9 | F15 |
| Last-played slot for chord capture | S11 | 01 has chord capture, but not where it lands |
| Saving, device fallback, print state, to-do list | S12 | F22 |

### Not tested yet

- Whether suggestions built against other lanes (P2, option C) feel connected enough.
- Two lenses that disagree, like two lenses wanting different kicks (P6).
- Setting harmonic rhythm by hand (S3).
- Building a bass line as a melody, beyond walking bass.
- Learning over time, with repeated sessions.
- Any actual sound. None of this has been heard, so every "it works" here is on paper.

---

## Later: scenarios as end-to-end tests

An idea from you for when we get to prototyping: turn every scenario into an end-to-end test procedure,
so the prototype has to support all of them. The test takes a screenshot after every step, so each
scenario can be checked visually, step by step. This is one more reason to keep the scenarios concrete,
with numbered steps that each have a visible result.

---

## Automated tests

Each scenario becomes a Playwright test in `e2e/`, with one screenshot per step in
`e2e/screenshots/<scenario>/` (D25), so you can look through a scenario step by step. A test starts
as soon as some of its steps work, and grows as milestones land. The table says when.

**Now (M6, sync, recording and the kit map):** S17, S18 and S19 in full, with a pretend OP-XY. Before that, **M5:** full tests for S8, S9 and S13 to S16. Partial ones for S1 (steps 1–6), S2 (a 4-bar version of steps 1–3, 5 and 7), S3 (the melody entered by
hand, the chords it implies and the colours), S4 (steps 1 and 3–7), S7 (steps 1–3 and 5–8), S10 (steps 1–3) and S11 (steps 3–4, with the chords typed).

**What the M5 tests found, and what changed:**

- A new chord left its own early stab behind on the old chord, and took the next chord's early stab. Now each stab goes with its own chord.
- Changing the first half of a held chord silenced the second half. Now the rest keeps sounding.
- S1's push did nothing, because those stabs aren't on the beat where the chord changes. *The last one already* covers that.
- After adding passing notes, the app called them clashes. A short note of the scale on its way to the next one no longer counts.
- Over a borrowed chord, the scale lost the wrong notes: over Fm7 in C it dropped G and not A.

**What the M4 tests found, and what changed:**

- You couldn't change half of a chord: dragging inside one always selected all of it. Now a drag selects beats, and clicking a selected chord again
  selects the beat under the mouse.
- "More like this" and undo had to learn about several patterns. Undo was per pattern then; it's one history for the song since D61.

**What the M3b tests and screenshots found, and what changed:**

- After one click on a chord in the strip, typing did nothing: the field had lost its focus. Now it's
  ready, with the old chord selected.
- Enter did nothing in the Ideas panel, because the Ideas button you'd just clicked took it.
- The view menu opened off-screen, because long lens names made the top bar wrap.
- The Ideas list broke a family over two columns, leaving options without a heading, and left half the
  width empty next to a long family. It now spreads families evenly.
- A chord that came in early got a mark saying it sounds like itself.

**What the M3 tests found, and what changed:**

- S4's stabs answering the drums are short offbeat notes, which the analysis counted as passing
  notes, so it read nothing. In a chords lane a short offbeat note is a stab, so it now counts
  fully.
- S1's bass filling the stabs' gaps held each note over the next stab. Filling gaps and answering
  now stop before the other lane's next hit.
- A re-roll sometimes came back with the rhythm you just had. It now avoids the current notes and
  the recent rolls.
- S4 showed "Cm7, –, Cm7": a beat with nothing sounding broke the analysed chord. Since D37 the
  chord rings on through silence.
- S4 step 3 doesn't happen as written: rolls never put the kick where the snare belongs, because
  the lens marks the backbeat as an anchor (F6). Locks are still there for everything else.

**What the M2 tests found, and what changed:**

- A melody alone got no reading, since the analysis read one beat at a time. Now a bar with at
  most one note at a time is read as a whole: S3's D F A reads Dm.
- S7's G with the lead's F read "G7/D", the D being the stab voicing's lowest note. Now a slash
  bass only comes from a bass lane.
- S7's F over a typed Em7 didn't show as tense, because the reading counts a held melody note as
  part of the chord. Now notes are coloured against the chord you typed where there is one.
- S3's last C♯ stands alone in its bar, so it has no chord under it and no colour until you add one.

Milestones are in the order since the redesign: M4 is clones and scenes, M5 is moves.

| Scenario | Partial test after | Full test after | Steps that wait, and why | Device-only steps |
|---|---|---|---|---|
| S1 Deep house stab loop | M1 (1–2). M2 adds the readings in 2 and the bass reading in 6. M3 adds 3 and 6 | M6 | M5 adds 4–5. 7 needs printing (FR-R1, Core, M6). Step 2 wants Am9 first "because you asked for it": M2 does that, since typed chords count as base chords, with Cmaj7 as the alternative | 7: mocked MIDI output |
| S2 Modern jazz reharmonisation | M5: a 4-bar version (1, 2, 3 short answer, 5, 7, 8 swing and comping) | Not within M0–M6 | It's 8 to 12 bars, and long passages are deferred (F7, D19). Walking bass is Later (FR-T13). The pairing toggle (FR-M7) and "hear with and without" (FR-X4) are Core, so M6. The swing and comping of 8 aren't in the test yet. The detour planner (FR-T6) came in M5, within one loop | None |
| S3 Melody first | M2: the melody entered by hand, the reading from the melody alone, note colours (6) | M6 | Capture and partial quantise (FR-E7, Core), key from a melody (FR-A7, Core), harmonise (FR-T8, Core) and the chord list for one note all come with M6 | 1: mocked MIDI input, or enter the melody by hand |
| S4 Groove-first breakbeat | M3 (1, 3, 4, 7, with one breakbeat lens for the song) | Not within M0–M6 | 2 needs the tension curve (FR-T14, Later). M5 adds 5–6. A lens on rhythm only needs lenses per lane (FR-L8, Core, M6). 8 needs printing (M6) | 8: mocked MIDI output |
| S5 Free jam | M6 (1, 4–5: "keep that" from capture) | Not within M0–M6 | Chord pads are Later (FR-T12). Capture is Core (FR-E8, M6). Following the device clock is Core (FR-S5, M6) | 3–4: mocked MIDI input. 6: mocked MIDI clock |
| S6 Printing a long progression | M6: a 4-bar print | Not within M0–M6 | 12 bars need long passages and fitting with the device's scale (FR-R4, Later) | 3–5: mocked MIDI output and clock. 6 (listening back on the device) is left out |
| S7 Clone and elaborate, scenes | M2 (1, 2, 6 and 7, with one pattern per lane: the lead's F turning G into G7, the F coloured as tense over Em7) | M6 | Clones (FR-P1) and scenes (FR-P2) come with M4. Building against drums is M3. Ghost notes and fills (R5, R11) are M5; colour H23 isn't in the first catalogue (M6). Latin on rhythm needs lenses per lane (FR-L8, Core, M6). 9 needs printing (M6) | 9: mocked MIDI output |
| S8 Changing your mind | M1 (1, and 4 with hand edits). M3 adds 3, and 4 with a drum change | Done (M5) | Step 5 is the problem that clones answer; it needs nothing more | None |
| S9 Old jazz melody | M2 (1, 4 with the chord typed, 5). M3 adds comping in 1, the skeleton in 2 and redo in 5 | Done (M5) | – | None |
| S10 Techno, one chord | M2 (1–2). M3 adds 3 (three hits over eight steps, R3) | M6 | Periodic variation (R11) is M5; offering it as a clone (FR-T10) and "can't do that with notes" (FR-T11) are Core, M6. Step 5 happens on the device and has nothing to test | None |
| S11 Building backward | M5 (3–4, with the chord typed instead of captured) | M6 | Chord capture and keeping a played voicing (FR-E9, FR-E10) are Core, M6 | 1: mocked MIDI input |
| S12 The next evening | M1 (1, reopening the song) | M6 | 2 needs the no-device notice and app/device lanes (FR-S4, FR-L9, Core). 3 needs the to-do list (FR-H3, Core). 4 needs clones (M4) and R11 (M5). 5 needs print state (FR-R3, Core) and the scene grid (M4) | 6: mocked MIDI output |
| S13 Starting over | – | Done (song library, during M1 try-out) | – | None |
| S14 One idea in several places | – | Done (M3b try-out) | – | None |
| S15 A broken beat under house chords | – | Done (D45) | – | None |
| S16 Looking something up while you work | – | Done (D46) | – | None |
| S23 Finding Ideas | – | Done (D70) | – | None |
| S22 Shaping a lane's sound | – | Done (M7 batch 1) | – | None. How it sounds is for your ears |
| S21 A pattern into FL Studio | – | Done (D58, M6) | – | None. Dropping into FL itself is for someone with FL |
| S20 The OP-XY comes and goes | – | Done (D56, M6) | – | All: the pretend OP-XY, unplugged and plugged in, and a remembered permission |
| S19 Drums that land on the right sounds | – | Done (D54, M6) | – | All: the pretend OP-XY sending a key |
| S18 Recording a lane into the OP-XY | – | Done (D53, M6) | – | All: the pretend OP-XY. Whether the real one records it well is for your ears |
| S17 Recording into the OP-XY in sync | – | Done (D50, M6) | – | All: a pretend OP-XY that records every message with its time, and sends Start and Stop. Listening back on the real one is left out |

**The device in tests.** The tests run in Firefox with no OP-XY. Steps that send to the device use
a mocked MIDI output: the test replaces `navigator.requestMIDIAccess` with a fake that records every
message, and checks the notes, channels and timing. Steps that play into the app (capture, the
device clock) use a mocked MIDI input that sends notes or clock. Steps that need ears on the real
device are left out; the screenshot of the step before still shows what the app looked like.
