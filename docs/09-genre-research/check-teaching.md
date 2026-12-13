# Check of the teaching texts

Checked 2026-12-13: `src/teach/words.ts`, `src/teach/genres.ts` and `src/teach/link.ts`, against the research in this folder and
plain music theory. Nobody listened to a record. **Applied since:** everything in A to D, except that *passing note* has no entry of its own yet.

**How.** I read every sentence and looked up its place in the reports and their check files. A script loaded the lenses and printed what each `hear` really plays:
the steps, and for chords the written notes. Another ran `pieces()` over every hint, about and feel text in all lenses, the
idea texts in `src/engine/ideas/`, and the teaching texts themselves.

**Outcome.** The base is good. Most sentences are right and carefully weighed. There are 11 things to fix first: sentences that are false or
stronger than the research (A1–A4), true sentences under the heading “not true” (A5), definitions that mislead (A6, A7), and texts the app itself contradicts (A8–A11).

In the blocks below, `-` is the text as it is and `+` is the replacement. Both are parts of the string in the file.

---

## A. Must fix

**A1. House page, first myth. "Most stabs … hit beat 1" isn't true.** Of the eleven stab patterns from records (harmony 4.2, R1–R11),
five hit beat 1: R1, R2, R3, R9 and R11. R6 only does so in its second bar. R4, R5, R7, R8 and R10 don't. What *is* true: no transcribed record has chords only
between the beats (harmony 4.1). [house/README.md](house/README.md) has the same mistake ("Most transcribed stabs hit beat 1"), so this came from there.

```diff
- The open hat does. Most stabs that were written out from records hit beat 1.
+ The open hat does. Of the stabs that were written out from records, about half hit beat 1, and none of them plays only between the beats.
```

**A2. Jazz page, "Two notes carry a chord". It's only true for one kind of move.** The report was corrected on exactly this: *in a two–five–one* one of the two
notes stays and the other falls (jazz/harmony 1, point 2). With chords that move otherwise, such as So What's Dm to E♭m, both go up.
The jazz README has the general version too.

```diff
- The 3rd and the 7th. From chord to chord they stay or fall by one small step, and that’s why jazz chords seem to melt into each other.
+ The 3rd and the 7th. In a two–five–one, at each change one of them stays and the other goes down one small step. That’s why those chords connect so smoothly.
```

**A3. Jazz page, "Modal jazz stays on one chord for minutes". No source.** The examples in the research stay for 4 to 16 bars (jazz/harmony 4.8). So What, the record on this page,
has 16 bars, 8 bars a semitone higher, and 8 bars back. That is seconds. The word comes from the jazz README.

```diff
- Modal jazz stays on one chord for minutes.
+ Modal jazz can stay on one chord for 8 or 16 bars.
```

**A4. Techno page: "Some of the most famous tracks have no fills at all".** The research has one: The Bells (techno/drums 6 and 11). Other sources there do use small fills.

```diff
- Every eight bars or so. Some of the most famous tracks have no fills at all.
+ Often every eight bars or so. “The Bells”, one of the best-known tracks, has no drum fills at all.
```

**A5. Two "myths" that are true.** They stand under the heading "Often said, but not true" (`Reader.tsx`), so the reader learns that modern jazz does *not* start in the
1940s, and that the name deep house was *not* used for something else. Every myth has to be the false saying in quotes, then the answer.

```diff
- “Modern jazz” in books starts in the 1940s.
+ “Modern jazz is recent jazz.” In books, modern jazz starts in the 1940s.
```
```diff
- “Deep house” was also used in the 2010s for something else, with a big bass. This page is about the older kind.
+ “Everything called deep house is the same music.” In the 2010s the name was also used for something else, built around a big bass. This page is about the older kind.
```

**A6. Word *7th*: "It makes it softer and richer".** True for Am7, and wrong for G7, which is in this same word list as the chord with the *tension* (two–five–one).
It also never says where the 7th is, while 3rd, 5th and 9th do. And "7" means two different notes, in Am7 and in Cmaj7. That will confuse the reader at the first Cmaj7.

