# Fact-check of the app's breaks content

> An agent that didn't write it checked `BREAKBEAT` and `HOUSE_BREAKS` in `src/engine/lenses/breaks.ts`, 2026-12-13: against the reports, the original pages, and what the app's own code plays. Steps count from 0. It describes the content as it was then. Nobody listened to any record. **Applied since:** all of A and B, except B22 (tags that could be higher, kept low to be safe).

**In short.** The patterns are copied carefully: no hit of any break is in the wrong place. What's wrong: short chords in House breaks turn into a 1.5 second drone, the long bass skips the root of chords, and some descriptions say things the notes don't do.

## A. Must fix

**A1. House breaks: short chords become a long, late drone (`sounds.chords: 'pad'`, with `src/audio/sounds.ts`).**
- The pad takes 0.35 s to fade in. At 128 bpm a 16th is 0.12 s. When a note ends before the fade-in does, the later "go to sustain" event cancels the release. I ran the same envelope in Chromium: a chord of one or two steps reaches full loudness after 0.35 s and then stays at 80% until it's cut off, at about 1.5 s.
- It hits every rhythm here with chords of 1 or 2 steps: `threes`, `threes-late`, `two-bar-stabs`, `two-bar-piano`, `held-pickups`, `hole-on-three`, `with-snare`. At 132 bpm three steps are too short as well, so `rave-piano` fails too. This is the first lens that uses the pad.
- Fix in `playTone`: add `const attack = Math.min(spec.attack, duration / 2);` and use `attack` in place of `spec.attack` in the two lines below it (the ramp, and the start of the sustain event). With that, the same test gives a short chord that fades out normally.
- Without touching the audio code: `sounds: { chords: 'keys', bass: 'bass', lead: 'pluck', drums: 'kit' }`.

**A2. Bass `long-sub`: it doesn't play the root of the next chord (`held` in `src/engine/ideas/bass.ts`).** The long note only moves when it isn't in the new chord at all. What comes out now:

| Chords | Bass now | Trouble |
|---|---|---|
| Am7, D7, a bar each | A, then C all through the D7 bar | the 7th in the bass, no D |
| Am7, Dm7 (the vamp `two-minor`) over 4 bars | A C · C · A C · C A | **never a D in the whole loop** |
| Am, G, F, Dm (the vamp `falling-minor`) | A C · G · F A · A A | no D under Dm |

- On the record it's one line over one key centre. Here the line promises to follow the chords.
- Fix: in `held`, replace `!chordPitchClasses(r.chord).has(mod12(note.pitch))` by `mod12(note.pitch) !== bassClass(r.chord)`. Tried in a copy: A C · D, and A C · G · F A · D A. Over one chord it stays as it is on the record. The import of `chordPitchClasses` goes.
- One test then has to change, `ideas.test.ts` line 333: over Am and F it expects the C to stay. It becomes `bassOver(['Am', 'F', 'Am', 'F']).slice(0, 3)` → `[[9, 0, 6], [0, 6, 10], [5, 16, 16]]`. All other engine tests pass.

**A3. Bass `long-sub`: the words are false.** "Two notes in two bars" is false in bars 3–4 (three notes), and as soon as the chord changes every bar. "Mostly waiting" is false: there isn't one step of silence. (In MusicRadar's version the sound itself fades away. The app's bass keeps sounding.)
- name → `Long notes`
- hint → `Very few notes, each held until the next: the root, then the 3rd. Where the chord changes, it moves to the new root.` (true after A2)

