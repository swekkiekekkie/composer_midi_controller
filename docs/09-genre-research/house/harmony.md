# House: chords, chord rhythm and bass

> Research report, 2026-12-13, kept in full. Written by a research agent, checked by a second one ([check](check.md)), and corrected where that check found mistakes (marked *corrected*). Nobody has listened to the records. Start at [the house overview](README.md).
>
> **Steps are numbered 0–15 here.** [The drums report](drums.md) numbers them 1–16.

## 0. How to read this

**Tags.** [S] = a source says or shows it (URL in section 9, referred to by code). [I] = my inference, with the reason. [M] = general knowledge, no source found.

**[S] is not all equal.** Each source has a quality letter:
- **T** = a transcription of a real, named record (by a magazine writer or Hooktheory user; by ear, so can contain mistakes).
- **L** = a lesson: a pattern the author invented as "typical". Not evidence of any record.
- **C** = corpus / academic.
- **W** = weak: vendor, SEO or probably machine-written page. Explicit, but I would not let one stand alone.

**Grid.** 16 steps = one 4/4 bar, steps numbered **0-15**. Kick on 0, 4, 8, 12. `x` attack, `-` holds, `.` rest. `|` separates bars. I read most grids off the piano-roll pictures and measured them in pixels. Swing is not in the grid. No source gave reliable accents, so no `X` is used: any accents you add are your own.

**Roman numerals.** Chromatic, always measured from the major scale of the tonic: lower case = minor, and bVI/bVII/bIII are written with the flat even in minor. Hooktheory writes the same chords in minor as VI/VII/III; I converted them. (F1 gives the same argument for chromatic notation in house: loops mix modes.)

**Octave names differ.** Ableton, Logic and Cubase pictures call middle C "C3" [M]. This report uses MIDI numbers where register matters (middle C = 60). Bass octaves in the pictures are unreliable, because bass patches often transpose.

**Main caveat.** Transcribed evidence is dominated by one artist (Kerri Chandler: A1, A2, parts of A6 and A10) analysed by one writer, whose chord *names* contain several errors (section 7). I trusted the note pictures over the text.

---

## 1. What holds across house (use as defaults)

| Claim | Tag |
|---|---|
| Loops are normally 2 or 4 bars, tending to one chord per bar; 8-bar loops are mostly a 4-bar loop with a varied end. No cadence needed. | [S] F1 (C) |
| In the published 48-loop corpus ("deep house piano", "classic house piano", "deep house chords" packs): 24 loops have 2 chords, 18 have 4, 5 have 3, 1 has 5. 30 of 48 start on a minor chord. | [S] F2 (C), my count |
| Most common labels in that corpus: m9 (31), m7 (28), maj7 (23), plain minor (12), plain major (10), maj9 (6), m11 (5). Dominants are rare: 7, 9, 13 and b9 chords together are 8 of about 140. | [S] F2, my count |
| Voicings in that corpus: 4 notes (60 of 141) or 5 notes (52), then 3 (17). Lowest note: median MIDI 52, middle 80% about 48-61. Highest: median 65. Span: median 11 semitones (about an octave). | [S] F2, my count |
| Minor 7 and major 7 are the trademark deep-house chords. | [S] A5 (L/T) |
| Parallel movement of one fixed shape is very common. | [S] A1, A6, B1 (three independent authors/publishers) |
| The bass carries the root, so the chord part may leave it out. | [S] A1 (T), A7 (L) |
| A chord may change a 16th or an 8th before its bar line ("anticipation", "push"). | [S] A1, A2 (T) |

The corpus is 48 commercial loop-pack files gathered for a tool demo, not hit records. It is the only counted evidence I found. Its files include held chords, so do not read stab density from it.

---

## 2. Chord vocabulary and progressions

### 2.1 Named tracks with sourced chords

"2 src" = two independent sources agree. Every spelling was recomputed.

