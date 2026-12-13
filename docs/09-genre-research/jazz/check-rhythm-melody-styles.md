# Check of the jazz reports: rhythm section, melody, styles

> A second agent checked [rhythm-section.md](rhythm-section.md), [melody.md](melody.md) and [styles.md](styles.md) on 2026-12-13: all strings and notes by script, the authors' counts from the raw data with new scripts, most sources fetched again, most notation pictures re-read. Errors are corrected in the reports, marked *(corrected)* or *(added by the check)*. [harmony.md](harmony.md) has [its own check](check-harmony.md). Nobody has listened to anything.

**In one sentence:** the patterns, the transcriptions and the arithmetic are very reliable, the counts are right as numbers, and the mistakes are almost all in what a number was said to *mean*.

Steps are 0-15 throughout.

---

## 1. Wrong, and now corrected

Most serious first.

| # | Where | Was | Is |
|---|---|---|---|
| 1 | melody: "start between the beats", in the short version, the take-aways, the rules and "safe as a rule" | Two phrases in three start off the beat, so start off the beat | **Not a preference.** 68% of *all* notes are off the beat, so any randomly chosen note would give that result. On the plain 8th grid, 53% of the starts are *on* a beat (all notes: 51%). What's left: beat 1 gets only 10%, no spot gets more than about 11%, and Parker does lean (81% against 74% of his notes) |
| 2 | rhythm: comping positions | Counted by bar position, with no word about beat 1 being uncertain | The dataset's software often puts beat 1 in the wrong place. Its makers give 0.63 out of 1. Against the first beat 1 listed separately in the dataset, it's right in 48% of 439 tracks. **The main results survive** when only the agreeing tracks are used (section 3). The finer order doesn't |
| 3 | rhythm: "beat 1 is *avoided*", "about half the bars have no chord" | Stated as facts | Beat 1 gets 11% of the chords, more than any other beat. "No chord" is 49%, 38% or 28%, depending on what counts as a chord. Bud Powell plays *on* beats more often than off them |
| 4 | rhythm: "the Charleston is 1% of bars: a way to learn, not a thing players use" | Misleading | True for a bar with exactly those two chords and nothing else. The *spacing* (a beat and a half) is 17% of all neighbouring chords. A transcription study finds the Charleston, in place or shifted, in every Philly Joe Jones passage it analyses |
| 5 | rhythm: walking rule 1, "same chord: go to its 5th half the time" | Applied to every chord | True for major (51%) and dominant (44%). **On minor chords the root comes first** (33%, 5th 28%). That's exactly the one-chord minor loop this app will often have |
| 6 | rhythm: "root-3rd-5th-3rd is what beginners' programs do", "wrong in practice" | Reads as: chord notes are wrong | Only the *order* is rare. 27% of the same bars contain nothing but chord notes, and the bass book the report leans on starts with root, 3rd, 5th |
| 7 | styles: "five is the smallest number where each lens has one clear answer per exclusive role" | A reason that's false | Swing, bop and modal have the *same* answer (ride, walking, swung 8ths). See section 6 |
| 8 | rhythm: bebop is "fast, so fairly even" | Contradicts its own table | Half of the database's bebop solos lie between 134 and 227 bpm, where the drums are at 72-63% |
| 9 | styles: post-bop swing "toward straight" | Contradicts the rhythm report | 122 of 147 post-bop solos are marked swing |
| 10 | rhythm: "two drummers play the textbook bar 47% of the time" | Two drummers | Really one drummer (44-75% depending on the take). The second has 39 bars and plays it in 5% |
| 11 | rhythm: "soloists did become straighter" | A development over time | The groups (52-69%) overlap almost completely, and the order isn't steady |
| 12 | melody: 3rd in the bar, 76-82% | No comparison | A random chord's 3rd would be there 55% of the time |
| 13 | styles: "after about 1965 the base is often not jazz"; house chords come "mostly from 1970s jazz-funk"; "half of these styles have neither" | | Bossa is 1950s and Afro-Cuban 1940s. The house source says *1980s* jazz-funk, and soul. It's about a third |
| 14 | Smaller | | Nelias measured only downbeats, so late downbeats *with offbeats together* rests on Friberg and Sundström. "7.5 times" is an odds ratio. "Random timing does harm" was too strong. One triplet comping pattern was a mix of two examples. One chord rhythm was held 2 steps too long. The "ride hi-hat open on 2 and 4" is probably an older habit and not a slip. Max Roach is behind Clifford Brown's solo |