```diff
- One note more than a plain chord. It makes it softer and richer: Am becomes Am7.
+ A fourth note on top of a plain chord. Count letters from the root as 1: A, B, C, D, E, F, G, so G is the 7th of Am7. It adds colour. In Am7 that sounds soft, in G7 it often sounds like it wants to move on.
```
```diff
- With the bass, the 3rd and the 7th together are enough to know which chord it is. That’s why a pianist can leave out the rest.
+ There are two kinds. The 7th of Am7 and G7 is two semitones below the next root. The one in Cmaj7, the “major 7th”, is only one below. With the bass, the 3rd and the 7th together are usually enough to know which chord it is. That’s why a pianist can leave out the rest.
```

**A7. Word *9th*: "the note right above the root".** The reader has just learned that a semitone is "the very next key". So they'll look for the 9th of A at B♭. That's the ♭9,
which clashes on an Am. The 9th is B: two keys up.

```diff
- More colour on top of the 7th. The 9th is the note right above the root, an octave up.
+ More colour on top of the 7th. The 9th is the next letter after the root, played higher up: B in Am9. In a normal 9th that’s two semitones above the root, plus an octave.
```
Add to its `more`, because the note label in the action bar says things like "♭9th" and "♯11th" and links them here:
`A ♭ in front means a semitone lower, a ♯ a semitone higher.`

**A8. Word *swing*: "sounds the same however far you turn it".** Only with the swing on 16ths. The switch next to the slider also has 8ths, and then exactly those offbeat hats move
(`swingOffset` in `events.ts`).

```diff
- It only moves the steps in between. A beat with only kicks, claps and offbeat hats sounds the same however far you turn it: you hear swing in the quiet hits. Early Chicago house has hardly any, garage a lot. Jazz swings its 8ths, house its 16ths.
+ House swings its 16ths, jazz its 8ths. You choose which next to the swing slider. With 16ths, only the small steps in between move. A beat with nothing but the basic kicks, claps and offbeat hats then sounds the same however far you turn it: you hear swing in the quiet hits. Early Chicago house has hardly any, garage a lot.
```

**A9. Word *push*: "The strong beat is then empty".** Not in its own example. *Push at the end* is `x..x...x.x....n.`: the early chord is on step 14, and beat 1 is hit again right after.
It also isn't always about a bar: in the piano riff *Two, two, two* the second chord comes just before beat 3, and that hint links here ("two pushed").

```diff
- The next chord comes just before its bar starts. The strong beat is then empty, and everything leans forward.
+ The next chord comes just before the beat where you expect it, often just before a new bar. Often that beat itself then stays empty, and the music pulls forward.
```
And point `hear` to `two-bar-push` (*Sparse, leaning ahead*: `.x....x.....x..n` `......x.....x..n`), where beat 1 really is empty in both bars, with
`notice: 'Two bars long. No chord on beat 1: the next one has already come.'`

**A10. The `hear` of four words often can't be found.** The chords to start from (`role: 'vamps'`) are only offered for **empty bars** (`starts()` in `ideas/chords.ts`),
and with a key set only those in the same mode. So someone with chords in their lane, or with A minor set, won't find *Two–five–one*. This concerns *9th*, *one shape*, *two–five–one* and *vamp*.
In `whereToHear` (link.ts), add this before the notice when `role === 'vamps'`:

```
 It’s only offered for bars that are still empty.
```
and for two-five-one the notice: `With a minor key set you won’t see it: clear the key first.`

**A11. Garage house, `about` in `house.ts`: the link teaches the opposite.** "The swing is in the quiet hits **between the beats**" links to *Offbeat*, "halfway between two beats". Those are precisely the steps that
16th swing never moves.

```diff
- The swing is in the quiet hits between the beats, and the chords are syncopated.
+ The swing is in the quiet hits on the 16ths in between, and the chords are syncopated.
```

---

## B. Should fix

### Words

