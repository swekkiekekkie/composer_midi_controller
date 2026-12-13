# House drums and groove

> Research report, 2026-12-13, kept in full. Written by a research agent, checked by a second one ([check](check.md)), and corrected where that check found mistakes (marked *corrected*). Nobody has listened to the records. Start at [the house overview](README.md).
>
> **Steps are numbered 1–16 here.** [The harmony report](harmony.md) numbers them 0–15.

Research date 2026-12-13. Tutorial pages (Attack, MusicRadar, NI, Amped, Myloops) were downloaded and their tutorial text read. For Wikipedia, the Edwards lecture, Mixmag, Gray Area, Mixgraph, Melodigging and the academic paper I downloaded the page and read the relevant passages, not every word. Anything seen only as a search snippet says so. Attack Magazine's step grids are published as screenshots; I opened the images and transcribed them by measuring note positions against the 16th grid. "[S grid]" means that. Transcription is mine, so a slip is possible, but every grid was checked against the page's own text and mismatches are listed.

**Tags**: [S] directly supported. [I] inferred, reasoning given. [M] general knowledge, no source found.

**Notation**: 16 characters, step 1 first. `x` hit, `X` accent (clearly louder than other hits in the same row), `.` rest. Ghost (quiet) hits are put on their own "ghost" row, because the x/X/. alphabet has no ghost symbol. Two bars are separated by ` | `. Steps 1, 5, 9, 13 are beats 1 to 4; steps 3, 7, 11, 15 are the offbeats ("and"); even steps are the 16ths that swing moves.

**Read this first: what kind of evidence this is.** Most [S] patterns are ONE tutorial author's example beat in a style. They prove "this is a competent example of the style", not "this is the pattern of the style". Only facts listed under "Well-supported core" are backed by several independent sources.

---

## 1. Well-supported core (safe to encode as rules)

| Fact | Support |
|---|---|
| Kick `x...x...x...x...` in all house styles below | [S] Wikipedia House music (four-on-the-floor; bass drum "on beats one, two, three, and four"), MusicRadar classic house, NI, Amped Studio, and 11 of the 12 house-type Attack grids read (the exception is Garage Shuffle, section 8) |
| Clap and/or snare `....x.......x...` | [S] same sources. Attack's Rolling Deep House has no clap at all, so it is a near-anchor, not an absolute one |
| Hat on the offbeats `..x...x...x...x.`, usually open | [S] Wikipedia ("off-beat hi-hats"), MusicRadar ("offbeat OPEN HI-HAT on all the 1/8th notes between the kicks"), NI ("classic house trope"), Amped (positions 3, 7, 11, 15), most Attack grids |
| Groove lives in quieter hits on EVEN steps (hats, shaker, rim, ghost snare), with varied velocity | [S] MusicRadar ("skippy feel ... additional hi-hats ... quieter than the main open hi-hat"), Amped, Attack throughout |
| Swing = delay of even 16ths only | [S] Roger Linn, see section 2 |
| House tempo 115-130 BPM overall | [S] MusicRadar, Wikipedia, Ableton Learning Music, all give exactly 115-130 |

Two consequences for the app:
- Kick on quarters, clap on 2 and 4 and offbeat hats all sit on ODD steps. Swing does not move them. **A pattern with only those voices sounds identical at 50% and 66%.** Swing is only audible if some voice plays even steps. [I] arithmetic from Linn's definition.
- Amped Studio states the anchor/vary split outright: what makes it house is "the balance between the steady elements (kick and snare, always in the same place) and the rhythmic variation layered on top (hats and percussion, where all the groove decisions happen)". [S]

Core sources:
- https://www.musicradar.com/news/beat-building-how-to-make-classic-house
- https://blog.native-instruments.com/drum-patterns/
- https://ampedstudio.com/blog/how-tomake-a-house-beat/
- https://en.wikipedia.org/wiki/House_music
- https://learningmusic.ableton.com/make-beats/tempo-and-genre.html

### Generic house patterns from non-Attack sources

MusicRadar / Future Music "classic house", 4-bar loop [S, positions given in text as n/16]:

```
kick               x...x...x...x...
clap               ....x.......x...
open hat           ..x...x...x...x.
closed hat         x...x...x...x...
feel hat 1 (quiet) .......x.x......     slightly late / 16th swing
feel hat 2 (quiet) ..x............x | .x.............x   step 2 of bar 2 slightly late
bars 3-4 = bars 1-2, plus a quiet late snare on step 16 of bar 4
crash on step 1 of bar 1
```
The author says this is mainstream Defected/Toolroom style, not a historical Chicago reconstruction.

Native Instruments house beat, 123 BPM [S, text]:

```
kick        x...x...x...x...
clap        ....x.......x...
closed hat  x.x.x.xxx.x.x.x.    8ths plus a swung 16th before beat 3 (step 8)
open hat    ..x...x...x...x.
snare       ...............x    quieter, swung, end of bar
```

---

## 2. Swing: definition and figures

Roger Linn, inventor of the drum-machine swing setting, https://www.attackmagazine.com/features/interview/roger-linn-swing-groove-magic-mpc-timing/ [S]:
- "I merely delay the second 16th note within each 8th note. In other words, I delay all the even-numbered 16th notes within the beat (2, 4, 6, 8, etc.)"
- 50% = no swing. 66% = "perfect triplet swing".
- "for straight 16th-note beats (no swing), a swing setting of 54% will loosen up the feel without it sounding like swing".
- "a 90 BPM swing groove will feel looser at 62% than at a perfect swing setting of 66%" (his example is 90 BPM, not house tempo).
- "Between 50% and around 70% are lots of wonderful little settings".

Attack's own convention: "For Beat Dissected we're always talking about 16th-note swing and we use the convention where 50% is straight timing" (Attack reply, comments on the Stripped Workout page). [S] https://www.attackmagazine.com/technique/beat-dissected/deep-house-stripped-workout-beat-dissected/

Delay of each even step, in ms [I, calculated: (swing - 0.5) x 30000/BPM]:

| BPM | 54% | 58% | 60% | 62% | 66.7% |
|---|---|---|---|---|---|
| 120 | 10 | 20 | 25 | 30 | 42 |
| 124 | 10 | 19 | 24 | 29 | 40 |
| 130 | 9 | 18 | 23 | 28 | 38 |

Reported swing by style (all 50%-straight convention unless noted):

| Style | Figure | Source |
|---|---|---|
| 80s-style Chicago | 50-55%; text: "We've gone for straight timing" | [S] Attack |
| Modern take on Chicago | 55-60% | [S] Attack |
| Deep house | 50-60 (Stripped), 55-60 (Soulful Deep), 60-70 (Rolling), 70-80 (Dusted, suspect), "roughly 54-62%" (Myloops) | [S] |
| Generic 90s house | spec box 55-60%, but the step text applies "MPC 16 Swing-67" | [S], self-contradictory |
| Jazzy house | 59% | [S] Attack, one source |
| NJ / US garage | 58-63% (2017 page), 70-80% (2013 page, suspect) | [S] Attack |
| Garage generally | "usually sits 62-66%" | [S] Myloops (low authority) |
| Generic house | 60% | [S] Amped |
| UK garage | 68/69 (Attack), 60-65 (Attack 2-step), 50-60 (MusicRadar) | [S] |

**Working ranges I would encode** [I, centre of the table, discarding the suspect 70-80%]:
Chicago 50-55, deep 54-62, soulful 54-60, jazzy 56-62, US/NJ garage 58-66, quick garage-y house 60-66. The ORDER (Chicago straightest, garage most swung) is better supported than any single number.

---

## 3. Classic / Chicago house

**Tempo** 120-125 BPM [S] Attack. Whole-genre range 115-130 [S].
**Swing** straight to very light, 50-55% [S]: "We've gone for straight timing, but you could also ... add a little swing".

Source: https://www.attackmagazine.com/technique/beat-dissected/80s-style-chicago-house/ (TR-707/606 sounds). Two bars [S grid]:

```
kick        x...x...x...x.x. | x...x...x...x.x.
kick ghost  ................ | .......x........
snare       ....x.......x... | ....x.......x...
clap        ....x.......x..x | ....x.......x..x
closed hat  XxXxxxXxxxXxxxXx | xxXxxxXxxxXxxxXx
open hat    ..x...x...x...x. | ..x...x...x...x.
rim (707)   .x.....x..x..x.. | xx.....x..x..x..
```
Text/grid mismatch: the text mentions the extra kick on the last offbeat for bar 1 only; the grid shows step 15 in both bars. The text calls the backbeat "very simple ... second and fourth beats"; the grid adds a clap on step 16.