## 2. Doubtful, left in place

- **The ECM feel and the set-up table** rest on Todd Bishop's pages, which refuse an ordinary program. One reading, not repeated.
- **Who plays how many milliseconds early** (Ray Brown, Chambers and so on): the onset times are rounded to 10 ms, so differences of 3 to 11 ms between players are at the edge. Don't use them.
- **Swing per named player:** right as counted, 8 to 50 tracks each. Fine as "more" and "less", not as a setting.
- **Below 100 bpm:** no data. 67% for ballads is a guess, and marked as one.
- **The swing column "if drums and lead could differ"** is inference from the JTD table. The direction is very well supported.
- **Two complete 12-bar lines** are written out: Proulx's two-feel example (a lesson) and one chorus of a professional bassist on "C Jam Blues" (FiloBass). They're correct. I found no licence on the dataset's page. Use them to check our own lines, and **don't ship them as content**. The four-note shapes are nobody's property and are the better material.
- **Melody examples A, B, C and the vamp example** are correct on paper. Nobody has played them.
- **"Below 45% chord notes sounds vague"** is the author's guess, and marked so. Don't build a warning on it.
- **"Change of motion every 2-3 notes"** is Frieler's average piece of 2.5 *intervals*, found by an algorithm that also has a rest category of 18.5%. Good as a default for a generator, not as a rule to tell users.

## 3. The authors' counts, redone

New scripts, other definitions where that was useful. "Holds" means within a point or two.

| Number | Result | What it can support | What it can't |
|---|---|---|---|
| Swing per tempo and role (JTD) | **Holds.** Drums 73, 73, 72, 70, 69, 67, 63, 60, 58% over the nine tempo groups; piano 67 down to 55%. Half of the drummers are within 2 points | A setting per tempo. "The drums swing harder than the soloist" | Old jazz, ballads, horns. Piano trios with a swing feel were *selected*, so "jazz swings" doesn't follow |
| The JTD paper's printed ratios are wrong (3.25:1) and its logarithms right | **Holds.** The printed ones are *e* to the power of numbers that are base-2 logarithms. 2.27:1, or 69% | | |
| Comping: offbeats 2 in 3; 4& first, 2& second | **Holds,** also on the 203 tracks where beat 1 is certain (65%; 22% and 17%) | Defaults for a comping generator | Comping behind horns, guitar, the right hand |
| Same rhythm in the next bar: 6% | **Holds** (6.2). 8% if empty bars don't count. Chance would be 2.3%. Transcription errors push it down | "Don't loop one bar" | "Players don't repeat": the cells do come back |
| Charleston about 1% | **Holds** (1.4, and 1.2 on the certain tracks). See 1.4 | | "Players don't use it" |
| Red Garland's `......x.......x.` in 17% of his bars | **Holds** (17.2) | The best-supported named pattern in the report | It's 18 tracks |
| root-3rd-5th-3rd: 6 of 4,122 | **Holds** (10 of 4,339 with m7b5 and dim) | "Not that order" | "No arpeggios" |
| Bass, last note to next root: half are semitones | **Holds.** 55% over all 7,022 root changes: up a semitone 32%, down one 24%, down a whole step 13%, up a 4th 9% | The walking rule | Adventurous players: Carter uses semitones less (29%) |
| Beat 1 on a new root: root 77% | **Holds** (78%) | | On records it's about 54% of *all* bars (Nurmi) |
| Second bar of a chord: 5th | **Holds for major and dominant, not for minor** | | |
| Table of four-note shapes | **Holds,** every share I compared. The guess that the arrow points to the 5th is right too: 14.0 of the 14.5% for `0 4 5 6` | Type these in | |
| Phrase lengths and rests | **Holds exactly** | "About two bars, then a breath" | A quarter of the phrases are under 4 beats, a quarter over 13 |
| Chord notes on beats, 54-56% against about 43% by chance | **Holds** (54, 56; chance 42). Per solo 54 and 55 | "A lean, not a law" | The chords are the written ones |
| Enclosures 8 per 100, above first 62% | **Holds** (8.4 in bebop, 61.6%) | The default in M4 | |
| Bebop scale: straight to b7 three times in four, extra note on a beat 8% | **Holds** (174 and 60; 5 of 60) | "Rarer than taught" | Where the rule is meant to apply (root on a beat, run down to the 5th), 9 of 25 bebop runs use it. Too few to say more |
| Post-bop and fusion care less about the chord | **Half.** Above chance: bebop 12 points, hard bop 14, post-bop 8-9, fusion 3 | | |