**B1. 3rd.** Say that the root counts as 1, and give both kinds. Otherwise "C is the 3rd" seems to hold for every chord on A.
```diff
- The note that makes a chord major or minor. Count letters from the root: A, B, C, so C is the 3rd of Am.
+ The note that makes a chord major or minor. Count letters, with the root as 1: A, B, C. So the 3rd of Am is C. In A major it’s C♯, one semitone higher.
```

**B2. 5th.** `E is the 5th of A.` → `Count letters with the root as 1: A, B, C, D, E, so E is the 5th of A.`

**B3. Minor and major.** The word is also used for keys ("in minor", "None goes to its major home"), and the biggest trap with names is missing: the "maj" in Amaj7 is about the 7th.
```diff
- An “m” in the name means minor: Am is minor, A is major. House often starts on a minor chord.
+ An “m” in the name means minor: Am is minor, A is major. “maj7” says which 7th it has: Cmaj7 is a major chord with a major 7th. Keys are called minor or major too, after the chord that’s home. House often starts on a minor chord.
```

**B4. Key and home.** *Key* says home is a note, *home* says it's a chord, and they explain each other. Also, "often leave the key" is stronger than the evidence: it's normal *when one shape is moved* (harmony 2.3).
```diff
- The note that feels like home, and the notes that go with it. “A minor” means home is A, with the darker set of notes.
+ The note the music comes back to, and the set of seven notes that goes with it. In A minor that’s A, with the notes A B C D E F G.
```
```diff
- House and techno often leave the key on purpose, when one chord shape is moved around.
+ House and techno leave the key on purpose when one chord shape is moved around.
```
*Key* also means a piano key in *Semitone*. It isn't marked anywhere, so there is no wrong link. Keep it without forms.

**B5. Rootless.** "On its own it's another chord" leaves the reader guessing.
```diff
- On its own it’s another chord. With an A in the bass it’s Am9.
+ On its own that’s Cmaj7. With an A in the bass it’s Am9.
```

**B6. One shape, moved around.** "Some notes then fall outside the key" is contradicted by its example: *One shape, three chords* gives Am7 Em7 Dm7, and every note is in A minor.
And sampling is only half of the origin. The sources also name synths that remember a chord, and producers who didn't play keyboard (house/harmony 2.3, techno/harmony 2).
```diff
- Every chord is built exactly the same, only higher or lower. Some notes then fall outside the key. That isn’t a mistake, it’s a sound.
+ Every chord is built exactly the same, only higher or lower. Notes can then fall outside the key. That isn’t a mistake, it’s a sound.
```
```diff
- It comes from sampling: producers recorded one chord from a record and played it across the keyboard.
+ It comes from machines: producers recorded one chord from a record and played it across the keyboard, or used a synth that can remember a chord.
```
`hear` → `slide-outside` (*Minor 9ths, out of key*), where you do hear it: Am9, F♯m9, Fm9.

**B7. 9th, `hear`.** Without a bass the reader hears C E G B, C E F A, B D F♯ G: three *major 7th* chords. Add
`notice: 'Put a bass on the roots, A, D and E. Without it these are other chords.'`

**B8. Pad, `hear`.** In the House lens chords get the *stab* sound, which dies away quickly. So *Held* doesn't sound long and soft. Add `notice: 'Choose the pad sound for this lane.'`
In the definition, "long, soft chords" → "long, usually soft chords": the form "long chords" also marks electric piano parts.

**B9. Two–five–one.** "Steps of the scale" uses a word that is explained nowhere.
```diff
- The numbers are the steps of the scale the chords start on. In house it’s rare: most house loops don’t need to arrive anywhere.
+ The numbers count from the home note: in C, C is 1, D is 2 and G is 5. In house it’s rare: most house loops don’t need to arrive anywhere.
```

**B10. 16th.** Not every drum machine has sixteen buttons, and "most of what gives house and techno their character" has no source. A lot of it is sound, as the pages say themselves.
```diff
- A drum machine has sixteen buttons for exactly this. Most of what gives house and techno their character happens in these small steps.
+ Many drum machines have sixteen buttons for exactly this. Much of the groove in house and techno happens in these small steps.
```

