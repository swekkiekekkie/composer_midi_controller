# Fact-check of the app's house content

> A second agent checked what the app offers against the three reports and the original pages, 2026-12-13. Kept in full. **Applied since** (commit `7c4a910`): all of section A and section B, except B14 (marked acceptable), and the errors in section C are corrected in the reports themselves. So this describes the content as it was *before* that commit. Early stabs (A1) were fixed in the code: a step marked `n` plays the next chord.

Checked 2026-12-13: house.ts, the parts of others.ts it takes, compose.ts, against drums.md, harmony.md, subgenres.md and the original pages. Steps are 0-15 throughout.

Method: every string compared with the reports by script; every hint checked against parsed onsets; source pictures re-measured by me (listed at the end). The lens code was run in a copy to see what notes the app really writes. I read pictures and text; I did not listen to any record.

## A. Must fix: wrong, or will sound wrong

**A1. chords `electric-piano`, `long-and-short`, `two-bar-push`, `push-end`, `two-bar-answer`: the early stab plays the OLD chord. (code, ideas/chords.ts `applyRhythm`)**
- On the records the early stab is the NEXT chord: Attack on The Sound Is Yours ("goes back to D# minor early"), Checkmate ("switching to the next chord before the one of the next bar"), Turn Off the Lights, and the Atmosphere picture. In the app a hit takes the chord of the span it starts in.
- Simulated with Am7 | Dm7, one bar each. `electric-piano` writes three Am7 blocks (steps 0, 8, 14) and the last holds 16 steps: **Dm7 is never played**, and Am7 sounds against a D bass for almost all of bar 2. `long-and-short` holds Am7 three steps from step 15, so two steps into the Dm7 bar. In the source, electric-piano is three different chords (Am7 0-6, Em7 8-12, Dm7 from 14).
- Fix: mark the early hit in the data (a new letter such as `n`, "takes the next chord", or a list of steps) and let `applyRhythm` look up the chord after the coming change for it. It must be per hit, not a general rule for late steps: in `threes`, `anthem`, `conversation` and `two-bar-piano` the last stab belongs to the current chord. The early hits are:
  - `electric-piano`: bar 1 step 14
  - `long-and-short`: bar 1 step 15
  - `two-bar-push`: step 15 of both bars
  - `push-end`: step 14
  - `two-bar-answer`: bar 2 step 15 only
- If the code isn't changed, the data must be:
  - `electric-piano`: bars `['x-----..x-----..']`, hint `Two long chords a bar, with a gap after each.`, evidence `'derived'`
  - `long-and-short`: bars `['x-..x-...xx.x.xx', 'x-..x-..x-..x.x.']`, hint `Longer stabs, then a burst at the end of the first bar.`, evidence `'derived'`
  - `push-end` hint `Two early stabs, two in the middle, and one half a beat before the next bar.`
  - `two-bar-push` name `Sparse, two bars`, hint `Few stabs, the last one a 16th before the bar line. On the record that one already plays the next chord.`

**A2. bass `never-on-kick`: wrong notes for "Checkmate", tagged sourced.**
- The picture (Attack, Chandler part 2) has C3 G2 C3 . C3 G2 C3 . C3 G2: root, the 5th BELOW, the SAME root. There is no octave. The app's `R5O` climbs to the octave, a different riff. The report says "C G C", which was misread as rising.
- Also, the record keeps C and G under both chords (a pedal); the app follows each chord's root.
- bars -> `['.R5R.R5R.R5.....']`
- hint -> `Runs of root and 5th that never touch a kick. On the record the 5th is below the root, and the notes stay the same when the chord changes.`
- evidence -> `'derived'` (the app plays the 5th above and follows the chords). Keep `heard`.

**A3. vamp `sliding-two-fives` (others.ts): the hint is false.**
- Says "the same pair a semitone lower, twice". Chord roots are B-E, A#-D#, G#-C#. B to A# is a semitone, A# to G# is a WHOLE TONE. harmony.md has the same mistake ("descending by a semitone: in A, in G#, in F#"; G# to F# is a whole tone). "Its dominant" is also wrong: E7 is not the dominant of Bm, they are the 2 and 5 of A major.
- The chords in the data are right and match the picture. Keep them and `derived` (it is the first six chords of a longer loop).
- hint -> `Three two–fives: the second a semitone lower, the third a whole tone below that. None goes to its major home.`