**A4. Groove `new-day`: "The second kick of each “boom-boom” drags" is false.** The kicks are 0, 2, 10, 11, 15. Swing moves only 11 and 15. The second kick of the first pair is on step 2 and stays on the grid. (On the record it's 1 ms early in one bar and 22 ms late in the other.) In the pair over the bar line it's the *first* one that is late.
- hint → `Fat and simple. After beat 3 the kick plays twice, and the second one drags.`

**A5. Groove `funky-president`: "The kicks limp in pairs towards beat 3" is false.** The kicks are 0, 3, 7, 9, 10. The only pair comes after beat 3. What limps is 3, 7 and 9. (The report has the same sentence.)
- hint → `Three of its five kicks come just off the beat and late, so it limps. One clear open hat after beat 3. It needs its swing.`

**A6. Bass `roots-two-bars`, the new hint for House breaks: "weaving around the beats" is false.** The notes are on 0, 4, 7, 10, 12: beats 1, 2 and 4 are played.
- hint → `Only roots: on beats 1, 2 and 4, with a few in between, under long chords.`
- The original in `house.ts` has the same fault: "weaving around the kick" → `Only roots: with the kick on beats 1, 2 and 4, and a few in between, under long chords.`

**A7. Groove `electro-kick`: "in the places the old breaks use" isn't true of all of them.** Bar 1 has a kick on step 1, which none of the 13 counted breaks has.
- hint → `Five or six quick kicks a bar, mostly where the old breaks put them, with quiet, even hats.`

## B. Should fix

**Rights**
- **B1. Bass `high-pairs` is the complete bass line of "Hot Pants".** Bonedo's notation of the vamp is these five notes, repeated. The [overview](README.md) says to show such lines as "how that record goes". Hint → `High pairs, then a deep long note after beat 3. This is the whole bass line of that record: learn from it, and change it for your own.`
- **B2.** `jumps` is also a literal bar of "Super Bad", but only every other bar of its riff. `heard` says so. `long-sub` is the whole sub line of the MusicRadar version, so sparse that I wouldn't worry. The other recognisable hooks are rightly absent (Cold Sweat, Chameleon with its climb, Jungle Boogie's end, the acid line). Drum patterns by name are fine.

**Tied to a kick or snare that isn't always there**
- **B3. Bass `with-kick`.** The second note is on step 10. `missing-kicks`, `early-snare` and `think` have no kick there. The name also looks like the app's own "With the kick of Drums", which does follow your kick. Name → `Where the kick usually is`, hint → `On 1 and half a beat after 3. Most breaks have a kick in both places.`
- **B4. Row openHat `after-3`**, "together with the kick there": same reason. → `One a bar, half a beat after 3, where most breaks have a kick.`
- **B5. Chords `with-snare`.** "Exactly on both snares" isn't true where a snare moves (Amen, Cold Sweat, `missing-kicks`, `early-snare`), and it doesn't say how busy it is. → `Seven chords a bar. Two land on beats 2 and 4, where the loud snares usually are, and the last one is the longest.`
- **B6. Fills on grooves with a clap or rim.** On `breakbeat-house` the clap stays on beat 4 when the snare goes (`break-hole`) or moves (`break-late`, `break-early`), so you still hear a backbeat. The rim of `two-kicks` does the same.
  - `break-late`: `rows: { snare: '..X.', clap: '....', rim: '....' }`
  - `break-early`: `rows: { snare: 'X.....', clap: '......', rim: '......' }`
  - `break-hole`: `rows: { snare: '....', clap: '....', rim: '....' }`

**Descriptions that are incomplete or misleading**
- **B7. Groove `amen-two`.** You won't find this pair of bars on the record: it's bar 1, then bar 3 with bar 4's crash. The loud ride isn't explained either. → `Bar 1 of the record, then bar 3, where the last snare comes late. The loud ride is the crash from bar 4. Handy as a short loop.`
- **B8. Chords `hole-on-three`.** There's a fourth chord, on step 11. → `Two short chords, a longer one on beat 3, and one more right after it. Leave beat 3 free in the bass.`
- **B9. Bass `three-three`.** The hits are evenly spaced (0, 3, 6), so "odd gaps" and "quick" mislead. "Several funk classics" is two in the reports. Name → `Three, then silence`, hint → `Three notes, three 16ths apart, then silence. “Chameleon” and “Jungle Boogie” start with this rhythm.`
- **B10. Row kick `pushed`.** "One just after" is step 10, half a beat after. → `On 1, just before beat 3, and half a beat after it.`
- **B11. Row kick `double`.** It also has two at the start. → `Two at the start, two quick ones after beat 3.`
- **B12. Vamp `falling-minor`.** "The minor fourth" reads as an interval. → `A minor chord, two major chords stepping down, then the minor chord on the fourth. How long each lasts is a guess.`
- **B13. Groove `move`.** There's an extra kick on step 2, and "nearly every break" is proven for famous breaks only (12 of 13; in funk in general about half the bars). → `A plain beat, but the kick on beat 3 comes half a beat later, and there’s an extra one after beat 1. Nearly all famous breaks have that late kick.`
- **B14. `about` of House breaks.** "Soft and long on purpose" isn't true of eight of the twelve chord rhythms offered, and "on purpose" is our own guess. Last sentence → `Long, soft chords come first here: they leave room for busy drums.`