**B11. Backbeat.** "It holds nearly all pop and dance music together" has no source and is too strong.
```diff
- It holds nearly all pop and dance music together.
+ You hear it in most pop, rock, funk and house.
```
That is safe general knowledge.

**B12. Ride.** In jazz the kick is often played on all four beats, so softly that you hardly hear it (feathering, jazz/rhythm-section 4 and 8).
`and the kick hardly plays` → `and the kick is so soft that you hardly hear it`.

**B13. Break.** "Thousands of hip-hop, rave and house tracks" isn't in the research. Thousands is safe general knowledge for Amen and Think. House isn't the best example.
`hip-hop, rave and house tracks` → `hip-hop, rave and drum and bass tracks`. For `hear`, add the notice `Needs a pattern of four bars.`

**B14. Clap.** It's the only drum without a description. → `The sound of hands clapping, usually made by a machine. It does the snare’s job in a lot of house, often together with it.`

**B15. Groups of three.** "You'll find it everywhere" is too much: rave piano rests on two lessons from one publisher (breakbeat/harmony 3), funk bass on two records. → `You’ll find it in many places: …`

**B16. Vamp.** `Enough for a whole house track.` → `That can be enough for a whole house track.` (Half of the 48 counted house loops have two chords, harmony 1.)

**B17. Chord.** `are the same chord with more colour` → `are still an A minor chord, with more colour`.

**B18. Call and answer.** Two hints use it for one part that answers itself ("with an answer in the second bar"). → `One part plays, and another plays in the gap it leaves. One part can also answer itself, a bar later. It keeps parts out of each other’s way.` This also removes a wrong link (C1).

### Genre pages

**B19. House, "One shape, moved around".** It reads as a rule. House does both (house README, harmony 3).
```diff
- Producers sampled one chord and played it at other heights. Every chord is the same kind, also when that leaves the key.
+ Often, not always. Producers sampled one chord and played it at other heights. Every chord is then the same kind, also when that leaves the key.
```

**B20. Can You Feel It, on two pages.** What's documented: long chords, held and not stabbed, in a minor key (harmony 2.1 and 2.4). Not documented: that all movement is in the bass and drums (the bass line
was never transcribed, harmony 8), and that deep house began with this one record.
```diff
- Long chords, and all the movement in the bass and drums.
+ Long chords, held and not played as stabs. Listen to what moves under them.
```
```diff
- Where it began: minor, spacious, and in no hurry.
+ One of the first deep house records: a minor key, and long chords instead of stabs.
```

**B21. The Whistle Song.** The bass line was written out from another mix than the album version. → record: `Frankie Knuckles, “The Whistle Song” (EK 12" mix)`, as the bass idea in the app does (house/check A8).

**B22. Raw Cuts #3.** "The whole track" isn't known. A loop was transcribed.
```diff
- Almost one chord for the whole track.
+ Three bars on one chord. In bar four it goes through two others of the same kind.
```

**B23. Jazzy house.** The research has *chains of two–fives* that don't come home (Rain), and nothing on a full two–five–one in house. Also, playing jazz at double speed is our own
conclusion (subgenres 2.3 and 6, point 3), and the page doesn't say so.
```diff
- and chords that lead somewhere, such as a two–five–one. Sometimes also a solo.
+ and chords that lead somewhere, such as a chain of two–fives. Sometimes also a solo.
```
Add to `trust`: `That jazz rhythms fit at double speed is our own reasoning. No producer was found who says it.`

**B24. Soulful house.** "Nobody seems to have written down" → `We found nobody who wrote down how gospel chords are used in house.`
"Chords that lift" as a mark of the style rests on one record. → `For instance two rising chords that arrive on the minor one, as in “Finally”.` The extra percussion comes from weak pages (drums 5).

**B25. Breaks, ghost notes.** About half of the famous breaks have them, 7 of 13 (drums 2, rule 6). Both records people will check it with differ: Amen has them, Impeach doesn't.
```diff
- Soft snares just before and after beat 3, and one into the next bar.
+ About half of the famous breaks have them: soft snares just before and after beat 3, and one into the next bar.
```