**A4. chords `charleston`, `reverse-charleston`, as they appear in jazzy house: the hints describe the undoubled rhythm.**
- `x--x----x--x----` hits beats 1 and 3 and the 16th before beats 2 and 4. The hint says "On beat 1 and just before beat 3, then silence". `.x..x---.x..x---` hits just after 1 and 3, and ON beats 2 and 4. The hint says "Just after beat 1, then on beat 3".
- Let the take carry its own hint, or look it up by id in `adapted`:
  - charleston -> `On beats 1 and 3, each with a second chord just before the next beat. Jazz’s rhythm at twice the speed; no house record is known to use it.`
  - reverse-charleston -> `Just after beats 1 and 3, then on 2 and 4. Jazz’s rhythm at twice the speed; no house record is known to use it.`
  - ride `swing` -> `The jazz ride at twice the speed: every 8th, and an extra one just before each beat.`
- In others.ts, "then silence" is false even in jazz, because the string holds the second chord to the end of the bar. Hint -> `On beat 1, then one just before beat 3 that rings on.`

**A5. compose.ts `adapted()`: raises the evidence.** It sets `evidence: 'derived'` on everything, so the JAZZ_OLD ride, tagged `mine`, is shown in jazzy house as `derived`.
- -> `evidence: r.evidence === 'mine' ? 'mine' : 'derived'`
- (The jazz ride itself could be `sourced`: Native Instruments gives quarters plus the last triplet of alternate beats, as in `x...x.x.x...x.x.`.)

**A6. groove `jersey-90s`: the hint is false, and the tag is too strong.**
- "Quiet hats that never fall in the same place twice": bar 1 hats are on 9, 13 and bar 2 on 1, 5, 11, 13. Step 13 is in both bars.
- The strings match the picture, but the source's last clap of bar 2 comes about 0.7 of a 16th early (the article calls that "the characteristic 'jack'"), and the second clap is left out.
- hint -> `Quiet hats that change from bar to bar, and an extra kick before beat 3 of the second bar.`
- evidence -> `'derived'`

**A7. vamp `bright-nine`: tagged sourced, but no source has it.**
- harmony.md says the corpus "holds some i9 - IV13 loops". I listed all 48 files. IV13 occurs in two, both FOUR-chord loops: Im9-IV13-bVIm7-Vm7 and Im9-IV13-bVIm9-bII9. There is no two-chord i9-IV13 loop.
- evidence -> `'derived'`. The chords are musically fine.

**A8. bass `skippy`: "Light notes after the beat" is wrong.** Onsets are 1, 4, 7, 10, 14 (and 13 in bar 2). Step 4 is ON beat 2, and 7 is just BEFORE beat 3. The string matches the MusicRadar picture exactly.
- hint -> `Light roots and 5ths that fall around the beats and land only on beat 2. Two bars long.`
- heard -> `Frankie Knuckles, “The Whistle Song” (EK 12" mix)`. The article says it analyses that mix, which has different instruments from the album version.

**A9. garage house `about`: "Not UK garage, which is faster and drops kicks" is wrong as a general statement.** 4x4 and speed garage are UK garage with a kick on every beat (both reports, Wikipedia). Only 2-step drops kicks. It also contradicts the lens's own feel text ("UK garage with a straight kick").
- -> `Not UK garage, which is faster and often drops kicks.`

**A10. bass `eighths`: "Your Love" credit is only true of the chorus.** Attack: it "starts with a repeating (ostinato) pattern and then for the chorus switches to 8th-note pulses tracking the root". You would check the famous opening riff and hear something else.
- heard -> `Frankie Knuckles and Jamie Principle, “Your Love” (the chorus)`

**A11. groove `bumping`: hats altered but tagged sourced, and it has no clap.**
- Closed hat `ggxgggxgggxgggxg` plays ghosts (velocity 45) where the source has full hits at about 88-92 of 127, against 100 for the offbeats ("small velocity changes"). The toms are left out. The backbeat is a snare, so "splits its last clap" names a sound that isn't there. The example swings lightly (about 54%).
- closedHat -> `['xxXxxxXxxxXxxxXx']`
- hint -> `Every 16th on the hat, open hats just off the beat, and a second bar that splits its last snare.`
- evidence -> `'derived'` (no toms)

**A12. bass `long-beats`: sourced, but half of it is missing and the hint is false.**
- The record (Turn Off the Lights) has this in bar 1 and NOTHING in bar 2 of the picture. Looped every bar it becomes a constant line. "Leaves the gaps to the chords": the string fills all 16 steps, so there are no gaps.
- bars -> `['R---R---R---R-R-', '']`, hint -> `Long roots on every beat, then a bar of rest for the chords to answer.` Keep `sourced`.
- If one bar is wanted: evidence `'derived'`, hint `Long roots on every beat, so the chords can answer between them.`