**Bias that applies to all of it:** JTD is piano trios from a listening site's popular names, a fifth of it Bill Evans. FiloBass is twelve bassists on play-along records, asked to be clear. WJD is solos picked by researchers, mostly winds. So the right words are "in a collection of ...", never "jazz players".

## 4. Checked and right

- **Every step string:** 269 bars, all 16 characters, alphabet right. Every position in words matches. The samba at half length is right, step by step.
- **All worked notes:** the bass lines built by rule, and the degrees and lengths of all melody examples. The four transcribed bass lines match the FiloBass files note for note.
- **Swing conversions,** and the amount scale (50 + 25 x amount).
- **Pictures I read myself:** Butterfield's table and patterns; KTH's and the listening chart; Walsh's eight rhythms; Proulx's comping sheets and two-feel blues; all four Nebraska sheets; Rupp and Retzlaff pages 14-15 (all 13 cells, the three 4-bar phrases); Cleary's "Cool Struttin'" bar by bar; Elliott's and Hein's "Chameleon"; Hein's "Get Dis Money" positions, remeasured to 0.01; Baby Dodds and the Eureka band; Fernandez's bossa, samba and clave; Downes' minor ii-V-i, modal lines, tumbaos, sambas and over-the-bar rhythms; Nurmi's charts.
- **Text sources:** the academic swing papers, FiloBass, Nurmi, Frieler, Martin 2012 and 2018, the Shorter article, Waters, DeVeaux, Galper, Israels, Hein, the Freddie Green thesis, Iverson, McPherson, Carnegie Hall, Cleary. All quotes are accurate and at most a sentence long. Lessons are marked L. No pattern from a lesson is passed off as a record.
- **Six patterns in `others.ts` on steps that 8th swing doesn't move:** right. kick `drop` (11), snare `off` (3, 11), kick `before-3` (7), chords `late` (13), `spread` (11), `off` (3). `drop` and `late` are in both lenses. With 8th swing at 70%, such a note sounds at 0.75 of the beat next to swung ones at 0.70. Also wrong: the hint of `late` ("before beat 3, then after it": the second is just after beat 4) and of `long-short` ("just after 3": it's *on* 3).

### Two things the app does that the reports missed

Both read in `events.ts` and `transport.ts`, not heard.

1. **The slider isn't the swing percentage.** "70%" in all reports is **80** on the slider.
2. **Swing moves a note's start and keeps its length.** An offbeat 8th of two steps then rings on into the next beat by the swing delay (80 ms at 70% and 150 bpm), and the note before it leaves a gap of the same size. The last offbeat of a loop also rings past the loop end, although the comment there says it can't. For drums that doesn't matter, for a bass or a line it does. Better: also move an *end* that lies exactly on an offbeat, and cut the swung note where its unswung end was.

## 5. Advice, followed literally

**Swing settings: sound.** They follow 34 listeners who turned the knob of a whole trio, and the measured drums agree within about three points from 100 to 230 bpm. In a table for the app:

| Tempo | Swing | Slider |
|---|---|---|
| under 100 | 67% (a guess) | 67 |
| 100-140 | 70% | 80 |
| 140-190 | 69% | 75 |
| 190-230 | 65% | 60 |
| 230-280 | 62% | 48 |
| over 280 | 58% | 32 |
| bossa, samba, Cuban, most fusion | 50% | 0 |

It's a compromise: too bouncy for a lead line, slightly flat for the ride. A lead lane with 10 points less swing would be the one improvement that the research clearly supports.

