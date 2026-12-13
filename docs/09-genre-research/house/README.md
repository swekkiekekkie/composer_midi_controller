# House: overview

Read this first. It's the short version in plain language. The reports behind it are complete, and
more technical:

| Report | What's in it |
|---|---|
| [subgenres.md](subgenres.md) | What each kind of house is, where its traits come from, which names overlap or are disputed, and a test of the idea that a subgenre is made of parts of others |
| [harmony.md](harmony.md) | Chords of 26 named records, how the chords are voiced, stab rhythms, bass lines, and errors found in the sources |
| [drums.md](drums.md) | Drum patterns per style, swing with numbers, what changes over 2 to 16 bars, misconceptions |
| [check.md](check.md) | A second agent's check of the app's content against the sources |

## How far to trust this

- **Nobody listened to anything.** Everything comes from written transcriptions, pictures and
  articles. "Right" means it matches what someone published.
- **Most record transcriptions are of one producer,** Kerri Chandler, by one magazine. They show
  what he did, not what all garage or deep house does.
- **Most drum patterns are one teacher's example** of a style. They're good examples of it, not its
  definition.
- **Surest:** the basic beat, the order of how much each style swings, and which chords are common.
- **Least sure:** anything specific to soulful and gospel house, jazzy drums, organ parts, and
  "quick garage-y house", which isn't an established name.

## What makes it house

