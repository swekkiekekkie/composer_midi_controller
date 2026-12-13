# Fact-check of the jazz harmony report

> Second agent, 2026-12-13. Checked: [harmony.md](harmony.md), the harmony moves in [05](../../05-move-sample.md), and the judgement of the two jazz lenses. Corrections are already in `harmony.md`, marked *(corrected)* or *(added by the check)*. Nothing else was changed. **Nobody has listened to anything.**

## How far it can be trusted

- **Notes, chord spellings, MIDI numbers: yes.** Two mistakes, neither of them in a spelled chord: one picture misread, one span.
- **The counts: reproducible, and correct as counts.** Every one I recounted came out the same or within a few tenths, with my own code. The mistake was in what some were used for.
- **Named tunes and their changes: yes, as charts.** Moondance was a wrong example, and On Green Dolphin Street has other lengths in one database.
- **Voicings: as lesson material.** Those that rest only on The Jazz Piano Site (P1–P13) couldn't be checked at the source.
- **General statements: mostly right, some stronger than the evidence.** The worst: "wrong for jazz" for a correct move, and a bossa claim that the data contradict.

## A. Wrong, now corrected (most serious first)

**A1. Bossa "leaves out hard altered dominants": the report's own data say the opposite.** It was tagged [I] and called weak, but never counted. In the JS charts, dominants written with ♭9, ♯9, ♭13 or ♯5: bossa 35% (70 charts), swing 16% (851), ballads 22% (273). Section 3.5 and 5.6.

**A2. "Deceptive to vi is wrong for jazz" (H5, H21).** Charts: V7–iii7 in 17% of tunes, V7–vi in 2%. Both right. But in JAAH, 113 recordings with chords transcribed from the sound, V7–vi is in **8** and V7–iii7 in **7**. That's a small sample, but it doesn't support the big difference. G7 to Am is correct theory, the move's lens was "Most", and what's missing is the option Em7. From "wrong" to "right, jazz option missing".

**A3. The minor altered voicing was misread from the picture.** Cleary's sheet (p=917) has D F G♯ C for E7♯5, so ♭7 **♭9** 3 ♯5. The report had ♭7 ♯9 3 ♯5. In C minor the sheet's shape is **F3 A♭3 B3 E♭4** (53 56 59 63). Added. The ♯9 shape stays, because Keller has it.

**A4. "The periods" are different repertoires.** Tunes from before 1940 are mostly by Gershwin, Rodgers, Porter, Berlin and Kern. Tunes from 1960 on are mostly by Shorter, Jobim, Corea and Hancock. So "fades after 1950" means that jazz *composers* used it less. The report said the charts are modern and the year is the song's, but not this. Added in section 0.

**A5. The minor-tonic table (3.4) mixed two chords.** JHT's `m` is a plain minor chord *or* an m9. From 1960 on, really plain minor is 19%, not 26%, and m7 with its extensions 70%. A corrected table is in place.

**A6. Guide tones, "one stays and the other falls a step" whenever the bass drops a fifth.** True in a ii–V–I. In a chain of dominants (D7 G7 C7) both fall a semitone.

**A7. Tritone substitution "in 12% of tunes" only counted arrivals on a major chord.** On a minor chord (mostly F7 to Em7 and E♭7 to Dm7 in C): 19%. Either one: 28%.

**A8. "♭VII7 only: 13% against 5%" compared a whole with its part.** The 13% includes the 5% with iv7. Without it: 8%.

**A9. H17, "turn the example round, descending m9s are far more common".** The numbers are right (27 tunes against 4), but most are iii7 ♭iii7 ii7, an ordinary passing chord and not planing. Either direction is fine.

**A10. H11's adventurousness (3–4) was let through.** C to Em and C to Am stay in the key. And the source on Glasper stresses the *slide* (E to Fm) and combined steps, not single P, L or R.

**A11. H8, "jazz has its own version".** Dm7♭5 G7 Cmaj7 is a borrowed minor approach in a *major* tune. A Picardy third is a major ending of a *minor* one.