| Track | Chords | Numerals | Rate | Source |
|---|---|---|---|---|
| Marshall Jefferson, Move Your Body (1986), Em, piano house | Em - Am - Bm (triads) | i - iv - v | all three in **one bar** | [S] **2 src**: H1 (T), A8 (T) |
| Mr. Fingers, Can You Feel It (1986), Am, Chicago/deep | Am(add9) - Fmaj7 - G(add9) | i(add9) - bVImaj7 - bVII(add9) | rate not given | [S] H2 (T) |
| Frankie Knuckles, The Whistle Song, C | Cmaj7 - Fmaj7 | Imaj7 - IVmaj7 | **2 bars each** | [S] **2 src**: M1 (T), H3 (T) |
| Inner City, Good Life, Bm (Detroit) | Bm7 - F#m7 - Am7 - Em7 (also as triads) | i7 - v7 - bvii7 - iv7 | not given | [S] H4 (T). Same numerals occur in F2. |
| Black Box, Everybody Everybody, Fm, Italo house | Fm7 - Bbm7 | i7 - iv7 | not given | [S] H5 (T) |
| M People, Moving On Up chorus, Cm | Cm7 - Fm7 (x3), Ab | i7 - iv7, bVI | not given | [S] H6 (T) |
| Bicep, Feel It (sampled chord) | Ebm7 - Abm7, identical voicing | i7 - iv7 | | [S] A9 (T) |
| CeCe Peniston, Finally, Bm, vocal/gospel-leaning | G(add9) - G/A - Bm | bVI(add9) - bVII9sus4 - i | not given | [S] H7 (T). G/A = A D G B = root, 4, b7, 9, so a 9sus4 without its 5th. |
| Crystal Waters, Gypsy Woman, Dm | Am7 - Bbmaj7 - Gm7 - C9 - Dm9; then Am7 - Bbmaj7 - Em7 - Ebmaj7 - Dm9 | v7 - bVImaj7 - iv7 - bVII9 - i9; v7 - bVImaj7 - ii7 - bIImaj7 - i9 | not given | [S] H8 (T) |
| Armand Van Helden, You Don't Know Me, Gm (132 BPM), disco/garage-leaning | Gm7 - C6 - Eb/F | i7 - IV6 - bVII9sus4 | not given | [S] H9 (T). Major IV in minor = Dorian. |
| Masters At Work, To Be In Love (MAW Dub) strings, soulful/deep | Fm7 - Abmaj7 - Cm7 | i7 - bIIImaj7 - v7 | 1 bar, 1/2, 1/2 | [S] A5 (T) |
| Moloko, Sing It Back, D#m | D#m9 - G#m9 - G#m6 - A#7(#5) | i9 - iv9 - iv6 - V7#5 | not given | [S] H10 (T) |
| Kerri Chandler, The Way It Goes | D#m7 - G#m7 | i7 - iv7 (or v7 - i7) | **2 chords in 1 bar** | [S] A1 (T) |
| Chandler remix, The Sound Is Yours | D#m7(11) - B6 | i7(11) - bVI6 | 2 in 1 bar | [S] A1 picture; the article's name for chord 2 is wrong, see 7 |
| Chandler, Atmosphere | G#m7 - D#m/F# | i7 - bVII6 (notes F# A# D#) | 1 bar each | [S] A1 (T) |
| Chandler, Checkmate | Cm - Bbm over a C-G bass riff | i - bvii | 1 bar each, pushed a 16th | [S] A2 (T) |
| Chandler, Keep Me Inside | Em - Am9 | i - iv9 | 2 bars each | [S] A1 (T) |
| Chandler, Come Home (mix) | G#m7 - D#m7 - C#m7, parallel | i7 - v7 - iv7 | 1 bar, 1/2, 1/2 | [S] A1 (T). A5's own example loop has the same numerals in Am. |
| Chandler, Mommy What's a Record | Cm7 - Gm7 - Am7 over a held G | i7 - v7 - vi7 | 1, 1, 2 bars | [S] A2 (T). Author unsure of the bass pitch. |
| Chandler, Turn Off the Lights | Em - Am - Bm, then F#m | i - iv - v - ii | three in bar 1, one in bar 2 | [S] A2 (T) |
| Chandler, Where Is Love? | Ebm9 - Abm9 - Bbm9, one sampled m9 | i9 - iv9 - v9 | within 2 bars | [S] A10 (T) |
| Chandler, Bar a Thym | G#m7 - A#m7 - Dm7 - D#m7, one shape | i7 - ii7 - bv7 - v7 | 4 chords in 2 bars | [S] A6 picture; text says F#m7 last, see 7 |
| Chandler, Harder Gets Higher | G#m7 - A#m(7,9,11) - A9 | i7 - ii11 - bII9 | 2 bars, 1, 1, each change an 8th early | [S] A1 (T) |
| Chandler, Rain | see 2.4 | chained ii-Vs | 1 or 2 beats in the picture | [S] A2 (T) |
| Motor City Drum Ensemble, Raw Cuts #3 | Cmaj7, every 4th bar F#maj7 - Fmaj7, bass stays on C | Imaj7, then #IVmaj7 - IVmaj7 | 3 bars of one chord | [S] A6 (T) |
| Jovonn, Pianos of Gold (Ian Pooley remix) | A#m/D# - B/E - G#m/C# - F#/B | each = 5, 7, 9 of the bass note, no 3rd | 1 bar each | [S] A6 (T) |

### 2.2 Progression set to encode, safest first

1. `i7 - iv7`: four records above (Black Box, M People, Bicep, The Way It Goes), plus two corpus loops. Best-supported vamp. [S]
2. `i - iv - v` as plain minor triads, inside one bar: the classic piano-house riff. [S] 2 src
3. `i7 - v7 - iv7`. [S] A1 and A5
4. `Imaj7 - IVmaj7`, slow. [S] 2 src
5. `i - bVImaj7 - bVII(add9)`. [S] H2
6. `bVI - bVII(9sus4) - i`. [S] H7
7. `i9 - iv9 - v9` planed. [S] A10
8. `i7 - v7 - bvii7 - iv7` planed. [S] H4 and F2
9. `i7 - IV6 - bVII9sus4` (Dorian). [S] H9
10. `i9 - bVIImaj9`: [S] W only (V2). Plausible, unconfirmed on a record.
11. `i - bVI - bIII - bVII` (Am-F-C-G): [S] W only (W1). Generic pop/EDM loop. I found no classic house record for it. Do not present it as *the* house progression.