**`heard`: say which part, or nobody will find it.** The app prints "Hear it in …".
- **B15.** `after-three` → `The Honey Drippers, “Impeach the President” (the guitar, once the band is in)`
- **B16.** `hole-on-three` → `James Brown, “Sex Machine” (the guitar)`
- **B17.** `with-snare` → `The Winstons, “Amen, Brother” (the organ, before the break)`. In the break itself there's no organ.
- **B18.** `funk-one` → `James Brown, “Sex Machine” (until the bridge)`. The bridge is on another chord, so "it never moves" isn't true of the record.
- **B19.** `rave-piano`, `long-sub`: the source is a magazine's rebuild of the record. Its text says "here, you can see the chords used", which is a claim about the piano. About the bass notes it claims nothing. Keep `heard` for the piano. For the bass: remove it, or check it by ear first.

**Evidence and loudness**
- **B20. Groove `missing-kicks`: `sourced` → `derived`.** The hits are right, but the woodblock and the two-note conga are left out, the quiet snare is at 90–98 of 127 in the source, and the ride is flattened. The article says the ride is "considerably higher" in loudness when it falls together with the main snares. Closer: ride `['x.g.x.x.x.g.X...', 'x.g.x.x.x.X.....', 'x.g.x.x.x.g.X...', 'x.g.x.x.x.X.....']`.
- **B21. Chords `with-snare` and `after-three` lost their accents.** The source has accents on 4 and 12, and on 10. `x-x-X--x-x-xX---` and `..........X---..` work in the parser and in `applyRhythm`; only the test's list of letters for chords forbids `X`.
- **B22. Could be higher:** row snare `early` is `derived`, but MusicRadar and Attack give kick 0 and 6 with snare 4 and 10 as it stands. `jumps` is exact for its bar. Keeping them low is safe.

**Tempo and swing texts**
- **B23. Breakbeat:** "pick a famous one and its own swing is offered" isn't true of `think`. → `… pick a famous one, and where its swing was measured, it’s offered here.`
- **B24. House breaks:** "Usually 122 to 132 bpm" is our own choice. The lessons say 118–125, 128, 130 and 130–135. → `Roughly 120 to 132 bpm, …`

**Short patterns**
- **B25.** In a pattern of 2 bars, `amen` gives two nearly plain bars and `missing-kicks` has no bar without a kick, while the hints talk about bars 3 and 4. Say "Needs four bars." in both hints, or have the app say it.

## C. Right as it is

**Strings.** By script, every string against the reports: no hit is out of place. All differences:
- Amen: the crash on step 10 of bar 4 is a loud ride (the hint says so in `amen`).
- Chords `after-three`: no accent, no muted scratch on 14. `hole-on-three`: without the single notes and the 13th chord. `with-snare`: no accents. `four-bars`: three long marks shortened, as the report says they're played.
- Bass `three-three` and `with-kick`: made by us from the 3-3 opening and the count, tagged `derived`.
- `long-sub`: the last note is above the root, on the source below it.
- `two-kicks`: two of four bars, without the light switch. `electro-kick`: without the open hats and the holes in the closed ones, tagged `derived`.
- Rows `no-one` and openHat `offbeats` aren't strings in these reports. The first is `derived`; the second is in the breakbeat house lesson, with one quiet hit more.

