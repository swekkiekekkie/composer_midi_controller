# Jazz melody

> Research report, 2026-12-13, kept in full. Written by one research agent.
> Checked by a second agent on 2026-12-13. Changes are marked *(corrected)* or *(added by the check)*: see
> [check-rhythm-melody-styles.md](check-rhythm-melody-styles.md).
> Nobody has listened to the records or to the examples. The styles are in [styles.md](styles.md). Harmony,
> comping, bass and drums belong to the other jazz reports.

## How to read it

- **[S]** a page I read says it. **[S-x]** only seen in a search extract. **[I]** worked out, with the reasoning. **[M]** general knowledge, no source.
- **[D]** is extra: **I counted it myself** in the Weimar Jazz Database (WJD). Section 2 says how. *(corrected)* A second agent has recounted the important ones with a script of its own, and the numbers hold. What some of them *mean* is corrected below.
- Source rank: **T** transcription or analysis of a real record · **L** lesson · **C** corpus or academic study · **W** weak.
- Swung 8ths are written on even steps (0, 2, 4…). The app's swing setting moves the late ones. One bar of 4/4 is steps 0–15.
- Numbers for chord notes count from the chord's root: 1, b3, 3, 5, b7, 7, and the colours 9, 11, 13 (with b or #).

---

## 1. The short version

A jazz line isn't a scale played up and down. It's a few **target notes** that belong to the chords, joined by small detours. The detours come from a short list: a step between two notes, a step out and back, a note from a half step below, or one note on each side of the target (an **enclosure**). The rhythm does as much as the notes: phrases can start anywhere in the bar and rarely start on beat 1 *(corrected, was "usually start between the beats")*, they're about two bars long, and then there's silence.

Four things the numbers say that lessons often don't:

1. **"Chord notes on the beats" is a lean, not a law.** In bebop and hard bop about 54–56% of the notes on a beat belong to the chord, against about 48–50% of all the other notes. A random chord from the same tune would already give about 43%. A program that puts a chord note on every beat is stricter than any player. That's a safe way to start, and a stiff way to stay.
2. **Enclosures are common but not everywhere:** roughly 8 in every 100 three-note groups in bebop, hard bop and cool, fewer in early jazz.
3. **The "bebop scale" is rarer than the teaching suggests.** Its extra note is real, and it does mostly avoid the beat. But from the root down to the b7 of a dominant chord, bebop players went straight there three times out of four. (When the root was on a beat and the run went on to the 5th, they used the extra note 9 times in 25. That's where the rule is meant to apply *(added by the check)*.)
4. **A jazz tune and a jazz solo are different things.** A solo rarely repeats itself. A tune repeats one short rhythm and changes its notes a little. For a loop of 4 bars, the tune is the better model.

---

## 2. What real players do: the numbers

### Where they come from

The WJD has 456 transcribed solos by 78 players, 1925–2009, about 200,000 notes, with beats, chords, phrases and styles marked by hand. [S] C, https://jazzomat.hfm-weimar.de and the open-access book *Inside the Jazzomat*, https://schott-campus.com/jazzomat/

**My count [D]:** the 435 solos in 4/4, leaving out 5 free-jazz ones and other metres (189,892 notes). Columns by the database's own style labels.

How I counted, so it can be redone: "on a beat" is the first slot of a beat in the database's grid. Phrases are the hand-marked ones. An enclosure is three notes in one phrase where the first two lie on opposite sides of the third, each at most 2 semitones away. (Frieler allows up to 4, so his shares differ.) The random row swaps each note's chord for one drawn from elsewhere in the same solo.

Limits, all of them real:

- The chords are the tune's chord symbols. Players and pianists change them on the spot, so "not in the chord" is partly "in a chord nobody wrote down".
- Positions were rounded to a grid by an algorithm. Players who lie behind the beat blur the difference between on and off.
- Almost all wind instruments, with a little guitar, vibes and piano. Single-line solos only, no tunes ("heads"). "Fusion" is 18 solos, mostly 1990s saxophone, not 1970s jazz-funk.
- Notes inside one solo aren't independent, and a few long solos weigh a lot. I report differences between styles only where they're large.
- "Chord note" means 1, 3, 5, 7 (or 6 in a 6 chord; just 1, 3, 5 where the symbol is a triad).

### Per style

| [D] | Early (32 solos) | Swing (66) | Bebop (55) | Cool (54) | Hard bop (75) | Post-bop (135) | Fusion (18) |
|---|---|---|---|---|---|---|---|
| Phrase, notes: median (middle half) | 12 (8–17) | 14 (9–21) | 16 (10–26) | 13 (7–23) | 13 (8–23) | 14 (7–27) | 11 (6–22) |
| Phrase, beats: median (middle half) | 7.4 (5–12) | 6.6 (4–11) | 7.6 (5–13) | 7.5 (4–14) | 6.7 (4–12) | 7.3 (4–14) | 5.2 (3–8) |
| Rest after a phrase, beats (median) | 1.2 | 1.6 | 1.8 | 2.2 | 2.0 | 2.0 | 1.3 |
| Phrase starts exactly on a beat | 45% | 32% | 29% | 33% | 33% | 37% | 37% |
| Chord note, when on a beat | 60% | 54% | 54% | 57% | 56% | 48% | 49% |
| Same notes against a random chord of the solo | 43% | 43% | 43% | 44% | 43% | 39% | 47% |
| Chord note, all notes | 58% | 52% | 50% | 54% | 52% | 46% | 48% |
| Last note of a phrase is a chord note | 67% | 68% | 65% | 70% | 68% | 56% | 59% |
| Moves of 1–2 semitones | 46% | 52% | 61% | 58% | 58% | 56% | 55% |
| Moves of 3–4 semitones | 30% | 29% | 25% | 27% | 27% | 26% | 23% |
| Moves of 5 or more | 15% | 15% | 11% | 11% | 11% | 13% | 14% |
| Gap to the next note is about a quarter beat or less | 18% | 35% | 35% | 22% | 31% | 34% | 62% |
| Enclosures per 100 three-note groups | 4.6 | 6.7 | 8.4 | 7.5 | 8.2 | 7.4 | 5.9 |
| Two perfect 4ths in a row in one direction, per 1,000 | 0 | 1.6 | 0.1 | 0.8 | 1.4 | 2.7 | 2.6 |
| Six notes in a row that fit one pentatonic scale | 8% | 7% | 4% | 7% | 5% | 7% | 13% |
| Phrases wider than two octaves | 1% | 5% | 3% | 3% | 4% | 13% | 12% |

("Wider than two octaves" means 24 semitones or more.)

### What to take from it

- **Two bars, then breathe.** The middle phrase is about 7 beats with about 2 beats of rest. The spread is wide: a quarter of the phrases are under 4 beats and a quarter over 13. [D] Phrase length also differs by player more than by label: cool players Konitz and Marsh have a median of 24 notes, Desmond 12. [S] C, *Inside the Jazzomat*, "West Coast lyricists", Table 1.
- **Start anywhere, seldom on beat 1.** *(corrected, was "Start between the beats")* About two phrases in three start off the beat, but **so does any other note**: 68% of all notes are off the beat, because most beats hold more than one note. Counting only beats and the "ands", starts are split about evenly (53% on the beat), like all notes (51%). So there's no general preference for starting off the beat. What's real: no single spot gets more than about 11% of the starts, beat 1 itself gets 10%, and **Parker** does lean, with 81% of his starts off the beat against 74% of his notes, and only 2.7% on beat 1. Bebop as a whole leans slightly (71 against 68). [D] Saxophonist Charles McPherson says the same: many players start and end on "another big beat", Parker could start on "one of the micros, one of the little small beats". [S] L, https://ethaniverson.com/charles-mcpherson-and-steve-coleman-on-charlie-parker/
- **Endings are spread out.** Beat 1 is the most common place (13%), then 3 (10%), 2+ (10%) and 4+ (10%). The last note is most often the chord's root (23%) or 5th (17%), not its 3rd (9% for a major 3rd, 8% for a minor one). [D] Teaching that says "land on the 3rd" describes where a line passes a chord change, not where phrases end. [I]
- **Chord changes are outlined later than lessons say.** When a chord changes, the note on that beat is a 3rd 14% of the time, a root 16%, a 5th 15%, a 7th 9%. In 46% it's no chord note at all. Over a whole bar with one chord and at least 6 notes, the 3rd turns up in 76% of the bebop cases and 82% of Parker's. [D] So "let the 3rd be heard somewhere in the bar" is closer to practice than "put the 3rd on beat 1". *(added by the check)* For scale: in a bar with that many notes, the 3rd of a *random* chord from the same solo turns up in 55%. Recounted with slightly different rules: bebop 72%, Parker 81%, all styles 66%. So the 3rd is favoured, not guaranteed.
- **Parker's on-beat notes** belong to the chord 57% of the time, and 70% when an enclosure leads to them. [D]
- **The beat lean is clearest in plain 8th-note runs** of at least 6 notes. Bebop: 54% on the beat against 42% off it. Hard bop: 60 against 46. Swing players show no difference (54 and 54). [D]
- **Independent check.** Järvinen (1995, 18 bebop solos on one chord scheme) found that position in the bar was used to stress or hide notes by their function. [S-x] C. Tammik's master's thesis on 242 WJD solos concluded that the tonic chord's notes gather on strong positions. [S, abstract, in Finnish] C, https://jyx.jyu.fi/handle/123456789/69459 is Järvinen's, the thesis file is https://jyx.jyu.fi/bitstreams/1e96de8d-37ce-4126-9351-a2b45e27f7ab/download . Both agree in direction. Neither gives a percentage I could compare.

### Published counts of the building blocks

Klaus Frieler split every phrase in the WJD into small pieces. [S] C, "Constructing Jazz Lines", in *Jazzforschung heute* (2019), https://db-thueringen.de/servlets/MCRFileNodeServlet/dbt_derivate_00063426/Jazzforschung_FINAL_Gesamt_PDF-A1b.pdf

| Piece | Share |
|---|---|
| Run of scale steps | 20.8% |
| One-interval link between other pieces | 20.6% |
| Something that fits no category | 18.5% |
| Approach (enclosure, or a step out and past) | 9.8% |
| Run of half steps | 9.2% |
| Broken chord in 3rds | 8.2% |
| Broken chord with wider gaps | 6.3% |
| Trill-like back-and-forth | 5.2% |
| Repeated note | 1.5% |

- Pieces are short, 2.5 intervals on average. **So a jazz line changes its way of moving every two or three notes.** This may be the most useful single fact for a program. The wording is mine, the number his.
- Broken chords: 62% have three notes, 33% four, only 5% more. The four-note ones tend to start on the 3rd or 7th.
- Approaches: 54% aim at 1, 3 or 5, and 73% at a chord note if 6 and 7 count too.
- The two most common shapes end on the target from below: a minor 3rd down then a half step up (17%) and **a whole step down then a half step up (13%)**. The second is the truly jazzy one. Against European folk songs, the first is about 100 times as common as the second there, and about equally common in jazz. The second mostly aims at the major 3rd.
- Solos consist of 46% short licks and 32% long lines by count, where a line averages 19 notes and a lick 8.

**Repetition inside solos.** About a quarter of the musical ideas refer back to an earlier one, in chains of 2 to 3. That varies by player, not by style. [S-x] C, Frieler et al. 2016, "Midlevel analysis of monophonic jazz solos". My own count over all solos gives the same overall share, 24%. It runs from 17% in bebop to 27% in post-bop, so on the larger set there's a mild style difference. [D] (I read the `#` in the database's labels as "refers back". The matching total supports that, but I didn't find it spelled out.)

**Formulas.** Thomas Owens listed about 100 formulas that Charlie Parker reused. [S-x] C. One of the most used is a three-note half-step slide, 6–b6–5 of the key (G–Gb–F in Bb). [S] C, Martin 2018, ¶4.24, https://mtosmt.org/issues/mto.18.24.2/mto.18.24.2.martin.php . Researchers disagree on what the list tells us: two of them find that cataloguing formulas says little about why a solo is good. [S] C, Martin 2012, ¶22, https://www.mtosmt.org/issues/mto.12.18.3/mto.12.18.3.martin.php . I couldn't open Owens' own work, so there's no list of it here.

---

## 3. The building blocks

Names first, then when it applies, then what can go wrong. All examples are in C.

| Block | Plain definition | Example | Support |
|---|---|---|---|
| **Guide tone** | The 3rd or 7th of a chord. They say whether it's major or minor, and they move least between chords | Dm7–G7–Cmaj7: F–F–E, or C–B–B | [S-x] L, [Premier Guitar](https://www.premierguitar.com/lessons/jazz/all-about-guide-tones) and others |
| **Passing tone** | A step that fills the gap between two steady notes, going the same way | E **F** G | [S] L, [Open Music Theory 1e](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_1e_(Wharton_and_Shaffer_Eds)/02%3A_Voice-Leading_and_Model_Composition/2.18%3A_Strict_Four-Voice_Composition_-_Embellishing_Tones) ("OMT") |
| **Neighbour tone** | A step away and back to the same note | E **F** E, E **D#** E | [S] OMT |
| **Approach note** | One note a step from the target, leading into it | **D#** E | [S] L, https://antonjazz.com/approaches-enclosures |
| **Enclosure** | A note on each side of the target, then the target | **F D#** E | [S] L, https://www.jazzadvice.com/lessons/how-to-effectively-use-enclosure/ |
| **Anticipation** | The next chord's note, early. In jazz it's usually tied over and not played again. OMT calls that second form *syncopation* | B played on 4+ of G7's bar, held into Cmaj7 | [S] OMT |
| **Suspension** | A note of the old chord that hangs over and then steps down | C over G7, then B | [S] OMT |
| **Broken chord from the 3rd** | 3, 5, 7, 9 upward. Sounds fuller than from the root, because it leaves the root to the bass | F A C E over Dm7 | [D] below |
| **Added half step** | A chromatic note that makes a run one note longer, so it lands where you want | G **F#** F over G7 | [S] L, Harris rules below |

**From below by half step, from above by scale step.** A half step from below works almost everywhere. From above, the scale's own note is the safer choice, because a chromatic note from above is heard as another chord. [S] L, antonjazz. Frieler's counts agree for the most common chromatic enclosure (above by scale, below by half step). [S] C.

**Broken chords.** Of the four-note ones going up in 3rds, 39% start on the 3rd in bebop, 19% on the root, 15% on the 7th, 8% on the 5th. [D] But there are only about 12 per 1,000 groups, so it's a colour and not the texture.

**Notes outside the chord need a way out.** In bebop, hard bop and cool about a third pass through by step, about a tenth go out and back, and nearly a quarter are jumped to and left by step. That leaves 13–15% jumped to *and* jumped from, rising to 19% in post-bop. [D] Rule of thumb: an outside note should be left by step. [I]

### The "bebop scale"

- **What it says:** add one half step to a 7-note scale, so that chord notes keep landing on the beat in a run of 8ths. The dominant form has both b7 and 7, the major form has 5, #5, 6. The name is David Baker's. [S] W/L, https://en.wikipedia.org/wiki/Bebop_scale
- **Barry Harris** taught the same practice as *rules for where to add half steps*, depending on the note you start from. Going down a dominant scale from 1, 3, 5 or b7: one half step, between 1 and b7. From 2, 4 or 6: none, or two. [S] L, a handout after Harris, https://www.jazzeducationabroad.org/wp-content/uploads/2020/11/Improvisation-Barry-Harris-Extra-Half-Steps-1.pdf (versions differ in their numbering).
- **What players did.** In bebop solos the note between 1 and b7, going down over a dominant chord, fell on a beat only 8% of the time (6 of 72). So the *placement* idea is right. But from 1, players went straight to b7 in 74% of cases and through the 7 in 26%. A quarter of the runs that used it were 8 notes or longer. [D]
- **Where teaching goes wrong.** It's sold as *the* scale of bebop, or as a set of notes to pick from. It only means something as a **descending or ascending run with the right start**. Started off the beat, the same scale puts every wrong note on it. [I, arithmetic] Ethan Iverson, in conversation, says of Parker that he's "not playing the changes", and McPherson that chords "don't tell you what's the best note for the moment". [S] L, link above.
- For the app: offer **"add a half step so it lands"**, not a scale. [I]

### Blue notes and pentatonics

- The usual "blues scale" is the minor pentatonic plus b5: C Eb F Gb G Bb. Names and contents vary, and real blue notes are *bent* pitches between the keys. [S] W, https://en.wikipedia.org/wiki/Blues_scale . The app can't bend. The common keyboard stand-in is a quick b3 sliding into 3 (a 16th or shorter before it). [M]
- It's used over a whole progression with one tonic, and doesn't follow each chord. [S] W, same page. So it's a *different* method from guide tones. Mixing them phrase by phrase is normal. Mixing them note by note sounds undecided. [I/M]
- In the database's labels only about 1% of the ideas are marked as blues licks (2.4% in hard bop). [D] That counts a label, not blue notes.

---

## 4. From skeleton to line: rules for a program

Each step can stand alone, be undone, and be applied to a selection. Numbers marked [D] are measured defaults. The rest are my design choices [I], built from the sources above.

**Step 0. Skeleton.** One long guide tone per chord. Take the 3rd or 7th **nearest to the previous note**. Only in "down a fifth" chains (Dm7–G7–C) does that mean alternating 3rd and 7th.

**Step 1. Second target.** For chords of a bar or more, add another chord note at the half (step 8). Prefer a 3rd or 4th away. The line now shows the chord and has a direction.

**Step 2. Join the targets.**
- Same note twice: neighbour tone.
- A 3rd apart: the scale step between.
- A step apart: a half step between, if there is one. Otherwise repeat, or a neighbour.
- A 4th or more: a broken chord, or leave it open. Don't fill every gap.

**Step 3. Lead into the important targets.** Before a chord change, replace the last one or two notes with an approach note (half step below) or an enclosure (scale step above, half step below). Default: above first. In the data 62% go above first. [D] Use it on at most one target in three or four.

**Step 4. Rhythm.**
- Take the note off beat 1: begin at step 2, 4, 6, 8 or 10, or with the pickup before the bar. *(corrected: steps 4 and 8, beats 2 and 3, are as usual as the offbeats. Only beat 1 of the bar is worth avoiding as a habit, since the bass and the chord are there)*
- Let one chord arrive early: its first note at step 14 of the bar before, held over.
- Leave at least one gap of a beat inside 2 bars, and 1–2 beats after a phrase. Stop after about 7 beats (4–13 is normal). [D]

**Step 5. Vary how it moves.** As a default, change after about 3 intervals of one kind (scale, half steps, broken chord). Frieler's average piece is 2.5 intervals long [S], C, so longer runs are the exception, not forbidden. After a leap of a 4th or more, go back the other way, usually by step. [M]

**Step 6. Check.**
- Outside notes: left by step? If not, flag, don't forbid.
- Count chord notes on the beats. Below about 45% reads as vague over changing chords, 100% as an exercise. Both limits are my guess. [I]
- The 3rd should appear somewhere in the bar for at least two chords out of three. [D, rounded]
- Long notes matter more than short ones. A held 4th over a major or dominant chord is the one to warn about. [S] L: a phrase ending on the 4th of a dominant says "move me somewhere", https://blog.uvm.edu/tgcleary/?p=2172

**How much of this is real musical thinking?** Players don't work in this order. They recall patterns by ear and hand. The order is a composing method, close to what guide-tone lessons teach. [S-x] L.

### Worked example: **my own, constructed, not from any record**

Dm7 | G7 | Cmaj7 | Cmaj7, one bar each. Meant for 8th swing. Spelling, degrees and lengths checked by script. Not heard.

**Step 0: guide tones** (F, F, E)
`x---------------|x---------------|x---------------|----------------`
F4 = b3 of Dm7. F4 = b7 of G7. E4 = 3 of Cmaj7.

**Step 1: a second chord note**
`x-------x-------|x-------x-------|x---------------|----------------`
F4 (b3), A4 (5) | F4 (b7), D4 (5) | E4 (3)

**Step 2: joined by steps**
`x---x---x---x---|x---x---x---x---|x---------------|----------------`
F4 **G4** A4 **G4** | F4 **E4** D4 **D#4** | E4. Bold: passing notes, the last one by half steps.

**Step 3: an enclosure before the last target**
`x---x---x---x---|x---x---x---x-x-|x---------------|----------------`
F4 G4 A4 G4 | F4 E4 D4 **F4 D#4** | E4

**Step 4: jazz rhythm, same notes**
`..x-x-x-----..x-|x---x-x---..x-x-|x-----..........|................`
F4(2) G4(4) A4(6, held) G4(14) | F4(0) E4(4) D4(6) F4(12) D#4(14) | E4(0)

**Step 4, with an early landing**
`..x-x-x-----..x-|x---x-x---x-x-x-|------..........|................`
As above, but F4(10) D#4(12) **E4(14)**, held into Cmaj7.

### Three lines to compare (also my own)

**A. Bebop line, 17 notes in a row**
`..x-x-x-x-x-x-x-|x-x-x-x-x-x-x-x-|x-x-............|................`
E4 F4 A4 C5 E5 D5 C5 | B4 A4 G4 F#4 F4 D4 F4 D#4 | E4 G4

- Half step into F, then 3-5-7-9 of Dm7. C to B over the bar line is 7 to 3.
- G, F#, F is the added half step, with F# off the beat.
- F, D# is an enclosure of E. It ends on 1+, short.
- Every note on a beat is a chord note. That's deliberately stricter than real playing.

**B. Swing or hard-bop style tune: one rhythm, notes adapted**
`..x-x---..x---..|..x-x---..x---..|..x-x-x---x-x---|x-------........`
F4 A4 F4 | F4 G4 F4 | E4 G4 A4 G4 E4 | C4

- Bars 1 and 2 share a rhythm. The outer note follows the guide tones F, F, E.
- Bar 3 starts the same and then runs on: short, short, long. It ends at home.

**C. Bossa-like: the same note, new chords**
`..x-..x---..x---|..x-..x---..x-x-|----------....x-|x-------........`
E4 E4 E4 | E4 E4 F4 E4 | D4 | E4. Straight 8ths.

- E is the 9 of Dm7, the 13 of G7 and the 3 of Cmaj7. The harmony makes the melody move.

### The same material over house, techno or breakbeat

- Halve every position and length: 8ths become 16ths. Line A becomes `.xxxxxxxxxxxxxxx|xx..............`, with Dm7 and G7 half a bar each and Cmaj7 in bar 2. This is arithmetic. [I]
- It matches what soloists do over funk: in the fusion solos 62% of the gaps between notes are about a quarter beat or less, against 35% in bebop. [D] Herbie Hancock's synthesizer solo on "Chameleon" uses 16th-note phrases with bebop half steps. [S] T/L, https://blog.uvm.edu/tgcleary/2025/01/03/boptosaurus-bop-language-on-a-ii-v-funk-groove/
- Use fewer notes. A 17-note line looped every 2 bars gets tiring. Model B at double speed survives looping better. [I, test by ear]
- Over a one-chord loop, guide-tone movement has nothing to do. Use section 6 instead.

---

## 5. Tunes against solos

**The main difference.** Even Parker "tended to avoid his most characteristic or elaborate improvisational formulas in his composed pieces". [S] C, Martin 2018, ¶5.9. And a tune repeats where a solo moves on.

What makes 4 to 8 bars stick, with a source where I have one:

1. **One short rhythm, heard again almost at once.** Wayne Shorter's ballad "Infant Eyes" keeps a single rhythmic idea throughout: a long note on the first beat after a pickup. The contour meanwhile covers two octaves and has leaps of a 7th and more. [S] T/C, https://mtosmt.org/ojs/index.php/mto/article/view/498/54 (¶42). **The rhythm carries the memory, so the notes are free to be odd.** [I]
2. **Move it with the chords, then change one thing.** In Monk's "Five Spot Blues" a six-note riff moves up a 4th with the chord. Later only its last note changes, and after that it comes back on another beat. [S] T, https://blog.uvm.edu/tgcleary/?p=2172
3. **Space for an answer.** Tunes that begin *after* the chord arrives leave room for the piano. Cleary calls it dialogic phrasing. [S] T, https://blog.uvm.edu/tgcleary/2024/01/12/how-to-write-a-two-bar-blues/
4. **An ending that differs.** AAB: two related phrases and a third that goes somewhere else. [S-x] L, Berklee and OMT blues lessons. Parker also wrote AAA. [S] C, Martin 2018, ¶4.29.
5. **Similar at several sizes.** "So What" is call and answer within one riff, between bars and between sections. Ethan Hein thinks that's a large part of its appeal. [S] T/L, https://ethanhein.com/wp/2020/so-what/

| Style | What carries the tune | Support |
|---|---|---|
| New Orleans / early | A singable lead on one instrument, with others weaving around it. The lead alone is plain | [S] W, [Wikipedia](https://en.wikipedia.org/wiki/Dixieland) |
| Swing | Riffs of 1–2 bars, repeated over changing chords, often answered by another section | Riffs, and brass and reeds answering each other: [S] L, [Carnegie Hall](https://timeline.carnegiehall.org/genres/swing-bands) *(better source)*. The length in bars [M] |
| Bebop | Close to a written-out solo: long, uneven phrases over a known song's chords. Repeating patterns are rare in Parker *outside* his blues tunes | [S] C, Martin 2018, ¶3.1; uneven phrases [S] L, [Carnegie Hall](https://timeline.carnegiehall.org/genres/bebop) |
| Cool | Arranged, balanced, middle register. Often counterpoint | [S] L, [Carnegie Hall](https://timeline.carnegiehall.org/genres/cool-jazz), counterpoint [M] |
| Hard bop | Blues and gospel phrases, less busy than bebop, often with a worked-out bass riff | [S] L, [Carnegie Hall](https://timeline.carnegiehall.org/genres/hard-bop) |
| Soul jazz | "Melodic hooks" over a repeating groove | [S] L, [Carnegie Hall](https://timeline.carnegiehall.org/genres/soul-jazz) |
| Modal | Very little material: a short motif, sometimes shared between bass and horns, moved with the mode | [S] T/L, Hein (one tune) |
| Post-bop | Motifs that keep their rhythm or stretch it. "Pinocchio": the first idea lasts 1 bar, then 2, then 5. "E.S.P." opens on a stack of 4ths | [S] T/C, [Waters](https://theory.esm.rochester.edu/integral/wp-content/uploads/2019/06/INTEGRAL_24_waters.pdf); MTO article above, ¶12 |
| Bossa | Small range, repeated notes whose meaning changes with the chord, sequences | [M]. A thesis on Jobim exists and I couldn't open it |
| Jazz-funk | One or two riffs. The bass line is often the hook. The horn tune is minimal | "Chameleon": a repeating bass line, parts added one at a time, then a tune in unison like hard bop's: [S] L, [Carnegie Hall](https://timeline.carnegiehall.org/genres/jazz-fusion) *(better source)*. In general: [S] W, [Wikipedia](https://en.wikipedia.org/wiki/Jazz-funk) |
| ECM / European | Long notes, air around them, folk-like modes | Space [S] L, [NPR](https://www.npr.org/transcripts/158831752). Rest [M] |
| Hip-hop / neo-soul | Short loops with small changes. Glasper's playing drifts into loops like a beat-maker's | [S-x] L, WBGO. Nothing at note level found |

**A recipe** (Cleary's, shortened [S] L): write a one-bar phrase that outlines the chord and ends on one of its notes. Move it to each new chord. Rest wherever a chord repeats, and in the last bar. Then change a few things: another last note, another beat, a longer version, or the same rhythm with another shape.

---

## 6. What's different in modern melody

- **Wider spacing.** Two 4ths in a row happen in 2.7 of every 1,000 three-note groups in post-bop. In all the bebop solos together I found one. But swing has 1.6 per 1,000, so it isn't simply new. 47% of the post-bop solos contain at least one, against 2% of the bebop solos. One-third of all cases come from a dozen solos. [D] So fourths are a signature and not a normal diet. The app should use them as a motif, not fill bars with them. [I]
- **More range.** 13% of the phrases span two octaves or more, against 3%. [D] That's partly saxophone technique. In a loop, one octave and a half is plenty. [I]
- **A little less loyalty to the chord.** On-beat chord notes fall from 54% to 48%, and endings on chord notes from 65% to 56%. [D] Some of that is the chord symbols saying less. [I] *(added by the check)* The chance level falls too, from about 42% to 39%. Above chance it's 12 points in bebop and 8 or 9 in post-bop, so the difference is smaller than it looks. In fusion it's only 3.
- **Pentatonics.** Six-note groups that fit one pentatonic: 4% in bebop, 7% in post-bop, 13% in fusion. Early jazz had 8%. So it's a return as much as an invention. [D] Many post-bop tunes have minor-pentatonic melodies. [S-x] C, Waters.
- **Stepping outside, the "side-slip".** Play the same shape a half step up, briefly, then come home. There's no agreed definition of "outside". [S] W, https://en.wikipedia.org/wiki/Outside_(jazz) . Dean-Lewis's study of real solos explains why it works best from a minor pentatonic over a Dorian vamp: a half step away, almost every note is wrong, so it sounds *intended*. The blues scale is often simplified to the pentatonic for the trip. [S] C/T, https://openaccess.city.ac.uk/id/eprint/8397/
- **Motif over vamp, odd lengths.** A figure of 3, 5 or 7 eighths repeated over 4/4 starts somewhere else each time. General principle [S] L, OMT on displacement and grouping (link in section 7). How often contemporary composers do it: no source found.
- **More back-reference:** 27% of ideas in post-bop and 32% in fusion refer to an earlier one, bebop 17%. [D]
- Odd metres: rare in the database. Of 456 solos, 8 are marked 3/4 and 5 have another metre. [D] Contemporary practice: [M].

**Example, my own, not from a record:** Dm7 vamp, 2 bars, straight
`x-x-x-x-..x-x-x-|x-..x-x-x-x-....`
D4 G4 C5 A4 | then Eb4 Ab4 Db5 | Bb4 | then D4 G4 C5 A4

- Four 8ths and an 8th rest: 5 eighths, so it starts on 1, then on 3+ (step 10), then on beat 2 of the next bar (step 4).
- The middle one is the same shape a half step up. None of its four notes is in D Dorian. It returns home for the third.
- Three rounds take 30 of the 32 steps. The last 8th is extra rest, which makes the loop close.

---

## 7. Check of M1–M10 in [05-move-sample.md](../../05-move-sample.md)

The melody moves only have a table row each there. The three "full explanations" are H1, H6 and R1, so there's no longer melody text to check. **No example is wrong and no standard term is misused.** Several leave out the condition that makes them work.

| ID | Verdict | What to change |
|---|---|---|
| **M1 Passing tone** | **Right.** E F G is the textbook case [S, OMT] | Say "keeps going the same way", since that's what separates it from M2. "Chromatic" needs care: between E and G it takes F *and* F# to go by half steps only. It also applies between notes a step apart (G **G#** A) |
| **M2 Neighbour tone** | **Right.** E F E, upper or lower [S, OMT] | Add the second choice: scale step or half step. In jazz the lower one is often a half step (E D# E) [S] L, antonjazz, for approaches |
| **M3 Suspension** | **Right** name, example and types (4–3, 9–8, 7–6) [S] W, [Wikipedia](https://en.wikipedia.org/wiki/Nonchord_tone) | The **preparation** is missing: C must be a chord note *before* the change, and it hangs over on a stronger beat, then goes down by step [S, OMT]. Dm7 to G7 gives it free: C is the b7 of Dm7. Example: `x---------------\|----x-----------` C5, then B4. In jazz 9ths and 13ths may stay put, so 9–8 is optional colour there, not a duty [I]. "Most" for lenses is fine for pop and soul, weaker for bebop: no count found |
| **M4 Enclosure** | **Right, and well chosen.** F D# E over C is whole-standard: above by scale, below by half step, aiming at the 3rd. This interval shape is by far the most common chromatic approach in the WJD (13%, second of all approaches), and its favourite target is the major 3rd, in 19% of the cases, with the root close behind [S] C, Frieler *(corrected)*. "Above first" as default is also right: 62% [D] | Add where it goes: the two notes come *before* the target, and the target usually gets the beat (41% on a beat, against 32% of all notes [D]). Not only bebop: hard bop and cool use it as much, swing somewhat less. "Surround" and "double neighbour" are related names. In OMT a double neighbour starts *and* ends on the same note, so E F D E. That isn't quite the same thing |
| **M5 Sequence** | **Right.** Diatonic (also *tonal*) or real [S] W, [Wikipedia](https://en.wikipedia.org/wiki/Sequence_(music)) | Add a third kind, the one jazz tunes use most: **moved to fit each chord** (Monk's riff blues, section 5). And rhythm stays the same, only pitch moves. The name clashes with "sequencer" for a producer: explain once |
| **M6 Inversion** | **Right.** Up a 3rd becomes down a 3rd, by scale or exactly [S] W, [Wikipedia](https://en.wikipedia.org/wiki/Inversion_(music)) | Call it "Upside down" or "Melodic inversion", because *chord* inversion is another thing in the same app. Keep the rhythm, or it isn't recognised [I]. Seen in lists of jazz techniques [S-x], but I found nothing on how often it's used. Don't label it typical jazz |
| **M7 Rhythmic displacement** | **Right** [S] L, [OMT 2e](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/11%3A_Rhythm_and_Meter/11.06%3A_Metrical_Dissonance); a favourite of Monk's, by whole beats too [S] T, Cleary | The original has to be heard first, or it's just another rhythm. In a loop that means: move *one* of the repeats, not all [I]. Two versions: shift once, or repeat a figure of odd length so it shifts by itself (section 6) |
| **M8 Answer phrase** | **Right idea, loose name, wrong main choice.** Established names: *call and response* (two voices or parts) and *antecedent and consequent* or question and answer (one voice) [S] W, [1](https://en.wikipedia.org/wiki/Call_and_response_(music)), [2](https://en.wikipedia.org/wiki/Period_(music)) | "Same or opposite contour" isn't what makes an answer. The **ending** is: question ends open (2, 5, 7 of the key), answer ends closed (usually 1) [S] W for weak then strong ending; the note list is [M]. Make the main choice "how it ends", with "same start, new end" as the default. Confidence B was fair |
| **M9 Skeleton from chords** | **Right content, own name.** The standard term is **guide-tone line** [S-x] L | A guide-tone *line* moves to the nearest 3rd or 7th. "The 3rds" for every chord isn't one: over Dm7–G7–Cmaj7 it gives F–B–E, leaps of a tritone and a 4th or 5th. Fine as a sparse melody, but the smooth one should come first. See the code note below |
| **M10 Contour drawing** | **Nothing to be wrong about.** It's a tool. "Contour" is the normal word. C was right | Contour is worth teaching, but snap to chord notes only on the long or stressed notes. Snapped everywhere it gives broken chords and no line [I] |

**In the app, seen in passing** (`src/engine/ideas/lead.ts`). The hint for "3rd, then 7th" says the line falls by small steps "over chords moving in fourths or fifths". That holds for roots that go **down a 5th / up a 4th** (Dm7 G7 C: F F E). For roots going **up a 5th** (C G7 D7 A7) the same rule gives E F F# G: it *rises*. Suggest "over chords like Dm7 G7 C". *(added by the check)* Checked for every pair of chord types, and right. Correct text for the hint: **"Alternates the two. Where each root falls a fifth (or climbs a fourth), as in Dm7 G7 C, the line stays put or falls by a step."** Two rare exceptions: from the 3rd of a minor chord to the 7th of a maj7 it rises a semitone (Gm7 to Cmaj7: Bb to B), and from the 7th of a maj7 to the 3rd of a minor chord it falls three semitones (Cmaj7 to Fm7: B to Ab). There's also no version that starts on the 7th (C B B), which is the other standard one.

**Missing, and worth adding for jazz** (in this order):
1. Approach note (one note, half step below). Simpler than M4.
2. Early arrival for one melody note (exists for chords as R1).
3. Broken chord from the 3rd.
4. "Add a half step so it lands."
5. Same rhythm, new notes, and shorten or lengthen a motif.
6. Leave out notes, or start later. The cheapest move to make a line sound like jazz.
7. Side-slip (a bar or less).

**One action for a selection.** M1, M2 and M4 are small. The doc already doubts they should be applied note by note. Frieler's result that the kind of movement changes every 2–3 notes supports one "join the targets" action that mixes them. [I]

---

## 8. Well supported, and not

**Safe as a rule**
- Definitions of passing, neighbour, suspension, enclosure, sequence, inversion.
- Guide-tone movement over ii-V-I.
- Phrases about 2 bars, starts spread over the bar and seldom on beat 1, then rest *(corrected)*.
- Approaches mainly aim at chord notes; the half step from below is the idiomatic one.
- Tunes repeat a rhythm, solos repeat little.

**One dataset:** all [D] figures. *(corrected)* Recounted and confirmed: phrase lengths and rests, starts, endings, chord notes on and off the beat, the chance level, enclosures, the bebop-scale figures, 3rds in the bar, back-references. Not recounted: fourths, pentatonics, broken chords, blues labels, the notes outside the chord. Say "in a collection of 435 transcribed solos", not "jazz players". They're solos, mostly on saxophone and trumpet, chosen by researchers.

**One example each:** every named tune in section 5.

**Often got wrong**
- Strong beats *must* have chord notes. It's a lean.
- Bebop scale as a pool of notes.
- Chord-scale thinking for beginners. Berklee's own magazine warns that it comes too early and gives shapeless solos, and recommends chord notes first, then approach notes or scales. [S] L, https://www.berklee.edu/node/2416156
- Fourths = modern. They're rare even there.

**Sources disagree on** whether formula lists explain Parker, what "outside" means, and whether putting chord tones on the beat was Harris's purpose (a second-hand forum report says he denied it [S-x] W).

---

## 9. Teaching

**Order**, from the sources that give one (chord notes first, then approaches, then scales: Berklee [S]; guide tones first over a blues: Andersen [S-x]; easiest enclosure first: on the root or 3rd of each chord, Jazzadvice [S]):

1. Hear one long note per chord that changes as little as possible.
2. Add one more chord note.
3. One note between them.
4. Take away beat 1. Listen to how it starts to lean.
5. Half step from below. Then the enclosure.
6. Repeat the rhythm with other notes: now it's a tune.
7. Only then scales.

**Words needed first:** *beat* and *off the beat* (between the counts) · *chord note* (a note that's in the chord sounding now) · *half step* (the very next key) · *3rd* and *7th* (the two notes that give a chord its character) · *target* (where a line is heading) · *phrase* (what you'd sing in one breath) · *motif* (a short idea you recognise when it returns) · *vamp* (one or two chords going round).

**What to play someone:**
- A tune from almost nothing: Miles Davis, "So What". Sources praise exactly that. [S]
- Enclosures: Charlie Parker, "Kim" (his solo). Jazzadvice names it for this. [S]
- A riff moved and shifted: Thelonious Monk, "Five Spot Blues". [S]

---

## 10. Weak spots

- *(corrected)* **My numbers have been re-run** by a second agent, per note and per solo. Per-solo averages for on and off: bebop 54/49, hard bop 56/51, cool 57/52, swing 54/53, post-bop 46/44.
- **No corpus of tunes** was found. Section 5 rests on analyses of single pieces, many of them famous for being special.
- **Owens' formulas**, Järvinen's full paper, Norgaard's pattern study and Martin's book chapters on Parker's themes: closed or blocked.
- **Bossa, ECM, neo-soul and contemporary melody at note level:** almost nothing that could be opened. These are the biggest gaps for *modern* jazz. Try Rogers on Jobim (USM 2018), Clarkson on hip-hop in contemporary jazz (Bates 2018), Botting on modern composition (Massey), and transcribe two or three tunes.
- **Blue notes:** hard to say anything exact, because they're pitch bends.
- **Nothing was heard.** The examples are correct on paper. Play them.
- Loudness and length inside a line (accents, short last notes) aren't covered. The WJD has loudness data, so it could be.

---

## 11. Sources

| Source | Rank | Used for |
|---|---|---|
| Weimar Jazz Database 2.x, https://jazzomat.hfm-weimar.de (open licence) | C | all [D] |
| Pfleiderer et al., *Inside the Jazzomat* (2017), https://schott-campus.com/jazzomat/ | C/T | corpus, phrase lengths |
| Frieler, "Constructing Jazz Lines" (2019), link in section 2 | C | building blocks, approaches |
| Frieler et al., "Midlevel analysis" (2016) | C, extract | back-reference |
| Martin 2012 and 2018, Music Theory Online | C/T | Parker, formulas, tunes |
| MTO on three Shorter pieces, https://mtosmt.org/ojs/index.php/mto/article/view/498/54 | C/T | "Infant Eyes", "E.S.P." |
| Waters, "Giant Steps and the ic4 Legacy", Intégral 24 | C/T | "Pinocchio" |
| Dean-Lewis, *Playing Outside* (City University, 2001) | C/T | side-slipping |
| Tom Cleary's blog, University of Vermont | T/L | Monk, writing a blues tune, "Chameleon" |
| Ethan Hein on "So What" | T/L | call and answer |
| Iverson with McPherson and Coleman | L | Parker's rhythm |
| Open Music Theory, 1e and 2e on LibreTexts | L | definitions |
| Jazzadvice; antonjazz; Berklee Today; Harris handout; Premier Guitar | L | enclosures, approaches, order of teaching |
| Carnegie Hall Timeline of African American Music | L | tunes per style |
| Wikipedia: bebop scale, blues scale, outside, sequence, inversion, period, call and response, nonchord tone, Dixieland, swing, jazz-funk | W | names only |