**A12. H12, "a few Coltrane pieces" read as if nobody else uses it.** The counts see composed tunes only. The source calls it a standard advanced substitution for improvisers.

**A13. Smaller ones**
- Moondance isn't i7–IV7. Its main groove is i7–ii7.
- On Green Dolphin Street: WJD has F7/E♭ for 6 beats and E/E♭ for 2, not 4 and 4.
- Kenny Barron's shape spans two octaves and a **fourth** (minor) or a tritone (major), not a fifth.
- "Bud Powell voicings" are the root plus *one* of 3rd and 7th (Siskind), not the 3–7 shell.
- In the lens judgement, So What doesn't reach F5 or G5. It needs D3 to A4 (50–69). Only the quartal shapes go that high.
- "From 1959 jazz could stand still": Milestones is from 1958, and there were earlier vamps.
- "A ii–V–I loses something as a loop": Dm7 G7 | Cmaj7 is one of the two most repeated 2-bar units (14 tunes).
- Three maj7 in a row, 16% from 1960: that includes A–B–A. With three different roots it's 12%.
- The backdoor isn't "named after Coker". He described it under that name.
- Half Nelson isn't "the same chords": bars 7 and 8 differ.
- The Glasper lesson's chord is F13sus by its notes, not F9sus.
- "Modal: no new ii–V every two beats" was tagged as if the source says so. It's an inference.
- "The plain tritone substitute sounds abrupt" was opinion. The charts write it as a plain 7 in 65% of cases.
- iv(maj7) isn't simply the "later" colour. Its example is from 1939.

## B. What each important number can and can't support

Data fetched fresh and identical to the author's. My method: keys from the file, any spelling reduced to the 12 notes, with a strict count, then a looser one that treats sus as a dominant, merges 6/maj7/plain and m7/m6/plain, and lets the end run into the start.

| Number | Recount | Supports | Doesn't support |
|---|---|---|---|
| **ii–V–I in 74% of tunes** | 74.0%. Loose: 76%. In the other collection: 79% | "The most common unit in today's charts." Any key counts, so modulations are no problem | How often it was *played*. It's the major form only (84% with minor). Before 1930: 88% in charts, but only 11 of 25 recordings, because modern charts add the ii |
| **V7–vi in 2%** | 1.9%; 4% with VI7 and viø; using the last local key instead of the labelled one, about the same | "Rare in charts" | "Not jazz" (A2) |
| **V7–iii7 in 17%** | 17.3% of all, 21% of major tunes. By occurrence: the home V7 goes to I 70%, to iii7 6% | iii7 as the start of another round of the turnaround: VI7 or vi follows in 316 of 374 cases | That it's a surprise at the *end* of a phrase |
| **♭VI–♭VII–I in 0** | 0 in JHT, with and without sevenths. In JS: 1 (Barbara). To a minor or dominant I: Afro Blue, Goodbye Pork Pie Hat, Cold Duck Time | "Not jazz vocabulary as composed" | – |
| **Coltrane cycle in 5** | The same 5; 6 in JS (plus Ahmid-6). With a ii in front of each V: also Have You Met Miss Jones? | "Rarely composed" | "Rarely used" (A12) |
| **Dameron in 3** | Lady Bird, Half Nelson, A Sleepin' Bee. JS adds Hocus-Pocus and one more | "Rarely composed". Wikipedia also names Israel | How often players insert it |
| **maj7, 6 or triad as home, by year of the song** | Same | Only the direction | What was played then. The table from recordings (added in 3.1) does that better |
| **WJD by style** | Same | Differences between traditional, swing and bebop | Dates: half of "swing" was recorded after 1948, half of "postbop" after 1986 |
| **Chromatic ii–Vs 8.5%, I–i7–IV7 11%, ♯IVø 8%, II7 22%, turnarounds, diminished, ♭IImaj7** | All the same | Order of size | Differences of a few percent |
| **Minor keys, before 1940** | Only 18 tunes | Almost nothing | |
| **Altered dominants before major or minor (87% and 48% plain)** | 86.8% and 48.4% | How it's *written* | How it's voiced |