### 2.3 Parallel movement (planing)

- What it is: sample or store one chord, then trigger it at other pitches. All notes move by the same interval. Historical reasons: samplers, synth "chord memory" buttons, producers who were not keyboard players. [S] A9, A6, B1
- It ignores the key on purpose. Notes outside the scale are normal. [S] A6. **Implementation consequence [I]:** a "snap to scale" step must be off in this mode, otherwise m9 becomes a different chord type and the sound is gone.
- Shapes with a source: m7 (A1, A6, A9), m9 (A10, M2), maj7 (A6).
- M2 (L): Cm9 - Am9 - Abm9 (2 last bars on Abm9), all the same shape. Not in any one key. [S]
- B1 (L): Cm7 - Fm7 - Gm7 - Bbm7. [S]

### 2.4 Per subgenre

**Classic/Chicago and piano house.** Triads are genuine here, not a beginner's simplification. Move Your Body is all minor triads [S] 2 src. Wikipedia reports (via search summary, not read in full) that Jefferson used minor chords because they were easier to play. Beatport's history describes the idiom as a two-, three- or four-chord progression played rhythmically in the mid-range [S] P1. A lesson version gets richer chords by putting a *different bass note* under simple triads: C/C - Bb/Eb - Cm/Ab - F/F = I - bIIImaj9(no 3rd) - bVImaj7 - IV [S] M3 (L), numerals mine.

**Deep house.** m7, m9, maj7. Either planed stabs or held pads. Can You Feel It uses "long chords held and not stabbed" (DJ Pierre, quoted on Wikipedia K1) [S]. Extended chords beyond triads, borrowed from soul, R&B or jazz [S] F1.