**Opened again myself:**

| Item | Original | Result |
|---|---|---|
| Amen, 4 bars | Ainsworth table 2 | right. The kick under the snare on 7 and the quiet last snare were decided in [drums.md](drums.md) |
| Impeach, 5 bars | fig. 30 | right |
| It's a New Day, Funky President | figs. 34, 35 | hits right; hints A4, A5 |
| Funky Drummer, bars 1 and 2 | fig. 24 | right |
| Think, 4 times | fig. 27 | right (bar 23) |
| Apache, bars 7–13 | fig. 31 | right |
| Cold Sweat | table 5, partly (it's the solo) | agrees for kick and snare in bar 1. Bar 2 rests on the earlier check |
| `high-pairs` | Bonedo's PDF | exact: high Eb on 0, 1, 6, 7, low Eb on 10 for six steps |
| `jumps` | fig. 26, bars 4 and 6 | exact: D, high D, A, D, A, D, A |
| `after-three`, `with-snare`, `hole-on-three` | figs. 21, 16, 25 | rhythm right |
| `rave-piano`, `long-sub` | MusicRadar's piano rolls | 0, 4, 7, 10, 13; and A, C, A, C, low E at the same places |
| `breakbeat-house` | Attack's pictures | right, loudness too. Rightly `sourced` |
| `missing-kicks` | Attack's pictures | hits right, see B20 |
| `two-kicks` | MusicRadar's picture | right for what it includes |
| `electro-kick` | Attack's pictures | kick and snare right |

**Swing** (50 + 25 × amount), against the measured values:

| Groove | App | Measured |
|---|---|---|
| Amen | 52.5% | 52.4 and 54.5 |
| Impeach | 60% | 60.9 and 58.3 |
| New Day | 61% | 60 and 63 |
| Funky President | 61.5% | 61.5 |
| Funky Drummer | 51.75% | 51.7, 51.9, 52.4 |
| Cold Sweat | 51.75% | 51.7, twice |
| Apache | 53% | 53.7 and 52.4 |

Think has none, which is right: "more than 1.1 to 1" from one hit a bar. Presets: 52% and 60%; 50% and 53%. All fine. Tempos 112, 96, 128 and 124 are fine.

**Vamps.** In A minor or C major the degrees, qualities, modes and lengths come out right: Am7 D7 · C9 · Am Dm Em · Am G F Dm · Fmaj7 Cmaj7. They match the reports' numerals. Where the length is a guess, the hint says so.

**What the code plays** for House breaks over Am, G, F, Dm · Am7, D7 · Am for four bars · Fmaj7, Cmaj7:
- **Chords:** nothing clashes or rings into another chord. `electric-piano` plays the next chord early, as meant.
- **Bass:** apart from A2, every note belongs to its chord. `sparse-bass` adds the 7th to a plain minor chord, which is fine, and plays the octave on a plain major one.
- **Empty bars:** none by accident. `after-three-long` and `after-three` are silent until step 10, as the hint says.

**Hints that are right:** all others not named above, also the borrowed ones over a broken kick (`threes`, `threes-late`, `two-bar-stabs`, `two-bar-piano`, `held`, `electric-piano`, `skippy`, `sparse-bass`, `offbeat-bass`). None of them still mentions a kick on every beat.

## D. Not checkable

- **How anything sounds on the records**, so also whether "Hypnagogic" has exactly this piano rhythm and this bass.
- **Hooktheory wasn't opened.** The chords of `rave-three`, `falling-minor`, `floating-major` and part of `funk-pair` rest on the reports, one anonymous transcriber each. How long each chord lasts is unknown.
- **Not opened again:** Funklet and Lucerne (Cold Sweat bar 2, Good Foot for the row `busy`), the pages on "Chameleon" and "Jungle Boogie", the MusicRadar drum and bass grids, the Olive page (`break-roll`), and the house sources, which have [their own check](../house/check.md).
- **Opinions:** "handiest way to loop it", "makes any broken kick sound like a dance floor", "ties a sparse beat together". Harmless, but no source says them.