**B26. Breaks, "The chords are best soft and long".** Our own advice ([I] in breakbeat/harmony 2). → `Long, soft chords are a good start, because the drums are busy.`

**B27. Sex Machine.** The documented thing is more exact, and easier to hear (breakbeat/harmony C4b).
```diff
- How drums, bass and guitar leave each other room.
+ On beat 3 the bass and the kick are silent, and the guitar plays its longest chord there.
```

**B28. Techno, the clap.** There's a third option, in 4 of the 24 lessons (drums 2). → `On 2 and 4, on one of them, on every kick, or nowhere.`
It's also worth saying that techno is usually faster: 133 bpm in the middle, against 125 for house (techno README). "Nearly half of the lessons we read do" → `have one` (11 of 24, right).

**B29. Jazz, the two–five–one count.** → `In about three of four tunes in a large collection you’ll find it somewhere.` In tunes from 1960 on it's only half (jazz/harmony 1).

**B30. Jazz, myth about chord notes.** "A little over half of them" reads as half of the chord notes. It's the other way round (melody 1).
```diff
- It’s only a tendency: a little over half of them, in bebop.
+ It’s only a tendency: in bebop, a little over half of the notes on a beat belong to the chord.
```

**B31. Jazz records.** "Chords that run" and "Chords that stay" are too short to listen for anything. For *Ko-Ko* the research has only the name and these same words, as the author's own choice (styles 9). Its speed is safe general knowledge.
```diff
- Chords that run.
+ Very fast, and the chords keep moving on.
```
```diff
- Chords that stay.
+ One chord for 16 bars, then the same a semitone higher for 8, then back for 8.
```
*Chameleon*: the two chords are those of the well-known groove. → `and two chords, a bar each, in the main groove.`

**B32. Jazz, "It answers".** Right in substance (6% of bars repeat the one before), but "hardly ever" holds for the transcribed trios. → `In the recordings that were counted, pianists hardly ever play the same rhythm twice in a row.`

### Style

Short and plain, nearly everywhere. These may stop someone who doesn't read English every day:
`two that fall over themselves` → `two where the snare comes late` · `everything tumbles` → `the beat seems to fall forward` · `The kick and snare make remarks` → `The kick and snare add short hits in between` ·
`plays around with the beat` → `goes against the beat` · `Chords that lean` → `Chords that come early` · `they stumble over the open hat` → `they clash with the open hat`, without linking *clash* (or `they land just after the open hat`) ·
`with nothing in the way` → `and nothing else`.

---

## C. Wrong links

| # | Where | Links to | Why it's wrong | Fix |
|---|---|---|---|---|
| C1 | word *Call and answer*: "another **fills** the gap" | Fill | Verb, not a drum fill | Text in B18 |
| C2 | word *Walking bass*: "The sound of **swing** and bebop" | Swing (timing) | Here it's a style, the 1930s | → `The usual bass in jazz from the 1930s to the 1950s.` |
| C3 | no lens, bass *On every beat*: "Roots, **four a bar**" | Walking bass | It stays on one note, so it doesn't walk | Remove the form `four a bar`. It marks nothing else |
| C4 | house breaks, *Long, after beat 3*: "One soft chord a bar, **coming in** half a beat after 3" | Push | It comes late, and it's the current chord | Replace the form `coming in` by `coming in just before` (still catches *Long and short*) |
| C5 | garage house, *Organ threes*: "a late **push**" | Push | The last note (step 14) is the root of the *current* chord. It's the catching up of threes | Hint → `Every three 16ths, catching up at the end, for an organ-like bass.` |
| C6 | garage house `about`: "quiet hits **between the beats**" | Offbeat | See A11 | A11 |
| C7 | garage house, *Jersey*: "A busy rim, mostly **between the beats**" | Offbeat | Steps 2 5 6 10 12 13 14 15: half of them are 16ths, not halfway | → `A busy rim that mostly stays away from the beats.` |
| C8 | *Bumping*: "open hats just **off the beat**" | Offbeat | Steps 3, 11, 13: a 16th beside a beat. Halfway is exactly where they are *not* | Remove the form `off the beat` |
| C9 | *Funky President*: "kicks come just **off the beat** and late" | Offbeat | Steps 3, 7, 9 | same |
| C10 | soulful house, tambourine *Loose*: "**Off the beat**" | Offbeat | Steps 1 6 9 14 15 | same |
| C11 | techno: chords *Just off the beat*, bass *Sparse*, rim *Leaning* | Offbeat | Steps 3 6 11 14 · 3 6 11 14 · 3 9 14 | same |
| C12 | note label in the action bar: "the **major** 7th of …", "the **major** 3rd of …" | Minor and major (kinds of chord) | Here it names one note | Add `major 7th` to the forms of *7th*, and `major 3rd`, `minor 3rd` to *3rd*. The longest form wins |
| C13 | note label: "♭**9th**", "♯**11th**", "♭**13th**" | 9th, 11th, 13th | The text gives the place of the normal one | The extra sentence in A7 |