**A13. groove `ride-on-top`: "The same, with a jazz ride" is not the same.** It drops the quiet snares and swaps the open hat for a closed one. The ride pattern is unsourced for house: drums.md says "I found no source ... Do not encode one as 'correct'".
- hint -> `The basics with a loose rim, a closed hat instead of the open one, and a jazz ride as colour. The kick still keeps the time.`
- evidence -> `'mine'`

## B. Should fix: imprecise or misleading

- **B1. row closedHat `sixteenths`**: accents on the beats (`XxxxXxxxXxxxXxxx`). Both Attack grids that accent a 16th hat accent the OFFBEATS (80s Chicago bar 2, Bumpin'). -> bars `['xxXxxxXxxxXxxxXx']`, hint `Steady, a little louder between the beats.`, evidence `'sourced'`. If you keep the current string: evidence `'mine'`.
- **B2. chords `after-beat`**: the name "Just after the beat" fits only step 1; step 4 is on beat 2, 7 and 10 are elsewhere. -> name `Threes, a 16th late`. The hint is right.
- **B3. chords `threes-late`**: "from just after beat 1" is step 2, half a beat after. -> name `Threes, half a beat late`, hint `A chord every three 16ths, starting halfway between beats 1 and 2. Short and even.`
- **B4. chords `two-bar-stabs`**: "on the beat in the second". Bar 2 hits are 0, 2, 4, 6, 7, 10, 13; only two are on a beat. -> `The first bar starts late; the second starts on the beat and is busier.`
- **B5. chords `one-chord`**: "Pairs" - they are five separate stabs (2, 5, 8, 10, 13), one on beat 3. -> `Five stabs a bar, only one of them on a beat. Good when the chord hardly changes.`
- **B6. bass `two-and-four`**: the record stays on ONE note under all chords, and the author is unsure which. The app follows the roots. -> hint `Pairs of notes starting under the clap, leaving beats 1 and 3 to the kick. On the record the note never changes.`, evidence `'derived'`.
- **B7. bass `root-octave`**: the last O (step 15) is, on the record, the octave of the chord coming next (D#), not of the chord sounding (G#m7). Right with one chord a bar, wrong with two. Mark it like the hits in A1, or leave it. (`two-bar-walk` has the same thing in bar 2, step 7: the root of the chord that enters on step 8.)
- **B8. vamp `slide-ninths`**: on the record the third chord enters on step 7, not 8. With `two-bar-stabs` the stab on 7 therefore plays the wrong chord. -> `[['1','m9',4],['4','m9',1.75],['5','m9',2.25]]`, and then `sourced` is right.
- **B9. groove `jersey`**: "runs between the beats", but the rim also hits beat 4 (step 12). -> `A busy rim, mostly between the beats. Turn up the swing to hear it shuffle.`
- **B10. groove `broken-kick`**: the source's bar 1 has two extra quiet shakers, on 9 and 10. -> shaker `['...x.....ggx....', '...x.......x....']`. Hint -> `After beat 1 the kick leaves the beat. This is no longer four on the floor: it leans towards 2-step.`
- **B11. groove `nineties`**: positions right. Snare 2 is at about 125 of 127 in the grid, not a ghost (the source softens its attack instead). -> evidence `'derived'`.
- **B12. jazzy house `about`**: "With jazz drums it would be broken beat" is too absolute. Nu jazz is the other common answer, and the source only says replacing the kick was one root of broken beat. -> `If jazz drumming took over from that kick, it would be closer to broken beat or nu jazz.` The same wording is in the compose.ts comment.
- **B13. jazzy house feel text**: "Usually around 120 to 124 bpm" rests on one tutorial at 123. -> `One tutorial puts it at 123 bpm, in the middle of house. It swings its 16ths like house, not its 8ths like jazz.`
- **B14. vamp `semitone-home`**: the chords are right as the article names them. The picture's second chord is b7, root, 9, 11 with NO 3rd, so it sounds suspended; `m11` adds the minor 3rd. Every change is also an 8th early. Acceptable.
- **B15. vamp `strings`**: "the minor fifth" reads as an interval. -> `Minor, a warm major, and the minor chord on the fifth.`
- **B16. row rim `crossing`**: "Mostly every three 16ths" holds for 7, 10, 13 only. -> `Three of the four hits are three 16ths apart, so it pulls against the beat.`
- **B17. `heard` labels that make a record hard to find:**
  - `push-end` -> `RiskSoundSystem, “The Sound Is Yours” (Kerri Chandler remix)` (artist is missing; confirmed by RA and Vinyl Exchange)
  - `threes`, `root-octave` -> `Kerri Chandler, “Track 1 (The Way It Goes)”`. Mixmag: "Track 1" is on the 1993 Atmosphere EP; "The Way It Goes" is the 2016 vocal version.
  - `two-bar-walk`, `slide-down` -> `Kerri Chandler, “Come Home” (Kerri’s Mmmh Mix)`
  - `long-beats`, `two-bar-answer` -> `Kerri Chandler, “Turn Off the Lights (Who’s Afraid of the Dark)”`
  - `two-major` -> `Frankie Knuckles, “The Whistle Song”` is fine (chords: two sources).

## C. Errors in the reports themselves
- harmony.md 2.4, Rain: "descending by a semitone" (see A3).
- harmony.md BL3: doesn't say the G is below the C (see A2).
- harmony.md 2.4 and F2: "some i9 - IV13 loops" (see A7).
- harmony.md 2.1, "rate not given" for Black Box and Can You Feel It: the Hooktheory pages give i7-iv7 four times and i-VI-VII twice, each "across 32 beats of melody". If that covers the whole section, cycles are 8 and 16 beats, which fits the app's rates. `two-minor` as `sourced` and `minor-climb` as `derived` are fine.

## D. Checked and right

**Re-measured from the original pictures.** The Chandler pictures I downloaded again from attackmagazine.com (Checkmate compared byte for byte with the earlier copy: identical); the other pictures are the copies the earlier agent had saved.
- Way It Goes, Sound Is Yours, Atmosphere, Harder Gets Higher, Keep Me Inside, Come Home (part 1); Checkmate, Turn Off the Lights, Rain, Mommy What's a Record (part 2)
- Raw Cuts #3, Pianos of Gold (parallel chords); Where Is Love?; Move Your Body; To Be In Love (MAW); Attack's Rhodes loop and call-and-response stab; the EDMProd bass; MusicRadar's m9 stab and Cm9-Am9-Abm9
- MusicRadar Whistle Song: bass and chords
- Drum grids: 80s Chicago, 21st-century Chicago, 90s house, 90s Jersey, Jersey garage, stripped, dusted, rolling, soulful deep, bumpin', garage shuffle, jazzy (kick, clap, rim and snare)
- MusicRadar's two-bar piano: rebuilt from its written steps; matches

**All step positions in house.ts match their source** except where listed above. Differences that are only notation: ghosts written as `g`, and shaker `Xg` for a loud/soft alternation.

Grooves right as they are: core, skipping-hat, chicago, chicago-new, stripped, dusted, rolling, shaker-tambourine, church, rim-and-ghosts. Rows right: all except B1 and B16. Fills: all five right, positions and tags.

Chord rhythms right: threes, offbeat (`derived` is honest: only weak sources), conversation, anthem, two-bar-piano, held, held-pickups. Two-bar-answer is right as a rhythm.

Bass right: offbeat-bass, threes-bass, octaves, roots-two-bars, sparse-bass (first two bars of a four-bar line), two-bar-walk, organ.

Vamps right: two-minor, three-in-a-bar (1.75 / 1.25 / 1 beats fits the riff exactly), minor-climb, two-major, slide-down, slide-outside, two-down, bright-fourth, slow-two, lift, round-trip, two-five-one, two-five-one-minor. Degrees are read from the major scale (`6` = 9 semitones, `7` = 11), so `slide-outside` and `sliding-two-fives` come out right.

**Swing** (50 + 25 x amount): Chicago 52.5, Looser 57.5, Deep and Slower 57.5, Garage 61, Quick 62.5, Soulful 57, Jazzy 59. All are inside the reports' ranges. **Tempos** are inside too. "Quick and upbeat" at 128 is the report's own inference, not a sourced style.

## E. Not checked or not checkable
- Nothing was listened to. "Right" means it matches a published transcription, which may itself be wrong. A reader under Chandler part 1 calls that article "incredibly inaccurate", and its chord names do contain mistakes. The pictures are consistent.
- Nearly all record patterns come from one magazine and one artist. They show what Chandler did, not what "garage" or "soulful" is.
- Move Your Body's rhythm rests on one sponsored tutorial (the chords have two sources). Can You Feel It, Everybody Everybody, Finally and You Don't Know Me rest on user-made Hooktheory pages.
- I reopened Hooktheory only for Black Box and Mr. Fingers. Amped was checked from the saved page. The weak vendor pages behind `organ`, `round-trip` and `offbeat` were not reopened.
- Jazzy house: the hat, tambourine and cowbell pictures were not re-measured (the app doesn't use them).
- No source was found for Rose Rouge's actual ride pattern.