Second source, modern sound: https://www.attackmagazine.com/technique/beat-dissected/21st-century-chicago-house/ , 120-125 BPM, 55-60% [S grid]:

```
kick        x...x...x...x... | x...x...x...x.x.     step 15 a bit quieter, "turnaround variation"
clap        ....x.......x.x. | ....x.......x.x.
closed hat  xx.xxxx.xx.xxx.x | same     steps 2, 6, 10, 14 quieter
open hat    ..x....x..x...x. | same     deliberately NOT the plain offbeat
tambourine  ..x...x...x...x. | same
rim         .x.x.....x.x.... | same
```

**Rim rule**
- [S] Attack: you can put the rim "pretty much anywhere in the bar", "but triggering it on even-numbered 16th note divisions helps to create a syncopated rhythm and adds a jacking feel".
- [S] Amped: place a hit, count three steps, place the next, mostly between the kicks: "That rhythmic tension is the principle behind jackin house drums, from 1980s Chicago through today." Steps 8, 11, 14 in the first grid are exactly three apart. [I]
- [S] Wikipedia: a signature riff "especially in early Chicago house, is built on the clave pattern".

**Anchors**: kick, backbeat, offbeat open hat [S]. 16th closed hats are typical in both grids but the accent shape varies.
**Vary**: rim, extra kick on step 15, extra clap on 15/16, mutes.
**Variation**: "A classic Chicago trick is to mute different drum sounds in different sections of the track ... Cutting out the clap or snare would work well" for a few bars, then bring back. [S] Attack. Prefer mutes over fills for this style. [I]
**Ride / shaker**: no source pattern found for Chicago.

---

## 4. Deep house

**Tempo** 110-125 [S] Wikipedia Deep house; 120-125 in three Attack pages; 110-115 in Attack's Soulful Deep; Amped: "Classic and deep house tends toward 120-124". Default 120-122. [I]
**Swing** roughly 54-62% [S] Myloops; Attack pages range 50-60 to 60-70.

### 4a. Stripped deep house, the safest default [S grid, 1 bar]
https://www.attackmagazine.com/technique/beat-dissected/deep-house-stripped-workout-beat-dissected/ (120-125, 50-60%)
```
kick         x...x...x...x...
clap         ....x.......x...
open hat     ..x...x...x...x.
closed hat   .......x.......x
808 sub kick ...x..x.........      tuned low layer, quasi-bass
```

### 4b. Dusted deep house [S grid, both bars identical]
https://www.attackmagazine.com/technique/beat-dissected/dusted-deep-house/ (120-125; printed swing 70-80%, do not use, see section 11)
```
kick         x...x...x...x...
kick ghost   ......x.........     velocity about 96 of 127, so "lighter", not faint
clap         ....x.......x...     nudged a few ms EARLY
open hat     ..x...x...x...x.     808, short
hat ghost    .x.....x........     velocity about 50-60
chord stab   ..x.............     sampled chord, "first offbeat of each bar"
```

### 4c. Rolling deep house [S grid, 1 bar]
https://www.attackmagazine.com/technique/beat-dissected/rolling-deep-house/ (125, 60-70)
```
kick         x...x...x...x...
open hat     ..x...x...x...x.
hat ghost    .........x......
shaker       ...x.......x....
tom (909)    ..x....x..x.....
perc         .x.......x......
```
No clap in the source. Mismatch: the text says tom on "the 3rd, 9th and 11th"; the grid clearly shows step 8, not 9. I trust the grid (8 avoids the kick).

### 4d. Dusty sample-based "Soulful Deep House" [S grid, both bars identical]
https://www.attackmagazine.com/technique/beat-dissected/soulful-deep-house/ (110-115, 55-60%, live soul/jazz drum samples)
```
kick         x...x...x...x...
snare        ....x.......x...
clap         ....x.......x...     a few ms EARLY, "sloppy"
closed hat   x...x...x...x...
open hat     ..X...x...X...x.     step 15 the quietest
mid hat      ...x...x.x......
shaker       XxXxXxXxXxXxXxXx
tambourine   .x....x..x....xx
```
Text: "the groove will mainly come from the percussion parts"; shaker velocity variation is "essential".