**The kick plays on every beat.** The clap or snare plays on beats 2 and 4, and an open hat plays
halfway between the beats. Almost every kind of house keeps these three, and they came from disco.
([drums 1](drums.md#1-well-supported-core-safe-to-encode-as-rules))

**The groove is in the quiet hits around them.** Swing delays every second 16th. The kick, clap and
open hat never sit on those, so a beat with only those three sounds exactly the same with swing at
any setting. You hear swing in quiet hats, shakers, rims and ghost snares. (A ghost note is a hit so
quiet that you feel it more than hear it.) ([drums 2](drums.md#2-swing-definition-and-figures))

**The chords loop and don't have to arrive anywhere.** Two or four bars, two to four chords, very
often minor. Going back and forth between two minor chords is the most common start.
([harmony 1–2](harmony.md#1-what-holds-across-house-use-as-defaults))

**Groups of three 16ths are the rhythm to know.** A bar has 16 of them, which threes don't fit, so a
chord every three slides against the kick and has to catch up at the end. Many stabs and bass lines
do this. ([harmony 4](harmony.md#4-chord-rhythm))

**Chords may come in early.** The next chord often sounds a 16th or an 8th before its bar starts.
That lean is called a push, or anticipation.

**One shape, moved around.** Producers sampled a single chord and played it at other pitches, so every
chord has exactly the same shape, even where that leaves the key. It isn't a mistake, it's a sound.
Jazz and gospel players do the opposite and move each note as little as possible. House does both.
([harmony 2.3](harmony.md#23-parallel-movement-planing))

## The kinds of house in the app

| Lens | In one line | Keeps from house | What's different, and where it comes from |
|---|---|---|---|
| House | The common ground, with the early Chicago sound | – | Kick, clap and hat from disco. Plain three-note chords belong here too |
| Deep house | Less in it, richer chords | The beat | 7th and 9th chords from jazz-funk and soul, held or stabbed. Few fills. Much of it is sound, not notes |
| Garage house (NY/NJ) | House with a shuffle | The beat | The swing is its own, from how producers there programmed drum machines. Gospel and R&B singing |
| Soulful house | House with the church and the band in it | The beat | Voice, live playing and percussion from soul, gospel and disco. On paper it hardly differs from garage |
| Jazzy house | House drums, jazz on top | The beat, and house's kind of swing | 9ths, 13ths, chords that lead somewhere, and solos. Not jazz drumming |

The borders are vague, and the people who made the music say so themselves. Treat the names as rough
directions. ([subgenres 1.9](subgenres.md#19-contested-or-overlapping-labels))

**"Garage" means two things.** In New York and New Jersey it's soulful house with a steady kick. UK
garage came later, is faster, borrows its bass from jungle, and often drops kicks. The app only has
the first. ([subgenres 4](subgenres.md#4-uk-garage))

## Your idea: a subgenre made of parts of other genres

It holds up, with these refinements, which are how the app does it (D41):

1. **The parts aren't equal.** One genre is the **base** and keeps the time: kick, clap, offbeat hat,
   tempo and swing. Others add on top. When two house producers let jazz drumming replace the kick,
   they said themselves that it was no longer house.
2. **Combine by role, never average.** House drums with jazz chords is a genre. Half a house kick and
   half a jazz kick isn't.
3. **Borrow a chosen part, not a genre.** Jazzy house takes jazz's chords, not its walking bass.
4. **Some parts have to be changed first.** Jazz swings its 8ths and house its 16ths. Put jazz phrasing
   straight onto house and it stumbles over the open hat, so it's borrowed at twice the speed. That
   rule is worked out from the definitions, not found in a source.
5. **A subgenre also has things of its own,** like garage's shuffle, **and leaves things out.**

([subgenres 3](subgenres.md#3-testing-the-subset-of-a--subset-of-b-idea))

## Things often said that aren't true

- **"House chords sit between the beats."** The open hat does. Of the transcribed stabs, about half hit beat 1, and none plays only
  between the beats.
- **"House needs 7ths and 9ths."** Move Your Body is three plain minor chords.
- **"The bass must never hit with the kick."** Of the bass lines found, many do.
- **"House is swung" and "house is straight".** Early Chicago is nearly straight, garage swings a lot.
- **"70% swing"** means different things in different programs. On the scale most drum machines use,
  50 is straight and 66 is a triplet. The app's own 0–100% runs from 50 to 75 on that scale.

([harmony 7](harmony.md#7-disagreements-and-common-misconceptions),
[drums 11](drums.md#11-disagreements-and-common-misconceptions))

## Where each thing in the app comes from

By the name you see in the Ideas panel. Whether it's an exact match (`sourced`), put together from
sources (`derived`) or without a source (`mine`) is in `src/engine/lenses/house.ts`.

**Grooves**

| In the app | Source |
|---|---|
| The basics | [drums 1](drums.md#1-well-supported-core-safe-to-encode-as-rules) |
| Skipping hat | drums 1, Native Instruments' house beat |
| Chicago, 80s · Chicago, newer | drums 3 |
| 90s house | end of drums 7 |
| Stripped · Dusted · Rolling, no clap | drums 4a · 4b · 4c |
| Jersey, 90s · Jersey | drums 7a · 7b |
| Bumping · Broken kick | drums 8, Bumpin' House · Garage Shuffle |
| Shaker and tambourine | drums 5, with rows from 4d |
| Tambourine with the clap | No source (marked general knowledge in drums 5) |
| Rim and quiet snares | drums 6, the simplified version |
| With a ride on top | No house source. The ride is the jazz one at twice the speed |

Single drum rows come from these same grooves. The variations at the end of a phrase are in drums 10.

**Chord rhythms**

| In the app | Source in harmony 4 |
|---|---|
| Threes · Offbeat · Threes, a 16th late · Call and answer | R1 · L5 · R5 · L3 |
| Two, two, two · Two-bar piano | R2 · L1 |
| Held · Held, then two short | H-A · H-B |
| Threes, an 8th late · Around one chord · Two-bar stabs · Electric piano | L2 · R7 · R6 · L4 |
| Push at the end · Sparse, leaning ahead · Question and answer · Long and short | R3 · R4 · R8 · R11 |
| Charleston · Reverse Charleston | 4.1. Jazz rhythms at twice the speed; not found on a house record |

**Bass**

| In the app | Source in harmony 5 |
|---|---|
| Offbeat · Octaves · Threes · Straight 8ths | B1 · B2 · B3 · B6 |
| Threes and a rest · Long, on the beats | BL3 · BL6 |
| Skippy roots and 5ths · Roots, two bars · Three a bar · On 2 and 4 | B4 · BL4 · BL8 · BL5 |
| Root and octave · Two bars, moving · Organ threes | BL2 · BL1 · 5.3 (one weak source) |

**Chords to start from** are in [harmony 2.1](harmony.md#21-named-tracks-with-sourced-chords), by the
record the app names. Those without a record: *Minor 9ths, out of key* is in 2.3, *Around and home*
in 2.4 (one weak source), and *Minor 9th and a 13th* is put together from chords in 2.4.

## Still open

- **Listening.** Every item with "Hear it in …" in the Ideas panel can be put next to its record.
- **Gospel chords in house.** The best-known gap, and close to what you like.
- **Organ parts**, such as the riff of Show Me Love. No trustworthy transcription was found.
- **Jazzy house drums.** One example, and an odd one.
- **Two books to find:** Fikentscher's *"You Better Work!"* and Butler's *Unlocking the Groove*.
- More per report: [drums 12](drums.md#12-confidence-summary),
  [harmony 8](harmony.md#8-weak-or-missing), [subgenres 6](subgenres.md#6-weak-points-and-what-to-check-next).