**Walking bass: usable after three changes,** now in the report: the minor chord (1.5 above), a chord note on beat 3 in two bars out of three, and the root back on bars 1 and 3 over a single chord. I ran the original rules 3,000 times each on three progressions. Without the changes the lines move well but lose the chord in the middle of the bar, and a one-chord loop goes vague in about four runs out of ten. Picking from the tables of real shapes is safer than generating.

**Melody from a skeleton: sound,** with the start rule corrected. Order and examples are right. The numbers in the last step are guesses.

**Comping rules: sound** for hard bop and after. For bebop, allow the beats.

## 6. The split into five

**Dropping "old and modern": well founded.** "Modern jazz" means bebop in the literature. The current "old" lens holds mostly 1950s material. And the two lenses share a ride, a hi-hat and most of their rhythms. Only the voicings really differ.

**Exactly these five: a reasonable choice, not a finding.** No source cuts it like this, as the report says. The best case against it:

1. **By its own test there are three.** Swing, bop and modal share clock, bass and swing. Splitting them makes three lenses with nearly the same drums and bass.
2. **Where the author counted, bebop, cool and hard bop are the same,** and post-bop is only a little further away (section 3). The differences between lens 1, 2 and 3 are in chords (well supported, by [harmony.md](harmony.md): 6ths and triads at home, then maj7, then sus and chains of maj7) and in how long a chord lasts.
3. **"Modal and post-bop" contains opposites:** one chord for eight bars, or a chain without a home. The first is simple and loops perfectly. The second is the hardest harmony in jazz.
4. **Bossa isn't jazz by its base,** and has the thinnest evidence of the five on melody and bass.
5. Five lenses is a lot of content to write well.

**What I'd do:** keep the five *names* as the goal, and build **one swing-feel rhythm section** (drums, bass, comping) that lenses 1 to 3 share, each adding its own chords, melody shapes and a few rhythms: two-feel and four-to-the-bar for Swing, Red Garland for bop, pedals and four offbeats for modal. Start with **Jazz-funk** and **Bebop and hard bop**, then **Modal** (without post-bop at first). Jazz-funk first is right for this user, but it's also the part with the least note-level evidence: one drum groove, one bass line in words, one chord pair. **It needs its own research round before it's content.**

## 7. Contradictions

| Between | What | Settled |
|---|---|---|
| styles, rhythm | Post-bop swing; Dilla "behind the beat" against measured early claps; 16th hats against 8ths in "Chameleon" | Corrected in styles, the rhythm report wins |
| rhythm, itself | Bebop "fairly even" | Corrected |
| melody, harmony | M9: "right" in one, "right content, own name" in the other | No conflict. "Guide-tone line" is the term to mention |
| styles, harmony | Bossa chords without altered dominants | Added, from the harmony check |
| rhythm, styles | Fusion from 1968 or 1969; bossa 116-132 or 110-145 bpm | Both rough. Use 110-145, the wider |
| styles, house | 1970s or 1980s jazz-funk as the source of deep house's chords | House's source says 1980s. Corrected |
| rhythm, house | Charleston doubled in jazzy house | None. But a doubled jazz pattern swings on 16ths, at house's 55-62%, not at jazz's 70% |
| numbering | House drums count steps 1-16, jazz 0-15 | Stated in both. Watch out when copying |

## 8. General statements

Too strong, now softened: beat 1 "avoided"; phrases "usually start between the beats"; "everybody is nearly even" above 260; "what beginners' programs do"; "half have neither". Still strong, and fine: swing is not one setting; offbeats carry the comping; the walking line aims at the next root; chord notes on beats are a lean; a tune repeats and a solo doesn't (a good working idea, but nobody has counted tunes). "A one-bar jazz loop is a contradiction" is a slogan. Philly Joe Jones's ride hardly changes, and bossa, vamps and riffs loop by nature. Say: "the timekeeping can loop, the comments shouldn't".

## 9. Couldn't be checked

**Tried again at the ordinary address, and refused:** the four cruiseshipdrummer.com pages (406), Britannica, the Smithsonian's jazz pages, UC Press (both swing articles in *Music Perception*). Recorded as unreadable, and left. The first agent's download script introduced itself as a Chrome browser, which is probably why Bishop's pages opened then. Don't do that again: use an ordinary client name, and accept a refusal.

