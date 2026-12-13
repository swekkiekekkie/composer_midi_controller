# Jazz: the rhythm section

> Research report, 2026-12-13. Drums, swing, comping rhythm and bass, old and modern. Harmony and voicings, and styles and melody, are in two other reports. Nobody has listened to the records for this: it rests on studies, transcriptions, lessons, and counts of open datasets.
>
> Checked by a second agent on 2026-12-13. Changes are marked *(corrected)* or *(added by the check)*, with reasons and the wording for the moves in [check-rhythm-melody-styles.md](check-rhythm-melody-styles.md).

> **Steps are numbered 0-15 here** (the house drum report uses 1-16).

## How to read this

Tags and ranks are those of [the brief](../brief.md): **[S]** a page I read says or shows it, **[S-x]** only seen in a search extract, **[I]** worked out, **[M]** general knowledge. Ranks: **T** real recording, **L** lesson, **C** corpus or study, **W** weak.

One tag is added: **[I-data]** means *I counted it myself* in an open dataset, with a script. No page states the figure. It's better evidence than a single lesson. *(added by the check)* A second agent has recounted the important ones with scripts of its own. The datasets:

| Short name | What it is | Used for | Limits |
|---|---|---|---|
| **JTD** | [Jazz Trio Database](https://github.com/HuwCheston/Jazz-Trio-Database): 1,204 tracks in 4/4, 1940s-2010s, note times for piano, bass and drums extracted by software | Swing, who plays early or late, left-hand chord rhythms | Only acoustic swing between 100 and 300 bpm. Times rounded to 10 ms. Pianists are accompanying *themselves*. **The software often gets beat 1 wrong** *(added by the check)*: its makers report a score of 0.63 out of 1 for finding beat 1, against 0.97 for the beats. I compared it with the first beat 1 that the dataset lists separately for 439 of the tracks: the same in 48%. So counts about *which* beat are blurred, counts about on or off the beat aren't |
| **FiloBass** | [48 backing tracks](https://github.com/aim-qmul/FiloBass), 12 professional bassists, every note checked by hand (I used the version without repeated passages, 10,793 bars) | Walking bass | "Common practice" for students to play along to, as its authors say, not adventurous playing |
| **WJD** | [Weimar Jazz Database](https://jazzomat.hfm-weimar.de/), 456 solos with style labels | Which period swings how | Soloists only |
| **GMD** | [Groove MIDI Dataset](https://magenta.tensorflow.org/datasets/groove): real drummers on an electronic kit, to a click | What a left hand and foot really do | Only 2 or 3 drummers per style |

Notation that is a picture on the source page: I opened the pictures and transcribed them. "[S pic]" marks that. A slip is possible.

**Swung strings.** In every string marked *swung*, steps 2, 6, 10 and 14 are the offbeat 8ths, which swing then moves later. Nothing is on an odd step unless I say so. The "and of 2" is step 6; "4&" is step 14.

---

## 1. The short version

- **Swing is not one setting.** Offbeats are long-short, but by how much depends on tempo, and different players in the same bar do different amounts. Slow-to-medium drummers are *more* uneven than a triplet (about 72%), soloists much *less* (about 58-65%), and above roughly 260 bpm everybody is much closer to even (drums about 58%) *(corrected, was "nearly even")*. If you only have one knob, use about 70% up to 140 bpm and come down to about 60% at 280 (section 3).
- **The ride cymbal and the hi-hat on 2 and 4 are the fixed part.** Everything else on the drums is a comment, and comments are short, quiet, mostly on offbeats, and different in every bar.
- **Comping (the chords behind a solo) lives on the offbeats too.** In a count of about 119,000 bars, the two favourite places are the "and of 4" and the "and of 2". Beat 1 gets about one chord in nine, fewer than any of the offbeats but more than the other three beats *(corrected, was "avoided")*. Between a third and a half of the bars had no full chord, depending on what you call a chord *(corrected)*. A player rarely plays the same rhythm in the next bar: 6%, or 8% if that bar has chords at all. The short rhythmic cell does come back, moved.
- **Walking bass is four notes a bar that go somewhere.** Root when the chord arrives, then a path whose last note is a semitone (half the time) from the next root. Playing up and down the chord, root-3rd-5th-3rd, is a first exercise, not what players do: 6 of 4,122 bars (one chord, starting on its root). Chord notes themselves are fine: about a quarter of those bars use nothing else *(corrected)*.
- **Not all jazz swings.** Bossa, samba, Cuban, funk, fusion and the "ECM" feel use even 8ths. New Orleans jazz has a two-beat or marching pulse instead of a ride cymbal.
- **Variation is the style.** A one-bar jazz loop is a contradiction. If the app loops, it should loop 4 bars, with a set-up in the last one.

## 2. What is well supported, and what isn't

**Safe as rules** (several independent sources, or a large count):

| Rule | Support |
|---|---|
| Ride `x...x.x.x...x.x.` swung, hi-hat pedal `....x.......x...` | [S] Butterfield 2010 (C), Rupp and Retzlaff (L), [NMEA](https://www.nmeanebraska.org/assets/docs/All-State/Jazz-Band/Jazz-Scales/Set-B/NMEA%20All-State%20Jazz%20drum%20set%20B.pdf) (L), Mike Clark (L). "Standard ... since the 1940s" |
| Swing gets more even as tempo rises | [S] C: Friberg and Sundström, Honing and de Haas, JTD paper, plus [I-data] |
| Accompanists swing harder than soloists | [S] C: KTH, JTD paper, Nelias et al. |
| Soloists play the downbeat a little late and the offbeat together with the drums | [S] C: Friberg and Sundström measured both. Nelias et al. measured only the downbeats, and tested the combination on listeners *(corrected)* |
| Walking bass is mostly plain quarter notes; root on a new chord; semitone into the next one | [S] C: FiloBass; also Nurmi's 9,335 bars of Chambers and Carter |
| Comping favours offbeats, anticipates chords, leaves space | [S] L: Galper, Walsh, Proulx, plus [I-data] |
| Bossa kick `x.....x.x.....x.`, cross-stick `x.....x.....x... \| ....x.....x.....`, even 8ths | [S pic] L: two NMEA sheets and Fernandez agree; a GMD drummer plays that kick [I-data] |
| Tumbao bass: "and of 2" and 4, beat 1 tied over | [S] L: Downes, Fernandez; Wikipedia |

**One example each** (good, but not "the" pattern): Mason's groove, the ECM ride, the Dilla timings, the Cool Struttin' comping, the brush patterns, every 4-bar drum phrase, every worked bass line.

---

## 3. Swing, measured

### What the studies found

Scale used here: 50% = even, 66.7% = triplet, 75% = dotted 8th + 16th. A ratio of *r*:1 is r/(r+1), my conversion.

- **Drummers, by tempo.** Friberg and Sundström measured the ride of Tony Williams, Jack DeJohnette, Jeff Watts and Adam Nussbaum. The ratio falls from almost 3.5:1 (78%) at slower tempos to about 1:1 (50%) at fast ones, so it isn't "close to a triplet" in general. [S] C [ASA summary](https://acoustics.org/pressroom/httpdocs/137th/friberg.html)
- **Why: the short note has a floor.** From medium to fast tempo the short note stays near 100 ms. [S] same page. Honing and de Haas tested this in the lab with three professionals: the ratio does change with tempo, but not in a straight line, and at slower tempos it settled near 2.2:1 (69%). [S] C [PDF](https://mcg.uva.nl/mcg-2023/papers/honing-haas-2008.pdf)
- **Soloists are much straighter.** Regression lines from KTH [S pic, C] ([page](https://www.speech.kth.se/music/performance/Texts/ensemble_swing.htm)): cymbal ratio = 4.87 - 0.0122 x bpm; soloist ratio = 1.88 - 0.0026 x bpm. At 150 bpm that's 3.0:1 (75%) against 1.5:1 (60%) *at the same time* [I].
- Nelias et al., 456 solos: most soloists are below 1.5:1 (60%). They call the triplet feel "rather a myth as far as soloists are concerned". [S] C [paper](https://www.nature.com/articles/s42005-022-00995-z)
- JTD paper, 1,294 tracks: the commonest ratios are printed as 1.44:1 for piano, 3.41:1 for bass and 3.25:1 for drums. **Those look like a conversion slip:** the base-2 logs given next to them (0.37, 1.23, 1.18) make 1.29:1 (56%), 2.35:1 (70%) and 2.27:1 (69%) [I]. My own count of the same data gives about 70% for drums, so I trust the logs. The order is the same either way. [S] C + [I] [paper](https://transactions.ismir.net/articles/10.5334/tismir.186)
- **Period.** In JTD the *rhythm section's* swing didn't change with recording year [S]. Soloists *may* have become straighter *(corrected, was "did")*: at 130-180 bpm my WJD count gives swing era about 60%, bebop 60%, cool 57%, hard bop 54%, postbop 57%, fusion-funk 53% [I-data; small groups of 5 to 16 solos]. *(added by the check)* Recounted, and the middles are right. But every group runs from about 52% to 66% or more, so they overlap almost completely, and the order isn't a steady line. Don't teach it as a development.
- **Within a phrase** it moves too. Benadon found solo 8ths nearly even in mid-phrase and more uneven at phrase ends, meeting the drummer there. [S] C ([2006 article](https://docdrop.org/download_annotation_doc/Benadon---2006---Slicing-the-Beat-Jazz-Eighth-Notes-as-Expre-a9iu8.pdf))

### My count, per tempo [I-data, JTD, 4/4 only]

Middle value per track, then the middle of the tracks. "Position" is where the offbeat falls inside the beat, so it equals the swing percentage.

| Tempo | Tracks | Drums | Bass (when it plays 8ths) | Piano solo | Piano downbeat after drums | Bass after drums |
|---|---|---|---|---|---|---|
| 100-120 | 56 | 72% | 71% | 65% | 17 ms | 2 ms |
| 120-140 | 129 | 72% | 71% | 65% | 20 ms | 3 ms |
| 140-160 | 154 | 71% | 71% | 62% | 21 ms | 3 ms |
| 160-180 | 136 | 70% | 69% | 60% | 20 ms | 5 ms |
| 180-200 | 179 | 69% | 68% | 59% | 22 ms | 4 ms |
| 200-220 | 182 | 67% | 66% | 58% | 15 ms | 3 ms |
| 220-240 | 144 | 63% | 64% | 57% | 13 ms | 3 ms |
| 240-260 | 104 | 60% | 63% | 56% | 12 ms | 4 ms |
| 260-300 | 120 | 58% | 57% | 55% | 11 ms | 4 ms |

Half of all drummers are within about 2 points of the middle, so tempo matters more than the player. But the player is audible.

**Players, 150-210 bpm** [I-data]. Drums: Aaron Scott 62%, Billy Higgins 65%, Elvin Jones 66%, Art Taylor 68%, Art Blakey, Jack DeJohnette and Philly Joe Jones 70%, Ed Thigpen and Jimmy Cobb 70%, Marty Morell 75% (slower tracks). Piano: Paul Bley 54%, Kenny Barron 55%, McCoy Tyner 56%, Bud Powell and Monk 59%, Bill Evans and Oscar Peterson 61%, Wynton Kelly 62%.

### Who sits where

- Bass and drums are together. JTD paper: bass 1.5% of a beat after the drums on average [S] C. A lab study with three drummers and three bassists found "almost perfect synchrony" between ride and bass [S] C ([Hofmann et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC5706983/)).
- Bassists differ by a hair around that: Ray Brown about 7 ms *ahead* of the drums, Ron Carter 3 ms behind, Paul Chambers 10 ms behind, Scott LaFaro 11 ms behind [I-data, 150-210 bpm, 11 to 57 tracks each].
- The hi-hat foot came 9 to 28 ms before the ride in that lab study [S]. Too small to program by hand, and it's the drummer's own body.
- The soloist's *downbeats* are late, offbeats aren't. Average about 30 ms, or 9% of a beat at medium tempo, and it shrinks as the tempo rises. Playing musicians the same piece with and without it, the *odds* of a higher swing rating were about 7.5 times as high for the delayed version *(corrected: an odds ratio)*. Delaying *every* note did nothing. [S] C Nelias et al.
- Piano downbeats came 5.6% of a beat after the drums in JTD [S].
- "Laid back" playing is something else: much later and clearly audible [S] Nelias.

### What one swing setting on 8ths can and can't do

In the app today, swing moves only notes exactly on the offbeat 8th, and leaves everything else (checked in `events.ts`: position = 50% + 25 x amount). Consequences [I]:

- **Can:** the ride pattern, offbeat comping, bass skips and drum comments all land together. That's right for a rhythm section: drums and bass really do share about the same offbeat, and so did Red Garland's left hand (68%) and Wynton Kelly's (69%) [I-data].
- **Can't: a straight soloist over a swinging drummer.** The most measured fact about swing. A lead lane at the drums' 70% sounds bouncy, like a shuffle. To fake it: per-lane swing, about 10 points less on the lead than on the drums; or the published trick, delay the lead's on-beat notes by about 30 ms and leave its offbeats.
- **Can't: middle triplets.** Much snare comping since Elvin Jones sits at 1/3 of the beat. That isn't a 16th. Notes placed by hand at one third of a beat are left alone by the app's swing, so it can be done exactly (32 of the beat's 96 ticks) if the editor lets you.
- **Don't use odd steps.** With 8ths swung, steps 1, 3, 5, 7 and so on stay put. At 70% the offbeat sounds at 0.70 of the beat and an unmoved step 3 at 0.75. They collide, 20 ms apart at 150 bpm. Several of the current jazz patterns do (section 10).
- **Can't: swing that changes inside a phrase,** or different amounts on kick and snare (the Dilla and Chameleon feel, section 5).

### Advice per tempo

For one song-wide setting I'd follow the *listening* experiment, because it was exactly this case: 34 listeners turned one swing knob for a whole synthetic trio until it sounded best. They chose about 2.4:1 at 120 bpm, 2.2 at 170, 1.85 at 220, 1.65 at 270 and 1.4 at 320 [S pic, C, read off the chart, so about ±0.05].

| Tempo | One setting for everything | App amount, 0 to 1 | If drums and lead could differ |
|---|---|---|---|
| Below about 90 (ballad) | 67% [I]: triplet. Little data; DeJohnette at 72 bpm was 2:1 | 0.67 | 67 / 62 |
| 100-140 | 70-71% | 0.80 | 72 / 65 |
| 140-190 | 69% | 0.75 | 70 / 60 |
| 190-230 | 65% | 0.60 | 66 / 58 |
| 230-280 | 62% | 0.48 | 61 / 56 |
| Above 280 | 58%, or simply even | 0.30 | 57 / 54 |
| Shuffle, any medium tempo | 67% [I, notated as triplets] | 0.67 | |
| Bossa, samba, Cuban, ECM, most fusion | 50% | 0 | |
| Jazz-funk and hip-hop feel | 50%, or swing on **16ths**, 54-60% [I, see section 5] | | |

(App amount = (percentage - 50) / 25.)

**Straight 8ths in modern jazz: when?** [S] Downes: Latin styles are "based on straight eighths". [S] Todd Bishop: the ECM feel is "even 8th notes". [I-data] WJD soloists on Latin-feel tracks sit at about 52-53% and on fusion-funk at 52%. Of the solos WJD labels, 20 of 20 fusion ones are "funk", and 19 of 147 postbop ones have a purely or partly Latin or funk feel, against 122 plain swing, so "modern" doesn't mean "straight": postbop still mostly swings. [M] From the 1970s on, many originals are written in even 8ths; I found no count.

---

*(added by the check)* **Read the right scale.** The app's slider shows the amount as 0-100%. "70% swing" in this report is **80** on that slider. Setting it to 70 gives 67.5%.

*(added by the check)* **What else the app's swing does:** it moves the *start* of an offbeat note and keeps its length. So in a smooth line of 8ths, the note on the beat stops too early and the offbeat note hangs over the next beat, at 70% by 0.2 of a beat (80 ms at 150 bpm). That matters for a bass or lead that plays one note at a time. Until that's handled, write swung offbeat 8ths shorter than two steps.

## 4. Drums in swing time

### Timekeeping

All swung, 4/4. Percentages: share of 286 bars by drummer Steve Davis on one "Tune Up" backing track [S pic, C] ([Butterfield 2010](https://mtosmt.org/issues/mto.10.16.4/mto.10.16.4.butterfield.html), Example 2 and Table 1). One drummer, but it's the only such count I found.

| Name | Ride | You hear | Share |
|---|---|---|---|
| Standard ride (A1) | `x...x.x.x...x.x.` | Long, long-short, long, long-short: "ding, ding-a-ding" | 24.5% |
| Skip after 2 only (A2) | `x...x.x.x...x...` | The same, calmer at the end | 12.2% |
| Skip after 4 only (A3) | `x...x...x...x.x.` | Plain, then a push into the next bar | 14.7% |
| Plain quarters (D) | `x...x...x...x...` | Even pulse. Leaves room for busy comments | 20.3% |
| Turned round (B3) | `x...x...x.x.x...` | The skip on the "wrong" side: briefly stops the flow | 9.1% |
| Run to the next bar (C3) | `x...x...x.x.x.x.` | Four 8ths driving into beat 1 | 3.5% |
| Turned, then corrected (C4) | `x.x.x...x...x.x.` | Wrong side, right side | 3.5% |
| Three against four | `x...x.x.x...x... \| x.x.x...x...x.x. \| x...x...x.x.x...` | A waltz figure rolled over the bar lines. He used it more towards the end, to build tension | |

Hi-hat pedal `....x.......x...` under all of them. So: **a drummer plays the textbook bar about a quarter of the time.** The three bars of family A together are half. The first chorus is plainer (65-75% family A), later ones freer [S].

My count of 387 bars by two GMD drummers gives 47% for the exact standard bar, so this varies by player [I-data]. *(corrected)* Nearly all of those bars are by *one* drummer, who plays it in 44-75% of the bars, depending on the take. The other plays it in 5% of his 39. Philly Joe Jones "seldom varies this ride pattern" by today's standards [S] T [Lukkarinen](https://etnomusikologia.journal.fi/article/view/143368). So the plain loop is a real way to play, and not only a beginner's. Rupp and Retzlaff: in the 1940s and 50s many drummers repeated the pattern; by the early 1960s most leading ones varied it, and that "has become the standard sound" [S] L ([sample pages](https://hudsonmusic.com/wp-content/uploads/com.magappzine.miketestapp.00003-sample.pdf)).

**Accents.** Disputed, see section 8. Both GMD drummers play beats 2 and 4 of the ride louder, by 10 to 20% [I-data]. Use velocity about 80 on 1 and 3, 92 on 2 and 4, 75 on the skips [I].

**Feathered kick** `g...g...g...g...`: four very quiet kicks, "felt and not heard" [S] L Mike Clark ([sample](https://hudsonmusic.com/wp-content/uploads/postbopdrumbook-sample.pdf)). In one GMD take its velocity is about a third of the cymbal's [I-data]. In the app: velocity 20-25, or leave it out when there's a walking bass. A loud kick on all four turns it into house.

**Swing-era hi-hat** (before the ride took over), swung [S] L Steve Fidyk, [Modern Drummer](https://moderndrummer.com/2012/01/jazz-drummers-workshop-swing-hi-hat/):
```
open hat    x.......x.......
closed hat  ....x.x.....x.x.     the skips (6, 14) are between open and closed
kick        x...x...x...x...     Jo Jones: "four-on-the-floor" under it [S]
```
You hear: hiss, tick-a hiss, tick-a. Recording: Jones-Smith Inc., "Shoe Shine Boy" (1936), hi-hat and kick through most of the track [S] T [Colleen Clark](https://ae.zildjian.com/education/evolution-of-the-ride-pattern/evolution-of-the-ride-pattern-installment-3/).

**Fast** (about 264 bpm): the standard ride and pedal, nothing else [S pic, NMEA sets B and D, L]. "Decrease the complexity of the comping figures as the tempo increases" [S] Rupp and Retzlaff.

### Comping vocabulary: snare and kick

The basic cells, each playable on snare *or* kick [S pic, L, Rupp and Retzlaff p. 14]. Swung. Standard ride and pedal on top.

| Cell | String | | Cell | String |
|---|---|---|---|---|
| after 1 | `..x.............` | | after 2 and 3 | `......x...x.....` |
| after 2 | `......x.........` | | after 3 and 4 | `..........x...x.` |
| after 3 | `..........x.....` | | after 1 and 4 | `..x...........x.` |
| after 4 | `..............x.` | | on 1 and 2 | `x...x...........` |
| after 1 and 3 | `..x.......x.....` | | on 1 and 4 | `x...........x...` |
| after 2 and 4 | `......x.......x.` | | on 3 and 4 | `........x...x...` |
| after 1 and 2 | `..x...x.........` | | | |

For the six pairs on offbeats, all four ways to share them between snare and kick are written out in the book. The three on-beat pairs are only given to one drum at a time *(corrected)*. That makes 13 rhythms.

**Four-bar phrases from the same book** [S pic, L, p. 15]. These show space better than single bars do:
```
A  snare  ..............x. | ................ | ..............x. | ..........x.....
   kick   ......x......... | ................ | ..........x..... | ......x.........

B  snare  ..........x..... | ......x......... | ..x...x......... | ................
   kick   ..............x. | ..x............. | ................ | ..............x.

C  snare  ................ | ..x............. | ......x......... | ................
   kick   ................ | ................ | ..........x..... | ........x...x...
```
A: a question, silence, then two answers. C starts empty and ends with two kicks *on* 3 and 4, which lead back to the top.

**With triplets.** Positions in beats, because the grid can't hold them. [S pic, L] [Drumeo/FreeDrumLessons](https://www.freedrumlessons.com/drum-lessons/snare-drum-comping.php):
- *Last two of the triplet:* snare at 1⅓, 1⅔ and the same after 2, 3 and 4 (the page's second example). Its third example has only 1⅓, 1⅔ and then 3, 3⅓, 3⅔ *(corrected: the report had mixed the two)*.
- *Middle triplets:* snare at 1⅓, 2⅓, 3⅓, 4⅓.
- *Snare-snare-kick:* snare 1, 1⅓, kick 1⅔, kick 2⅔, snare 3, 3⅓, kick 3⅔, kick 4⅔.
- *Elvin triplets:* three sounds rolling, right hand, left hand, kick, per beat (RLF RLF RLF RLF), or kick in the middle (RFL) [S] L [Jon McCaslin](https://jonmccaslinjazzdrummer.blogspot.com/2011/01/more-elvin-triplets.html).

**What two real drummers do** [I-data, 387 bars at 93 to 180 bpm]:
- Snare: only 11% of bars have *no* snare, but most of it is very quiet (average velocity 20-45 against the ride's 70-100). Its favourite places are the offbeats 2& and 4&, then 1&, plus ghost notes on middle triplets.
- Kick: a third of bars have none. Next commonest is one kick on 4& (13% of bars), then one on 1 (10%).
- Almost no two bars are alike.

**Dynamics:** "Most of the snare drum part should be played softly, with usually one or two accents per measure." [S] L [Todd Bishop](https://cruiseshipdrummer.com/?p=257). He also warns that practice books make you "too 1 oriented, too single-measure oriented", and recommends one bar of plain time then one bar with a comment, or starting the idea on beat 3 so it crosses the bar line.

**Bombs.** From Kenny Clarke on: timekeeping moves to the ride, and the kick is freed for sudden loud accents [S] [Wikipedia: Kenny Clarke](https://en.wikipedia.org/wiki/Kenny_Clarke). In practice: one loud kick, alone, on an offbeat, usually 4& or 2&, once every 2 to 8 bars [I, from the cells above and the GMD count]. `..............X.`

**Cross-stick on 4:** `............x...`, a quiet click, "great ... just on beat four when swinging" [S] L Mike Clark. *(added by the check)* Known as the **Philly Joe beat**: a thick cross-stick on 4 that replaces the snare comments, typically behind a piano solo. Example: "Billy Boy" on Miles Davis's *Milestones*, from about 2:00. [S] L, names the record, [The Melodic Drummer](https://haredrums.blogspot.com/2012/01/philly-joe-beat.html)

**How a hard bop drummer comments** *(added by the check)* [S] T, transcriptions of Philly Joe Jones 1957-60 by [Lukkarinen](https://etnomusikologia.journal.fi/article/view/143368), which the first agent couldn't open: short cells answer each other in two-bar and four-bar questions and answers. In the solo behind Sonny Rollins that he analyses, no phrase begins on beat 1, and beat 3 is rarely hit. The Charleston turns up in every one of his transcriptions, in its original place or shifted by an 8th.

### Brushes

Swung. The app has no sweep sound, so this is only half of it: the constant hiss is sound, not notes.
```
medium, c. 176 bpm
right taps     x.....x.x.....x.      the ride without 2 and 4
left accent    ....x.......x...      left hand circles all the time and flicks here
hi-hat pedal   ....x.......x...
```
[S pic, L] [NMEA set A](https://www.nmeanebraska.org/assets/docs/All-State/Jazz-Band/Jazz-Scales/Set-A/All-State%20Jazz%20Drum%20Set%20A.pdf). Ballad at c. 60 (set D): the right hand plays the full ride pattern, with triplet skips. "It is traditional at times to play brushes on the head of a tune in a '2' feel before changing to sticks when going into '4'" [S] Mike Clark.

### Shuffle

[S pic, L] [NMEA set C](https://www.nmeanebraska.org/assets/docs/All-State/Jazz-Band/Jazz-Scales/Set-C/Drum%20Kit%20Styles%20Set%20C.pdf), c. 132 bpm, swung:
```
snare   x.x.X.x.x.x.X.x.      every 8th, 2 and 4 loud
ride    x...X.x.x...X.x.
pedal   ....x.......x...
```
Heavy and rolling. Hard bop and blues. Chuck Israels describes it as the ride plus extra light notes before 2 and 4 [S].

### Two-beat and New Orleans

- The Smithsonian transcriptions of the Eureka Brass Band ("Lord, Lord, Lord", 1958) and of Baby Dodds's "shimmy beat" ("Careless Love Blues", 0:01-0:15) [S] T ([lesson plan](https://folkways-media.si.edu/docs/lesson_plans/FLP10111_the_birth_of_an_icon.pdf)):
```
kick           x...x...x...x...
snare, right   x...x...x...x...
snare, left    ....z-z-....z-z-      z = pressed buzz roll on 2 and on 4
clanger        ....x.......x...      (brass band: cymbal on the bass drum)
kick, varied   x...x...x...x... | x...x...x...x... | x.....x.x.....x. | x.....x.x...x...
```
  The plan has no swing marking. You hear: march pulse, with a long "bzzz" on 2 and 4. No ride cymbal.
- So the *bass drum* plays all four beats here, while the **two-beat feel** comes from bass and piano: bass on 1 and 3, chord on 2 and 4. Drummers also play kick on 1 and 3 only, `x.......x.......` [M], which I could not find transcribed. WJD labels all 32 of its traditional solos "two-beat" [I-data].
- The *ride pattern* itself is older than the ride cymbal: on woodblock in 1917 (Original Dixieland Jazz Band, "Oriental Jazz [Sudan]"), later with brushes, on choked cymbals and on the hi-hat [S] T [Colleen Clark](https://ae.zildjian.com/education/evolution-of-the-ride-pattern/evolution-of-the-ride-pattern-installment-1/).

---

## 5. Drums in even 8ths

### Bossa nova

Even 8ths, about 116-132 bpm. Two NMEA sheets (B and C) and Michele Fernandez's Midwest Clinic handout agree hit for hit on kick and cross-stick [S pic, L] ([handout](https://www.clark.edu/about/arts-events/music/jazz_festival/documents/latinpercussionclinicfernandez2020.pdf)).
```
ride or hat   x.x.x.x.x.x.x.x. | x.x.x.x.x.x.x.x.
cross-stick   x.....x.....x... | ....x.....x.....
hi-hat pedal  ....x.......x... | ....x.......x...
kick          x.....x.x.....x. | x.....x.x.....x.      quiet, a heartbeat
```
- One GMD drummer playing bossa for 10 minutes at 127 bpm plays exactly that kick, and *quietly* (velocity 22 against 50 for the ride), pedal on 2 and 4 in 92% of bars, and **varies the cross-stick all the time** instead of looping it [I-data].
- The cross-stick is often called a "bossa clave". Fernandez stresses that Brazilian styles don't have a clave as such, only a clave-like pattern; it's the Cuban 3-2 son clave with one note half a beat later [S].
- She labels this order "in 2/3", although the three-note bar comes first. Don't copy that label [I].

### Samba

Felt in two. Written in cut time with the half note at c. 120 (NMEA A) [S pic, L]; the cross-stick is identical in Fernandez's sheet.

| | In quarter-note bars, 240 bpm | As one 4/4 bar at 120, in 16ths |
|---|---|---|
| ride | `x...x.x.x...x.x. \| x...x.x.x...x.x.` (as drawn, some ride notes are left out where the stick falls) | `x.xxx.xxx.xxx.xx` |
| cross-stick | `x...x.....x...x. \| ..x.....x...x...` | `x.x..x.x.x..x.x.` |
| pedal | `....x.......x... \| ....x.......x...` | `..x...x...x...x.` |
| kick | `x.....x.x.....x. \| x.....x.x.....x.` | `x..xx..xx..xx..x` |

The right-hand column is the same music written at half the tempo [I, arithmetic checked], and it's what suits the app. Samba as played also has its own swing on 16ths (the GMD samba kick's short note falls around 0.70 of the beat, not 0.75) [I-data], a sign that "straight" isn't quite straight here.

### Cuban

Even 8ths, half note c. 100, written in cut time. [S pic, L] NMEA set D "Mambo"; the cascara agrees with Fernandez.
```
cascara (ride/shell)  x...x...x.x...x. | x...x.x...x...x.
clave 2-3 (rim)       ....x...x....... | x.....x.....x...
kick                  ................ | ......x.........     (Fernandez: step 6 in both bars)
```
Everything must line up with the clave's direction (2-3 or 3-2): swap the bars of *all* parts or none [S].

### The "ECM feel"

Even 8ths, "non-repetitive, linear, broken-up ... possible suggestion of a backbeat, Brazilian influenced. Light, airy, ride cymbal based" [S] L [Todd Bishop](https://cruiseshipdrummer.com/2012/02/22/a-crash-course-in-the-ecm-feel/). From the late 1960s on; he names Jon Christensen, DeJohnette, Bob Moses, Airto. Starting point [S pic]:
```
ride    x.xxx.xxx.xxx.xx      straight 16ths
pedal   ..x...x...x...x.
```
That's the swing ride at double speed, made even. He says there's no standard method: play jazz comping vocabulary over it with even notes. So: take the cells of section 4 at half length (step 6 becomes step 3, and so on), no swing, different every bar [I]. Recordings he lists: Keith Jarrett *Belonging*, Pat Metheny *Bright Size Life*, John Abercrombie *Timeless*.

### Jazz-funk and fusion

Harvey Mason on Herbie Hancock's "Chameleon" (1973), basic bar [S pic] T [Bart Elliott](https://drummercafe.com/education/lessons/herbie-hancock-chameleon-drum-grooves), agreeing with Ethan Hein's timing picture ([article](https://ethanhein.com/wp/2022/dilla-time-in-chameleon/)):
```
hat     x.x.x.x.x.x.x.x.
snare   ...X........X...      the first backbeat comes a 16th early
kick    x........xx.....      some bars add step 14
```
About 94-98 bpm, speeding up (Hein's tempo readings). 16ths are swung by *varying* amounts: the kick after 3 hardly, the early snare clearly. Hein made the whole thing even, then gave it a constant 66% 16th swing: both work as grooves, neither has the original's feel [S].

### Hip-hop influence: Dilla timing

"Dilla time" means several feels at once, "some straight, some swung, some on the grid, some ahead of or behind the grid", repeated identically because it was programmed. It isn't sloppy. [S] T/L [Ethan Hein on Dan Charnas's book](https://ethanhein.com/wp/2022/dilla-time/)

**A measured bar: Slum Village, "Get Dis Money".** Positions read by me off Hein's two screen pictures [S pic, T; mine to about ±0.01 of a beat]:

| Sound | Grid | Real position, in beats after the bar line |
|---|---|---|
| Hat and shaker | `x.x.x.x.x.x.x.x.` | 0, **0.53**, 0.95, 1.50, 1.99, **2.55**, 2.97, 3.50 |
| Clap | `....x.......x...` | **0.95**, **2.97** (on the grid: 1, 3) |
| Kick | `......x.x.....x.` | 1.50, 1.99, 3.50. No kick on beat 1 |

So: backbeats 3-5% of a beat **early**, the hats after 1 and after 3 about 3-5% **late**, the rest straight. The bass is far behind, some notes "an entire 32nd note late" (an eighth of a beat) [S].

The recipe in words [S] L [The Pudding](https://pudding.cool/2023/06/groove/): hats and kick straight, bass swung at 60% (a "quintuplet" swing, dividing the beat in five), snare a little early. On D'Angelo's *Voodoo*, Hein finds on one track bass a 32nd *ahead* of the snare, on another the snares slightly early and the snaps very late [S] T ([MusicRadar](https://www.musicradar.com/artists/in-the-hands-of-lesser-musicians-this-would-simply-sound-sloppy-in-dangelos-hands-its-perfectly-imperfect-the-precise-right-amount-of-wrong-a-music-professor-breaks-down-the-genius-of-dangelo)). There is no single number.

**A song-wide swing setting can't make this.** It needs nudges per note or per drum sound. Since the app leaves off-grid notes alone, a pattern with ready-made nudges would work [I]. I found **no measurements of jazz drummers** who play this way live (Chris Dave, Karriem Riggins, Questlove's jazz heirs).

---

## 6. Comping rhythms

### The named ones

Swung. `n` = already the next chord.

| Name | Rhythm | You hear | Period | Evidence |
|---|---|---|---|---|
| **Charleston** ("on-off") | `x-----x-........` or both short `x.....x.........` | On 1, then a push before 3 | 1920s on, everywhere | [S pic] L [Proulx](https://pianowithjonny.com/piano-lessons/jazz-piano-comping-guide-beginner-to-pro/), [Walsh](https://jazz-library.com/articles/comping/) |
| **Reverse Charleston** ("off-on") | `..x-....x-------` | After 1, then settle on 3 | same | [S pic] both |
| Charleston, turned every other bar | `x-----x-........ \| ..x-....x---....` | Question and answer | same | [S pic] L Walsh |
| **Red Garland** | `......x.......n.` | Two light stabs before 3 and before 1, always leaning forward | 1950s | [S pic] L [Walsh](https://jazz-library.com/articles/red-garland/); [I-data] below |
| **Anticipation** | `..............n-` | The new chord half a beat early, held over the line | bebop on | [S] L |
| Two upbeats, then nothing | `..........x...n. \| ................` | Late stabs, a whole bar of air | modern mainstream | [S pic] L Proulx |
| Doo-dit, twice | `x-x.........n-n. \| ................` | "Doo-DIT ... doo-DIT", long-short, the second pair already the next chord | modern mainstream | [S pic] L Proulx |
| **Four to the bar** | `x--.x--.x--.x--.` | Chunk, chunk, chunk, chunk: a soft guitar pulse | swing era, Freddie Green | [S] T/L below |
| **Stride** | bass note `x.......x.......`, chord `....x.......x...` | Oom-pah | 1920s-30s | [S] [Wikipedia](https://en.wikipedia.org/wiki/Stride_(music)) |
| **Stop time** | `x............... \| ................` | One hit, the soloist alone | New Orleans on | [S pic] L Walsh |
| Two-feel, pushed half notes | `..x-----x------- \| x-------..x----- \| ..x-----..x----- \| x-------x-------` *(corrected: bar 2)* | Long chords that keep sliding off the beat | with a bass in two | [S pic] L Walsh |
| Two-feel with stabs | `x-------..x-.... \| ..x-....x-------` | Long, short, short, long | same | [S pic] L Walsh |
| **Bossa comping** (even) | `x-----x--------- \| ....x-----x-----` | Floats over the bossa drum pattern | 1958 on | [S pic] L Fernandez |

**Freddie Green.** Four even strokes, mostly *one note* or three, on the middle strings, forming a tenor line against the bass [S] T ([De Clercq](https://freddiegreen.org/technique/declercq.html)). Several books say to accent 2 and 4; Matt Butterman's thesis studied film of him and people who worked with him, and concludes the pulse was "consistently even", with only the stroke's colour alternating [S] T/C ([thesis](https://pettersenwww.freddiegreen.org/technique/butterman_thesis.pdf)).

### What pianists really did: a count

[I-data] JTD, left-hand chords of 3 or more notes at or below G4, 119,713 bars in 4/4, rounded to the nearest swung 8th. These pianists accompany their own solos, with a bassist. **Two-note shells aren't counted**, so players who used them (Bud Powell, Monk) look emptier than they were.

*(added by the check)* **How far this count can be trusted.** Recounted with another script, and also with only the 203 tracks where two sources agree on where beat 1 is.

- **Holds:** about two thirds on offbeats. 4& first and 2& second (22% and 17% on the 203 tracks, so a little clearer than below). `......x.......x.` is the commonest bar with two chords. Red Garland's 17%: his tracks have no second source for beat 1, but this bar stays the same if beat 1 and beat 3 are confused.
- **Depends on the definition:** "no chord". With slightly wider limits it's 38%, and 28% if two notes count as a chord.
- **Not universal:** Bud Powell's left hand lands on a *beat* more than half the time, and beat 1 is one of his two favourites. So for a bebop lens, don't forbid beats.
- **Blurred:** the exact order of 1&, 3& and the single beats, and the per-player favourites (Bill Evans, Peterson).
- It can't say anything about comping behind a horn, about old jazz, or about the right hand.

**Where the chords fall,** share of all chords:

| 1 | 1& | 2 | 2& | 3 | 3& | 4 | 4& |
|---|---|---|---|---|---|---|---|
| 11% | 13% | 7% | 17% | 9% | 15% | 8% | **20%** |

- Two thirds are on offbeats. Beats 2 and 4, where the hi-hat is, get the fewest.
- Chords per bar: none 49%, one 28%, two 15%, three 6%, four 2%. Red Garland, Wynton Kelly, Bill Evans and Oscar Peterson: none in 33-39%, one in 28-32%, two in 19-23%.
- Commonest bars that aren't empty (share of those): only 4& 11.5%, only 2& 10%, only 3& 8%, only 1& 7%, only 1 6%, only 3 5%, **2& and 4& 4.7%**, only 4 4%, only 2 4%, 1& and 3& 2.8%, 3& and 4& 2.2%.
- **The famous ones are rare as whole bars.** Charleston 1.3% of non-empty bars, reverse Charleston 0.9%. *(added by the check)* That means: exactly those two chords and nothing else, in exactly that place. Even the commonest bar with two chords is only 5%, because players hardly repeat bars. The Charleston's *spacing*, a beat and a half between two chords, is common: 17% of all neighbouring chords, in any place in the bar. So teach it as a cell you move, and don't say that players don't use it.
- **Repetition.** After a bar with chords, the next bar has the same rhythm 6% of the time, and so does the bar after that. *(added by the check)* Counting only next bars that have chords too, it's 8%. Pure chance would give about 2%. A missed or extra note in the automatic transcription makes a repeat look different, so the true figure is higher. Red Garland is the exception at 17%: his `......x.......x.` is 17% of his non-empty bars (everyone: 4.7%), and it comes twice in a row far more than anything else. That confirms what teachers say about him.
- Where his and Wynton Kelly's offbeats sit: 68-69% of the beat, with the ride. Bill Evans, Peterson, Tyner, Barron: 62-63%, less swung.

**Commonest two-bar pairs with chords in both bars** (a ready source of two-bar patterns):
```
..............x. | ..............x.        push, push
..............x. | ......x.........        before 1, then before 3
......x......... | ..............x.        before 3, wait, before 1
......x......... | ......x.........
..............x. | ......x.......x.
......x.......x. | ......x.......x.        Red Garland
......x.......x. | ......x.........
..x............. | ..x.............        Bill Evans's favourite
..........x..... | ..x.............        Evans, Peterson
```
McCoy Tyner also plays all four offbeats, `..x...x...x...x.`, for bars on end. It's 2.9% of his bars, and almost nobody else's.

### A transcribed example

Sonny Clark behind Art Farmer, "Cool Struttin'", F blues, second chorus of the theme [S pic] T, transcribed by [Tom Cleary](https://blog.uvm.edu/tgcleary/2015/07/13/summer-comping-trip-a-play-by-play-analysis-of-two-great-jazz-soloist-accompanist-combinations/). Rhythm only, eight bars, swung:
```
bar 3-4    ..x-....x---.... | ....x-x-----x-x-
bar 5-6    ----x-x-----x-.. | ....x-x-----..x-
bar 7-8    ..x-----..x-..x- | ......x-........
bar 9-10   ..x-..x--------- | x-x---------x-x-
```
Bar 3 *is* a reverse Charleston. Bars 4 and 5 are one idea ("doo-dit" on 2 and on 4) tied over the line, then bar 6 shortens it. Bar 8 is almost empty. No bar is repeated exactly, but the 2-and-2& cell comes back three times: **the cell is repeated, the bar isn't.** Later Cleary marks Clark going from busy triplets to "answer" comping within four bars.

### The teachers' rules

Hal Galper, who learned it playing with Chet Baker [S] L ([article](https://www.halgalper.com/?p=533)):
- "Avoid hitting 'one' of the bar. Hit the 'and' of four in the bar preceding 'one'." (The count above: 11% on 1, 20% on 4&.)
- All ideas come from the soloist and are played *after* the soloist's. Don't answer every one.
- Vary length, loudness, activity and inactivity. "The illusion of space must be created."
- More activity at turnarounds (the end of an 8- or 12-bar phrase) and where the soloist leaves a gap.
- He passes on Dizzy Gillespie's advice: if you can't lock in, fit your rhythm to the *snare drum*.
- Stay softer than the group; start low so the solo has somewhere to go.

Walsh [S]: rhythm matters more than the chord; stop altogether for some beats or bars. Galper and the Learn Jazz Standards guide both name overplaying as the main mistake.

**As rules for a program** [I, from the above]:
1. Work in 2- or 4-bar units. Leave at least one bar in four empty, and never fill all.
2. One or two chords in a bar. Put 2 in 3 on offbeats, 4& and 2& first. Keep beat 1 for about 1 chord in 10.
   *(added by the check)* For bebop with short shells, allow beats 1 and 3 about as often as offbeats.
3. A chord on 4& belongs to the next bar's chord. One on 2& belongs to the next chord if it changes on 3.
4. Pick one cell (two hits) and use it again moved by a beat or a half bar, not the same bar twice.
5. Mix short and long. A short on-beat with a long offbeat, or the reverse.
6. If there's a melody, prefer its rests, and its long notes.
7. Busier in bar 4 than in bar 1.

---

## 7. Bass

App letters first; `O` is the octave. Where a line needs more, I give pitches (C2 = the C two octaves below middle C; a double bass goes down to E1) or semitones from the root, like `0 2 3 4`.

### Two-feel

Half notes on 1 and 3, usual behind the theme, opening into four for the solos. "A more open and relaxed feel" [S] L [Proulx](https://pianowithjonny.com/piano-lessons/how-to-play-a-two-feel-bass-line-on-piano/).

| Name | Rhythm | Notes |
|---|---|---|
| Plain two | `x-------x-------` | Root, then 5th, 3rd or 6th: whichever is near the next root but isn't the next root |
| Two with a lead-in | `x-------x---x---` | Root \| 3rd, 5th; or root \| 3rd, semitone below the next root |
| Two, walking at the end | bars 1-3 in two, bar 4 in four | "The even measure numbers are generally more active" [S] Proulx; Mike Downes shows lines speeding up *into* a new 2- or 4-bar phrase, and that doing it at the phrase's start loses momentum [S pic] |
| Two with a skip | `x-----x-x---x---` | [I-data] a common rhythm in FiloBass bars in two |

A blues in C in two [S pic] L Proulx, intermediate example (he plays it on piano; C2 is his lowest C):
```
C7  C2 - E2 G2 | F7  F2 - A2 B2 | C7  C3 - Bb2 A2 | Gm7 G2 -  C7 C2 E2
F7  F2 - A2 C3 | F#o F#2 - A2 C3 | C7/G G2 -  F7 F2 Eb2 | E7 E2 -  A7 A2 E2
Dm7 D2 - F2 A2 | G7  G2 - B2 D3 | C7 C3 -  A7 A2 E2 | D7 D2 -  G7 G2 D2
```
("-" = the first note lasts two beats.)

### Walking: what 48 professional lines show

**Rhythm** [I-data, FiloBass; the paper's own figure is 62.8% plain bars, S]:

| Bar | Share |
|---|---|
| `x---x---x---x---` | 61% |
| Skip after 1 `x-x-x---x---x---` | 6% |
| Skip after 4 `x---x---x---x-x-` | 6% |
| Skip after 3 `x---x---x-x-x---` | 3% |
| Skip after 2 `x---x-x-x---x---` | 2.5% |
| Two-feel and others | the rest |

- **Skips** are light 8ths between two beats, often a *muted* or open string: the pitch hardly matters. Most often it repeats the beat's note (13%) or falls a 4th (12%), a whole step (11%) or a 5th (7%). In the app: velocity about half, short, same note or the nearest D, A or G. At most one in most bars, none in most.
- **Drops** are triplets falling over several strings, such as 1, 1⅓, 1⅔ then a low note on 2. They "create a sense of motion towards the lowest note" [S pic] L Downes, *The Jazz Bassline Book* ([sample pages](https://content.alfred.com/catpages/01-ADV15019.pdf)). Not for a 16th grid. "Use discretion."

**Beat 1.** When the chord changes: root 77%, 5th 8%, 3rd 6% [I-data; the paper counts 67.9% root over every chord symbol, S]. On records, Nurmi's 9,335 bars: Paul Chambers root 54%, 5th 22%; Ron Carter root 54%, 5th 15% [S pic] C ([thesis](https://jyx.jyu.fi/bitstream/handle/123456789/88426/978-951-39-9695-6_vaitos_2023_09_02_jyx.pdf)).

**When the chord stays a second bar,** that bar starts on the **5th** about half the time (49-53% on dominant and major chords) and on the root only about a quarter [I-data]. This is the rule lessons leave out. *(corrected)* **Not on minor chords:** there it's the root 33%, the 5th 28%, then the b3 (185 cases). On half-diminished chords it's nearly always the root, but that's only 17 cases. The recount gives 44% and 26% (5th and root) on dominant chords, and 51% and 25% on major ones.

**Beat 4 into beat 1,** when the chord changes [I-data, 4,579 changes]: up a semitone 29.5%, down a semitone 26%, down a whole step 12%, up a 4th 9%, down a 5th 5%, up a whole step 4%. Half are semitones. The V-to-I jump that some methods teach is uncommon, as the FiloBass paper points out [S]. On records: Chambers uses ±1 semitone about 38% and a whole step down 14%; Carter is more varied [S pic, Nurmi].

**Motion.** Steps 47.5%, leaps 44.9%, repeated notes 7.6%; the line changes direction after 2.5 notes on average [S] C FiloBass. Chambers moves by step 62% of the time and almost never repeats a note (1.5%); Carter by step 44%, repeats 8% [S pic, Nurmi].

**Range** used: E1 to about B3, mostly A1 to A2 [I-data].

**How much is stock?** The FiloBass paper finds 3,900 different patterns over 6,400 chords [S]. Nurmi concludes that learned patterns play "a surprisingly small role" for Chambers and Carter [S]. So a generator that follows rules is closer to real practice than a list of licks [I].

### The common four-note shapes

[I-data] FiloBass, one chord per bar, starting on the root, plain quarters. Semitones from the first note; the arrow is the next bar's first note.

**Chord moves up a 4th** (ii to V, V to I: the normal case)

| Shape | Names, on Dm7 or G7 | Chord type | Share |
|---|---|---|---|
| `0 2 3 4 → 5` | Dm7: D E F F# → G | **minor** | **30%** |
| `0 -2 -3 -5 → -7` | Dm7: D C B A → G | minor | 5% |
| `0 -5 -9 -12 → -7` | Dm7: D A F D → G | minor | 2% |
| `0 2 3 7 → 5` | Dm7: D E F A → G | minor | 2% |
| `0 1 2 4 → 5` | G7: G Ab A B → C | **dominant** | **12%** |
| `0 2 3 4 → 5` | G7: G A Bb B → C | dominant | 7.5% |
| `0 2 4 0 → 5` | G7: G A B G → C | dominant | 4% |
| `0 -2 -3 -5 → -7` | G7: G F E D → C | dominant | 4% |
| `0 2 4 7 → 5` | G7: G A B D → C | dominant | 4% |
| `0 4 7 6 → 5` | G7: G B D Db → C | dominant | 3.5% |

**Chord stays another bar**

| Shape | On C | Chord type | Share |
|---|---|---|---|
| `0 4 5 6 → 7` | C E F F# → G (the 5th) | major 15%, dominant 9% | |
| `0 -8 -7 -6 → -5` | C, down to E F F# → G | major 9%, dominant 6% | |
| `0 -2 -3 -4 → -5` | C Bb A Ab → G | dominant 13%, minor 16% | |
| `0 -1 -3 -4 → -5` | C B A Ab → G | major 5% | |
| `0 -1 -2 -3 → -5` | C B Bb A → G | dominant 6% | |
| `0 2 3 5` | C D Eb F | minor 10% | |
| `0 2 3 2 → 0` | C D Eb D → C | minor 7% | |

(The → 5th here is my reading: the count says only that the next first note isn't the root, and the 5th is by far the commonest of those.)

**Chord moves up a 5th** (I to V, IV to I): `0 1 2 6 → 7` 16%, `0 -2 -3 -4 → -5` 16% (115 bars, dominant). **Down a minor 3rd** (Cmaj7 to Am7 or A7): `0 0 -1 -2 → -3` 17% of only 66 bars.

**Two beats per chord** (1,188 dominant and 1,043 minor cases moving up a 4th): root, then for dominants 3rd above 31%, 5th 14%, 3rd below 12%, b5 (a semitone above the next root) 16% in both directions; for minors 5th 14%, b5 below 13%, major 3rd 13%, b3 10%.

**What's nearly absent:** root-3rd-5th-3rd: 6 bars in 4,122. Root-3rd-5th-7th upwards: 19. Root-3rd-5th-octave: 61. *(corrected)* Recounted, with half-diminished and diminished chords included: 10, 20 and 63 of 4,339. The base is bars with one chord, a note on every beat, starting on the root. What's rare is these exact *orders*. **27% of those bars contain only chord notes,** such as `0 -5 -9 -12`.

### Rules a program could follow [I, from the counts and Downes]

1. Choose the **target** first: the root of the next chord, in the octave that keeps the line between E1 and about D3. If the same chord goes on: on major and dominant chords its 5th (half the time), root (a quarter), or another chord tone. On minor chords root and 5th equally, then the b3. On half-diminished chords the root *(corrected)*.
2. Beat 1: the root (4 times in 5 when the chord is new), unless the previous bar already set another target.
3. Beat 4: a semitone below or above the target (half the time), else a whole step above, else the 5th of the next chord.
4. Beats 2 and 3: connect 1 to 4 in one direction if the gap allows, by scale steps, with chromatic steps to fill up or stretch. If the gap is too small, go the other way and come back, or jump to the 3rd below (`0 -8 -7 -6`).
5. Aim for a chord tone on beat 3 in about two bars out of three (65% in FiloBass) *(added by the check)*, and always keep one there when beat 1 wasn't one [S, Downes: "whenever beat 1 is not a chord tone, there is a chord tone on beat 3"]. Otherwise a strong direction may override it [S].
6. Change direction about every two or three notes. Don't repeat a pitch across a bar line.
7. Balance: after a leap, a step the other way [S, Downes].
8. A skip in about one bar out of four. Put it after 1 or after 4. (29% of the bars with a note on every beat have at least one *(corrected)*.)
9. Never the same bar shape twice in a row, also when the chords repeat up a step.
10. Last bar of the loop: aim at bar 1's root. That's what makes a loop turn.
11. *(added by the check)* At the top or bottom of the range, turn round, whatever the other rules say.
12. *(added by the check)* One chord for four bars: put the root on beat 1 of bar 1 and bar 3, and targets in between.

**Tried out** *(added by the check)*: rules 1-10 followed literally by a script, 3,000 times each over a ii-V-I, a blues and four bars of Dm7. Usable, rarely absurd. Two faults come back. Beat 3 is a chord note only half the time (real: 65%), so lines like `G2 Bb2 A2 G2` or `G1 A1 B1 Db2` drift: hence the change to rule 5. And over one minor chord the root doesn't come back in bars 2 to 4 in about four runs out of ten, so the chord gets vague: hence rule 12. Without rule 11 the script got stuck at the edges. Typical good results: `D2 E2 F2 F#2 | G2 ...` and `C3 B2 Bb2 A2 | G2 F2 E2 Db2 | D3`. Judged on paper, not heard. If quality matters more than variety, pick from the tables of shapes and use the rules to join them.

### Worked lines

**ii-V-I in C, built by rule** [I, pitches checked; every bar's shape is in the tables above, except A's last bar, which is bar 8 of the blues below, and B's last bar, which is mine: up the scale, then a semitone under D]
```
A, rising     Dm7 D2 E2 F2 F#2 | G7 G2 Ab2 A2 B2 | Cmaj7 C3 E2 F2 F#2 | G2 F2 E2 Eb2 | back to D2
B, falling    Dm7 D3 C3 B2 A2  | G7 G2 F2 E2 D2  | Cmaj7 C2 E2 F2 F#2 | G2 A2 B2 C#3 | back to D3
```

**ii-V-I, transcribed** [I-data, read from FiloBass files; professional bassists on Aebersold backing tracks]
```
to Eb, "Four"                Fm7 F2 G2 Ab2 A2 | Bb7 Bb2 Ab2 G2 F2 | Eb Eb2 D2 C2 B1 | Bb1 B1 C2 D2 | Eb2
to C, "Three Little Words"   Dm7 D2 E2 F2 F#2 | G7 G2 C3 D3 Db3 | C C3 Db3 D3 Db3 | C3 A2 G2 F2 | E2
to Ab, "Lady Bird"           Bbm7 Bb1 F2 Bb2 Ab2 | Eb7 G2 F2 Eb2 Bb1 | Ab Ab1 C2 Db2 D2 | Eb2 Bb2 Ab2 B2 | A2
```
The third starts its Eb7 bar on the 3rd, G, coming down from the line.

**ii-V-i in G minor** [S pic] L Downes (written an octave higher, sounding here). He calls them by direction:
```
up-down-up      Am7b5 A1 Bb1 C2 Eb2 | D7b9 D2 C2 Bb1 A1 | Gm6 G1 A1 Bb1 C2 | D2
down-up-down    Am7b5 A2 G2 F2 Eb2  | D7b9 D2 Eb2 F#2 A2 | Gm6 G2 F#2 E2 Eb2 | D2
```
Thinking in "this bar up, this bar down" is a good handle for a beginner. Both third bars head for the 5th, D.

**Turnaround, two beats each**, Cmaj7 A7 | Dm7 G7 [I, from the two-beat counts]: `C2 Bb1 A1 Eb2 | D2 Ab1 G1 B1 | back to C2`. Each second note is a semitone from the next root.

**Blues in C, transcribed** [I-data, FiloBass "C Jam Blues", first chorus]. Small notes after a slash are skips on the offbeat.
```
C7  C2 E2 Bb2 B2  | C7 C3 B2 Bb2 A2 | C7 G2 F2 E2/G2 D2 | C7 C2 B1 Bb1 E1
F7  F1 D2 F2/G2 E2 | F7 Eb2 A1 Bb1 D2 | C7 E2/D2 G1 C2 E2 | C7 G2 F2 E2 Eb2
Dm7 D2 E2 F2 F#2  | G7 G2/D2 A1 Bb1 B1 | C7 C2 E1 F1 F#1 | C7 G1 A1 Bb1 B1 | C2
```
Everything above is in here: the root is often missing in a second bar (bars 3, 6, 8, 12), semitones into nearly every change, falls over two bars and climbs out, four skips in twelve bars.

### Pedal and ostinato (modal and postbop)

- **Modal walking** [S pic] L Downes: one scale for many bars. Start on any chord tone, up or down; play the root on beat 1 every second bar, at least every fourth, to keep the mode clear. Paul Chambers often falls from the root through a passing note between 6th and 5th: `D C B Bb | A`. That's `0 -2 -3 -4 → -5` from the table above.
  Example line on Dm7: `D2 E2 F2 F#2 | G2 G#2 A2 B2 | C3 B2 A2 Ab2 | G2 F2 E2 Eb2` and round.
- **Pedal:** one note (root or 5th of the key) under moving chords. Plain `R---R---R---R---`, or long `R---------------`. [M] for the rhythms; I found no transcription I could check. It builds tension, usually for 4 or 8 bars before the next section.
- **Ostinato:** a short repeated riff. John Coltrane's "Acknowledgement" starts on a four-note bass motif, but Lewis Porter points out that Jimmy Garrison plays it as such only a few times and then keeps varying it [S-x]. Not written out here (it's the tune).
- Over-the-barline rhythms [S pic] L Downes: half notes shifted by a beat, `....x-------x--- | ----x-------x---`, or a note every three beats, `x-----------x--- | --------x------- | ----x-----------`. Both float against the drums.

### Bossa, samba and tumbao

Even 8ths.

| Name | Line | Notes | Evidence |
|---|---|---|---|
| **Bossa** | `R-----5-5-----R-` | On a chord change, the last R is already the next root. Locks with the kick | [S pic] L Fernandez |
| Samba | `R-----R-5-----5-` | 5th *below* the root, stronger on 3 | [S pic] L Downes |
| Samba, simplest | `R-------5-------` | Low 5th accented | [S pic] L Downes |
| **Tumbao, simple** | `R-----5-----O---` | Root, "and of 2", 4 | [S pic] L Downes |
| **Tumbao, syncopated** ("the most common pattern now used") | `R-----5-----O--- \| ------5-----R---` with the note on 4 held over the bar line | From then on, **no note on beat 1** | [S pic] L Downes, Fernandez |
| Tumbao over changes | the note on 4 is the *next* bar's root; the note on 2& is the chord that comes on 3 | F \| D7 \| Gm7 \| C7: `F1 C2 D2- \| A1 G1- \| D2 C2- \| G1 F1-` | [S pic] L Downes |

### Funk and fusion

"Chameleon" in words, from Hein's analysis [S] T ([article](https://ethanhein.substack.com/p/deconstructing-the-bassline-in-herbie-hancocks-chameleon)): each chord's root is reached by four chromatic notes walking up to it, and after the root come hits every three 16ths (the 3-3-2 "tresillo", `x..x..x.`) on the root, b7 and octave. The riff itself isn't written out here. I found no counted or transcribed set of fusion bass lines: **a gap.**

---

## 8. Periods

| Period | Pulse | Drums | Comping | Bass | Swing |
|---|---|---|---|---|---|
| **New Orleans / early** (to about 1930) | March, two-beat | Kick on all four or 1 and 3, buzz rolls on 2 and 4, woodblock, choked cymbal. **No ride, hi-hat only at the end** | Banjo or piano on every beat or on 2 and 4; stop time; stride | Roots and 5ths on 1 and 3, often tuba | Soloists about 57% [I-data] |
| **Swing era** (1930s-mid 40s) | Four even beats | Hi-hat pattern, four on the kick, brushes | Four-to-the-bar guitar; stride thinning out; Basie's few notes [M] | Walking in four | Soloists about 60% at medium tempo |
| **Bebop** (1940s) | Ride cymbal | Ride, 2 and 4 on the pedal, bombs, feathered kick | Sparse, irregular, offbeats, short shells | Walking, chromatic | Depends on tempo. At 134-227 bpm, where half of the database's bebop solos are, drums are at about 72-63%. Near even only at the fastest *(corrected, was "fast, so fairly even")* |
| **Hard bop** (1950s-60s) | As bebop, heavier | Shuffles, strong 2 and 4, cross-stick on 4 | Red Garland's and Wynton Kelly's offbeats; longer phrases | Walking with skips | Rhythm section 68-70%, soloists straighter |
| **Modal / postbop** (1959 on) | Looser | Broken ride, middle triplets, waves across bar lines | Tyner: strong, many offbeats. Evans: chords after 1 and 3 | Pedals, ostinatos, walking with freer targets | Rhythm 66-70%, soloists 54-58% |
| **Bossa / Latin** (1950s on) | Even 8ths | Section 5 | Held, offbeat, clave-related | Root-5th, tumbao | None |
| **Fusion, jazz-funk** (1968 on) | Even 8ths or 16ths, backbeat | Section 5 | Riffs rather than comping [M] | Riffs, electric | None, or light on 16ths |
| **ECM** (1970s on) | Even 8ths, no fixed pattern | Ride-led, floating | Long chords, colour [M] | Melodic, free of "one" [M] | None |
| **Contemporary, hip-hop** (1995 on) | Backbeat with shifted parts | Section 5, Dilla | Loops, samples' phrasing [M] | Late or early against the drums | Per part, not per song |

Shared by everything from 1930 to now: 2 and 4 is somebody's job; chord changes are announced early; nobody repeats a bar for long (until the last row, where looping is the point).

Disputed names: "two-beat" (for the bass, the whole feel, or the style), "bossa clave" (section 5), "ECM feel" (Bishop himself suggests "CTI feel").

---

## 9. What people get wrong, and where sources disagree

1. **"Swing is a triplet."** Only around 200 bpm for drums, and hardly ever for soloists.
2. **More swing = more jazz.** The soloist's *late downbeats* matter, and straighter lines are more modern.
3. **Looping a one-bar Charleston.** 1.3% of real bars. The same spacing moved around is normal *(added by the check)*.
4. **Chords on beat 1 of every bar.** The bass and drums have it.
5. **Walking only by arpeggio, always in the same order.** See above. *(corrected)* As a first step it's right: the bass book this report leans on most *begins* with root, 3rd, 5th and calls it "a great way to begin" [S] Downes. Also: root on 1 of *every* bar. When a major or dominant chord stays, go to the 5th.
6. **Snare comments as loud as the ride,** or a loud kick on all four beats.
7. **Accents on 2 and 4.** *Disagreement.* Butterfield and others report the 2-and-4 accent on the ride as usual, and the two GMD drummers do it [I-data]. In the lab study one of three did, one accented 1 and 3, one was even [S]. Chuck Israels, Bill Evans's bassist, calls strong accents there "perverse": great drummers accent evenly over a phrase, and the hi-hat is only a subtle counterweight [S] ([essay](https://chuckisraelsjazz.com/blogs/news/jazz-drumming-from-a-bass-player-composers-point-of-view)). Elvin Jones stressed the skips instead [S] L ([Learn Jazz Standards](https://www.learnjazzstandards.com/blog/learning-jazz/drums/how-to-comp-on-the-drums-like-elvin-jones/)). So: a small difference, and make it adjustable.
8. **Freddie Green's accents on 2 and 4:** books say yes, the thesis says no (section 6).
9. **Open or closed on 1?** Modern Drummer: hi-hat open on 1 and 3, closed on 2 and 4. Colleen Clark writes the opposite about Fletcher Henderson's drummer. The first is standard. *(corrected)* Hers is probably an older habit: she describes it for two drummers, and for one of them, Freddie Crump, she goes by a film.
10. **V-to-I in the bass:** some methods and Downes like the jump on beat 4; the counts say 9% up plus 5% down.
11. **Do tiny timing differences make swing?** Keil said yes. Nelias et al. found that random ones don't help, "which entails" that they can do harm; only the systematic late downbeat helps *(corrected, was "do harm")*. So a "humanise" knob that adds random timing won't make it swing.
12. The [Jazzbook page](https://jazzbook.readthedocs.io/en/latest/comping.html) defines the Charleston as accents on 2 and 4. That's wrong (W).

---

## 10. The app's current jazz lenses, checked

`JAZZ_OLD` and `JAZZ_MODERN` in `others.ts`, as they are today. A general fault: several strings use **odd steps** (3, 7, 11, 13). In a swing pattern that's the 16th next to the offbeat, and the app's 8th swing doesn't move it. I read them as slips for the neighbouring even step.

| Lens, part | String | Verdict |
|---|---|---|
| Both: ride "swing" + hi-hat | `x...x.x.x...x.x.` / `....x.......x...` | **Right** from the 1930s-40s on. For "old" in the New Orleans sense: wrong period, they had no ride |
| Old: ride "one skip" | `x...x.x.x...x...` | **Right**: variant A2, 12% of bars |
| Modern: ride "every 8th" | `x.x.x.x.x.x.x.x.` | **Right for bossa and even 8ths only.** With swing on, it's a shuffle |
| Old: snare "before 3" | `......g.........` | **Right**: a basic cell |
| Old: snare "late" | `..........g...g.` | **Right**: after 3 and 4 |
| Old: snare "after 1 and 3" | `..g.......g.....` | **Right** |
| Old: kick "on 1" | `x...............` | **Supported**, 10% of GMD bars. Plain though |
| Both: kick "one late" | `...........x....` | **Wrong grid** (step 11). Use `..........x.....` or, better, 4& `..............x.` |
| Modern: snare "off the beat" | `...g.......g....` | **Wrong grid** (3, 11) for swing. Fine over the even-16ths ECM ride. For swing, use middle triplets (⅓ of the beat) or steps 2 and 10 |
| Modern: snare "three" | `..g.....g.....g.` | **Plausible**, after 1, on 3, after 4. Not found as such |
| Modern: kick "just before 3" | `.......x........` | **Wrong grid** (7). Use `......x.........` |
| Charleston | `x-----x---------` | **Right** |
| Reverse Charleston | `..x.....x-------` | **Right** |
| Both: "late in the bar" | `......x-.....x--` | **Wrong grid** (13). `......x-......x-` is Red Garland, and one of the best-supported patterns there is. Change the hint too: before 3, then before the next bar. (Today's hint, "before beat 3, then after it", is false: step 13 is just after beat **4** *(added by the check)*) |
| Old: "one short, one long" | `..x-.......x----` | **Wrong grid** (11). `..x-......x-----` (after 1 and 3) is well supported |
| Old: "on 1 and 3" | `x---....x---....` | **Right** for a two-feel |
| Modern: "off the 8ths" | `...x-.....x-....` | **Unsupported** for swing (3). Possible in even 16ths. Use `..x-......x-....` |
| Modern: "long, then short" | `x--.....x-......` | Rhythm **plausible**; the hint is wrong: the second chord is *on* 3. Not modern in any way |
| Both: bass "four a bar" | `R---3---5---3---`, `R---3---5---7---` | **Rare in practice** *(corrected, was "wrong")*: 0.15% and 0.5% of real bars, though it's how teachers start. Keep one as "a first exercise" and add the shapes in section 7. Those need notes the letters can't say |
| Old: bass "two a bar" | `R-------5-------` | **Right** |
| Old: "walking with a skip" | `R---3---5---3-5-` | Skip's place **right** (after 4, 6%); the notes as above. The skip should be quiet |
| Modern: "open" | `R-------5-----5-` | **Right** rhythm: two-feel with a pick-up, 90 bars in FiloBass. Not specially modern |
| Modern: "broken walk" | `R---3---5-----R-` | **Plausible**, not found as such |
| Both: sub-title "old" / "modern" | | The two lenses don't differ in the ways the periods do. Section 8 says what would |

Missing altogether: a 4-bar anything, bossa, ECM, shuffle, two-beat, and empty bars.

House borrows the two Charlestons and the ride at double speed. Nothing here contradicts that, but the swung ride at half length becomes a pattern on swung 16ths, which is right only if the song swings 16ths.

---

## 11. The turn of a 4-bar loop

**Set-ups.** A *kick* (band accent) on 4& of the last bar, held into the new first bar, is the classic way round. What the drummer plays just before it is the set-up, "one to three 8th notes, or a longer fill" [S] L [Todd Bishop](https://cruiseshipdrummer.com/2023/06/09/kicks-and-setups-with-reed-01/). From his sheet of set-ups for 4& [S pic] L ([sheet](https://cruiseshipdrummer.com/2011/03/09/basic-big-band-set-ups/)). Swung; all in the last bar; the accent is crash + kick:

| Set-up | Snare (or toms) | Crash + kick |
|---|---|---|
| One note | `............x...` | `..............X.` |
| Two notes | `..........x.x...` | `..............X.` |
| Three notes | `........x.x.x...` | `..............X.` |
| Four 16ths | `........xxxxx...` | `..............X.` (straight 16ths; better at slower tempos) |
| Triplet | at 3, 3⅓, 3⅔, 4 | 4& |
| Turned round | kick `............x...` | crash + **snare** `..............X.` |

Afterwards the crash rings over beat 1, and **the ride comes back on beat 2**: `....x.x.x...x.x.`. Before a fill, play one plain quarter note on the ride on 2. Yamaha's lesson gives the same basic rule: play the two 8ths before the figure, then the figure [S] L ([Sammy K](https://hub.yamaha.com/music-educators/instruments/perc/jazz-figures-drum-set)).

**A quiet turn,** for small-group jazz: phrases B and C in section 4 already do it, with one kick on 4&, or kicks on 3 and 4 in bar 4. I'd offer these first: a crash every four bars gets old quickly [I].

**The whole band at the turn** [I, from Galper's "more activity at turnarounds" and the bass rules]:
```
           bar 4                  bar 1
ride       x...x.x.x...x...   |  ....x.x.x...x.x.
snare      ..........g.x...   |  ................
kick       ..............x.   |  ................
chords     ..............n-   |  --------........
bass       four notes ending a semitone from bar 1's root
```

**Where:** NMEA's audition rule is a fill every 8 bars [S]. In a 4-bar loop, a small mark every time round, and a bigger one as a variation you choose.

---

## 12. Teaching it

**Order** [I, following Proulx, Walsh, Rupp and Retzlaff, Downes]:

1. *Pulse.* Tap 1 2 3 4, clap 2 and 4. That's the hi-hat.
2. *Swing.* Hear even and swung 8ths on the ride; move the knob; then change the tempo and hear why the knob must move.
3. *The ride pattern* over it.
4. *Bass in two,* root and 5th. Then in four. Downes begins with the notes of the chord and then works on leading into the next one *(added by the check)*. After that by *targets*: first only beats 1 and 4, then fill in 2 and 3.
5. *One chord a bar.* First on 1 (dull), then on 4& with the next chord (alive). This is the moment anticipation becomes audible.
6. *Charleston, reverse Charleston,* then mixing them, then leaving a bar out.
7. *One drum comment* per two bars.
8. *The turn.*
9. Then the other feels: bossa first (nothing swings, everything loops, so it suits an app).

**Words, with plain definitions:**

| Word | Meaning |
|---|---|
| Swing | Offbeats come later than halfway, so notes go long-short |
| Offbeat, the "and" | Halfway (or, swung, later) between two beats |
| Comping | Playing chords behind a melody or solo, in an irregular rhythm you make up |
| Anticipation, push | A chord played just before the beat it belongs to |
| Head, solo | The tune itself; the improvising on its chords |
| Ride | The big cymbal that keeps time with a ringing "ding" |
| Skip | The short note in the ride pattern, or a light extra note in a bass line |
| Walking | A bass line of one note per beat, always on its way to the next chord |
| In two, in four | The bass plays two or four notes a bar |
| Approach note | The note just before a target, a small step from it |
| Feathering | Kick on every beat, so soft you miss it only when it stops |
| Bomb | One sudden loud kick |
| Brushes | Wire fans instead of sticks: a hiss with taps in it |
| Cross-stick | The stick laid on the snare and clicked on the rim |
| Pedal | One bass note held or repeated while chords change above it |
| Clave | The two-bar rhythm Cuban music is built around |
| Turnaround | The last bars, which lead back to the start |
| Set-up | A few drum notes announcing an accent |

**Recordings that show it most clearly** (named by the sources; I haven't listened):
- Comping on offbeats: Red Garland, "C Jam Blues" (Walsh); "If I Were a Bell" with Miles Davis (Learn Jazz Standards).
- Walking with rhythm in it: Paul Chambers on Miles Davis, "Straight, No Chaser" (Downes, who says to listen to how it fits the soloist).
- Swing-era time: Jones-Smith Inc., "Shoe Shine Boy".
- Drums building behind a solo: Max Roach behind Clifford Brown's trumpet solo on Sonny Rollins's "Pent-Up House" *(corrected)*, from almost nothing to "cascade" (Butterfield).
- Even 8ths: Keith Jarrett, *Belonging*.

---

## 13. Weak spots

- **Nobody has listened.** All timing is from software or pictures.
- **The counts have been redone** by a second agent *(corrected)*. The comping count still depends on an automatic piano transcription, on software that often misplaces beat 1, misses two-note chords, and measures pianists accompanying themselves. I expect real comping behind a horn to be *busier*. The Cool Struttin' example is.
- **Ballads:** no swing data below 100 bpm beyond a track or two.
- **Guitar comping** after Freddie Green (Wes Montgomery, Jim Hall, modern): nothing transcribed.
- **Two-beat drumming** with kick on 1 and 3: not found in transcription. Second-line and street-beat grooves: not covered.
- **Bebop drumming** by named players (Clarke, Roach, Philly Joe): I found analyses I couldn't open. A [study of Philly Joe Jones's comping](https://etnomusikologia.journal.fi/article/view/143368) was behind a bot check, and I left it. *(corrected)* It now opens normally and is free to read. Used above. It has notation of whole passages, the best next source for hard bop drums.
- **Elvin Jones, Tony Williams:** described, not transcribed.
- **Fusion:** one groove, no bass lines. **Contemporary:** hip-hop productions measured, jazz drummers not.
- **Pedals and ostinatos:** rhythms from general knowledge.
- **Montuno** (Cuban piano): only seen on Fernandez's sheet, not transcribed here. It belongs with harmony too.
- Corcoran and Frieler (2021), *the* study of soloists' 8ths in WJD, was only read through others' summaries (the JTD paper: 1.41:1, or 58.5%, over its swing tracks).
- Jazz waltz and other metres: left out, as the app's grid is 4/4.

**Next, in this order:** let someone who plays jazz look at sections 4, 6 and 7; listen to the 4-bar phrases in the app; repeat the comping count for accompanists behind horns; find transcriptions for bebop drums and fusion bass.

---

## 14. Sources

**Studies and data (C)**
- Friberg and Sundström: [ASA lay summary](https://acoustics.org/pressroom/httpdocs/137th/friberg.html), [KTH "Ensemble Swing"](https://www.speech.kth.se/music/performance/Texts/ensemble_swing.htm) (charts opened). The 2002 *Music Perception* article itself wasn't read.
- Honing and de Haas 2008, [Swing Once More](https://mcg.uva.nl/mcg-2023/papers/honing-haas-2008.pdf)
- Nelias et al. 2022, [Downbeat delays are a key component of swing](https://www.nature.com/articles/s42005-022-00995-z)
- Cheston et al. 2024, [Jazz Trio Database](https://transactions.ismir.net/articles/10.5334/tismir.186) and its data
- Hofmann et al. 2017, [The Tight-interlocked Rhythm Section](https://pmc.ncbi.nlm.nih.gov/articles/PMC5706983/)
- Benadon 2006, [Slicing the Beat](https://docdrop.org/download_annotation_doc/Benadon---2006---Slicing-the-Beat-Jazz-Eighth-Notes-as-Expre-a9iu8.pdf) (passages)
- Butterfield 2010, [Variant Timekeeping Patterns](https://mtosmt.org/issues/mto.10.16.4/mto.10.16.4.butterfield.html) (T/C, examples opened)
- Riley 2023, [FiloBass](https://arxiv.org/pdf/2311.02023) and its scores
- Nurmi 2023, [dissertation on Chambers and Carter](https://jyx.jyu.fi/bitstream/handle/123456789/88426/978-951-39-9695-6_vaitos_2023_09_02_jyx.pdf) (abstract, basic statistics, figures 5-10)
- [Weimar Jazz Database](https://jazzomat.hfm-weimar.de/), [Groove MIDI Dataset](https://magenta.tensorflow.org/datasets/groove): data only

**Transcriptions and analyses of recordings (T)**
- Cleary, [Summer Comping Trip](https://blog.uvm.edu/tgcleary/2015/07/13/summer-comping-trip-a-play-by-play-analysis-of-two-great-jazz-soloist-accompanist-combinations/) (two pages of the Sonny Clark score)
- Smithsonian Folkways, [Birth of an Icon](https://folkways-media.si.edu/docs/lesson_plans/FLP10111_the_birth_of_an_icon.pdf)
- Colleen Clark for Zildjian, [Evolution of the Ride Pattern](https://ae.zildjian.com/education/evolution-of-the-ride-pattern/evolution-of-the-ride-pattern-installment-1/) (1 to 3; a maker's site, but doctoral research)
- Hein, [Dilla Time](https://ethanhein.com/wp/2022/dilla-time/), [Get Dis Money](https://ethanhein.substack.com/p/get-dis-money), [Dilla Time in "Chameleon"](https://ethanhein.com/wp/2022/dilla-time-in-chameleon/), [Chameleon bass line](https://ethanhein.substack.com/p/deconstructing-the-bassline-in-herbie-hancocks-chameleon), [D'Angelo](https://www.musicradar.com/artists/in-the-hands-of-lesser-musicians-this-would-simply-sound-sloppy-in-dangelos-hands-its-perfectly-imperfect-the-precise-right-amount-of-wrong-a-music-professor-breaks-down-the-genius-of-dangelo)
- *(added by the check)* Lukkarinen, [Breaking down five core elements of the improvised drum set comping of Philly Joe Jones](https://etnomusikologia.journal.fi/article/view/143368) (T/C)
- Elliott, [Chameleon drum grooves](https://drummercafe.com/education/lessons/herbie-hancock-chameleon-drum-grooves)
- Butterman, [thesis on Freddie Green](https://pettersenwww.freddiegreen.org/technique/butterman_thesis.pdf) (passages); De Clercq, [Improvised Counterpoint](https://freddiegreen.org/technique/declercq.html) (passages)

**Lessons (L)**
- Rupp and Retzlaff, [sample pages](https://hudsonmusic.com/wp-content/uploads/com.magappzine.miketestapp.00003-sample.pdf); Mike Clark, [The Post-Bop Drum Book, sample](https://hudsonmusic.com/wp-content/uploads/postbopdrumbook-sample.pdf)
- NMEA audition sheets [A](https://www.nmeanebraska.org/assets/docs/All-State/Jazz-Band/Jazz-Scales/Set-A/All-State%20Jazz%20Drum%20Set%20A.pdf), [B](https://www.nmeanebraska.org/assets/docs/All-State/Jazz-Band/Jazz-Scales/Set-B/NMEA%20All-State%20Jazz%20drum%20set%20B.pdf), [C](https://www.nmeanebraska.org/assets/docs/All-State/Jazz-Band/Jazz-Scales/Set-C/Drum%20Kit%20Styles%20Set%20C.pdf), [D](https://www.nmeanebraska.org/assets/docs/All-State/Jazz-Band/Jazz-Scales/Set-D/NMEA%20All-State%20Jazz%20drum%20set%20D.pdf)
- *(added by the check)* The four Todd Bishop pages below refuse an ordinary program (error 406), so I couldn't re-read them. Everything tagged with them, the ECM feel and the set-up table included, rests on one reading.
- Todd Bishop: [comping with Rothman](https://cruiseshipdrummer.com/?p=257), [ECM feel](https://cruiseshipdrummer.com/2012/02/22/a-crash-course-in-the-ecm-feel/), [set-ups](https://cruiseshipdrummer.com/2011/03/09/basic-big-band-set-ups/), [kicks and set-ups](https://cruiseshipdrummer.com/2023/06/09/kicks-and-setups-with-reed-01/)
- Fidyk, [Swing hi-hat](https://moderndrummer.com/2012/01/jazz-drummers-workshop-swing-hi-hat/); McCaslin, [Elvin triplets](https://jonmccaslinjazzdrummer.blogspot.com/2011/01/more-elvin-triplets.html); [Elvin comping](https://www.learnjazzstandards.com/blog/learning-jazz/drums/how-to-comp-on-the-drums-like-elvin-jones/); [FreeDrumLessons](https://www.freedrumlessons.com/drum-lessons/snare-drum-comping.php); [Yamaha figures](https://hub.yamaha.com/music-educators/instruments/perc/jazz-figures-drum-set)
- Fernandez, ["Latinizing" Your School Jazz Ensemble](https://www.clark.edu/about/arts-events/music/jazz_festival/documents/latinpercussionclinicfernandez2020.pdf)
- Galper, [Comping](https://www.halgalper.com/?p=533); Walsh, [Comping](https://jazz-library.com/articles/comping/) and [Red Garland](https://jazz-library.com/articles/red-garland/); Proulx, [Comping guide](https://pianowithjonny.com/piano-lessons/jazz-piano-comping-guide-beginner-to-pro/) and [Two-feel](https://pianowithjonny.com/piano-lessons/how-to-play-a-two-feel-bass-line-on-piano/); Learn Jazz Standards, [Comping 101](https://www.learnjazzstandards.com/blog/what-is-jazz-comping/)
- Downes, *The Jazz Bassline Book*, [23 sample pages](https://content.alfred.com/catpages/01-ADV15019.pdf) (the PDF doesn't name its author; attribution [M])
- Israels, [Jazz Drumming, From a Bass Player's Point of View](https://chuckisraelsjazz.com/blogs/news/jazz-drumming-from-a-bass-player-composers-point-of-view)
- The Pudding, [Wonky](https://pudding.cool/2023/06/groove/)

**Background:** Wikipedia on Stride, Tumbao, Kenny Clarke. **Weak (W):** Jazzbook.