**Soulful/gospel house. Weakly sourced.** Supported: more song-led, piano and organ "straight from church" [S] D1 (DJ's guide); m7/maj7 moves (MAW) [S]; bVI - bVII9sus - i (Finally) [S], though calling Finally "gospel house" is my stretch. The vi9 - ii9 - V13 - Imaj9 turnaround as "soulful house" (Gm9-Cm9-F13-Bbmaj9) comes only from V2 (W). Gospel *piano* lessons do teach ii-V motion and secondary dominants, but none I found applies it to house. The slash-sus chord (IV/V, for example F/G) as a gospel-house dominant: [M]; the shape itself does occur in H7 and H9 as bVI/bVII.

**Jazzy house.** One strong exhibit, Chandler's Rain [S] A2 (T). From the picture:
- Bm7 - E13 | A#m7 - D#13 (one beat each in the picture), G#m7 - C#13sus, A#m7/D# - G#9(#11), B9 - A#13. Then back to Bm.
- The three pairs are ii-Vs in A, in G# (a semitone lower) and in F# (a whole tone below that; *corrected*, this said a semitone each time). Interval check: B to E, A# to D#, G# to C# are each a 4th up. Correct.
- The picture shows 4 bars, the text says 8. Probably half-time programming, so the true rate may be 2 and 4 beats per chord. Unresolved.
- Also A9 as bII going down a semitone to G#m (Harder Gets Higher). That is a tritone substitute for D#7 (A and D# are 6 semitones apart) [I]; the article only calls it "borrowed".
- Otherwise m9, 13 and 9sus4 colours over slow vamps: [I] from F2, where IV13 occurs in two of the 48 loops, both four chords long (Im9 - IV13 - bVIm7 - Vm7 and Im9 - IV13 - bVIm9 - bII9). *Corrected:* there is no two-chord i9 - IV13 loop in it.

**US garage / New Jersey garage.** Garage is described as having more gospel-influenced piano riffs and more soulful R&B sound than Chicago house [S] K2. Chandler is a New Jersey producer [M], so the A1/A2 rows are the best available evidence for NJ chord practice. Chord types: plain minor, m7, m7(11), 6 chords, reused in several voicings back to back. [I]

**Quicker garage-y house.** No harmony-specific source. Nearest: You Don't Know Me (132 BPM, H9) and Todd Edwards, Wishing I Were Home (128 BPM, i9 - bIII - ii(no5) - bIII in F Dorian) [S] H11 (T). Use the same chords as garage, shorter stabs. [M]

---

## 3. Voicing

| Rule | Tag |
|---|---|
| **The Chandler voicing: 7th at the bottom, then root, b3, 5** (third inversion m7). Example G#m7 = F# G# B D#. Semitones from the root: -2, 0, 3, 7. Called "extremely common" in his tracks. Also in Bicep's Feel It (Db Eb Gb Bb) and in A5's Am7 (G A C E). | [S] A1, A9, A5 |
| **Rootless version: b7, b3, 5** (-2, 3, 7), bass has the root. Way It Goes: D#m7 = C# F# A#; G#m7 = F# B D#. Three notes, sounds as a major triad on the b3. | [S] A1 picture |
| Rootless triad of 3, 5, b7 (3, 7, 10), root only in the bass. | [S] A7 (L) |
| **Rootless m9: b7, b3, 5, 9** in close position, Keep Me Inside: Am9 = G C E B (-2, 3, 7, 14). | [S] A1 picture |
| Open m9: root, b7, 9, b3, 5 (0, 10, 14, 15, 19). Cm9 = C Bb D Eb G. | [S] M2 (L) |
| Root-position m9 stack: 0, 3, 7, 10, 14. Used planed in Where Is Love?. | [S] A10 |
| Rootless 13: 3, b7, 9, 13 spread. Rain: E13 = G# D F# C#. | [S] A2 picture. Same content as the textbook jazz voicing 3-13-b7-9 [S] J1 (search summary). |
| "Triad over another bass note": triad built on the 5th of the bass note gives 5, 7, 9 (no 3rd). A#m/D#, B/E. | [S] A6 |
| maj7 in 2nd inversion to root position so that two notes stay: Cmaj7 = G B C E, Fmaj7 = F A C E (C and E stay). | [S] M1 (T) |
| Piano-house triads: 3 notes, inversions chosen so shapes stay close; left hand doubles the **same rhythm** in single low notes. | [S] M3 (L) |
| Move Your Body: Em = B E G, Am = A C E, Bm = B D F#. | [S] A8 picture |
| Repeating the same chord in a different voicing on successive stabs is a Chandler habit. | [S] A1, A2 |
| Adding the 4th (11th) or 9th next to chord tones makes a cluster, "dark and blurry". | [S] A7 (L) |

Two opposed styles, both sourced: **planed** (keep the shape, let it jump) and **voice-led** (keep common tones, move by step). Make it a switch, do not average them. [I] from B1, which shows both versions of one progression.

Register: keep the chord part roughly between MIDI 50 and 70, see section 1. [S] F2 for the numbers.

---

## 4. Chord rhythm

### 4.1 Names and where they come from

| Name | Grid | What is established |
|---|---|---|
| **Offbeat** | `..x...x...x...x.` | The "and" of each beat. Ordinary descriptive term. [S] V2 (W) gives exactly this grid for deep/disco house stabs, W1 (W) describes it. I found **no transcribed record** with a pure offbeat chord part. |
| **Charleston** | `x.....x.........` | Beat 1 and the "and" of 2. Named after James P. Johnson's 1923 tune/dance "Charleston". [S] J2, J3. A *jazz* comping term. No house source uses it. |
| **Reverse Charleston** | `..x.....x.......` | "And" of 1, then beat 3. [S] J2, jazz. Not found in house sources. |
| **Tresillo (3-3-2)** | over 8ths, one bar: `x.....x.....x...`; over 16ths, half a bar, repeated: `x..x..x.x..x..x.` | Afro-Cuban term. [S] K3, G1. The Charleston is the first two strokes of it. [I] arithmetic: 0, 6 and 0, 6, 12. The plain repeated 16th tresillo: no house-chord transcription found. |
| **Double tresillo (3-3-3-3-2-2)** | `x..x..x..x..x.x.` | Name coined by Nicole Biamonte (Music Theory Online, 2014) writing about **rock**, as "a doubling of the 332 grouping". [S] G1. Producers will usually not know the name, so also show "3-3-3-3-2-2". |
| **Pushed / anticipated** | last attack on 15 (a 16th early) or 14 (an 8th early) with the **next** chord | Descriptive term. [S] A1, A2 describe it as a technique. It is a modifier, not a pattern. |
| **Dotted-8th chain** (my label) | every 3 steps, started late: `.x..x..x..x..x..` or `..x..x..x..x..x.` | **No established name found.** Attested in R5, L2, bar 2 of L1, bar 2 of R8, and the Whistle Song bass (B4) up to step 10. Related idea: displaced double tresillo, G1 par. 3.4. Do not invent a historic name. |
| **3-3-4-3-3** | `x..x..x...x..x..` | [S] V2 (W) calls it "push stab (soulful and piano house)". Same spacing as the bossa nova clave [M]. No record found. |

### 4.2 Stab patterns from real records

Note length is as drawn: mostly **one 16th**.

**R1. Double tresillo stab.** Chandler, The Way It Goes. Chord A on 0, 3; chord B on 6, 9, 12, 14. [S] A1 (T)
`x..x..x..x..x.x.`

**R2. Move Your Body piano.** i on 0, 4; iv on 7, 10; v on 12, 14. The chord on 7 is longer (about 2.6 steps), the rest are one step. [S] A8 (T), picture presented as the track's one-bar loop. Second source H1 confirms chords, not rhythm.
`x...x..x--x.x.x.`

**R3. Two-chord stab with push.** Chandler remix, The Sound Is Yours. Chord A on 0, 3; B on 7, 9; A again early on 14. [S] A1 (T)
`x..x...x.x....x.`

**R4. Checkmate, two bars, pushed.** i on 1, 6, 12; bvii arrives early on 15 and continues in bar 2 on 6, 12; i returns early on the last 15. From the second pass on, step 0 is never struck. [S] A2 (T). The 1/8 delay is part of the groove according to the source.
`.x....x.....x..x|......x.....x..x`

**R5. Dotted-8th chain from step 1.** Pianos of Gold (Ian Pooley remix), one chord per bar, notes an 8th long, **bass plays the same rhythm**. [S] A6 (T)
`.x-.x-.x-.x-.x-.`

**R6. Where Is Love?** (sampled m9). First m9 all of bar 1; second on 0, 2, 4, 6; third on 7, 10, 13. Notes about 1.4 steps. [S] A10 (T)
`..x.x..x..x..x..|x.x.x.xx..x..x..`

**R7. Raw Cuts #3**, one maj7 chord, bass doubles it. [S] A6 (T)
`..x-.x..x.x-.x..`

**R8. Turn Off the Lights**, two bars. Bar 1: i on 2, 5; iv on 10; v on 14. Bar 2: ii on 3, 6, 9, 12 in changing voicings; i early on 15. [S] A2 (T)
`..x-.x-...x-..x-|...x..x..x..x..x`

**R9. Bar a Thym**, two bars, planed m7: two attacks each of the first three chords, then three of the last. Attacks: 0, 4 / 6, 11 / 14, (bar 2) 3 / 6, 11, 14. [S] A6 (T)
`x...x.x....x..x.|...x..x....x..x.`

**R10. Mommy What's a Record**: a C-G dyad stab unchanged over held pad chords. [S] A2 (T)
`.x......x..x..x.`

**R11. Atmosphere**, longer stabs mixed with short ones. Chord 2 enters early on 15 and holds through the bar line. [S] A1 (T)
`x-..x-...xx.x.xx|--..x-..x-..x.x.`

### 4.3 Patterns from lessons (invented by a teacher, usable, not historical)

**L1. Chicago spread piano**, two-bar cell, then the same again with new chords. One chord per bar. Third hit of each bar is an 8th, others a 16th. Left hand same rhythm. 124 BPM. [S] M3: text and picture agree.
`x...x...x-.x..x.|..x..x..x-.x..x.`

**L2. Deep house m9 stab**, 128 BPM, all 16ths. [S] M2 picture.
`..x..x..x..x..x.`

**L3. Syncopated stab avoiding beats 1 and 4**, 120 BPM, one longer hit for call and response. [S] A7 (text and picture).
`..x.xx..x-.x..xx`

**L4. Rhodes loop, longer notes**, one m7 chord per attack (i7, v7, iv7), chord 3 enters an 8th early and is held. [S] A5 picture.
`x-----..x---..x-|--------------..`

**L5. Pure offbeat stab.** [S] W only.
`..x...x...x...x.`

### 4.4 Held chords

- **H-A.** Full-bar or longer: `x---------------`. Dominant shape in the deep-house corpus; 45 of 48 loops attack on step 0 of bar 1. [S] F2. Records: Can You Feel It (K1), Whistle Song (2 bars each, M1), Come Home (A1).
- **H-B. Hold, then a fill in bar 2.** A recurring corpus shape: bar 1 is held, bar 2 has an attack on 0 and two or three late pickups. Attested attack sets for bar 2 include 0, 8, 11 and 0, 8, 10, 13. [S] F2. Example I composed from those positions [I]:
`x---------------|x-------x-.x----`
- **H-C. Change an 8th early**, all held: each new chord enters on step 14 of the bar before. [S] A1, Harder Gets Higher. Bar before a change, where `x` is the new chord:
`--------------x-`

**Pads hold while the stab or bass is busy.** [S] A1: sustained chords leave the bass room.

### 4.5 Which rhythm for which subgenre

This mapping is mostly [I]: no source compares subgenres by rhythm. Basis is which record each grid comes from.
- Piano house: R2, L1, then R1.
- Deep house: H-A, H-B, L2, R6, R7, L4.
- NJ garage / Chandler line: R1, R3, R4, R8, R9, R11.
- Organ stabs in garage: **no organ-stab grid found in any source.** UK-garage guides (W) only say minor 7th/9th organ stabs, short, off the downbeat. Using R1, R3 or R4 with an organ is [I].
- Soulful: pads (H-A) plus R1- or R2-like piano. [M]
- Jazzy: held or sparse. Charleston `x.....x.........` is a reasonable borrowing from jazz comping, but [M] for house.
- Quicker garage-y: same grids, one-16th notes, more swing. [M]

---

## 5. Bass

### 5.1 Named types

| Type | Grid | Tones | Tag |
|---|---|---|---|
| **B1 Offbeat bass** | `..x...x...x...x.` | root | [S] A11 (L): notes between kicks, roots "probably" in disco, synth-pop and hi-NRG. M4 calls it standard in "classic trance and certain other four-to-the-floor styles". House example named by A11: Candi Staton, Hallelujah Anyway (Larse mix). |
| **B2 Root-octave (disco octave)** | `x.x.x.x.x.x.x.x.` | low on beats, high on "ands" | The 8th-note alternating octave is documented for Donna Summer, I Feel Love [S] A12. For house/French house: [S] V1 (W) only. |
| **B3 Octave-spanning double tresillo** | `x--x--x--x--x-x-` | R, 5, R up, b3 up, 5, b6 | [S] A12 (L) picture: C G C Eb G Ab. Placed in the text about Can You Feel It, but it is **not** presented as that track's line. |
| **B4 Whistle Song** | `.x-.x-.x-.x-..x-\|.x-.x-.x-.x-.xx-` | R R 5 5 low-5, then R R 5 5 low-5 R | [S] M1 (T): "root notes and fifths ... skippy, offbeat". Over IV (F) the same line is F F C C F. The step-1 and step-7 notes are drawn late (about 0.2 step), so it is swung. |
| **B5 Ostinato / pedal** | any one-bar riff that does not follow the chords | often R and 5 of the home chord | [S] A2, A13 |
| **B6 Straight 8ths on the root** | `x.x.x.x.x.x.x.x.` | root | [S] A14: chorus of Your Love (Jamie Principle/Frankie Knuckles) |

Grid B2 and B6 are the same rhythm; only the octaves differ.

### 5.2 Bass lines from records

**BL1. Come Home**, under held chords. Bar 1 over i7: R R b3 R b3 R R. Bar 2 over v7 then iv7: R, R up, R (v), then R, R up, R, R up, R up (iv). The iv root enters on step 7, one step before its chord. [S] A1 (T)
`x.x.x..x..x.x..x|x.x.x..x..x.xx.x`

**BL2. The Way It Goes**, under R1. D# low, D# octave up, G#, G#, D# octave up (pickup). [S] A1 (T)
`x-x-..x-.x-....x`

**BL3. Checkmate**, pedal riff, **never on a kick**: C G C . C G C . C G, with the G *below* the C (*corrected*: root, the 5th below, the same root; no octave). Same notes under both chords. [S] A2 (T). Goes with R4.
`.xxx.xxx.xx.....`

**BL4. Keep Me Inside**, roots only, under 2-bar held chords. [S] A1 (T)
`x-..x..x-.x.x-..|x-..x..x-.x.x.x.`

**BL5. Mommy What's a Record**, repeated low G. [S] A2 (T)
`....x-x-....x-x-`

**BL6. Turn Off the Lights**, bar 1 on the beats, long; the chords (R8) answer between. Roots E E A A B. Bar 2 has no bass in the picture. [S] A2 (T)
`x---x---x---x-x-|................`

**BL7. Bass doubles the chord rhythm exactly**: R5 and R7. [S] A6 (T)

**BL8. Deep house lesson line** in Bm: bar 1 R R b7, bar 2 R R... the picture reads B B A | B F# F# A, so R R b7 | R 5 5 b7. "Place our bass in between the kick drums". [S] E1 (L) picture
`..x-...x......x-|..x-...x.x....x-`

### 5.3 Organ bass

- Sound: Korg M1 "Organ 2", famous from Robin S, Show Me Love (StoneBridge remix, 1992-93). [S] M5, K4. Also MK's Nightcrawlers remix. [S] A12
- Role: it is a **riff/bass-as-lead sound, not a chord part**. [S] M6 ("used for a bassline or riff rather than as a chord-based part"), A12.
- The patch usually contains a fifth or octave-plus-fifth partial, so the synth supplies the fifth. Play single notes. [S] M7 and M6 for the patch; "play single notes" is [I].
- Rhythm: M8 (L): simple line between the kicks, on the offbeats, the same for three bars and changed in the fourth; vary note lengths for groove. No grid.
- Only explicit organ-bass grid found: [S] **W** V1, double tresillo. Tones R R R-up R b7 R, bar 2 R R R-up R b7 and a passing note:
`x-.x-.x..x-.x.x-`
- **Show Me Love's real riff: I could not find a trustworthy transcription, and did not write one from memory.** Auto-generated chord pages disagree even on the key. Leave it out or have someone transcribe it.

### 5.4 Relation to the kick

Three sourced strategies, so do not hard-code "never on the kick":
1. **Avoid** every kick: B1, BL3, BL8.
2. **Mix**: hits some kicks and weaves around the rest: BL1, BL2, BL4, B3, and B4 (which hits only beat 2, although its source calls it "offbeat"). Most common among the transcriptions here [I].
3. **On the beats**, long, with chords in the gaps: BL6.

Chord tones used, in order of how often they appear: root, octave, fifth, then b3 and b7; b6 or chromatic notes only as short passing notes. [I] counted from 5.1-5.2. A15 (L) recommends shapes 1-5-8, 1-5-9, 1-7-8, 1-3-7, and delaying the root past the downbeat.
Delaying the root: Sound Is Yours plays C# (b7) first, then D#. [S] A1

Swing: Attack's 90s Jersey house drums use 120-125 BPM with "70-80%" swing in their scale. [S] A16. Swing percentages are not comparable between programs, so do not copy the number. [M]

---

## 6. Suggested data set (only well-supported items)

| id | chords | bass | support |
|---|---|---|---|
| piano_myb | `x...x..x--x.x.x.` (i, iv, v triads) | roots, same rhythm [I] | strong |
| piano_spread | `x...x...x-.x..x.\|..x..x..x-.x..x.` | left hand same rhythm | lesson |
| stab_double_tresillo | `x..x..x..x..x.x.` (i7 / iv7) | `x-x-..x-.x-....x` | strong |
| stab_two_chord_push | `x..x...x.x....x.` (i7(11) / bVI6) | `xx-x--.x-x-...x-` (b7, R, b7, bVI, bVI, R) | record, one source |
| stab_checkmate | `.x....x.....x..x\|......x.....x..x` (i / bvii) | `.xxx.xxx.xx.....` (pedal R 5) | record, one source |
| stab_chain_late | `..x..x..x..x..x.` (planed m9) | `..x-...x......x-` [I pairing] | lesson |
| stab_chain_early | `.x-.x-.x-.x-.x-.` (triad over bass, 5-7-9) | same rhythm | record, one source |
| pad_hold | `x---------------` (Imaj7 / IVmaj7, 2 bars each) | `.x-.x-.x-.x-..x-` (R R 5 5 low 5) | strong |
| pad_parallel | `x---------------\|x-------x-------` (i7 \| v7 iv7) | `x.x.x..x..x.x..x\|x.x.x..x..x.xx.x` | record, one source |
| offbeat_bass | any | `..x...x...x...x.` | well-known type |

Stab length default: one 16th. Pads: full length. If several of these are offered, name the record as "after The Way It Goes" only where section 4 tags it (T).

In tables, `\|` is just an escaped bar separator `|`.

Rights note: F2's MIDI files derive from commercial packs and I saw no licence for them. I used them for counting. Do not ship them.

---

## 7. Disagreements and common misconceptions

1. **"House chords are just on the offbeats, rarely on beat one"** (W1, V3). Contradicted by transcriptions: R1, R2, R3, R9 and R11 all strike step 0, as do 45 of 48 corpus loops. Pure offbeat is the open hi-hat and one bass type; as a *chord* pattern I found it only in weak sources. The better generalisation is groups of three 16ths against the kick. [I]
2. **"House always uses 7ths and 9ths; triads sound thin"** (W1). Move Your Body, Checkmate and Turn Off the Lights are plain triads. 22 corpus labels are plain triads.
3. **"The bass must never sit on the kick"** (V1). BL1, BL2, BL4 and BL6 do.
4. **"Deep house = ii-V-I"** (W1). F1 says house loops have no cadential points, and dominants are rare in F2. Functional ii-V chains belong to jazzy outliers such as Rain.
5. **"Garage" means two things.** US garage/NJ house (four-on-the-floor, soulful) is the ancestor. UK garage (2-step, about 130-135 BPM) is later. Most search results for "garage organ" are UK. Sources also disagree on whether garage predates or parallels Chicago house (K2 says both in one article).
6. **Organ 1 or Organ 2?** MusicRadar pages disagree on Show Me Love; most say Organ 2.
7. **Charleston, tresillo, clave** are borrowed labels. No house source uses "Charleston". Say "this has the same spacing as", not "house took it from".
8. **Errors found in otherwise good sources (do not copy their chord names):**
   - A1 calls the second chord of The Sound Is Yours "B minor (13)" with D# as its third. D# is the **major** third of B (4 semitones). The notes B D# G# are B6 (or G#m/B).
   - A1 says the seventh of G#m is F. It is F#. The picture does contain F: with D# and C# over G# that stab is G#sus with the 6th, not m7(11).
   - A1 spells D#m as D# F# A. It is D# F# A#, as pictured.
   - A2 calls G over Bb minor a "b13". Bb to G is 9 semitones, the **natural** 13.
   - A2 names Rain's C# chord C#7(13)(9). The picture has F# and no E#, so it is a **sus** chord. It labels another "D#m7 over A#", but the notes are A# C# F G#, an A#m7, with D# in the bass.
   - A6 says Bar a Thym ends on F#m7. The picture shows D#m7.
   - M3 calls Bb over Eb "Bb11". Bb D F over Eb are 5, 7, 9: **Ebmaj9 without its third**.
   - A7 spells Gm7 with G#. It means Bb.
   - A reader comment under A1 also calls it inaccurate.
9. **Chord name vs mode.** The same loop can be i7 - iv7 or v7 - i7. F1 notes that the tonic of a two-chord shuttle is often undecidable and simply takes the first chord as tonic. I follow that convention where no key is given.

---

## 8. Weak or missing

- Organ stab grids, any kind. None found.
- Show Me Love and Push the Feeling On organ riffs. None found.
- Gospel/soulful house: no note-level analysis except MAW's string chords.
- Jazzy house beyond Rain. I found no analysis of St Germain or similar.
- Quicker garage-y house as its own category: nothing.
- Accents/velocity for chords: nothing usable.
- Can You Feel It's bassline: several tutorials exist, only as video; not transcribed here.
- Audio was not listened to. All grids come from pictures and text.
- *Added by the check:* Hooktheory gives Black Box's i7 - iv7 four times and Can You Feel It's i - bVI - bVII twice, each across 32 beats of melody. If that covers the whole section, the cycles are 8 and 16 beats.

---

## 9. Sources (all read by me unless marked)

Attack Magazine, base `https://www.attackmagazine.com/technique/`
- **A1** (T) passing-notes/kerri-chandler-chords/
- **A2** (T) passing-notes/kerri-chandler-chords-part2/
- **A5** (T/L) passing-notes/passing-notes-deep-house-chords/
- **A6** (T) passing-notes/parallel-chords/
- **A7** (L) passing-notes/levelling-up-your-chord-stabs/
- **A8** (T, sponsored tutorial) tutorials/creating-house-piano-chords-with-toontracks-ezkeys/
- **A9** (T) passing-notes/sampled-chords/
- **A10** (T) passing-notes/further-deep-house-techno-chords/
- **A11** (L) tutorials/low-end-theory-exploring-eight-common-bassline-styles/ ; **A14** same, page /2 ; **A12** page /4 ; **A13** page /6
- **A15** (L) passing-notes/5-tips-to-improve-your-synth-basslines/
- **A16** (L) beat-dissected/90s-jersey-garage-house/

MusicRadar / Computer Music, base `https://www.musicradar.com/`
- **M1** (T) news/music-theory-deadmau5-floating-points-frankie-knuckles
- **M2** (L) how-to/how-to-create-deep-house-minor-ninth-chords
- **M3** (L) how-to/how-to-create-classic-chicago-house-spread-piano-chords
- **M4** (L) how-to/how-to-program-drums-and-bass-to-work-well-together
- **M5** news/how-to-create-classic-house-sounds-with-the-korg-m1-and-when-to-use-them
- **M6** how-to/classic-house-organ-robin-s-show-me-love
- **M7** tuition/tech/how-to-create-a-korg-m1-style-organ-bass-sound-642650
- **M8** (L) how-to/classic-dance-sounds

Hooktheory TheoryTab (T, user-made), base `https://www.hooktheory.com/theorytab/view/`
- **H1** marshall-jefferson/move-your-body-(the-house-music-anthem) ; **H2** mr-fingers/can-you-feel-it ; **H3** frankie-knuckles/the-whistle-song ; **H4** inner-city/good-life ; **H5** black-box/everybody-everybody ; **H6** m-people/moving-on-up ; **H7** cece-peniston/finally ; **H8** crystal-waters/gypsy-woman ; **H9** armand-van-helden/you-dont-know-me ; **H10** moloko/sing-it-back ; **H11** todd-edwards/wishing-i-were-home

Academic and corpus
- **F1** (C) Faraldo, Herrera, Jorda, The House Harmonic Filler, TENOR 2017: https://www.tenor-conference.org/proceedings/2017/17_Faraldo_tenor2017.pdf
- **F2** (C) its data: https://github.com/giantSteps/house-harmonic-filler (corpora/house, pd-user/rhythm.txt, pd-user/harmony.txt)
- **G1** (C) Biamonte, Formal Functions of Metric Dissonance in Rock Music, MTO 20.2, 2014, par. 3.3-3.4: https://mtosmt.org/issues/mto.14.20.2/mto.14.20.2.biamonte.html
- (C) Butler, MTO 7.6, 2001, on 3+3+2 and 3+3+3+3+4 patterns against even kicks in EDM generally (example: 808 State, Cubik): https://www.mtosmt.org/issues/mto.01.7.6/mto.01.7.6.butler_essay.html

Other
- **B1** (L) Ableton, Making Music, Parallel Harmony: https://makingmusic.ableton.com/parallel-harmony
- **E1** (L) https://www.edmprod.com/how-to-make-classic-deep-house/
- **J1** rootless voicings: https://pianowithjonny.com/piano-lessons/rootless-voicings/ (the 3-13-b7-9 detail from a search summary)
- **J2** Charleston and reverse Charleston: https://pianowithjonny.com/piano-lessons/jazz-piano-comping-guide-beginner-to-pro/
- **J3** https://www.moderndrummer.com/article/the-charleston/ (opening paragraph only, rest paywalled)
- **K1** https://en.wikipedia.org/wiki/Can_You_Feel_It_(Larry_Heard_song) ; **K2** https://en.wikipedia.org/wiki/Garage_house ; **K3** https://en.wikipedia.org/wiki/Tresillo_(rhythm) ; **K4** https://en.wikipedia.org/wiki/Show_Me_Love_(Robin_S._song)
- **P1** https://www.beatportal.com/articles/366921-the-eternal-appeal-of-piano-house
- **D1** https://www.dirtydiscoradio.com/soulful-house/
- **V1, V2, V3** (W, AI-music vendor) https://www.veena.studio/make/house-bassline , /make/house-chord-progressions , /make/house
- **W1** (W) https://violetrecording.com/house-chord-progressions/
