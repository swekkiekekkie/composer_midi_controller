# Jazz: chords, progressions, voicings and reharmonisation

> Research report, 2026-12-13. Written by a research agent and checked by a second one the same day: see [check-harmony.md](check-harmony.md). Changes are marked *(corrected)* or *(added by the check)* where they stand. Nobody has listened to the records. The rhythm section and the styles and melody have their own reports.

## 0. How to read this

**Tags.** **[S]** a page I read says or shows it (codes are explained in section 15). **[S-x]** I only saw it in a search result. **[N]** I counted it myself in a published set of chord charts. **[I]** I worked it out, with the reason. **[M]** general knowledge, no source found.

**Source rank.** **T** transcription or analysis of a named record · **L** lesson, made-up example · **C** corpus or academic · **W** weak.

**Numerals** are measured from the major scale of the tonic, also in minor: `bVII7` in C minor is B♭7. Lower case is minor. `ø` is half-diminished (m7♭5), `o7` is diminished seventh. Durations are in beats of 4/4, so `4` is one bar.

**MIDI numbers:** middle C = C4 = 60. Voicings are written from low to high.

**The counts [N].** This matters, because most numbers below come from here:

- **JHT**: 1,170 jazz tunes as chord charts with composition year, key and beats (Jazz Harmony Treebank files, taken from the iRealPro app, C1). 977 are labelled major, 193 minor. "x% of tunes" means the pattern occurs at least once.
- **JS**: 1,382 charts, also from iRealPro, with the extensions written out (C2). Matched to JHT by title for the years (1,088 matched).
- **WJD**: the Weimar Jazz Database, 456 solos on named recordings, each with a style label and its chord chart (C3).

Three limits. The charts are **what players use today**, not what was played in 1930. Salley and Shanahan report that iReal charts agreed about 94% with fake books [S] C4, and fake books have mistakes of their own. The year is the year the **song** was written, not the record. WJD's chords come mostly from lead sheets, and were only sometimes transcribed from the recording [S] C5. I saw visible errors (the chart of Killer Joe repeats its bars wrongly). So differences between periods are probably understated for old jazz, where modern charts add sevenths.

JHT simplifies the chord symbols: 9, 13 and altered chords all become `7`. Its `m` is a plain minor chord **or an m9**, its `^7` includes maj7♯11, and slash basses are gone. *(added by the check)*

**Four more things the counts can't show.** *(added by the check)*

- **The periods are different repertoires, not only different times.** The tunes from before 1940 are mostly songs for theatre, film and dance (Gershwin, Rodgers, Porter, Berlin, Kern). Those from 1960 on are mostly pieces by jazz players (Shorter, Jobim, Corea, Hancock). "Fades after 1950" means "jazz composers wrote it less", and not "players stopped using it", since they went on playing the old songs.
- **What players add while playing isn't there:** substitutions, extra turnarounds, Coltrane or Dameron changes over a standard. A low number means "rarely part of the composed tune".
- **One key per tune.** For patterns measured from home ("V7 to iii7"), a passage in another key is missed. "Any key" counts don't have that problem. The key label looks wrong in at least 2 to 3% of the tunes (the chord on the "key note" is missing or has the other mode; Naima is labelled B♭ minor).
- **WJD's style names aren't dates.** Its recordings run from 1936 to 1986 for "swing" (half of them after 1948), 1959 to 2001 for "postbop" (half after 1986) and 1969 to 2009 for "fusion".

**JAAH, a check on real recordings.** *(added by the check)* 113 recordings from 1917 to 1989 whose chords were transcribed from the sound, with keys per section (C6). Small, but it's what was played. Where it contradicts the charts, it's mentioned below.

---

## 1. The short version