Respelling isn't a problem, since everything is compared as one of 12 notes. Slash chords are gone from JHT, so pedals and inversions are only visible in JS. Keys: at least 2–3% of the labels look wrong (Naima is labelled B♭ minor), which is harmless at this size.

## C. Doubtful, left as it is

- **Dameron turnaround, major or dominant.** The sources disagree: dominants as the basic form, a mix, or maj7 throughout. Needs the 1948 recording.
- **The So What answer, E–A–D–G–B down to D–G–C–F–A.** Still forum-level.
- **iii as "home".** Textbook simplification, useful, and not true in every context.
- **"A loop wants its tension in the last bar"**: the author's opinion. The counts don't decide it.
- **Which voicing for which period (7.13)**: inference, and marked so.
- **"Gospel", "soul", "neo-soul" and "electronic" as lenses** for H2, H4, H10, H11 and H14: no source in this report. They're marked below.
- **The sixth-diminished scale in 7.5**: the notes are right, and the idea is built from one unreadable page.
- **The "spice" order in H23**: sensible, unsourced.

## D. Verified as right

- All voicings in section 7: note names, MIDI numbers, degrees, intervals, and "one note moves by a semitone". All progressions in sections 4, 5 and 13: numerals against spelled chords, and beats adding up. The report has no 16th strings.
- Read by me from the pictures: Cleary's four-voice chain (D C F A · G B F A · C B E G), his A and B names ("off the 7th" = A), Hoffmann's low-interval chart (all values), MacDonald's So What shape (1 11 ♭7 ♭3 5), Siskind's two-note shells, Pellegrin's figure 14 (E, Fm, C♯m, C, Am, F♯m, C♯m, C, in 5/4), and Waters's dominant substitutes in Baker's example 1 (♭IImaj9 for ♭II9).
- Martin: the added sixth as tonic from the late 1920s, maj7 common in 1940s bebop, Peterson 1959, the objection to Levine. JAAH supports his dates.
- Keller's range, A and B, and "one shape, three chords". Learn Jazz Standards on the 1950s and the registers. Barron's 1 5 9 | ♭3 ♭7 11 and its major version, now read on the page itself.
- Coltrane substitution, Countdown from Tune Up, Have You Met Miss Jones?, Bird blues, Shag 1932, Maiden Voyage including the Real Book mistake, Gillespie and Woody 'n' You in February 1944, Brown Sugar, The Root, Chameleon, the 93.9% agreement with fake books.
- Every named tune in sections 4 to 6 against its chart, apart from those in A13. The blues statistics, bar by bar.
- **H1's full explanation, line by line:** right, except that with Cmaj7 the B doesn't move. **H6's:** right. Other harmony statements in 05: right. Its "jazz is well covered" holds only for swing and bebop.
- **The lens judgement** is right in the main: home should be 6 or m6 for *old*, "old" mixes swing and bebop, and nothing in "modern" is modern. I softened "wrong lens" for the sliding two–fives. The device is ordinary jazz (8.5% of tunes have it by semitone), and only this version comes from a house record. The minor two–five–one ending on m7 isn't a mistake either: Open Music Theory gives it as the standard form.

## E. Couldn't be checked

- **The Jazz Piano Site** (P1–P13): refused, 403. Read as [S-x]. This concerns above all the quartal chains in 7.7, the clusters in 7.10 and the line clichés that rise.
- **Open Music Theory** (O1–O5): refused, 403. I compared the claims with the copies the author had saved, and they hold. Those copies were fetched with a script that presented itself as a browser, as were the author's other downloads. I used an ordinary request for everything.
- **Waters 2005 and Strunk 2005:** the server's certificate still fails. **Carleton's jazz theory bibliography:** no answer. **Broze and Shanahan 2013:** not found in full.
- Anything that needs ears.

## F. Final wording for H1–H22

**Adv** is for a pop listener's ear first, then in brackets inside jazz if that differs. **Conf:** A = name and content sourced or counted; B = content right, but name, lens or use varies or is unsourced. A lens marked ° has no source in the research so far.