**Anchors**: kick, backbeat, offbeat hat. **Vary**: everything on even steps.
**Ghosts** [S] Myloops (a vendor blog, low authority, no grid): rimshot on "e of 2" and "a of 3" = `.....x.....x....`; shaker on every 16th alternating 50/70/45/65; conga on the "and of 1" every other bar.
**Arrangement** [S] Myloops: "Resist the urge to add a drum fill every 8 bars. Deep house prefers tiny shifts, a dropped kick on the last beat of a 16-bar phrase, an extra open hat, a shaker triplet". Also clap on beat 4 only for an intro. Consistent with Wikipedia's "steady hypnotic repetition that notably avoids other dance genres' emphasis of energy build-up and release". [S]

---

## 5. Soulful house (gospel / vocal)

**This is the weakest-sourced style for patterns. I found no step grid for a vocal/gospel house record or tutorial.** Attack's "Soulful Deep House" is a dusty 110-115 BPM instrumental deep house beat; do not present it as gospel house.

**Tempo** [S] Mixgraph catalogue statistics, 354 tracks tagged soulful house: median 124, middle half 122-125, 10th-90th percentile 120-126. https://www.mixgraph.io/bpm-for/soulful-house (automated site; its numbers are measured, its prose reads as generated, so I ignored the production advice). Melodigging gives 122-127 (soulful) and 120-128 (gospel), low authority. Use 120-126, default 124. [I]

**Swing** "Keep swing subtle" and "Program swing subtly" [S, low authority] https://www.melodigging.com/genre/soulful-house and https://www.melodigging.com/genre/gospel-house . 54-60% [I].

**Instrumentation** [S, same low-authority pages]: steady four-on-the-floor; "crisp off-beat hi-hats"; "lively handclaps on beats 2 and 4"; "occasional tambourine for extra lift"; "shuffling, humanized hi-hats; add congas/shakers for flow".

**Suggested pattern** [I]: the universal core, plus the shaker and tambourine rows from 4d, which fit the description above. A reasonable construction, not a documented one.
```
kick         x...x...x...x...     [S core]
clap         ....x.......x...     [S core]
open hat     ..x...x...x...x.     [S core]
shaker       XxXxXxXxXxXxXxXx     [I, from 4d]
tambourine   .x....x..x....xx     [I, from 4d]
tambourine, simple alternative  ....x.......x...     [M, gospel backbeat tambourine; no source found]
snare ghost  ...............x     [I, from NI generic house]
```
**Anchors**: as core. **Conga patterns, live fills**: expected in the style [S, described], but no pattern found. Leave out or label as a guess.

---

## 6. Jazzy house

"Jazzy house" is a loose label, not a genre with an agreed drum pattern. [I, only one tutorial found; no history source treats it as separate for drums]

**Tempo** 123; **swing** 59% ("MPC 16 Swing - 59") [S], single source: https://www.attackmagazine.com/technique/beat-dissected/jazzy-house/ , modelled on Project Pablo, Ross From Friends and Hidden Spheres, i.e. 2010s lo-fi-leaning house, not 1990s jazz-house.

Four-bar loop; bars 3-4 repeat 1-2 except where noted [S grid]. Shown as bar 1 | bar 2:
```
kick          .x..x...x...x... | x...x...x...x...
kick quieter  x............... | .......x........      bar 1 step 1 about vel 53; bar 2 step 8 about 35
kick barely   ................ | .........x....x.     vel about 5, inaudible, safe to omit
clap          ....x.........x. | ....x.......x...       bar 1 second backbeat pushed late, to step 15
rim           ...x..x...x...x. | ...x..x...x...x.
rim ghost     ............x... | ............x...
snare ghost   .......x.x...... | ...............x
open hat 909  ..x...x...x...x. | ..x...x...x...x.
open hat 707  ..x......x...... | ..x......x......       quiet
closed hat    .x...x.....xxx.x | .x...x..x..xxx.x     loudest on 2 and 12 (and 9)
tambourine    .x...x...x....x. | .x...x...x....x.
cowbell       ..x....x........ | ..x..x.x...x....     quiet
cowbell bar 4 (busier)  .x.x.x..x..x....
clap bar 4    adds a ghost on step 12
```
Oddities not to generalise: the weak kick on beat 1 followed by a stronger one on step 2 (bars 1, 3), and the clap moved to step 15.