- Removing `off the beat` also loses two right links, in the modern jazz lens (*After 1 and 3*, and the snare row *Off the beat*). Write "on the offbeats" there if you want them back.
  `teach.test.ts` expects "off the beat=offbeat" and needs the same change.
- **Found on the way, a wrong hint.** Techno, chords *Just off the beat*: "Three stabs, each a 16th off the beat". The string `...x-.x-...x-.x-` has **four**, and two of them (steps 6 and 14) are halfway.
  → `Four stabs, none on a beat: two a 16th before one, two halfway.`
- **Missed links worth adding.** *One shape*: `same minor shape`, `one minor shape` (techno *One chord, shifted*, and Good Life, which now link to *minor*). *Push*: `come in early` (Checkmate). *Clash*: `rubs against` (the note label).
- **Checked and fine, although the word has other meanings:** *home* (all, including funk), *break/breaks* (always the drum break; "the kick walks like a break" doesn't link to walking bass), *answer* (with B18), *major/minor* in all hints,
  *back and forth* (always two chords), *riff*, *ride*, *loop* as a verb, *long chord*, *quiet hits*, *shuffle*, *threes*, *push* elsewhere, *key* and *pad* (never in another sense in a marked text).

---

## D. Missing words

By how much they're needed. Suggested forms are checked against today's texts.

| Word | Where you meet it | Proposed `short` |
|---|---|---|
| **The fourth, the fifth** | *Two minor chords* ("home and the fourth"), *Falling, in minor*, *Minor, then bright*, *Three chords in two bars* ("the minor chord on the fifth") | `Chords named by counting from home. In A minor: A, B, C, D, so the chord on D is the fourth. The one on E is the fifth.` Forms: `the fourth`, `the fifth`, `a fourth higher` |
| **Straight** | Chicago, breaks, jazz | `The opposite of swung: all the small steps are equally long.` Forms: `nearly straight`, `straight 8ths`. Not the bare word: "a straight kick" (garage house) means a kick on every beat, and "straight onto house" is another sense |
| **Sampling** | one shape, breaks, deep house | `Recording a bit of an existing record and playing it as your own instrument.` Forms: `sampled`, `sampling` |
| **Plain chord** | Move Your Body, *Two plain chords*, rave | `A chord of three notes: the root, the 3rd and the 5th. Musicians call it a triad.` Forms: `plain chord`, `plain chords`, `plain minor`, `triad` |
| **Suspended (sus)** | *Minor with a bright fourth*, and chord names such as G9sus4 | `A chord with another note in place of its 3rd, usually the 4th. It’s neither minor nor major, and sounds open, as if it’s waiting.` Forms: `suspended` |
| **Bar line** | 6 hints | `The line where one bar ends and the next one starts. “Just before the bar line” is the very end of the bar.` Forms: `bar line` |
| **Hi-hat** | jazz, and "hats" everywhere | `Two small cymbals on a stand. Closed they go “tick”, open “tsss”. “Hat” for short.` Forms: `hi-hat`, `hats`. The forms of open and closed hat are longer and still win |
| **Shaker** | 6 texts | `A small box or egg with grains in it: a soft “sh-sh-sh”, often on every 16th.` |
| **Tambourine** | 4 texts | `A ring with small metal discs: a bright jingle.` |
| **Crash** | Amen | `A big, loud cymbal, usually hit once to mark a new part.` |
| **Pickup** | *Held, then two short*, jazz bass | `One or a few notes just before a strong beat, that lead into it.` Forms: `pickup` |
| **Bpm** | every feel text | `Beats per minute: the speed. House is usually 115 to 130.` |
| **Groove** | page titles, about texts | `How the hits together make you want to move: which ones, how loud, and how late.` No forms needed |
| **Whole tone** | *Sliding two–fives* | Add to *Semitone*: `Two of them make a whole tone.` with the form `whole tone` |
| **Passing note** | jazz bass | `A short note between two chord notes. It doesn’t belong to the chord, and takes you to the next one.` Forms: `passing notes` |
| **Accent** | drum grid, *Ghost note* | `A hit that’s clearly louder than the rest.` Forms: `accented` |
| **Bebop · jazz-funk · modal** | jazz page, *9th* | `Bebop: fast jazz from the 1940s, with busy chords and long solos.` · `Jazz-funk: jazz players over a funk beat, from the 1970s.` · `Modal jazz: from the late 1950s, with few chords that each stay for a long time.` |
| **UK garage · 2-step** | garage house | `UK garage: faster English music that grew out of American garage, from the 1990s.` · `2-step: the kind of UK garage where the kick skips beats.` |
| **Filter** | techno page | `A knob that takes away high or low parts of a sound. Opening it slowly makes the sound brighter.` |

---

## E. `hear`, item by item

All 20 exist. A script parsed the strings.

| Word | Plays | Verdict |
|---|---|---|
| offbeat | open hat 2 6 10 14 | Right |
| backbeat, four on the floor | kick 0 4 8 12, clap 4 12, open hat | Right |
| swing | rim 2 5 6 10 12 13 14 15 | Right: 5, 13 and 15 move with 16th swing. 45 is this lens's own setting (44) |
| threes | 0 3 6 9 12 14 | Right, also "the last two are closer together" |
| rim | 1 7 10 13 | Right |
| ride | ride on every 8th, no hat | Right. The loud hit in bar 2 stands for a crash |
| ghost note | snare 4 12 loud, 7 9 15 quiet | Right. Only the snare row differs from *The basic move* |
| fill | no kick on beat 4 | Right |
| break | Amen, four bars | Right. Say that it needs four bars (B13) |
| octave | low on 0 4 8 12, high on 2 6 10 14 | Right |
| root | only roots | Right |
| 9th | Am9 Dm9 Em9, without their roots | Right, but needs a bass (B7) and empty bars (A10) |
| one shape | Am7 Em7 Dm7 | One shape, but never outside the key (B6) |
| two–five–one | Dm7 G7 Cmaj7 | Right. Hidden with a minor key (A10) |
| stab | 2 6 10 14, an 8th each | Right |
| pad | one chord per bar | Right, with the wrong sound (B8) |
| push | 0 3 7 9, next chord on 14 | The push is there, the empty beat isn't (A9) |
| vamp | Am7 Dm7 | Right, in empty bars only (A10) |
| answer | one chord on 10 | Right, and the notice is right |

---

## F. What's right, and where it comes from

Everything not listed in A, B or C is right. "General" means safe general knowledge that isn't in the research.

**Words.** Beat, bar, 8th, offbeat, syncopation, loop, kick, snare, hats, semitone, octave, root, voicing, clash, stab, riff, skeleton: plain definitions, right. The spelled examples (Am7, Am9 as C E G B, Dm7 G7 Cmaj7, E as the 5th of A) are right,
and the app really writes C E G B for Am9 in deep house.
Four on the floor: house/drums 1, techno/drums 2. Backbeat optional in techno: techno/drums 2. Swing per style: house/drums 2. Ghost note: breakbeat/drums 9. The small dots and Shift-click match the drum grid.
Fill: house/drums 4 and 10. Ride in house: house/drums 10. 9ths in deep house: harmony 1 and 2.4. Plain chords on big records: harmony 7, point 2. Home in funk: breakbeat/harmony 2.1. Two–five–one rare in house: harmony 7, point 4.
3rd, 7th and bass are enough: jazz/harmony 2 and 8. Push by a 16th or an 8th: harmony 1, jazz/rhythm-section 6. "Push every change and you no longer notice it": jazz/check-rhythm-melody-styles, R1.
Lens, pattern and scene match the code.

| Page | Claim | Where |
|---|---|---|
| House | Chicago, early 1980s | General. Made from disco with machines: subgenres 1.1 |
| | Kick, clap and open hat, all from disco | drums 1, subgenres 1.1 |
| | Swing only moves the steps in between | drums 2 |
| | 2 to 4 chords, 2 or 4 bars, often minor. Two minor chords as a start | harmony 1 and 2.2 |
| | Threes in stabs and bass | harmony 4.2, 5 and 7 |
| | Move Your Body: three minor chords in one bar | harmony 2.1, two sources |
| | The Whistle Song: two major chords, two bars each | harmony 2.1, two sources |
| | The other two myths | harmony 5.4 and 7 |
| Deep house | Richer chords from jazz-funk and soul | subgenres 1.3 |
| | Few and small changes | drums 4. One weak page, and Wikipedia |
| | Where Is Love?: one sampled minor 9th at three heights | harmony 2.1 |
| Garage house | Named after the Paradise Garage | General. The research only has the club's "Garage records" (subgenres 1.2) |
| | "They simply called it club" | subgenres 1.2 |
| | The shuffle is its own, from programming. Swings most | subgenres 1.2, drums 2 |
| | Voices from church and R&B | subgenres 1.2 |
| | The Way It Goes; Checkmate | harmony R1; R4 and BL3 |
| | UK garage | subgenres 4 |
| Soulful house | Hardly differs from garage in the notes | subgenres 1.9 and 3.2 (our own conclusion) |
| | To Be In Love: three chords in two bars | harmony 2.1. Its source calls it deep house |
| | Finally | harmony 2.1, one user-made page |
| Jazzy house | Two producers who said it was no longer house | subgenres 2.1 (Masters At Work) |
| | 9ths and 13ths, solos | subgenres 2.1, B and D |
| | Rain; Rose Rouge | harmony 2.4; subgenres 1.5 and 2.1. The ride's pattern isn't known |
| Breaks | What it is, slow to fast | breakbeat/styles 1–3 |
| | The late kick, in nearly all famous breaks | breakbeat/drums 2, 12 of 13 |
| | One snare that moves, in Amen's last bars | drums 3.1 |
| | Impeach, first seconds; Amen at 1:26 | drums 9 |
| | Some swing, some don't | drums 6 |
| | Broken beat isn't breakbeat | styles 3.9 |
| Techno | Detroit, mid 1980s | General; styles has the name from 1988 |
| | Same beat as house; clap optional; a stream of 16ths | drums 2 and 3 |
| | Chords stay | harmony 2 and 7 |
| | The Bells; Groove La Chord; Spastik; Good Life | drums 6 and 11; harmony C2; drums 11; harmony 3.1 (user-made, and half house) |
| | Detroit swings like deep house | drums 5, check. In lessons |
| Jazz | Ride, hi-hat on 2 and 4, walking bass | rhythm-section 1 and 4 |
| | Swing depends on the speed | rhythm-section 3 |
| | Bossa and jazz-funk: straight 8ths | styles, rhythm-section |
| | Most chords are written plainly | jazz/harmony 3 |
| | The steps | melody 4 and 9, harmony 12 |

The `trust` lines are honest and match the READMEs, with B23 and B24 as additions.

**To correct in the research too:** house README ("Most transcribed stabs hit beat 1", A1), and jazz README ("From chord to chord they stay, or fall" and "for minutes", A2 and A3).