1. **Jazz harmony is mostly one move:** the bass drops a fifth, over and over. 53% of all root changes in the charts are exactly that [N] JHT (57 to 60% in tunes from before 1940, 44% from 1960 on *(added by the check)*). Its usual form is **ii–V–I** ("two-five-one"): in C, Dm7, G7, Cmaj7. It's away, tension, home. 74% of the tunes have it in some key [N]. That is the major form with a minor ii; 84% if you count the minor form too. It's 88% of the tunes from before 1930 and 51% of those from 1960 on *(added by the check)*.
2. **Two notes carry it: the 3rd and the 7th of each chord.** In a ii–V–I, one of the two stays and the other falls a step at each change. (In a chain of dominants, D7 G7 C7, both fall a semitone.) *(corrected)* That's why jazz chords sound as if they melt into each other.
3. **Old jazz goes home to a 6th chord or a plain triad, modern jazz to a major 7th.** The change came with bebop, in the 1940s, and was gradual: the 6th stayed in use next to it. *(corrected)*
4. **Most famous tricks replace the V chord** or put another chord in front of it.
5. **From the end of the 1950s jazz could also stand still** *(corrected: Davis's Milestones is from 1958, So What from 1959, and there were earlier vamps)*: one chord for 8 bars (So What), or chords that float without wanting to go anywhere (Maiden Voyage). Then colour and spacing do the work that movement did before.
6. **Spacing is half the sound.** Leave the root to the bass, keep the 3rd and 7th around middle C, put the colourful notes on top.
7. **For loops:** turnarounds and vamps are made to go round. A blues and a song with a bridge are made to *go somewhere*, and lose something in a 2- or 4-bar loop. A ii–V–I works as a loop if the resting chord is short: Dm7 G7 | Cmaj7 is as common a repeated 2 bars in the charts as Cmaj7 Am7 | Dm7 G7 (14 tunes each). *(corrected)*

---

## 2. What's well supported, and what's one example

### Safe as rules

| Claim | Support |
|---|---|
| ii–V–I is the basic unit. Major: m7, 7, maj7. Minor: m7♭5, 7, then a minor tonic | [S] O1 (L/C), [N] |
| Most common speeds: **2 beats, 2 beats, then home** (62% of occurrences) or **1 bar, 1 bar, then home** (30%) | [N] JHT, 4/4 tunes |
| Chords last 2 beats (56%) or 1 bar (32%). Two bars: 6%. One beat: 5% | [N] JHT |
| A dominant chord moves down a fifth 60% of the time, down a semitone 11% | [N] JHT |
| The home V7 goes to I 70% of the time (major tunes), to iii7 6%, to vi under 1% *(added by the check)* | [N] JHT |
| Guide tones (3rd and 7th) are kept, root and 5th can go | [S] O3, P1, P9, K1 |
| Tritone substitution works because both chords share the same 3rd and 7th, swapped | [S] O2, E1 |
| Added sixth became the normal tonic in the late 1920s and early 1930s, the tonic major 7th in 1940s bebop | [S] M1 (C) |
| Half-diminished ii chords going to altered dominants: a bebop interest, on record in 1944–45 (Gillespie). Not new: in the charts ø–V7–i is as common in tunes from the 1930s (44%) as from the 1940s (42%) *(added by the check)* | [S] G1 (T), [N] |
| Rootless left-hand voicings are from the 1950s and not heard on records from the 1910s to 1940s | [S] L1 (L), teacher's statement |
| 1960s postbop weakens the dominant on purpose: sus chords, ♭IImaj7 in place of ♭II7, slash chords | [S] B1 (C, a review summarising Waters 2019) |
| Vertical spacing: wide below, narrow above | [S] O3, P8 |

### One example, or one source

- The exact voicings in section 7 are **lesson examples**, except where a record is named.
- North Portland (Glasper) is one tune. Brown Sugar and The Root (D'Angelo) are neo-soul, not jazz. They are all I have for the contemporary period.
- Which pianist invented what. Sources credit Jamal, Garland, Kelly and Evans differently.
- "Upper structures II, ♭VI and VI are the most played": Levine, quoted in S1. A teacher's experience, not a count.

---

## 3. Chord vocabulary by period

### 3.1 The numbers

Share of the chord symbols in WJD, each tune counted equally, duplicates of the same title within a style removed [N]. "Tonic" is which chord type sits on the key note in the major-key tunes.

| Style (tunes) | plain dom. | altered dom. | sus | maj. triad | 6, 6/9 | maj7 | m7 and up | m6 | ø | dim. | Tonic chord is mostly |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Traditional (21) | 48% | 1% | 0 | 34% | 0.4% | 0.3% | 4% | 0.3% | 1% | 4% | triad 72%, dom7 23% |
| Swing (44) | 45% | 2% | 0.1% | 15% | 5% | 8% | 18% | 0.6% | 1% | 3% | triad 41%, maj7 20%, dom7 18%, 6 16% |
| Bebop (47) | 47% | 4% | 0.1% | 2% | 4% | 10% | 22% | 1% | 5% | 2% | maj7 35%, dom7 32%, 6 17% |
| Cool (43) | 38% | 3% | 0.2% | 3% | 3% | 14% | 27% | 1% | 5% | 2% | maj7 42%, dom7 19%, 6 16% |
| Hard bop (52) | 50% | 4% | 0 | 1% | 1% | 12% | 22% | 4% | 3% | 1% | dom7 40%, maj7 37%, 6 5% |
| Postbop (106) | 34% | 6% | **6%** | 3% | 2% | 11% | 25% | 1% | 3% | 1% | maj7 34%, dom7 34%, 6 12% |
| Fusion (13) | 11% | 15% | 8% | 22% | 0 | 0.5% | 26% | 0 | 0 | 1% | dom7 60%, triad 33% |

How to read it: the tonic 7th chords are blues tunes. WJD's "postbop" also contains modal pieces and modern players, and its 13 fusion titles are too few to lean on. The recordings are later than the names suggest (see section 0), so **the postbop row is not "the 1960s"** *(added by the check)*. The columns don't add up to 100, because small types are left out.

In JHT by year of composition, major-key tunes, share of the time spent on the tonic chord [N]:

| Written | maj7 | 6 | written as just the letter |
|---|---|---|---|
| before 1930 | 45% | 41% | 14% |
| 1930s | 57% | 38% | 5% |
| 1940s | 53% | 41% | 6% |
| 1950s | 62% | 28% | 10% |
| 1960s | 67% | 21% | 12% |
| 1970 and later | 68% | 5% | 27% |

The 45% maj7 "before 1930" is **modern charts of old songs**, and contradicts Martin's study of the period. Trust Martin for what was played, and this table only for the direction.

**What recordings show instead** *(added by the check)*. The chord on the key note in major-key sections of JAAH, each recording counted equally, share of the time:

| Recorded | Recordings | triad | 6, 6/9 | maj7, maj9 | dom7 |
|---|---|---|---|---|---|
| before 1930 | 25 | 63% | 8% | 1% | 23% |
| 1930–1944 | 36 | 36% | 28% | 11% | 10% |
| 1945–1959 | 37 | 18% | 12% | 29% | 27% |
| 1960 and later | 15 | 21% | 19% | 23% | 19% |

This supports Martin's dates: triads first, then 6ths in the 1930s, then maj7 after 1945. It also shows that the plain triad stayed common in swing. The last row is too small to lean on.

### 3.2 When did the major 7th become normal?

- Ragtime and early jazz: **triads** as home. By the late 1920s and especially the early 1930s the **added sixth** is the tonic chord of choice [S] M1 ¶1.1.
- "The tonic major-seventh chord became common in bebop", in the 1940s [S] M1 ¶2.9.
- It didn't replace the 6th at once. Oscar Peterson, 1959, uses a triad, a maj7, a 6 with added 7 and a maj9 in five bars of one tune [S] M1 ¶6.17 (T).
- Levine's book treats C, C6, C6/9 and Cmaj7 as interchangeable for a player. Martin objects that they sound different and belong to different styles [S] M1 ¶2.10.
- Wikipedia's page on the major seventh chord calls it common in jazz since the 1920s [S] *(corrected)*. Possible as a chord on the way, or on IV. As *home*, Martin is the better source, and the recordings in 3.1 agree with him.

**For the app:** swing lens: home = 6 or 6/9, or a plain triad, which was even more common on the recordings up to 1944 *(added by the check)*. Bebop lens: both. From cool jazz on: maj7 or maj9, with 6/9 as the plainer version. This is the cheapest way to make "old" sound old.

A practical reason that still holds: if the melody sits on the key note, a maj7 in the chord clashes with it by a semitone, and a 6 doesn't [I].

### 3.3 Chord by chord

| Chord | In C | What it does | Period |
|---|---|---|---|
| **6, 6/9** | C E G A (D) | Home, warm and finished | Standard from about 1930 [S] M1. 6/9 later stands in for maj7 in rootless shapes [S] P1 |
| **maj7, maj9** | C E G B (D) | Home, or IV, lighter and less final | Normal from bebop on [S] M1 |
| **maj7♯11** | C E G B F♯ | Floating. It has no 4th to clash | 0.03% of chords in tunes from before 1940, 0.24% in the 1950s, **2.4% from 1960** [N] JS. On IV, I, ♭II and ♭VI most. Bud Powell used the Lydian sound in Un Poco Loco, 1951 [S] W8 |
| **7, 9, 13** | G B D F (A, E) | Tension, or home in a blues | All periods |
| **7♭9** | G B D F A♭ | Stronger pull, dark. The normal choice when the goal is minor | The most common alteration in every period, 4 to 5% of all chords [N] JS |
| **7♯9, 7♭13 (= 7♯5), alt** | B♭, E♭ over G7 | Sharper still | ♯9 goes from 0.2% (before 1940) to 1.1% (1940s) to 2.7% (1960+) [N] JS. The augmented 7♯5 is old: charts of swing tunes have it too [M] |
| **7♯11** | G B D F C♯ | Bright, not resolving. The natural colour of a **tritone substitute** | About 20% of the dominants that fall a semitone are written with ♯11 or ♭5, against under 1% of those that fall a fifth to a major chord [N] JS |
| **m7, m9, m11** | D F A C (E, G) | The ii chord. From modal jazz on, also a place to stay | m7 is rare in traditional jazz (4%), then 18% in swing and 22% in bebop [N] WJD |
| **m6, m6/9** | C E♭ G A (D) | Minor home, or iv | Oldest minor tonic with colour. See 3.4 |
| **mMaj7** | C E♭ G B | Minor home with bite, or a step in a line cliché | 7% of tunes have one [N]. Nica's Dream, Chelsea Bridge |
| **ø (m7♭5)** | D F A♭ C | ii in minor | 1% in traditional and swing, 5% in bebop [N] WJD. Gillespie was "fascinated": Woody 'n' You, February 1944 [S] G1 |
| **dim7** | C♯ E G B♭ | Passing chord between neighbours | Falls steadily: 4, 3, 2, 2, 1, 1, 1% [N] WJD |
| **9sus, 13sus** | G C D F A | Dominant without its 3rd. Waits, instead of pulling | As a resting chord: mostly 1960s [S] W6, B1. An early exception is Red Garland's introduction to Bye Bye Blackbird with Davis, a row of sus chords [S] W6. *(corrected)* 0.6% of chords before 1940, 3.5% from 1960 [N] JS |
| **Slash chords** | F/G, D/C | A triad over another bass note | Most slash chords in the charts are just inversions: 5th (26%), 3rd (23%) or ♭7 (18%) in the bass [N] JS. *(corrected)* As *new* sounds (D/C, D♭/C): Levine finds examples from the 1950s on [S] S1 |
| **Quartal** | D G C F | Built in fourths, open, hard to name | Late 1950s on. W2 only dates the So What shape, and P4 gives players, no year *(corrected)* |
| **Upper structures** | A major over G7 | A plain triad on top, colour of the chord below | Idiomatic "starting around 1960" together with the other triad voicings [S] S1 |

### 3.4 Minor: which chord is home?

Share of the time spent on the minor tonic, minor-key tunes [N] JHT:

| Written | m7 | plain m | m6 | mMaj7 |
|---|---|---|---|---|
| before 1940 (18 tunes) | 41% | 36% | 20% | 4% |
| 1940s (21) | 36% | 46% | 17% | 0 |
| 1950s (47) | 53% | 20% | 20% | 7% |
| 1960 and later (107) | 67% | 26% | 6% | 1% |

**Careful: "plain m" in this table also contains m9**, because JHT writes both as `m`. From the charts with extensions (JS, same tunes where they match) *(corrected)*:

| Written | m7, m9, m11 | really plain m | m6, m6/9 | mMaj7 |
|---|---|---|---|---|
| before 1940 | 46% | 29% | 22% | 3% |
| 1940s | 31% | 37% | 30% | 1% |
| 1950s | 53% | 21% | 19% | 5% |
| 1960 and later | 70% | 19% | 7% | 2% |

The first two rows are 18 and 21 tunes at most, so one tune is several percent.

Open Music Theory gives m7 as the standard [S] O1. The Jazz Piano Site gives mMaj7 as the "pure" one and m6, m7 and plain as variants [S] P7. All are in use. **[I]** m6 for old, m7 or m9 for modal and later, mMaj7 as a spice: m7 shares its notes with a ii chord, so it sounds less like an arrival.

### 3.5 What each period would not have played

Careful: "never" is rarely true in jazz. These are the things that would sound wrong as a *default*.

| Period | Leave out | Because |
|---|---|---|
| **Early jazz** | maj7, m9, sus, m7♭5, quartal, ♯11. Also chains of ii–V: the m7 itself is rare | WJD traditional: triads, 7ths and a few dims are 93% of the symbols [N] |
| **Swing** | sus as a resting place, maj7♯11, quartal, rootless left hand, planed chords | [N], L1 |
| **Bebop, hard bop** | long single-chord vamps (except Latin intros), unresolved sus, quartal stacks | Sus: [N], 3 or more sus chords in a row appear in no tune from before 1960. Vamps and quartal: [M] *(corrected)* |
| **Modal (1959 on)** | a new ii–V every two beats: the point is that the chord stays | [I] from W8, which only says that they replaced the usual chord changes with modes *(corrected)* |
| **Postbop** | strong V7–I all the time | [S] B1. A tendency: 51% of the tunes from 1960 on still have a ii–V–I *(added by the check)* |
| **Bossa** | *(corrected)* ~~hard altered dominants~~ **Wrong, the charts say the opposite:** 35% of the dominants in the 70 bossa charts are written with ♭9, ♯9, ♭13 or ♯5, against 16% in swing charts. Nothing to leave out from this source | [N] JS |
| **Fusion** | dense chains of changes: harmony ranks below groove | [S] P11 (L) |
| **Contemporary, Glasper-like** | dominants. In North Portland there are none: "major and minor harmonies are used exclusively, as is often the case in Glasper's music" | [S] S1 (T) |

---

## 4. Progressions

Each has a short name, numerals, beats, and how it sounds. "Any key" counts include places where a tune briefly moves elsewhere.

### 4.1 ii–V–I and its relatives

| Name | Numerals | In C | Beats | You hear | Evidence |
|---|---|---|---|---|---|
| **Two–five–one** | ii7 V7 Imaj7 (or I6) | Dm7 G7 Cmaj7 | 4 4 8, or 2 2 4 | Away, tension, home | 74% of tunes, any key [N]. Tune Up shows it in three keys in a row |
| **Minor two–five–one** | iiø7 V7♭9 i | Dm7♭5 G7♭9 Cm6 | 4 4 8, or 2 2 4 | The same, darker | 39% of tunes, any key; 48% of the minor-key tunes in the home key *(added by the check)* [N]. Softly, as in a Morning Sunrise; the last four bars of each A in Autumn Leaves |
| **Minor start, major home** | iiø7 V7 Imaj7 | Dm7♭5 G7 Cmaj7 | 2 2 4, or 4 4 8 as in the tune named here *(corrected)* | Clouds, then sun | 10% [N]. What Is This Thing Called Love. OMT calls iiø and V7♭9 the most common borrowed chords in jazz [S] O2 |
| **Two–five that never lands** | ii7 V7, repeated | Dm7 G7 | 4 4 or 2 2 | Hovering | As a shuttle in some key: 180 tunes, 15% [N]. Satin Doll's opening |

ii–V pairs are so recognisable that they work without the I [S] O1.

### 4.2 Turnarounds

A turnaround brings you back to the start. It's the natural jazz loop. 2 beats per chord, so 2 bars; at 4 beats it's a 4-bar loop.

| Name | Numerals | In C | Tunes [N] | Note |
|---|---|---|---|---|
| **One–six–two–five** | I vi7 ii7 V7 | C6 Am7 Dm7 G7 | 13% (23% of those before 1940, 4% from 1960) | Start of I Got Rhythm, Blue Moon |
| **Same, with a push** | I VI7 ii7 V7 | Cmaj7 A7 Dm7 G7 | 11% | The A7 is the dominant of Dm |
| **From the three** | iii7 VI7 ii7 V7 | Em7 A7 Dm7 G7 | **27%** | iii stands in for I, so it never sounds finished. The most common of all |
| **Diminished walk up** | I ♯Io7 ii7 V7 | C6 C♯o7 Dm7 G7 | 5%, nearly all before 1960 | Bass goes C C♯ D. Cheek to Cheek |
| **Diminished walk down** | iii7 (or I) ♭IIIo7 ii7 V7 | Em7 (or C6) E♭o7 Dm7 G7 | ♭IIIo7–ii: 12%, after iii7 and after I about equally | Bass goes E E♭ D. More common than the walk up (♯Io7–ii: 7%) |
| **All dominants** | III7 VI7 II7 V7 | E7 A7 D7 G7 | 5%, also as the rhythm changes bridge at 8 beats each | Old and cheerful |
| **Tritone-swapped** | iii7 ♭III7 ii7 ♭II7 | Em7 E♭7 Dm7 D♭7 | written out in 7 tunes; the swap itself is in O2 (L) | Bass slides down in semitones: E E♭ D D♭ C. One Note Samba, Good Bait |
| **Dameron** | I ♭III ♭VI ♭II | Cmaj7 E♭maj7 A♭maj7 D♭maj7 | **3 tunes** | See below |

**Tadd Dameron turnaround.** The last two bars of Lady Bird, 2 beats per chord. Derived from I vi ii V: make the minor chords dominant (C A7 D7 G7), swap each for its tritone partner (C E♭7 A♭7 D♭7), then optionally make them all maj7 [S] W1.

- **Major or dominant in the original?** Wikipedia's Lady Bird page gives I, ♭III7, ♭VImaj7, ♭II7 [S] W9. Both chart collections and WJD give maj7 throughout [N]. W1 gives the plain form with **dominants** (C E♭7 A♭7 D♭7) and calls the major sevenths optional *(added by the check)*. Unresolved. Offer both.
- Books call it "very common" [S] W1. As a written progression I find it in Lady Bird, Half Nelson (the same chords except bars 7 and 8 *(corrected)*) and the last two bars of A Sleepin' Bee. W1 also names Israel by John Carisi *(added by the check)*. Players may insert it when improvising, which charts don't show.

### 4.3 Dominants: in front, in chains, and swapped

- **Secondary dominant.** Any chord can have its own V7 placed before it, taking half of the previous chord's time [S] O4. A7 before Dm7; D7 before G7; E7 before Am7; C7 before Fmaj7.
- **II7 in place of, or before, ii7.** D7 for a bar or two, then Dm7 G7. 22% of tunes [N]. Take the A Train (II7 for 2 bars); The Girl from Ipanema.
- **With its own ii.** Before C7: Gm7. So Gm7 C7 Fmaj7 is a ii–V–I into IV. 26% of tunes [N]. Misty, bar 2.
- **Extended dominants.** A chain: VI7 II7 V7 in 13% [N]. Sweet Georgia Brown runs it at **4 bars each**, VI7 II7 V7 I.
- **Tritone substitution.** ♭II7 for V7: D♭7 for G7. ♭II7 to a **major** chord in some key: 12% of tunes (6% of those before 1940, 17% from 1960) [N]. That undercounts the trick: a dominant falling a semitone to a **minor** chord is in 19%, mostly IV7–iii7 and ♭III7–ii7, and to either one in 28% *(added by the check)*. With its ii, ii7 ♭II7 I: 4%. Written in: The Girl from Ipanema, Well You Needn't, A Night in Tunisia (♭II7 going to minor). Best where the V goes to its I [S] O2. Note that the plain 9 and 13 of D♭7 (E♭ and B♭) are the ♭13 and ♯9 of G7, so an *unaltered* D♭13 sounds like an *altered* G7 [I, spelled out].
- **The sub's own ii.** ♭vi7 ♭II7 I: A♭m7 D♭7 Cmaj7. 2% [N]. Satin Doll, bars 6 and 7.

### 4.4 Other roads home

| Name | Numerals | In C | Beats | You hear | Evidence |
|---|---|---|---|---|---|
| **Backdoor** | iv7 ♭VII7 I | Fm7 B♭7 Cmaj7 | 2 2 4 or 4 4 8 | Soft arrival, a little wistful | The full form: 5% of tunes. ♭VII7 to I, with or without iv7 before it: **13%** (20% of those before 1950, 3% from 1960); without it 8% [N] *(corrected)*. W3 credits Jerry Coker with describing it under this name; it isn't named after him *(corrected)*. Lady Bird, bars 3 to 5; Misty, IV then iv ♭VII7 |
| **Minor plagal** | IV iv I | F6 Fm6 C6 | 4 4 8 | Bittersweet | 4%. iv straight to I: 9% [N]. A♭ falls to G |
| **♯IV half-diminished** | ♯ivø7 VII7 iii7 | F♯m7♭5 B7 Em7 | 2 2 4 | Starts far away, slides in | 8% [N]. Yardbird Suite |
| **Up by ♯IV** | IV ♯IVo7 I/5 | F6 F♯o7 C/G | 2 2 2 | Climbing | IV–♯IVo7: 8% [N]. I Got Rhythm bars 6 and 7. The 5th in the bass of the last chord is [M]; the charts mostly write plain I |
| **Deceptive: to iii** | ii7 V7 iii7 VI7 | Dm7 G7 Em7 A7 | 2 2 2 2 | Home is dodged, go round again | V7 to iii7: **17%** of all tunes, 21% of the major ones [N]. Nearly always iii7 starts another turnaround, most often in bar 3 of the form. The usual one in jazz **charts** *(corrected)* |
| **Deceptive: to vi** | V7 vi | G7 Am7 | | | **2%** [N], or 4% with VI7 and viø counted. The usual one in classical and pop, but real in jazz: in the 113 transcribed recordings V7–vi is in 8 and V7–iii7 in 7, so the big difference in the charts isn't confirmed there *(corrected)* |

### 4.5 Line clichés

One voice creeps in semitones while the chord stays.

- **Minor, falling:** i – i(maj7) – i7 – i6: Cm, Cm(maj7), Cm7, Cm6. The line is C B B♭ A. 2 or 4 beats each, so 2 or 4 bars. The first three steps: 40 tunes; all four: 16 tunes [N]. In a Sentimental Mood, Blue Skies, In Walked Bud, It's All Right with Me. The line can be in the bass or in the middle [S] P10.
- **Minor, rising from the 5th:** i – i♯5 – i6 – i♯5: the line is G A♭ A A♭ over C minor [S] P10 (L). ("Cm♯5" is the same notes as A♭/C.)
- **Major, rising:** I – I♯5 – I6 – I7: G A♭ A B♭ [S] P10 (L).
- Over a ii–V: Dm, Dm(maj7), Dm7, G7, with D C♯ C B [S] P10 (L).

### 4.6 Sliding two–fives

ii–V pairs that move down in one fixed step.

- **By a whole tone:** Dm7 G7 | Cm7 F7. 29% of tunes contain two such pairs in a row, **but most of that is the turnaround iii7 VI7 ii7 V7**, which is the same thing seen from home. Starting anywhere else: 89 tunes, 8% [N].
- **With the resting chord in between:** Imaj7, then i7 IV7, then ♭VIImaj7, and again a whole tone lower. 11% of tunes have I going to i7 IV7 and 5% go on to ♭VIImaj7 [N]. Home becomes the next *two*. How High the Moon, Tune Up, Afternoon in Paris [S] O1.
- **By a semitone:** ii7 V7 | ♭ii7 ♭V7. 8.5% of tunes [N]. The chart of I Can't Get Started has the clearest string, **1 beat per chord**: vii7 III7 ♭vii7 ♭III7 vi7 II7 ♭vi7 ♭II7, then I. In C: Bm7 E7 B♭m7 E♭7 Am7 D7 A♭m7 D♭7, Cmaj7. Blues for Alice does it at 2 beats: iii7 VI7 ♭iii7 ♭VI7 ii7 (15 tunes have exactly that).

### 4.7 Coltrane changes

Three keys a major third apart, each entered by its own V7. Filling the four bars of a ii–V–I [S] W4:

- Plain: Dm7 (4) G7 (4) Cmaj7 (8).
- Substituted: **Dm7 E♭7 | A♭maj7 B7 | Emaj7 G7 | Cmaj7**, 2 beats each, the last 4.
- From the tonic, as in the opening of Giant Steps: **Imaj7 ♭III7 ♭VImaj7 VII7 IIImaj7**. In C: Cmaj7 E♭7 A♭maj7 B7 Emaj7. In Giant Steps: B, G and E♭ major.

Only **5 of 1,170** charts have the cycle: Giant Steps, Countdown, 26-2, Satellite, and one by Pat Metheny [N]. It's famous, not common. Countdown is a rework of Tune Up [S] W4. The third-related keys have forerunners in the bridge of Have You Met Miss Jones? (1937) [S] W4 and in Lady Bird.

### 4.8 Modal: staying on a chord

| Name | What | Beats | Evidence |
|---|---|---|---|
| **So What** | Dm for 16 bars, E♭m for 8, Dm for 8 | 64, 32, 32 | [S] W2, [N] WJD. Impressions: the same |
| **Cantaloupe Island** | i7, ♭VI7, vi7, i7, four bars each: Fm11, D♭7, Dm11, Fm11 | 16 each | [N] JS |
| **Little Sunflower** | i7 for 16 bars, then ♭IImaj7 and Imaj7, four bars each | | [N] JHT |
| **Dorian two-chord** | i7 IV7: Cm7 F7 | 4 4, or 2 2 | 25% of the minor-key tunes have i7 going to IV7 [N]. This Masquerade, Chameleon (B♭m7 E♭7) [S] E2. Not Moondance, which rocks between i7 and **ii**7; i7–IV7 comes only in a later part of it *(corrected)* |

i7–IV7 uses the same two chord types as ii–V. The difference is only which chord feels like home.

### 4.9 Pedal points

The bass stays, the chords above move.

- **Dominant pedal:** for example a song's introduction, or the A section before arrival. Naima's A section: everything over the 5th. In A♭: B♭m7/E♭, E♭m9, Amaj7/E♭ Gmaj7/E♭, A♭maj7/E♭ [N] JS. Crucially the pedal is **E♭, the dominant**, not the key note.
- **Tonic pedal:** On Green Dolphin Street: Imaj7 (8), i7 (8), II7/1 (4), ♭II/1 (4), Imaj7. In E♭: E♭maj7, E♭m7, F7/E♭, E/E♭, E♭maj7 [N] JS. WJD has the same chords with other lengths: F7/E♭ for 6 beats, then E/E♭ for only 2 *(corrected)*.
- In a Silent Way: E for long stretches, D6/E, Fmaj7♯11/E [N] JS.
- Roughly 120 of 1,382 charts have three or more chords in a row over one written bass note [N] JS, a crude count that also catches ordinary V7sus–V7.

### 4.10 Parallel chords ("constant structure")

Three or more chords of the **same type** whose roots move freely. Books credit Evans and Hancock with making it popular [S] W5.

- maj7 chain, book example: Fmaj7 A♭maj7 D♭maj7 G♭maj7 C13sus4 [S] W5 (L).
- Tunes with three maj7 chords in a row where the root changes each time: 1% before 1940, 2% in the 1940s, 3% in the 1950s, **16% from 1960** [N]. With three *different* roots (A B A doesn't count): 0, 1, 3, 12% *(corrected)*. One of the clearest period markers I found. Inner Urge: Fmaj7♯11, E♭maj7♯11, D♭maj7♯11, 4 bars each.
- Three m7 in a row: 12, 17, 16, 22%. Not a period marker.
- Three **dominants** in a row: 46, 48, 45, 30%. That's the *old* version (chains, chromatic walks).
- Three sus chords in a row: 0% before 1960. Maiden Voyage, Eighty-One.

### 4.11 Postbop: chords that don't resolve

- **i7 – ♭IImaj7**, 1 bar each: Cm7 D♭maj7. Speak No Evil, A section [N] JHT and JS. D♭maj7 is a soft version of D♭7, itself the swap for G7 [S] B1. ♭IImaj7 going to a tonic: 1% of tunes before 1950, 4% in the 1950s, **10% from 1960** [N].
- **Nardis:** i7 ♭IImaj7 V7 ♭VImaj7 iv7 ♭IImaj7 Imaj7 i7, 1 bar each. In E minor: Em7 Fmaj7 B7 Cmaj7 Am7 Fmaj7 Emaj7 Em7 [N].
- **Beatrice** (Sam Rivers): Fmaj7 G♭maj7♯11 Fmaj7 E♭maj7♯11, 1 bar each, as a start [N] JS. It's a good 4-bar loop.
- **Time Remembered** (Evans): 26 bars of m9, m11 and maj7♯11 (and one plain m7 *(corrected)*) in the JS chart, with no dominant [N].
- **Maiden Voyage:** D9sus (4 bars), F9sus (4 bars); bridge E♭9sus (4), then C♯m9 (4) [N] JS. Also described as Am7/D and so on. The Real Book has the last chord wrong, according to Owens [S] W6.
- **"Axis" movement:** roots (or melody notes) that go round in equal steps, like major thirds, often with one chord type *(corrected)* [S] B1.

### 4.12 Contemporary loops (thin evidence)

- **North Portland**, Robert Glasper, 2005, A section, 1 bar each, **in 5/4**: E, Fm, C♯m, C, Am, F♯m, C♯m, C, where each letter stands for a major or minor chord with free extensions [S] S1 (T), chords read from the picture. Neighbours often share one note while the rest slides by a semitone: E and Fm share G♯/A♭.
- **Brown Sugar**, D'Angelo, 1995 (neo-soul): Em7 A7 Bm7 F7. In B minor: iv7 ♭VII7 i7 ♭V7. F7 is the tritone swap for B7, pulling back to Em [S] E1, E3 (T). Beats per chord not given.
- **The Root**, D'Angelo (with jazz guitarist Charlie Hunter): Em7 G9 Cmaj7 Fmaj7. Heard in C or in G [S] E3 (T).
- **In the style of Glasper** (lesson): a held F with E♭maj7 above it for two bars (the page calls it F7sus4; with the G and D in it, it's F13sus *(corrected)*), then Fm7 for two [S] R1 (L). Minor 9th chords sliding **down** in semitones [S] R1 (L).

---

## 5. Forms of 8 to 12 bars

### 5.1 The blues

| Bar | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Basic** [S] O5 | I7 | I7 | I7 | I7 | IV7 | IV7 | I7 | I7 | V7 | IV7 | I7 | I7 |
| **Jazz** [S] W7 | I7 | IV7 | I7 | I7 | IV7 | IV7 | I7 | iii7 VI7 | ii7 | V7 | I7 VI7 | ii7 V7 |
| **Parker** [S] W7, [N] | Imaj7 | viiø7 III7 | vi7 II7 | v7 I7 | IV7 | iv7 ♭VII7 | iii7 VI7 | ♭iii7 ♭VI7 | ii7 | V7 | Imaj7 VI7 | ii7 V7 |
| **Minor** [S] O5, [N] | i7 | i7 | i7 | i7 | iv7 | iv7 | i7 | i7 | ♭VI7 *or* iiø7 | V7 | i7 | i7 (V7) |

Two chords in a bar are 2 beats each. Spelled in C, the Parker blues is: Cmaj7 | Bm7♭5 E7 | Am7 D7 | Gm7 C7 | F7 | Fm7 B♭7 | Em7 A7 | E♭m7 A♭7 | Dm7 | G7 | Cmaj7 A7 | Dm7 G7.

Checked against 34 major 12-bar blues tunes in JHT [N]: bar 2 is IV7 in 21, I7 in 6. Bar 4 is I7 in 23, v7 I7 in 8. Bar 6 is IV7 in 21, ♯IVo7 in 4. Bar 8 is I7 in 16, iii7 VI7 in 9. Bars 9 and 10 are ii7 and V7 in most (20 and 27). The old V7–IV7 ending is rare in jazz: IV7 in bar 10 in 4.

Records: Bags' Groove, Straight No Chaser (jazz blues), Blues for Alice (Parker), Equinox or Mr. P.C. (minor, both with ♭VI7 V7 in bars 9 and 10 [N] *(corrected)*).

The Parker blues is one long chain that lands on IV7 in bar 5, then slides down to ii7 in bar 9. Compare the three bars 1, 5 and 9: they are the same pillars in every version (Parker's bar 1 is maj7).

### 5.2 Rhythm changes

From I Got Rhythm. AABA, 32 bars, usually in B♭. The first recorded reuse: Bechet, Shag, 1932 [S] W10.

- **A, bars 1 to 4:** I VI7 | ii7 V7 | I (or iii7) VI7 | ii7 V7. 2 beats each.
- **A, bars 5 to 8:** v7 I7 | IVmaj7 ♭VII7 | iii7 VI7 | ii7 V7. Older: I I7 | IV ♯IVo7 (or iv) | I V7 | I.
- **Bridge:** III7 | III7 | VI7 | VI7 | II7 | II7 | V7 | V7. In B♭: D7, G7, C7, F7, 2 bars each [S] W10. The slow bridge is the contrast.

### 5.3 Eight-bar pieces for a song of two or more sections

- **Autumn Leaves**, A: iv7 ♭VII7 ♭IIImaj7 ♭VImaj7 iiø7 V7 i6 i6, 1 bar each. In C minor: Fm7 B♭7 E♭maj7 A♭maj7 Dm7♭5 G7 Cm6. The whole circle, with one step of a tritone (A♭ to D) that keeps it in the key [N].
- **All the Things You Are**, start: vi7 ii7 V7 Imaj7 IVmaj7, then a jump into III [N].
- **Song for My Father**, start: i7 (8) ♭VII7 (8) ♭VI7 (4) V7sus (4) i7 (8) [N].

### 5.4 Major to minor on the same root

Imaj7, then i7 IV7 to ♭VIImaj7. It's how the old standards change key without any preparation: home turns into the *two* of the next key [S] O1.

### 5.5 Where each shows most clearly

| Idea | Tune |
|---|---|
| ii–V–I | Tune Up. Autumn Leaves for major and minor side by side |
| Turnaround | I Got Rhythm, Blue Moon |
| II7 | Take the A Train |
| Backdoor | Lady Bird bars 3 to 5, Misty |
| Tritone swap | The Girl from Ipanema |
| Line cliché | In a Sentimental Mood |
| Passing diminished | Cheek to Cheek |
| Chain of dominants | Sweet Georgia Brown |
| Modal | So What |
| Sus | Maiden Voyage |
| Pedal | On Green Dolphin Street, Naima |
| ♭IImaj7 | Speak No Evil |
| Major-third keys | Giant Steps |

### 5.6 Bossa nova

Ordinary ii–V harmony, slower, with swaps and chromatic inner voices, and more altered dominants in the charts than swing has (35% against 16% *(added by the check)* [N] JS). Ipanema: Imaj7 (8) II7 (8) ii7 (4) ♭II7 (4) Imaj7 (4) ♭II7 (4) [N]. Wave: Imaj7, ♭VIo7, v7, I7, IVmaj7, iv6, 1 bar each [N]. One paper reports long falling chromatic lines in Jobim [S-x]. I found no note-level study I could open, so keep bossa claims modest.

---

## 6. Which of these work as a loop of 4 bars or less?

How often charts really repeat a short unit is measurable: the same 2 bars twice in a row, or the same 4 bars twice in a row [N] JHT, 1,089 tunes in 4/4.

**Attested 2-bar loops, number of tunes** (two times in a row inside a tune is enough, so this isn't the same as a vamp that runs for minutes *(added by the check)*): ii7 V7 at one bar each (35) · I vi7 ii7 V7 (14 with maj7 and 12 with 6) · ii7 V7 Imaj7 at 2 2 4 (14) · iii7 VI7 ii7 V7 (11) · I VI7 ii7 V7 (7) · Imaj7 then ii7 V7, 4 2 2 (8) · i then iiø7 V7, 4 2 2 (10) · I ♯Io7 ii7 V7 (5) · i7 IV7 (3, plus 3 at two chords a bar).

**Attested 4-bar loops** are much rarer, since songs vary their second half: ii7 V7 I I (5) · I ♭IIIo7 ii7 V7 (2) · I VI7 ii7 V7 at one bar each (2) · i i(maj7) i7 i6 iiø7 V7 (2) · Sunny: i7 ♭III7 ♭VImaj7 iiø7 V7 (4 4 4 2 2).

### Works well

| Progression | Length | Why |
|---|---|---|
| Any turnaround | 2 or 4 bars | It ends on V7, which asks for the start again |
| iii VI ii V | 2 or 4 bars | Never even reaches home |
| ii7 V7 alone | 1, 2 or 4 bars | Hovers. Reads as i7 IV7 if you stay long enough |
| i7 IV7, and one m7 or m11 chord | any | Modal: made to stay |
| i (4) iiø7 V7 (2 2) | 2 bars | Minor home with a push back |
| Line cliché + iiø V | 4 bars | The line gives direction, the V returns |
| Two sus chords | 4 bars | Four bars each in Maiden Voyage. Halved to 2 bars each it's still recognisable, calmer feel lost [I] |
| i7 – ♭IImaj7 | 2 bars | As in Speak No Evil |
| Fmaj7 G♭maj7♯11 Fmaj7 E♭maj7♯11 | 4 bars | Neighbours above and below, back to the start |
| Dameron turnaround | 2 or 4 bars | D♭ slides to C. In Lady Bird it's the *end* of 16 bars, so as a loop it's a new use [I] |
| Coltrane cycle | 4 bars | Closes exactly: 2 beats each and a last bar of home. But restless, and the listener never gets used to a key |
| Tonic pedal I, i, II/1, ♭II/1 | 4 bars | Shortened to 1 bar each [I] |

### Loses its point, or needs care

| Progression | Problem | What to do |
|---|---|---|
| ii V I I (4 bars) | Attested, but the resting bar stops the loop each time | Fill bar 4 with VI7, or with iii7 VI7 |
| 12-bar blues | Three lines of 4 bars: statement, repeat over IV, answer. Any 4 bars alone are not a blues | Offer it as **three linked 4-bar sections**. Bars 1–4 alone: a dominant-chord groove. Bars 9–12 alone: ii V I VI ii V |
| Rhythm changes | The A works as a 2-bar loop, the form needs the bridge | A section and bridge as separate loops |
| Backdoor | Needs a home you already know, otherwise Fm7 B♭7 just points to E♭ | Put I on both sides: I (4) iv7 ♭VII7 (4) I (8), or IV iv ♭VII7 I |
| Tritone swap | It's a replacement. Without the plain one in memory it's just a semitone slide | Use it in every second repeat |
| Deceptive ending | The surprise is gone in the second repeat | As a variation, not the loop |
| II7 for two bars (A Train) | Needs the 8 bars around it | Halve: I (4) II7 (4) ii7 (4) V7 (4) |
| So What's shift | 8 bars up a semitone after 16 | Two sections |
| Minor V–i with a long tonic | Same as ii V I I | iiø V first, i last and short |

General rule [I]: **a loop wants its tension in the last bar, a song wants it before the last bar.** (A preference, and the counts don't prove it: ii V I I is repeated in 5 tunes, I I ii V in 4. *(added by the check)*) So start a ii–V–I loop on I, not on ii: I (8), ii (4), V (4). That rotation is attested too (4 tunes).

---

## 7. Voicings

All examples in C. Every one is recomputed: degrees and MIDI numbers were checked by a script. "Bass plays the root" means: leave it out of the chord lane.

### 7.1 Register: what keeps it clear

| Rule | Source |
|---|---|
| 3rd and 7th between C3 and G4 (48–67) | [S] J1 (L) |
| Rootless shapes: lowest note not below D3 (50), highest not above A4 (69) | [S] K1 (L) |
| Lowest note between C3 and C4 (48–60), best D3 to A3 (50–57) | [S] L1 (L), quoting Levine for the first |
| Top note of the one-hand shape between C4 and C5 (60–72) | [S] P1 (L) |
| So What shape: middle note (right thumb) between C4 and C5 | [S] D1 (L) |

**How low can an interval go before it turns to mud?** Arranger's chart, lowest allowed *bottom* note, read from the picture in H1 (L):

| Interval | Bottom note | MIDI | | Interval | Bottom note | MIDI |
|---|---|---|---|---|---|---|
| minor 2nd | E3 | 52 | | minor 6th | G2 | 43 |
| major 2nd | E♭3 | 51 | | major 6th, minor 7th, major 7th | F2 | 41 |
| minor 3rd | C3 | 48 | | minor 9th | E2 | 40 |
| major 3rd, 4th, tritone | B♭2 | 46 | | major 9th | E♭2 | 39 |
| 5th | B♭1 | 34 | | minor 10th | C2 | 36 |
| octave | no limit | | | major 10th | B♭1 | 34 |

It also says to count the bass note as part of the chord, and that it's a guideline: soft and dull sounds can go lower [S] H1. Such charts differ a little between teachers [M].

**When is the root left out?** When a bass plays it [S] O3, K1, P1. Without a bass, a rootless shape can be heard as another chord: F A C E is Fmaj7 as much as Dm9 [I].

### 7.2 Shells (3rd and 7th)

Bebop, and still the skeleton of everything after. Two notes, or three with the root. The name **"Bud Powell voicings"** is for something narrower: the **root plus one** of the two, 3rd or 7th, at the end of this section [S] J1 *(corrected)*.

| | Two notes | MIDI | With root | MIDI |
|---|---|---|---|---|
| Dm7 | F3 C4 | 53 60 | D3 F3 C4 | 50 53 60 |
| G7 | F3 B3 | 53 59 | G2 F3 B3 | 43 53 59 |
| Cmaj7 | E3 B3 | 52 59 | C3 E3 B3 | 48 52 59 |

One note moves at a time: C to B, then F to E. Swing home: E3 A3 (6th instead of 7th). Powell-style two-note left hand: D3 F3, G2 F3, C3 E3 (the pattern is in J1, example B.3).

### 7.3 Rootless, one hand

1950s on. Bass plays the root. In major: 3 5 7 9 or 7 9 3 5. On a dominant the 13 replaces the 5.

| | Starting on the 3rd of ii | MIDI | Starting on the 7th of ii | MIDI |
|---|---|---|---|---|
| Dm9 | F3 A3 C4 E4 | 53 57 60 64 | C4 E4 F4 A4 | 60 64 65 69 |
| G13 | F3 A3 B3 E4 | 53 57 59 64 | B3 E4 F4 A4 | 59 64 65 69 |
| Cmaj9 | E3 G3 B3 D4 | 52 55 59 62 | B3 D4 E4 G4 | 59 62 64 67 |
| or C6/9 | E3 G3 A3 D4 | 52 55 57 62 | A3 D4 E4 G4 | 57 62 64 67 |

[S] P1, K1 (L). From Dm9 to G13 exactly **one note moves, by a semitone** [S] K1, and checked.

**The names A and B are a mess.** Keller calls a shape A when its lowest note is the 3rd, whatever the chord. The Jazz Piano Site names the whole *chain* A if it starts on the 3rd of ii. Cleary, following DeGreg's book, calls it A when ii starts on the **7th**. All three read and compared. Don't teach "A" and "B" as facts: say "3rd at the bottom" and "7th at the bottom".

**Minor ii–V–i:**

| Chord | Notes | MIDI | Degrees |
|---|---|---|---|
| Dm7♭5 | F3 A♭3 C4 D4 | 53 56 60 62 | ♭3 ♭5 ♭7 1 (the root stays in, since a natural 9 is outside the key) |
| G7♭9♭13 *(corrected, this is the one on Cleary's sheet)* | F3 A♭3 B3 E♭4 | 53 56 59 63 | ♭7 ♭9 3 ♭13 |
| or G7♯9♭13 | F3 B♭3 B3 E♭4 | 53 58 59 63 | ♭7 ♯9 3 ♭13 |
| Cm9 | E♭3 G3 B♭3 D4 | 51 55 58 62 | ♭3 5 ♭7 9 |
| or Cm6/9 | E♭3 G3 A3 D4 | 51 55 57 62 | ♭3 5 6 9 |

Shapes from Cleary's sheet in A minor, read from the picture and transposed [S] U1 (L). The sheet's dominant is D F G♯ C over E, so it has a **♭9**; the first version of this report had misread it as ♯9. With the ♭9 only two notes move from Dm7♭5, C to B and D to E♭. The ♯9 shape ♭7 ♯9 3 ♯5 is from Keller [S] K1 *(corrected)*.

Keller's useful fact: the G13 shape F A B E is also D♭7 altered, and also Dm6/9 [S] K1, checked: over D♭ it's 3, ♭13, ♭7, ♯9. One shape, three chords.

### 7.4 Open or spread (two hands, with the root)

| | Notes | MIDI |
|---|---|---|
| Dm7 | D3 C4 F4 A4 | 50 60 65 69 |
| G9 | G3 B3 F4 A4 | 55 59 65 69 |
| Cmaj7 | C3 B3 E4 G4 | 48 59 64 67 |

[S] read from Cleary's sheet, where DeGreg's name for it is "four-voice shell extension"; the Dm7 and Cmaj7 agree with P3 (L). Good when there's no separate bass, or the bass is soft. Any period from bebop on [M].

### 7.5 Close position and block chords

Every melody note gets its own chord, and all notes move together. Popularised by George Shearing; he credited Milt Buckner, others name Phil Moore [S-x], [S] W11. Swing to cool.

- **Four-way close:** the melody on top, three chord notes right under it. C6: C4 E4 G4 A4.
- **In between chord tones: the diminished chord** a semitone above the V root, A♭o7 for G7 [S] P2 (L). As a scale in C: C4 E4 G4 A4 · D4 F4 A♭4 B4 · E4 G4 A4 C5 · F4 A♭4 B4 D5 · G4 A4 C5 E5 (60 64 67 69 · 62 65 68 71 · 64 67 69 72 · 65 68 71 74 · 67 69 72 76). C6 and the diminished take turns: home, away, home, away. P2 shows the two chord types and the principle, and I filled in the scale [I].
- **Locked hands:** the same, with the melody doubled an octave below: **G3** A3 C4 E4 G4 (55 57 60 64 67).
- **Drop 2:** take the second note from the top an octave down. D4 F4 A4 C5 becomes **A3** D4 F4 C5 (57 62 65 72). Opens the sound, and works for guitar and horns too. A voice-led chain: Dm7 A3 D4 F4 C5 · G7 G3 D4 F4 B4 · Cmaj7 G3 C4 E4 B4 [I], built by the rule in P2.

### 7.6 So What

Three fourths and a major third on top. Degrees **1 11 ♭7 ♭3 5**. Bill Evans, 1959 [S] W2, D1.

- Dm11: **D3 G3 C4 F4 A4** (50 55 60 65 69).
- The shape a tone higher, **E3 A3 D4 G4 B4** (52 57 62 67 71), is also all inside D Dorian. Moving the higher one down to the lower is the two-chord answer in the tune, as a forum study spells it [S-x]. One commenter there doubts the major third. It needs a transcription.
- It's movable: the whole hand goes up or down, in scale steps or semitones. It stays usable over many basses, because it's ambiguous.
- Same five notes, other basses: E A D G B over C is C6/9(maj7), over F a Lydian Fmaj9♯11(13) [S] W2, checked.

### 7.7 Quartal

Stacked fourths. McCoy Tyner, Hancock, Corea [S] P4. Two sourced ii–V–I chains (P4, L), octaves are mine:

| | Chain 1 | MIDI | Chain 2 | MIDI |
|---|---|---|---|---|
| Dm11 | A3 D4 G4 C5 F5 | 57 62 67 72 77 | A3 D4 G4 C5 F5 | 57 62 67 72 77 |
| G9 / G13 | B3 F4 A4 D5 G5 | 59 65 69 74 79 | F3 B3 E4 A4 D5 | 53 59 64 69 74 |
| Cmaj9 / C6/9 | B3 E4 A4 D5 G5 | 59 64 69 74 79 | E3 A3 D4 G4 C5 | 52 57 62 67 72 |

On a dominant one of the fourths is a tritone, otherwise it isn't a dominant. Three-note versions work for a small texture: E3 A3 D4 over C or A.

### 7.8 Upper-structure triads

Left hand: 3rd and 7th. Right hand: a plain triad that isn't the chord itself, usually major (W12 also lists minor ones) *(corrected)*. Over **G7**, left hand F3 B3 (53 59):

| Triad | Notes on top | MIDI | Gives | Use |
|---|---|---|---|---|
| **II:** A | C♯4 E4 A4 | 61 64 69 | ♯11 13 9 | Bright. To major, or on ♭II7 |
| **♭VI:** E♭ | E♭4 G4 B♭4 | 63 67 70 | ♭13 1 ♯9 | Altered. To minor or major |
| **VI:** E | E4 G♯4 B4 | 64 68 71 | 13 ♭9 3 | 13♭9. To major |
| ♭V: D♭ | F4 A♭4 D♭5 | 65 68 73 | ♭7 ♭9 ♯11 | Dark |

Degrees checked, and P5, W12 and S1 agree on the content. Levine finds the first three the most used [S] S1.

Chain to major: Dm9 F3 C4 E4 A4 (53 60 64 69) · G13♯11 F3 B3 C♯4 E4 A4 (53 59 61 64 69) · Cmaj9 E3 B3 D4 G4 (52 59 62 67) [I]. With ♭VI in the middle: F3 B3 E♭4 G4 B♭4 (53 59 63 67 70).

### 7.9 Kenny Barron

Two stacked fifths in each hand, a semitone between the hands. **1 5 9 | ♭3 ♭7 11**.

- Dm11: D3 A3 E4 | F4 C5 G5 (50 57 64 | 65 72 79) [S] P6, V1 (L).
- Major version, 1 5 9 | 3 7 ♯11: C3 G3 D4 | E4 B4 F♯5 (48 55 62 | 64 71 78) [S] V1 *(corrected)*. Here the gap is a whole tone.
- Big: needs two octaves and a fourth (minor) or a tritone (major) *(corrected)*. For long chords, not for busy rhythm. Named after a pianist, but I found no transcription of him playing it.

### 7.10 Clusters

Notes next to each other. Dm11 C4 D4 E4 F4 G4 (60 62 64 65 67) · G7alt B3 D♭4 E♭4 F4 G4 (59 61 63 65 67) · Cmaj13♯11 A3 B3 D4 E4 F♯4 (57 59 62 64 66) [S] P12 (L), checked. Soft version, Evans: a rootless shape turned so the semitone is at the bottom, G13 = E3 F3 A3 B3 (52 53 57 59) [S] P12. Never a semitone at the very top in a ballad [S] P12.

### 7.11 Sus

- G9sus: F3 A3 C4 over G in the bass (53 57 60), so an F triad over G. Or Dm7 over G [S] P13 (L).
- Maiden Voyage's first chord as a set of notes: D A C E G, that is, Am7 over D [S] W6. One spacing: D3 A3 C4 E4 G4 (50 57 60 64 67). The spacing is mine.

### 7.12 Voice leading, in four rules

1. Keep what stays, move the rest by a step or semitone [S] O3.
2. Roots a fifth apart: the 7th falls to the next 3rd, and the 3rd becomes the next 7th. The shape switches between "3rd below" and "7th below" [S] O3, K1.
3. Roots a step or semitone apart: everything can slide in parallel [S] O3.
4. Colour notes form their own line: 9 of ii becomes 13 of V, then falls to the 9 of I. E, E, D [S] O3, checked.

Voice leading and planing are **opposite styles**. ii–V music wants rule 2. Modal and postbop music often keeps one shape and moves it.

### 7.13 Which voicing for which period

| Period | Notes | Shape |
|---|---|---|
| Swing | 3 to 4, with root or 5th | 6ths, close position, shells. No ♭9/13 piles |
| Bebop | 2 to 3 | Shells |
| Hard bop, cool | 3 to 4 | Rootless, block chords |
| Modal | 5 | So What, quartal |
| Postbop | 4 to 6 | Upper structures, slash, sus, clusters |
| Contemporary | 4 to 6 | Close seconds inside m9 and m11 [S] R1 (L) |

[I], from the dates in 3.3 and in the sections above.

---

## 8. Why it works, in words that hold up

- **Home.** One chord feels finished because the piece keeps returning to it, at strong moments. It isn't in the chord itself: the same Cm7 is home in one tune and a *two* in the next.
- **Function.** Three jobs (the usual textbook simplification *(added by the check)*): home (I, iii, vi, i), away (ii, IV, iv), tension (V, ♭II7, dim). Chords with the same job share two or more notes and can swap. *Two* goes before *five* because it makes the fall in fifths longer.
- **Guide tones.** The 3rd says major or minor. The 7th says which kind of seventh. Together they say what chord it is. Bass and these two are enough.
- **What the pull really is.** In G7, B and F are a tritone apart. Usual story: B rises to C and F falls to E. True if home is a **C triad or C6** (over C6, B can also fall to A *(added by the check)*). In modern jazz home is Cmaj7, and then **B just stays**, and only F moves. So the pull is better described as: the bass falls a fifth, and the 7th falls a semitone.
- **A dominant 7th is not always tense.** In a blues I7 is home [S] O5. In a funk or modal vamp too. The tension comes from chord *and* context.
- **Why the tritone swap works.** G7 has B and F. D♭7 has F and C♭, which is the same key as B. Same guide tones, other bass. Now the bass falls a semitone.
- **Why alterations work.** The ♭9, ♯9, ♭13 are notes a semitone from something in the next chord. A♭ falls to G, E♭ falls to D. They sound wrong on their own and right one chord later.
- **Why a passing diminished works.** C♯o7 is A7♭9 without its A. So C C♯o7 Dm7 is C A7 Dm7 with a nicer bass. This holds for the walk **up**. Em7 E♭o7 Dm7 is not a hidden dominant of Dm: there the notes just slide.
- **Why the backdoor works.** A♭ falls to G and F falls to E [S] W3, the two sad semitones of the minor iv. No leading note, so it's softer.
- **Why sus floats.** A dominant without its 3rd has no tritone. It's half *two*, half *five*.
- **Why modal music doesn't get boring.** The ear stops waiting for the next chord and starts hearing colour, rhythm and spacing. If the rest of the music gives nothing to hear, it does get boring.

---

## 9. Check of docs/05: the harmony moves

Verdicts: **right**, **right, with a correction**, **wrong**, **misnamed**, **other style**. Tune percentages [N] JHT. **The final wording to use in docs/05 is in [check-harmony.md](check-harmony.md)**; where a verdict here was too strong, that's marked *(added by the check)*.

| ID | Verdict | Notes |
|---|---|---|
| **H1** Tritone substitution | **Right**, lens incomplete | Also in funk, blues and neo-soul [S] E1. Works best when the V goes to its I [S] O2. Default colours should be 9, 13, ♯11, not ♭9 |
| **H2** Secondary dominant | Right | Before a minor chord, the altered form is the usual one: of the dominants before a minor chord 48% are plain and nearly all others ♭9, ♭13 or ♯9; before a major chord 87% are plain [N] JS |
| **H3** Related ii–V | **Right, with a correction** | Em7♭5 A7 is the textbook form. But before Dm7 the charts mostly have **Em7 A7**: 33% of major tunes against 13%. Offer both. "Same bar" means the old chord gives up half its time [S] O4 |
| **H4** Backdoor | Right | Put "♭VII7 only" first: 8% of tunes have it without the iv7, 5% with it *(corrected)*. Older than it looks: fades after 1950 |
| **H5** Deceptive resolution | **Right, with the jazz option missing** *(corrected, was "wrong for jazz")* | G7 to Am is 2% of tunes, to A♭ 1%, to F 4%. The jazz one is missing: **G7 to Em7** (iii for I), 17%. The listed options are more usual in classical and pop, but they're correct, the move's lens is "Most", and V7–vi does occur on jazz recordings (8 of 113, against 7 for V7–iii) *(corrected)* |
| **H6** Minor iv | Right | iv6 is the old colour. iv(maj7) is another one (All the Things You Are, a song from 1939, so it isn't simply "later" *(corrected)*). Explanation is right |
| **H7** ♭VI–♭VII–I | Right, **other style** | In the form with major or dominant chords: **0 of 1,170** jazz tunes. Keep it out of the jazz lenses. It's also called the "Mario cadence" [S] W3 |
| **H8** Picardy third | Right, **other style** by name | Jazz has a cousin: iiø7 V7 to a *major* I, 10%. That's a borrowed minor approach in a major tune, and not a Picardy third, which is a surprise ending of a minor one *(corrected)* |
| **H9** Pivot chord modulation | Right | Example is correct. Jazz does it differently: the I turns minor and *becomes* the ii (Cmaj7, then Cm7 F7, B♭maj7) |
| **H10** Chromatic mediant | Right | All four named targets are correct. Some teachers count the minor chords on those roots too [M]. In jazz usually entered through the new key's own V7 or ii–V |
| **H11** P/L/R | Right | P, L and R are correct. An analyst's vocabulary, and players don't use it. **The adventurousness 3–4 is too high for single steps**: C to Em and C to Am stay in the key. What S1 finds in Glasper is mostly *slide* (S), E to Fm: the 3rd stays, the rest moves a semitone, and combined steps (LP, PL) *(corrected)* |
| **H12** Coltrane | **Right, with a correction** | Chords are right. But the length change is **0, not +2/+4**: its main use is to fill the same four bars as a ii–V–I, and that version starts Dm7 E♭7 [S] W4. As a new 4-bar passage, the listed form is right too, and then it does add bars *(added by the check)*. "Modern jazz" is too wide for tunes: a few Coltrane pieces from around 1959–60, 0.4% of the charts. As a substitution that improvisers put over standards it's a well-known advanced device [S] W4, which charts can't show *(corrected)* |
| **H13** "Falling-colours turnaround" | **Misnamed** | The chords are right. "Tadd Dameron turnaround" is the real name, and "falling-colours" is invented, so drop it. 2 beats each, in the last 2 bars. Whether the original had maj7 or dominant chords is disputed |
| **H14** Passing diminished | **Right, with a correction** | Ascending: correct. The descending example is missing, and is the more common one: Em7 **E♭o7** Dm7 (12% against 7%). A swing sound: the falling one goes from 20% of tunes (before 1940) to 5% (from 1960), the rising one from 13% to 2%. "Gospel" not checked |
| **H15** Line cliché | Right | Am, Am(maj7), Am7, Am6 has line A G♯ G F♯. The ascending one starts from the **5th**: E F F♯ |
| **H16** Pedal point | Right, lens too vague | Example is a dominant pedal, and right. "Especially electronic" undersells jazz: Naima, Green Dolphin Street |
| **H17** Planing | **Right, with a correction** | In jazz books: "constant structure", when it's three or more chords of one type. Dm9 E♭m9 Em9 going **up** in semitones is rare in charts (4 tunes), going **down** is much more common (27). But most of those are iii7 ♭iii7 ii7, an ordinary passing chord, so this count says little about planing. Both directions are fine; the Glasper lesson slides m9 chords down [S] R1 *(corrected)*. For modern jazz use maj7 or sus chains |
| **H18** Quartal voicing | **Slightly misnamed** | D G C F A is the right So What shape. It isn't purely quartal, because the top is a major third. Make two entries. It needs 5 notes |
| **H19** Descending fifths | Right, with a correction | Triads: baroque. In jazz with sevenths, and B° becomes Bm7♭5, Em often E7. Autumn Leaves is the model. 8 chords at 2 beats fill 4 bars |
| **H20** Parallel stab | Other style | House and techno, see the house report |
| **H21** Cadence evasion | **Right, not the usual jazz example** *(corrected)* | Same as H5: the usual jazz one is Dm7 G7 **Em7 A7** Dm7 G7 C. Dm7 G7 Em7 A7 Dm7 in 13% of major tunes |
| **H22** Reduce to vamp | Right | The lens list should include jazz: ii7–V7 as a repeated pair is the most common short repeat in the charts (35 tunes at a bar each, usually just twice) *(corrected)* |
| **H23** Spice dial | Idea, not theory | Holds if it adds in this order: 3 and 7, then 9, then 13 or 11, then alterations, dropping the root and the 5th first |
| **H24** Detour planner | Not a theory claim | |
| **M9** Guide-tone skeleton | Right | |

### H1, the full explanation

- *"replaces a dominant chord with the dominant a tritone away"*: right.
- *"D♭7 contains the same two notes"*: right, and the C♭ spelling is right.
- *"B up to C and F down to E"*: right for C and C6. **With Cmaj7, B doesn't move.** Say "F falls to E, and B either stays or steps up to C".
- *"The bass then moves by semitone"*: right, downward.
- *"a D over G7 was a plain 5th, and over D♭7 it becomes a ♭9"*: right. But another note is at least as bad: **C** *(corrected, the ranking was the author's ear)*, the tonic held over the chord: it's a major 7th over a dominant 7th [I]. Worked out, melody over D♭7: B = ♭7, F = 3, G = ♯11, A♭ = 5, B♭ = 13, E♭ = 9 are fine; A = ♭13 and E = ♯9 are spicy; D = ♭9 is harsh; C = maj7 and G♭ (as the 4th) clash.
- Missing: add the 9, ♯11 or 13. 13 and 9 keep notes near the altered G7 [I]. The plain D♭7 isn't wrong: 65% of these chords are written as plain 7 [N] JS *(corrected)*.

### The H6 explanation

Right. "A natural in the melody will clash with the A♭" is right.

### Other claims in that document

- *"Jazz is well covered."* For swing and bebop, partly. **Missing:** iii for I, ♭IImaj7, V9sus for ii–V, II7, chains of dominants, sliding ii–Vs, ♯IVø7, i7–IV7, rootless voicings, upper structures, 6 for maj7, the common-tone diminished (C6 Co7 C6 [S] O4).
- *"I'd stand behind most of the A entries"*: fair. All spelled chords are correct (recomputed by the check). The mistakes are in names, lenses, frequency and a few adventurousness numbers, not in notes.
- *"A fixed adventurousness number won't work"*: supported. H14 is ordinary in 1935 and dated in 1965. H17 is the reverse.

---

## 10. Check of the two jazz lenses in `others.ts`

### JAZZ_OLD

| Item | Verdict |
|---|---|
| Texture: 4 notes, with root, 52 to 74 | Range is fine. "With root" is right for swing, but 4 notes plus a bass is thick for bebop. Suggest **3 notes** for bebop shells (3 7 and one colour or root) |
| "Two–five–one", ends on maj7 | The progression is right and the hint is right. For *old*, home should be **6** |
| "Two–five–one in minor", ends on m7 | Right notes. For *old*, home should be **m6** |
| "Turnaround", Imaj7 VI7 ii7 V7 at 2 beats | Right. **I6**, and add the version with vi7, and iii7 VI7 ii7 V7 |
| Missing | ♯Io7 and ♭IIIo7 turnarounds, III7 VI7 II7 V7, backdoor (♭VII7–I), I7–IV7 |

"Old" covers two things that sound different: swing (6ths, triads, diminished, walking) and bebop (shells, ii–V chains, altered dominants). One lens averages them.

### JAZZ_MODERN

| Item | Verdict |
|---|---|
| Texture: 4 notes, rootless, 52 to 74 | Right for the 1950s: the rootless shapes fit, except that an E♭3 or D3 at the bottom falls outside (Cm9 = **51** 55 58 62). Suggest **50**. But it makes the modern sounds impossible: So What and quartal need **5 notes**. So What needs its root and a low D3 (50 to 69), and the quartal shapes in 7.7 reach F5 or G5 (77, 79) *(corrected)*, upper structures 5, Barron 6 |
| Sliding two–fives | **Weak source for this lens** *(corrected, was "wrong lens")*: the device is real jazz, see 4.6. It comes from a house record (Kerri Chandler's Rain), and is tagged derived. As a jazz pattern use the counted ones in 4.6, such as iii7 VI7 ♭iii7 ♭VI7 ii7 V7. The 13 and 13sus4 colours are the house record's. Also, sliding ii–Vs are bebop and swing-era standards, and not specially modern |
| ii–V–I, major and minor | Fine, but nothing here is specific to modern jazz |
| Missing: everything modern | One m11 chord · i7–IV7 · two 9sus chords a minor third apart · i7–♭IImaj7 · a chain of maj7♯11 · maj7 chords over a pedal |

### Chord types the app doesn't know yet

From the list in `chord.ts`: **7♭13 (= 7♯5)**, 7alt or 7♯9♭13, 13♭9, 13♯11, m6/9. Among dominants going to a minor chord, ♭13 and ♯5 together are about 10% [N] JS. The app's `11` chord has the major 3rd and the 11th together (E and F in C11), a clash that's normally avoided by leaving the 11th out [S] P9, or by playing 9sus [S] P13.

---

## 11. Common mistakes and disagreements

1. **"Jazz chords are maj7, m7 and 7."** Not for the first half of its history. See 3.2.
2. **"More extensions is more jazz."** 87% of the dominants before a major chord are written as plain 7 [N] JS. Players add 9 and 13 by habit, and choose alterations on purpose.
3. **"Coltrane changes and Dameron turnarounds are standard vocabulary."** Books treat them so. In the charts they're almost absent.
4. **"A tritone must resolve."** Not in blues, funk or vamps.
5. **"The tritone sub is unique to jazz"** [S] O2. Too strong: Hein lists it in blues, funk and neo-soul [S] E1, and it sounds like the classical augmented sixth chord [S-x].
6. **A and B forms** can mean opposite things with different teachers. See 7.3.
7. **So What is called quartal.** Nearly.
8. **Is Maiden Voyage sus, minor over a bass, or quartal?** All three describe the same notes [S] W6.
9. **Charts are not recordings.** Counts here say what's written in modern charts.
10. **"Modal" means no chord changes.** No: Cantaloupe Island has three. It means each lasts long enough to be a place.
11. **iii is not always "three".** In iii VI ii V it's home in disguise.

---

## 12. Teaching

### Order

Open Music Theory goes: chord symbols, ii–V–I, embellishing chords, substitutions, blues, voicings. The Jazz Piano Site goes: extensions, shell chords, substitution, passing chords, secondary dominants, borrowed chords, sus, slash. Siskind starts the left hand with bass and shells, and then rootless [S] J1. What they share is **ii–V–I and 3rd-plus-7th first**. My order for someone who likes the sound and doesn't know the theory [I]:

1. **Home and away.** One chord, then ii–V–I. Words: root, chord, home.
2. **3rd and 7th.** Play only those and a bass.
3. **6 or maj7.** Old and new in one change.
4. **The turnaround.** A loop that asks to repeat.
5. **A dominant for every chord.**
6. **The tritone swap**, as a smooth bass.
7. **Minor, and ♭9.**
8. **Standing still:** So What.
9. **Floating:** sus, ♭IImaj7.
10. **Colour on top:** rootless, upper structures.

Blues can come first or fourth. It breaks rule 1 (dominant chords as home), so say so.

### Words needed first

| Word | Plain meaning |
|---|---|
| **Root** | The note a chord is named after |
| **3rd, 5th, 7th** | Count letters up from the root, root = 1. Skip every second one |
| **Guide tones** | The 3rd and 7th. They tell you what kind of chord it is |
| **Dominant** | A chord with a major 3rd and a low 7th (G7). Usually wants to move on |
| **Two–five–one** | Chords on the 2nd, 5th and 1st note of the scale, in that order |
| **Extension** | A colour added above the 7th: 9, 11, 13 |
| **Alteration** | The 5th or 9th of a dominant moved a semitone, for more pull |
| **Substitute** | Another chord with the same job |
| **Turnaround** | A few chords that lead back to the start |
| **Changes** | The chord progression of a tune |
| **Voicing** | Which notes of the chord you play, and where |
| **Rootless** | The bass plays the root, the chord leaves it out |
| **Modal** | Few chords, long |
| **Vamp** | One or two chords, repeated |
| **Pedal** | A bass note that stays while the chords change |

### What to listen to

Two records cover most of it: **Autumn Leaves**, in Cannonball Adderley's version from Somethin' Else ([M]), for everything that moves, and **So What** by Miles Davis for everything that stays. Then: Take the A Train (old), Blues for Alice (bebop), Maiden Voyage (floating), Brown Sugar (where it went).

---

## 13. Suggested data set

Only items with a source or a count. `m` = minor key.

| id | Chords (degree, type, beats) | Lens | Support |
|---|---|---|---|
| two_five_one_old | 2 m7 4 · 5 7 4 · 1 6 8 | swing | strong |
| two_five_one_loop | 1 maj7 8 · 2 m7 4 · 5 7 4 | all | strong, attested rotation |
| two_five_one_minor_old | 2 m7b5 4 · 5 7b9 4 · 1 m6 8 (m) | swing, bebop | strong |
| minor_push | 1 m7 4 · 2 m7b5 2 · 5 7b9 2 (m) | all | strong |
| turnaround_16 | 1 6 2 · 6 m7 2 · 2 m7 2 · 5 7 2 | swing | strong |
| turnaround_dom | 1 maj7 2 · 6 7 2 · 2 m7 2 · 5 7 2 | all | strong |
| turnaround_three | 3 m7 2 · 6 7 2 · 2 m7 2 · 5 7 2 | all | strongest |
| turnaround_dim_up | 1 6 2 · #1 dim7 2 · 2 m7 2 · 5 7 2 | swing | strong |
| turnaround_dim_down | 3 m7 2 · b3 dim7 2 · 2 m7 2 · 5 7 2 | swing | strong |
| turnaround_tritone | 3 m7 2 · b3 7 2 · 2 m7 2 · b2 7 2 | bebop, bossa | 7 tunes |
| dameron | 1 maj7 2 · b3 maj7 2 · b6 maj7 2 · b2 maj7 2 | bebop | one tune and its copy |
| dominant_chain | 3 7 4 · 6 7 4 · 2 7 4 · 5 7 4 | swing | strong, usually 8 beats each |
| a_train_short | 1 6 4 · 2 7 4 · 2 m7 4 · 5 7 4 | swing | halved [I] |
| backdoor | 4 maj7 4 · 4 m7 2 · b7 7 2 · 1 maj7 8 | swing, bebop | Misty and others |
| line_cliche | 1 min 2 · 1 mMaj7 2 · 1 m7 2 · 1 m6 2 · 2 m7b5 4 · 5 7 4 (m) | all | two tunes as a repeated 4-bar loop |
| falling_keys | 1 maj7 4 · 1 m7 2 · 4 7 2 · b7 maj7 4 · 2 m7 2 · 5 7 2 | bebop | first three bars as in Afternoon in Paris, bar 4 mine, to get back [I] |
| semitone_two_fives | 3 m7 2 · 6 7 2 · b3 m7 2 · b6 7 2 · 2 m7 4 · 5 7 4 | bebop | Blues for Alice, bars 7–10 |
| coltrane | 1 maj7 2 · b3 7 2 · b6 maj7 2 · 7 7 2 · 3 maj7 2 · 5 7 2 · 1 maj7 4 | Coltrane | few tunes, exact |
| dorian_vamp | 1 m7 4 · 4 7 4 (m) | modal, fusion | strong |
| one_chord | 1 m11 16 (m) | modal | strong |
| sus_pair | 1 9sus4 8 · b3 9sus4 8 | postbop | Maiden Voyage, halved |
| flat_two_major | 1 m7 4 · b2 maj7 4 (m) | postbop | Speak No Evil |
| neighbours | 1 maj7 4 · b2 maj7#11 4 · 1 maj7 4 · b7 maj7#11 4 | postbop | Beatrice |
| green_dolphin_short | 1 maj7 4 · 1 m7 4 · 2/1 7 4 · b2/1 maj 4 | postbop | shortened [I]. Bass stays on 1 |
| brown_sugar | 4 m7 · b7 7 · 1 m7 · b5 7 (m) | neo-soul | one record, beats unknown |

`2/1` and `b2/1` are slash chords, which the app's list of chords (degree, type, beats) can't write yet. *(added by the check)*

Blues: the rows in 5.1, as three linked 4-bar sections.

---

## 14. Weak spots

- **Contemporary jazz is nearly empty.** One Glasper tune, one magazine lesson, and two neo-soul songs. Nothing on Hiatus Kaiyote, Kamasi Washington, Mehldau or British jazz.
- **Nobody has listened.** Charts and texts only. The voicings are lesson material. The exact So What voicings on the record, the real Maiden Voyage spacing and the original Lady Bird turnaround need a transcription.
- **The key studies weren't readable.** Broze and Shanahan (2013) I know only through papers that cite them. Waters (2005) and Strunk (2005) on Hancock and Shorter sit on a server with a broken certificate, which I didn't bypass. (Tried once more by the check: same refusal *(added by the check)*.) Waters (2019) I know through one review.
- **Open Music Theory and The Jazz Piano Site refuse ordinary download** *(added by the check)*. The check got a 403 from both. The Open Music Theory claims were compared with the author's saved copies and hold. The claims that rest on P1–P13 alone (quartal chains in 7.7, clusters in 7.10, the block-chord principle in 7.5, P7, P8, P10, P11) were only checked for arithmetic, so treat them as **[S-x]**.
- **The Jazz Piano Site** blocks ordinary download. I read it through a tool that summarises pages, and recomputed all notes it gave. I dropped its answers where it clearly made things up (for instance a wrong derivation of the Dameron turnaround).
- **Ethan Iverson, Barry Harris's own teaching, Terefenko:** searched, nothing usable found. The sixth-diminished idea in 7.5 is built from P2.
- **Bossa and fusion:** charts and a short lesson each.
- **My counts** use simple pattern matching. I didn't take out repeats of the same tune under two titles (a few exist), and a tune's "key" is the chart's label. Differences of a few percent mean nothing. The scripts are not kept in the repository.
- **Voicing by period** (7.13) is inference.
- **Check next:** a second pass over 4.2, 4.6, 6 and 9; then listening to Lady Bird, So What and Maiden Voyage with the notes at hand.

---

## 15. Sources

**Corpora and studies (C)**
- C1 Jazz Harmony Treebank, data file: https://github.com/DCMLab/JazzHarmonyTreebank
- C2 JazzStandards (iRealPro charts as JSON): https://github.com/mikeoliphant/JazzStandards. No method description, used for counting only.
- C3 Weimar Jazz Database: https://jazzomat.hfm-weimar.de
- C4 Salley and Shanahan 2016, Phrase Rhythm in Standard Jazz Repertoire: https://jjs.libraries.rutgers.edu/index.php/jjs/article/view/107
- C5 Eremenko et al. 2018, audio-aligned jazz harmony: https://ismir2018.ismir.net/doc/pdfs/206_Paper.pdf. Also finds ii–V–I among its most frequent patterns, on recordings.
- C6 JAAH, Jazz Audio-Aligned Harmony, the data belonging to C5: https://github.com/MTG/JAAH *(added by the check)*
- M1 Martin 2023, On the Tonic Added-Sixth Chord in Jazz: https://www.mtosmt.org/issues/mto.23.29.2/mto.23.29.2.martin.html
- B1 Baker 2020, review of Waters, Postbop Jazz in the 1960s: https://mtosmt.org/issues/mto.20.26.3/mto.20.26.3.baker.html
- S1 Pellegrin 2022, Harmony versus Voicing (Glasper, and Levine's upper structures): https://storage.gmth.de/zgmth/pdf/1162. Figure 14 read from the picture.

**Analyses of records (T)**
- G1 WBGO, What 'Round Midnight owes to Gillespie: https://www.wbgo.org/music/2021-05-25/what-thelonious-monks-most-famous-composition-owes-to-dizzy-gillespie
- E1 Ethan Hein, Identifying tritone substitutions: https://ethanhein.com/wp/2024/identifying-tritone-substitutions
- E2 Ethan Hein, Chameleon: https://ethanhein.com/wp/2017/deconstructing-the-bassline-in-herbie-hancocks-chameleon/
- E3 MusicRadar (text by Hein, as far as I can tell) on D'Angelo: https://www.musicradar.com/artists/in-the-hands-of-lesser-musicians-this-would-simply-sound-sloppy-in-dangelos-hands-its-perfectly-imperfect-the-precise-right-amount-of-wrong-a-music-professor-breaks-down-the-genius-of-dangelo

**Textbook and lessons (L)**
- Open Music Theory, jazz unit, https://viva.pressbooks.pub/openmusictheory/chapter/ plus: O1 `ii-v-i` · O2 `substitutions` · O3 `jazz-voicings` · O4 `jazz-embellishing-chords` · O5 `blues-harmony`
- The Jazz Piano Site, https://www.thejazzpianosite.com/jazz-piano-lessons/ plus: P1 `jazz-chord-voicings/rootless-voicings` · P2 `jazz-chord-voicings/four-way-close` · P3 `jazz-chord-voicings/open-voicings` · P4 `jazz-chord-voicings/quartal-voicings` · P5 `jazz-chord-voicings/upper-structures` · P6 `jazz-chord-voicings/barron-chord` · P7 `jazz-chord-progressions/minor-ii-v-i` · P8 `jazz-chord-voicings/chord-voicing-rules` · P9 `jazz-chords/shell-chords` and `jazz-chord-voicings/powell-voicings` · P10 `jazz-chord-progressions/line-cliches` · P11 `jazz-genres/jazz-rock-fusion-explained` · P12 `jazz-chord-voicings/tone-clusters-secundal-harmony` · P13 `jazz-chords/suspended-chords`
- K1 Bob Keller, Rootless Voicings for Jazz: https://www.cs.hmc.edu/courses/2002/fall/mus84/rootless.pdf
- J1 Jeremy Siskind, Playing Solo Jazz Piano, chapter B: https://jeremysiskind.com/wp-content/uploads/2022/12/Chapter-B-1.pdf
- L1 Learn Jazz Standards, left-hand voicings: https://www.learnjazzstandards.com/blog/left-hand-piano-voicings-for-ii-v7-is
- U1 Tom Cleary, Harmonic Moss: https://blog.uvm.edu/tgcleary/?p=874 (A form), ?p=875 (B form), ?p=917 (minor, B form). Sheets read from the pictures.
- D1 Earl MacDonald, Fourths voicings: https://earlmacdonald.com/jazz-piano-lessons/fourths-piano-voicings. Read from the pictures.
- V1 PianoGroove, Kenny Barron voicing [S-x for the details]: https://www.pianogroove.com/jazz-piano-lessons/kenny-barron-voicing/
- H1 Robin Hoffmann, Low interval limits: https://www.robin-hoffmann.com/dfsb/low-interval-limits. Chart read from the picture.
- R1 MusicRadar, 5 ways to play like Robert Glasper: https://www.musicradar.com/how-to/5-ways-to-play-like-robert-glasper

**Wikipedia** (used for what it cites from books; rank L), https://en.wikipedia.org/wiki/ plus: W1 `Tadd_Dameron_turnaround` · W2 `So_What_chord` and `So_What_(Miles_Davis_composition)` · W3 `Backdoor_progression` · W4 `Coltrane_changes` · W5 `Constant_structure` · W6 `Maiden_Voyage_(composition)` and `Suspended_chord` · W7 `Bird_changes` · W8 `Modal_jazz` · W9 `Lady_Bird_(composition)` · W10 `Rhythm_changes` · W11 `Block_chord` · W12 `Upper_structure`