**Safe simplified version** [I: core plus this source's rim and snare ghosts]
```
kick         x...x...x...x...
clap         ....x.......x...
open hat     ..x...x...x...x.
rim          ...x..x...x...x.
snare ghost  .......x.x...... | ...............x
```
**Ride**: many people expect a jazz ride here. I found no source for a swung jazz ride (ding-ding-a-ding) in house. Do not encode one as "correct"; jazz ride uses 8th-note swing while house swing is 16th-note swing, so they are different subdivisions. [S for jazz: NI places rides on quarters plus the last 8th-note triplet of alternate beats; I for the conflict]
**What makes it jazzy** is mainly harmony and samples, not the drum pattern. [M]

---

## 7. US garage / New Jersey house

**Tempo** 120-125 and 123-127 [S] two Attack pages; Wikipedia's UK garage article refers to "the 120bpm popular in the US". Default 122-124. [I]
**Swing** clearly more than Chicago. 58-63% [S] Attack 2017. Near-triplet is historically defensible: Todd Edwards (New Jersey) says his Ensoniq EPS quantise "had this great, really hard triplet shuffle, so that really made this sound what it was", and that Kenny Dope's "wonderfully shuffly beats ... shuffly 16 triplets were very big". [S] https://www.redbullmusicacademy.com/lectures/todd-edwards . Triplet = about 66%. [I]

Asked how garage differs from house, Edwards answers "Shuffly, and swingy beats and whatnot. And again, a lot more sampling", and "to me, it was just house music with shuffly beats". [S] (He is answering with UK garage partly in mind.)

### 7a. 90s Jersey House, 909 [S grid]
https://www.attackmagazine.com/technique/beat-dissected/90s-jersey-garage-house/ (120-125; printed swing 70-80%, see section 11)
```
kick         x...x...x...x... | x...x.x.x...x...     step 7 slightly quieter
clap         ....x.......x... | ....x.......x...     a few ms EARLY; last clap of bar 2 much earlier (see note)
snare        .x.............. | .x..............     filtered noise snare "after the first kick"
open hat     ..x...x...x...x. | ..x...x...x...x.
closed hat (quiet)  .........x...x.. | .x...x.....x.x..     velocities about 50-95, all different
clap 2       ................ | .........x......     low in mix, optional
```
Note: in the grid the last clap of bar 2 starts about 0.7 of a 16th before step 13, close to where a swung step 12 falls. The text calls this "the characteristic 'jack'". Encode as step 13, or as a deliberate step-12 push variation. [I]

### 7b. Jersey Garage [S grid, both bars identical]
https://www.attackmagazine.com/technique/beat-dissected/jersey-garage/ (123-127, 58-63%)
```
kick         x...x...x...x...
snare + clap ....x.......x...
hat 1 (quiet)..xx.......x....
hat 2 + 3    ..x...x...x...x.
perc snare   ..X..xX...X.xxXx
```
Use 7b with about 60-62% as the default: the cleanest grid with a plausible swing figure.

**Anchors**: kick, backbeat, offbeat hat, AND audible swing on quiet even-step hits. Without even-step hits it is not garage. [I]
**Vary**: where the quiet hats fall (7a never repeats a bar), ghost snare, extra kick.
**Phrase ends** [S] 7a: for a turnaround at the end of a 16- or 32-bar section "don't try to be too subtle, a liberal sprinkling of crash cymbals should do the job nicely".
**Generic 90s house, close relative** [S grid] https://www.attackmagazine.com/technique/beat-dissected/90s-house/ (122-127):
```
kick           x...x...x...x... | x...x...x...x...
clap + snare   ....x.......x... | ....x.......x...
open + closed  ..x...x...x...x. | ..x...x...x...x.
closed ghost   .x.....x.x.....x | .x.....x.x.....x
snare 2        .........x...... | .......x.x.....x
```
**MusicRadar** "90s garage-esque": kick 4/4, 909 clap on 2 and 4 pulled back 5 ms LATE, open hat offbeat, "closed hats, rimshots and ghost snares fit around the main hits", MPC swing, quiet tambourine loop. [S, no grid] https://www.musicradar.com/tuition/tech/how-to-create-a-crunchy-retro-house-beat-with-groove-601696

---

## 8. Quicker, swung, garage-y house

Not an established genre name that I could source. Treat it as a preset: US garage drums at the top of the house tempo range. [I]

**Tempo** 125-130 [I]: house tops out at 130 in three sources; London DJs played US garage imports at about 130 [S] Wikipedia 2-step. At 130 with 4x4 kick and heavy swing you are at the border with speed garage/4x4 UKG, and drums alone will not separate them. [I]
**Swing** 60-66% [I].
**Pattern**: use 7b or 7a faster [I], or this one:

Bumpin' House [S grid] https://www.attackmagazine.com/technique/beat-dissected/bumpin-house/ (122-127, "Maschine 15%"):
```
kick          x...x...x...x... | x...x...x...x..x
snare         ....x.......x... | ....x......x.x..      bar 2 fill: beat 4 replaced by hits either side
snare 2       ................ | ...............x
closed hat A  ..x...x...x...x. | ..x...x...x...x.
closed hat B  xxxxxxxxxxxxxxxx | same     small velocity changes
open hat      ...x.......x.x.. | ...x.......x.x..
ride          x............... | ................     single hit marking the 2-bar start
tom mid       .........x.x.... | ................
tom low       ..............x. | ................
```
"Maschine 15%" is on a 0-100 scale, not the MPC scale. The grid shows even steps about 8% of a step late, i.e. about 54% MPC. [I, measured] So this example is only lightly swung.

Garage Shuffle [S grid] https://www.attackmagazine.com/technique/beat-dissected/garage-shuffle/ (120-125, 60-65%): **broken kick, not four-on-the-floor.** Use only as a labelled "broken/2-step-leaning" variation:
```
kick         X......x..X..x.. | same
snare        ....x.......x... | same      ghost on step 16
hat          ..x...x...x...x. | same
hat ghost    .x.......x...x.. | same
shaker       ...x.......x.... | ...x.......x....      quiet extra hits on 10, 11 in bar 1
snap         ....x.......x... | same
```

---

## 9. UK garage is a separate genre (4x4 / speed garage / 2-step)

**Status** [S] Wikipedia UK garage: "a genre of electronic music which originated in England in the early to mid-1990s", "defined by percussive, shuffled rhythms with syncopated hi-hats, cymbals, and snares, and may include either 4/4 house kick patterns or more irregular '2-step' rhythms", usually about 130 BPM; influences are garage house, jungle, Jamaican sound system, ragga, R&B, rave. Edwards: there was "almost like a rift between house music and UK garage at the time". [S] RBMA.
**Counter-view**: AllMusic's genre breadcrumb files UK garage under "Electronic > House" [S, search-result title only, not opened]. So "derived from house, normally treated as its own genre" is safe; "has nothing to do with house" is wrong.

| | House side (US/NJ garage) | UK side |
|---|---|---|
| Tempo | 120-127 | about 130; Reason 128-135; Wikipedia 130-138 for dancefloor UKG |
| Kick | four on the floor | 4x4/speed garage: four on the floor. 2-step: beats 2 and 4 removed and the third kick shifted [S Wikipedia] |
| Bass | house bassline | heavy sub / jungle-influenced [S Reason, Wikipedia] |
| Swing | 58-66 | 60-69 in most tutorials |

**Borrowed from US garage** [S]: the records themselves. DJs took US imports (Masters At Work dubs, Todd Edwards) and pitched them from about 120 to 130; UK producers then imitated the result (Reason, Wikipedia 2-step and UK garage). Hence the shuffle, the offbeat hats, the backbeat and the chopped vocals. Wikipedia Speed garage: "Garage House, when played at 130 bpm, became known as speed garage", and its sound "was first developed by American producers" (Edwards, Armand Van Helden).
**Added in the UK**: sub-bass weight, jungle/ragga elements, later the broken kick. [S]

2-step core, three independent sources agree [S] (Reason "step 1 and 11"; MusicRadar kick on beat 1 and "an 8th note after the third beat"; Attack grid):
```
kick         x.........x.....
snare/rim    ....x.......x...
hat          ..x...x...x...x.
```
Attack UK Garage, 124-132, MPC 68/69 [S grid]: kick `x.........x..... | x.x.......x.....`, rim `....x.......x...`, quiet rim `.......x........ | .......xxx......`, soft hat and cabasa `..x...x...x...x.`. https://www.attackmagazine.com/technique/beat-dissected/uk-garage/
Attack Rolling 2-Step, 122-128, 60-65% [S grid]: kick `x..........x..x. | ........x..x..x.` (no kick on the one of bar 2, which the author calls unusual), snare `....x.......x...`. https://www.attackmagazine.com/technique/beat-dissected/rolling-2-step-garage/
**No explicit step grid for 4x4/speed garage was found.** House core plus garage shuffle at about 130 is the inference. [I]

Other UKG sources: https://www.reasonstudios.com/news/post/how-to-make-uk-garage , https://www.musicradar.com/how-to/uk-garage-tutorial , https://en.wikipedia.org/wiki/UK_garage , https://en.wikipedia.org/wiki/2-step_garage , https://en.wikipedia.org/wiki/Speed_garage , https://www.attackmagazine.com/technique/beat-dissected/interplanetary-criminal-style-garage/ (kicks on a 16th-triplet grid, 128 BPM, "16th-note triplet rim shot fills").

Naming trap: "garage" meant US vocal house in 1980s-90s usage and means UKG to most people now. Mixmag: in the UK the Jersey sound "became known as garage ... while in NJ itself they simply called it club". [S] https://mixmag.net/feature/best-new-jersey-house-records . Label the presets "US garage / New Jersey house" and "UK garage", never bare "garage". (Jersey club is a third, different style: its kick is a broken tresillo pattern.) [S] https://splice.com/blog/drum-patterns-different-genres/

---

## 10. Ride, and variation over 2, 4, 8+ bars

**Ride** (thinly sourced)
- Offbeat ride `..x...x...x...x.` added in a later section to raise intensity "without changing the core pattern". [S] Amped
- Closed hat + ride layered on each offbeat. [S] MusicRadar bassline house, 128 BPM (a UK style) https://www.musicradar.com/how-to/build-a-bassline-house-beat-in-4-steps
- "Throw in extra ride cymbals after 16 bars, and things will step up a notch." [S] MusicRadar tips https://www.musicradar.com/how-to/6-beat-programming-tips
- Quarter-note ride `x...x...x...x...` and 8th-note ride are also used. [M]
- Ride is an arrangement layer, not a defining voice of any style here. [I]

**2 bars: change one or two quiet or extra hits in bar 2, keep anchors** [S, from grids]
- extra kick in bar 2: step 7 (NJ), 15 (21st C. Chicago), 16 (Bumpin')
- more ghost snares in bar 2: `.........x......` then `.......x.x.....x` (90s House)
- hat ghosts moved (NJ, MusicRadar)

**4 bars** [S]: bars 3-4 = bars 1-2 plus one quiet snare on step 16 of bar 4 (MusicRadar); busier cowbell in bar 4 (Attack Jazzy). Amped warns fills every 4 bars make it "busy and restless". So at 4 bars use a pickup, not a fill.

**8 and 16 bars** [S]
- "At the end of every eight or 16 bars, simply add or remove kick notes to signify change." MusicRadar tips
- "Drum fills usually work best at the end of 8 or 16 bars, not 4"; a snare fill "in the last beat of the final bar". Amped
- "A classic house production trick is to send the snare or clap to a cavernous reverb on the last beat of an eight- or 16-bar segment." MusicRadar tips
- Deep house: avoid a fill every 8; drop the last kick of a 16-bar phrase. Myloops
- Crash on step 1 of a new section (MusicRadar, Attack UKG); crashes at 16/32-bar turnarounds (Attack NJ)
- Add or remove whole layers (shaker, ride, clap). Attack Chicago, MusicRadar tips

Encodable moves for the last bar of a phrase [I, built from the statements above]:
```
drop last kick        kick   x...x...x.......
kick pickup           kick   x...x...x...x.x.
snare pickup          snare  ....x.......x..x
one-beat snare fill   snare  ....x.......xxxx
displaced backbeat    snare  ....x......x.x.x      [S grid] Bumpin' House, two snare sounds
```

---

## 11. Disagreements and common misconceptions

1. **Swing percentages are not comparable between tools.** MPC/Linn/Logic: 50 = straight, about 66 = triplet. Other tools: 0 = straight. A peer-reviewed interview study (Danielsen et al., Popular Music 2023, https://www.cambridge.org/core/product/BBC410F9849DB982AEBFACEA14D38F32/core-reader  , relevant passages read) reports producers Seeb using "22-40 per cent swing (zero representing a straight sixteenth-note pattern and 100 per cent representing a sixteenth-note triplet shuffle)". That is about 54-57% on the MPC scale. [I, conversion] "Maschine 15%" is a similar case. State the scale in the data.
2. **"70-80% swing" on two Attack pages** (90s Jersey, Dusted Deep). Taken literally it is past triplet (66.7%); 75% is a dotted-16th feel, beyond Linn's "around 70%". It conflicts with Attack's own later Jersey page (58-63%) and with 55-60% elsewhere. Either another scale or an exaggeration. Do not use. [I]
3. **Attack 90s House contradicts itself**: spec 55-60%, step text MPC 67. The grid image matches about 65-67%. [S + measured]
4. **Clap early or late?** Attack (Jersey, Dusted, Soulful Deep): a few ms EARLY. MusicRadar: 5 ms LATE. Myloops: 2-6 ms LATE. Linn: delaying the snare on 2 and 4 and random timing are things he has "never found ... to do much good"; with good dynamics and swing "the groove works best when the notes are played at exactly the perfect time slots". There is no rule. Default: on the grid.
5. **"House must be swung" / "house is straight".** Both wrong. Chicago-style is near straight; garage is heavily swung. [S]
6. **Swing everything or only hats?** Attack's 90s House commits swing to all hits; Myloops says only hats, shakers and ghosts. With kicks and claps on odd steps it makes no difference; it matters only for kick/clap pickups on even steps. [I] Swing those too, or they clash with swung hats. [M]
7. **Open hat always on every offbeat?** Usually, but 21st-Century Chicago moves one (`..x....x..x...x.`), and Myloops puts closed hats on the offbeats and the open hat only on the "and of 4".
8. **Clap always present?** Rolling Deep House has none; muting it is a "classic Chicago trick".
9. **"Garage = 2-step".** US garage is four on the floor; 2-step is a later UK development. MusicRadar still notes that many UK garage tracks have a 4/4 kick. [S]
10. **Is US garage slower than Chicago house?** Fikentscher (UNESCO Courier, quoted in Wikipedia's House music footnotes, original not read): garage "is slower and more gospel oriented than 'house'". Gray Area says Levan's Paradise Garage sets were "typically slower in tempo" than Knuckles's or Hardy's. But 1990s-style Jersey tutorials sit at 120-127, equal or faster. Different eras; do not encode "slower".
11. **The TR-909 defines all house.** Attack's 80s Chicago example uses 707 and 606; Wikipedia lists 808, 909 and 707. [S]
12. **Deep house tempo** has two camps: 110-125 (Wikipedia) and 120-125 (tutorials). Both fit 120-122.

---

## 12. Confidence summary

| Style | Tempo | Swing | Core pattern | Detail voices |
|---|---|---|---|---|
| Chicago | high | medium-high (one explicit source, plausible) | high | medium, 2 grids from one magazine |
| Deep | high | medium | high | medium, 4 grids from one magazine |
| Soulful/gospel | medium-high (measured) | low | high (generic core) | **low, no grid found** |
| Jazzy | low-medium, 1 source | low-medium, 1 source | medium | **low, 1 idiosyncratic example** |
| US/NJ garage | high | medium (clearly swung, number 58-66) | high | medium, 2 grids plus an artist interview |
| Quick garage-y house | inferred | inferred | inferred | low, not a sourced genre |
| UKG 2-step (reference) | high | medium | high, 3 sources | medium |

Known limits: nearly all grids come from one publication; no measured transcriptions of classic records (MAW, Kerri Chandler, Blaze, Marshall Jefferson, Larry Heard) were found; I read images and text but did not listen to audio. Sound on Sound had nothing relevant in the searches. Before shipping, have someone who knows the genre listen to at least sections 5, 6 and 8.