| ID | Move | Example | Main choice | Other input | Bars | Adv | Lenses | Conf |
|---|---|---|---|---|---|---|---|---|
| H1 | Tritone substitution | Dm7 G7 → C becomes Dm7 D♭7 → C | Plain 7, with 9 and 13, with ♯11 | – | 0 | 3 (2) | Jazz from bebop on, bossa, blues, funk, neo-soul | A |
| H2 | Secondary dominant | Am7 → Dm7 becomes A7 → Dm7 | Plain, with 9 or 13 (before major), with ♭9 or ♭13 (before minor) | – | 0 | 2 (1) | Jazz, pop°, gospel° | A |
| H3 | Related two–five | A7 → Dm7 becomes Em7 A7 → Dm7 | Em7 (more common), Em7♭5 (darker) | – | 0: the A7 gives up half its time. +1: extra bar | 2 (1) | Jazz | A |
| H4 | Backdoor | Dm7 G7 → C becomes Fm7 B♭7 → C | B♭7 only, Fm7 B♭7, F then Fm7 B♭7 | – | 0 | 3 (2) | Jazz (mostly songs from before 1950), soul° | A |
| H5 | Deceptive resolution | G7 → C becomes G7 → Em7 or G7 → Am | iii, vi, ♭VI, IV. Jazz lens: iii first. Others: vi first | – | 0 | 2, ♭VI 3 | Most | A |
| H6 | Minor iv | F → C becomes Fm → C | Fm, Fm6, Fm(maj7), F then Fm | – | 0 | 2 | Pop, soul°, jazz | A |
| H7 | ♭VI–♭VII–I | Approach C with A♭ B♭ C | Triads, with sevenths (A♭maj7 B♭7) | – | 0/+1 | 2 | Rock°, pop°, film and game music. **Not jazz** | A |
| H8 | Picardy third | In A minor, the final Am becomes A major | Triad, with added colour | – | 0 | 2 | Classical, film° | B |
| H9 | Pivot chord modulation | C to G via Am = vi of C, ii of G: Am D7 G | Per available pivot. Jazz lens adds "home turns minor": Cmaj7, Cm7 F7, B♭maj7 (not a pivot in the strict sense) | **Destination key** | +1/+2 | 3 (2) | Most | A |
| H10 | Chromatic mediant | C → A♭, E, A or E♭ major | One per target. Jazz lens: enter it through its own V7 | – | 0 | 4 (3) | Film°, postbop, neo-soul° | B |
| H11 | One-step triad changes (P, L, R, slide) | C → Cm (P), Em (L), Am (R), C♯m (slide) | The four, or chains | – | 0 | L and R 1, P 2, slide 4, chains 3–4 | Film°, electronic°, contemporary jazz (slide and chains) | A for P, L, R and slide, B for the lenses |
| H12 | Coltrane changes (major-third cycle) | Dm7 G7 C C becomes Dm7 E♭7, A♭maj7 B7, Emaj7 G7, Cmaj7. Or from home: Cmaj7 E♭7, A♭maj7 B7, Emaj7 G7, Cmaj7 | In place of a ii–V–I, or from home | **Span** | 0 (in place of four bars), +4 as a new passage | 5 | Jazz after Coltrane, around 1959–60 | A |
| H13 | Tadd Dameron turnaround | Cmaj7 Am7 Dm7 G7 becomes Cmaj7 E♭maj7 A♭maj7 D♭maj7, 2 beats each | All maj7, all dominant after C, mixed (E♭7 A♭maj7 D♭7) | – | 0 | 4 (3) | Jazz from bebop on | A for the name, B for which version is the original |
| H14 | Passing diminished | Up: Cmaj7 Dm7 becomes Cmaj7 C♯dim7 Dm7. Down: Em7 Dm7 becomes Em7 E♭dim7 Dm7 | Up, down | – | 0 | 2 | Swing and older songs, gospel° | A |
| H15 | Line cliché | Down: Am Am(maj7) Am7 Am6 (A G♯ G F♯). Up from the 5th: Am F/A Am6 (E F F♯) | Down, up | – | 0 | 2 | Jazz, pop°, film° | A |
| H16 | Pedal point | Keep G in the bass: C/G F/G G | Tonic, dominant | **Held note** | 0 | 3 (2) | Jazz from the late 1950s on (postbop, modal), electronic° | A |
| H17 | Planing (parallel chords) | Em9 E♭m9 Dm9. Postbop: Fmaj7♯11 E♭maj7♯11 D♭maj7♯11 | Exact (one chord type), or within the scale (the type changes) | **Interval, direction** | 0 | 3–4 | Postbop and contemporary jazz, neo-soul°, house | A |
| H18a | So What voicing | Dm7 as D G C F A, from low to high | Per position, in scale steps or semitones | – | 0 | 3 (2) | Modal jazz on. Needs 5 notes, root included | A |
| H18b | Quartal voicing | Dm7 as D G C F, all fourths | 3, 4 or 5 notes | – | 0 | 3 | Modal jazz, postbop | A |
| H19 | Descending-fifths sequence | C F B° Em Am Dm G C. Jazz: Cmaj7 Fmaj7 Bm7♭5 E7 Am7 Dm7 G7 Cmaj7 | Triads, sevenths, all dominant | **Length** | +2/+4 | 2 (1) | Baroque°, jazz, pop° | A |
| H20 | Parallel stab | Move C E G B as a block | One per interval | **Interval** | 0 | 2–4 | House, techno°, dub°. Not jazz. Sourced in the house report | C |
| H21 | Dodged ending, then again | Jazz: Dm7 G7 Em7 A7, then Dm7 G7 C. Pop: Dm7 G7 Am, then Dm7 G7 C | Per dodging chord: Em7 A7, Am, A♭ | **Extra bars** | +2/+4 | 2 (1) | Jazz, pop° | B |
| H22 | Reduce to vamp | Dm7 G7 C Am becomes Dm7 G7 repeated, or one chord | Which chords to keep | – | 0 | 1 | House, techno°, funk, modal jazz, fusion | B |