**Opens now:** the [study of Philly Joe Jones](https://etnomusikologia.journal.fi/article/view/143368), with passages in notation. Used in the rhythm report; worth a full reading when the hard bop drums are made. Also Carnegie Hall's pages on New Orleans, swing bands and jazz fusion, under other addresses than the first agent tried. They replace Wikipedia for what matters in those three styles.

**Still only Wikipedia:** Afro-Cuban jazz's history, the general description of jazz-funk, the definition of post-bop (it quotes Grove and Waters), "outside" playing. Marked W.

**Not checked:** the recordings; WJD's fourths, pentatonics, broken chords and blues labels; the brushes' and samba's timing in GMD; most of Nurmi's, Butterman's and Dean-Lewis's long theses beyond the cited pages; the parts of section 7 in styles marked L, which nobody claims to have sources for.

---

## 10. Final wording for the moves in [05](../../05-move-sample.md)

Ready to apply. "Conf" uses 05's own scale. Lenses use today's names where there's no split yet.

| ID | Name | Example | Main choice | Other input | Lenses | Conf | Condition or warning to add |
|---|---|---|---|---|---|---|---|
| **M1** | Passing tone | E → G becomes E F G | By scale, by half steps (E F F♯ G) | – | All | A | Fills the gap *and keeps going the same way*. Also fits between notes a whole step apart: G G♯ A |
| **M2** | Neighbour tone | E E becomes E F E | Upper, lower | By scale or half step (E D♯ E) | All | A | Steps away and *comes back*. A lower neighbour is often a half step in jazz |
| **M3** | Suspension | Dm7 → G7: C stays over G7, then falls to B | 4–3, 9–8, 7–6 | – | Pop, soul, gospel, jazz ballads | A | The held note must be a chord note *before* the change. It hangs over the stronger beat, then goes *down* a step. `x---------------\|----x-----------`: C, then B. In jazz a 9th may simply stay |
| **M4** | Enclosure | Target E over C: F D♯ E | Above first, below first | – | Jazz: bebop, hard bop, cool; swing a little less | A | The two notes come just *before* the target. Default: above by scale, below by half step. At most one target in three or four |
| **M5** | Sequence | C D E, then B C D: same shape, a step lower | By scale, exactly, **fitted to each chord** | Steps, repeats | All | A | The rhythm stays the same, the pitches move. Explain once that it has nothing to do with a sequencer. "Fitted to each chord" is what riff tunes do (Monk, "Five Spot Blues") |
| **M6** | **Melodic inversion** ("Upside down") | C E D becomes C A B | By scale, exactly (C E D becomes C A♭ B♭) | – | No lens in particular | A for the term, C for use in any style | Keep the rhythm, or nobody hears the link. Not chord inversion. I found nothing on how often jazz uses it |
| **M7** | Rhythmic displacement ("Shift it") | Play a motif again, an 8th later | Each offset, whole beats too | Offset. Shift **one repeat** or all | Jazz, breakbeat, techno | A | The original must be heard first. In a loop, shift one of the repeats. A figure of 3, 5 or 7 steps shifts by itself |
| **M8** | **Question and answer** | Two bars that end on D over C, then the same start, ending on C | **How it ends:** same start, new end (default) · new phrase, same rhythm · another lane answers | – | All | A for the idea, B for the note list | It's the *ending* that makes it an answer: open (2nd, 5th or 7th of the key), then closed (usually 1). "Call and response" when another part replies |
| **M9** | Skeleton from chords (**guide-tone line**) | Dm7 G7 Cmaj7: F F E, or C B B | **Nearest 3rd or 7th** (default), starting on the 3rd or on the 7th · all 3rds · all 7ths | – | Jazz, soul, house with moving chords | A | All 3rds gives F B E, which leaps. Over one chord there's nothing to follow |
| **M10** | Contour drawing | Draw a line. Long and stressed notes snap to chord notes, the rest to the scale | – | – | – | C | Snapping *everything* to chord notes gives broken chords. Our own tool, not a term |

M5, M6 and M8: examples made by me. M5: each note a scale step down. M6: up a 3rd becomes down a 3rd (C to A, or C to A♭ by four half steps), then down a step becomes up a step.

**Rhythm moves,** only what these reports say about them. The breakbeat and techno checks may add more.

| ID | Name | Example | Main choice | Other input | Lenses | Conf | Condition or warning |
|---|---|---|---|---|---|---|---|
| **R1** | Push the arrival (**anticipation**) | The chord of bar 2 lands on step 14 of bar 1 (an **8th** early: jazz), or on step 15 (a 16th: house, funk) | Which changes | Amount: 8th or 16th | Most. Jazz comping's favourite spot (22% of the chords) | A | The early chord is already the *next* chord. The existing text is right: if every change is pushed, the effect goes. "You expect it on the beat" needs a bass or drum that marks the beat. In jazz they do, and that isn't sloppy |
| **R2** | Offbeat placement | Hits on the "and" of each beat | Straight, with exceptions | – | House, dub, reggae. In jazz: McCoy Tyner, four offbeats for bars on end | A | With 8th swing they all move together with the ride |
| **R3** | Euclidean distribution | 3 hits in 8 steps gives the tresillo `x..x..x.` | Per rotation | Hits, steps | Techno, breakbeat, Afro-Cuban, funk bass | A | Nothing in jazz to add. A clave is *not* Euclidean, so don't label one so. Under 8th swing, hits on odd steps don't swing |
| **R4** | Fill at cycle end (jazz: **set-up**) | Snare on 3& and 4, then kick and crash on 4&, held over the bar line | One, two or three notes before the accent | Length | Jazz, breakbeat, house | B for jazz (one sheet I couldn't re-read; Yamaha agrees on the two 8ths) | In small groups one kick on 4& is enough. The ride comes back on beat 2 |
| **R5** | Ghost notes | Add very quiet snare hits between the main ones | Per pattern | Amount | Breakbeat, funk. In jazz they're called **comping** and aren't filler: quiet snare on 2& and 4&, changed every bar | A | In jazz use offbeat 8ths or the middle of a triplet, never odd steps under 8th swing |
| **R6** | Density and syncopation | – | – | Repetition | – | C | For jazz comping, good starting values: 1 or 2 chords a bar, two in three off the beat, at least one empty bar in four, the same rhythm twice in a row seldom |
| **R7** | Swing | 8ths: 70% at 120 bpm, 65% at 210, 58% at 290 | Continuous, one amount song-wide | **8ths or 16ths** | Jazz swings 8ths, house and funk 16ths. Bossa, samba and Cuban: none | A | **The right amount depends on tempo**: suggest it from the table in section 5. Show it as 50-75%, or say that 80 on the slider is 70% swing. A soloist swings less than the drums, and one knob can't do that |
| **R11** | Periodic variation | Jazz: a drum comment every second bar, a set-up every 4 or 8 | Small, medium or large per period | Periods | Four-on-the-floor genres, **and jazz**, where the comments also differ from each other | B | A crash every four bars gets old. Keep the big one for 8 |

**New moves worth adding, for jazz,** agreeing with melody.md: 1. **Approach note** (one note a half step below the target: D♯ E), conf A. 2. **Early arrival of one melody note** (R1 for a melody), A. 3. **Broken chord from the 3rd** (over Dm7: F A C E), A. 4. **Add a half step so it lands** (going down over G7: G F♯ F, with G on a beat), A, and *not* offered as a "bebop scale". 5. **Same rhythm, new notes**, A. 6. **Leave notes out**, C.

**For `lead.ts`.** The claim is right: the hint of "3rd, then 7th" is wrong for roots that rise a fifth. Computed for all pairs of m7, 7, maj7, 6 and m7♭5:

- **Root falls a fifth** (Dm7 G7 C7 F7): F F E E♭. Stays or falls. Exceptions: 3rd of a minor chord to 7th of a maj7 rises a semitone, 7th of a maj7 to 3rd of a minor chord falls three.
- **Root rises a fifth** (C7 G7 D7 A7): E F F♯ G. Rises or stays.

The word "fourths" is the trouble: a root rising a fourth is fine, one falling a fourth isn't. Correct hint:

> Alternates the two. Where each root falls a fifth (or climbs a fourth), as in Dm7 G7 C, the line stays put or falls by a step.

Also add the partner that starts on the 7th, **"7th, then 3rd"**: Dm7 G7 Cmaj7 gives C B B. And "Hardly moving" isn't a guide-tone line: it may land on a root or a 5th.