Notes for applying it:

- **H1** was fine. The example now shows the ii, because the smooth bass D–D♭–C is the point.
- **H11**: drop "Neo-Riemannian" from what the user sees and keep it as the theorist's name. Slide: the 3rd stays and the other two move a semitone, the same way. C E G becomes C♯ E G♯.
- **H15**: "Am F/A Am6" is the same as Am, Am(♯5), Am6.
- **H17 and H20** overlap. H20 is H17 applied to a sampled-sounding block.
- **H18** becomes two entries, so the harmony count goes from 22 to 23 and the tables under "What the sample shows" need adjusting.
- **Missing for jazz**, worth adding next: 6 for maj7, iii for I, II7 before ii7, V9sus for ii–V, ♭IImaj7 for V7, and the common-tone diminished (C6 Cdim7 C6).

### H1, the explanation, ready to paste

- **What it does:** replaces a dominant chord with the dominant a tritone away. G7 becomes D♭7.
- **Why it works:** the two notes that make G7 recognisable are its 3rd and 7th, B and F. D♭7 contains the same two (F and C♭, and C♭ sounds as B), so it can do the same job. F falls to E, and B steps up to C or just stays if home is Cmaj7. The bass now falls a semitone, D♭ to C, instead of a fifth.
- **When to use it:** when a V–I sounds too obvious, or when you want a smooth, descending bass, as in Dm7 D♭7 C. It works best when the dominant really goes home.
- **How it goes wrong:** the new chord is outside the key, which can stick out in plain diatonic music. Check the melody. Over D♭7, the notes B, F, G, A♭, B♭ and E♭ fit. A D was a plain 5th over G7 and is now a ♭9, and a held C or G♭ clashes. That can sound rich or sound like a mistake, so listen to both.

### H6, the explanation

Keep it. One addition to "what it does": with a 6 on top (Fm6) it's the older jazz colour.

## G. Still needs ears

Lady Bird's turnaround (1948), the two So What chords, the opening of Maiden Voyage, and whether the ♭9 or the ♯9 version of the minor altered voicing sounds better in the app.
