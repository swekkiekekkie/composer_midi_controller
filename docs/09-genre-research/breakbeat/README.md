# Breakbeat: overview

Read this first. It's the short version in plain language. The reports behind it are complete, and more
technical:

| Report | What's in it |
|---|---|
| [drums.md](drums.md) | The famous breaks, bar by bar, the rules behind them, how producers cut them up, swing, and beats per style |
| [harmony.md](harmony.md) | Chords, stabs, bass lines and riffs, from funk to rave and trip-hop |
| [styles.md](styles.md) | What "breakbeat" means, twelve styles and how they relate, and which to build first |
| [check.md](check.md) | A second agent's check against the sources |
| [check-app.md](check-app.md) | Another check, of what the app offers |

## How far to trust this

- **Nobody listened to anything.**
- **The famous breaks are the best-documented thing in all our research.** Several people transcribed them
  separately, and two studies measured the timing of every hit.
- **The funk bass lines and chords** are good too: named records, some with two or three sources.
- **The modern styles are thin.** Beats come from single lessons. For big beat, nu skool breaks, Florida breaks and
  broken beat, no bass line or stab rhythm from a record was found.

## What it is

A **break** is the moment in an old funk or soul record where the band stops and the drummer goes on alone. DJs
repeated those bars, and producers later cut them up. A **breakbeat** is that piece of drumming, or a new beat that
behaves like it.

So it's **a way of drumming more than one genre.** It's under slow trip-hop at 80 bpm and under drum and bass at 170.
What the styles share is the drums. Tempo, chords and bass differ completely.

## What makes a beat a breakbeat

**The kick isn't on every beat.** It plays on beat 1, and then it skips. The snare keeps the time, loud on 2 and 4.

**The kick to know comes half a beat after beat 3.** 12 of the 13 famous breaks have it. Start from a plain
beat, take the kick off beat 3 and put it just after: that one move is the whole idea.

**The life is in the ghost notes,** snare hits so soft that you feel them more than hear them. They usually sit
just before and just after beat 3, and just before the next bar. About half of the famous breaks have them.

**Moving one loud snare** is the second trick. In the last two bars of the Amen break, the snare you expect on
beat 4 comes late, and everything tumbles.

**Breaks don't all swing.** Amen, Funky Drummer and Cold Sweat are nearly straight. Impeach the President and Funky
President clearly swing. So it's better to choose the swing with the break.

This can be written as a recipe of six steps ([drums 2](drums.md#2-what-is-well-supported-and-what-is-one-example)).
Nobody has heard yet whether it makes good beats.

**What you don't get:** the sound of the old record, and the drummer's own small timing. For many people that
sound is the reason to use a break.

## The rest of the band

**Funk stays on one chord.** Often a major chord with a bluesy extra note. In school theory that chord wants to
move on. In funk it's home. ([harmony 2.1](harmony.md#21-funk-one-chord-or-i7--iv7))

**If there are two, the best-known pair** is a minor chord and the major chord a fourth higher, such as Cm7 and F7.

**The parts fit into each other.** The bass starts the bar, and the chord often answers later, in a gap between the
snares. Other records put the chord exactly on the snares. Both work.

**The bass meets the kick on beat 1 and half a beat after beat 3,** and plays many more notes besides. It isn't
true that funk bass avoids the kick.

**Rave stabs are one chord, moved around,** as in house and techno. Not always a minor one.

## The styles

| Style | Speed | In one line | For this app |
|---|---|---|---|
| **House-tempo breaks** (breakbeat house, Bicep and others) | 122–132 | A broken kick under house chords and bass | **Build first.** The chords and bass are already in the house lens |
| **Broken beat** ("bruk") | 120–130 | Jazz-funk chords, a snare that comes just before beat 4 | **Second,** and the bridge to your jazz. Hardly any of it is transcribed |
| Funk | 95–115 | Where it all comes from | The best teaching material for how drums, bass and chords fit together |
| Trip-hop | 75–95 | Slow breaks, minor chords | Later. Good chords |
| Rave, hardcore | 140–170 | Breaks and moved stabs | One option: the rave stab |
| Hip-hop, boom bap | 84–101 | Swung breaks and chords from samples | Later |
| Big beat, nu skool, Florida breaks | 100–140 | Loud breaks, samples, sound | Too little in the notes |
| Jungle, drum and bass, 2-step | 130–180 | Neighbours | Families of their own |

## How it's in the app

Two lenses (D45), in `src/engine/lenses/breaks.ts`:

- **Breakbeat** is the base: the basic move, eight famous breaks by name, funk chords and bass.
- **House breaks** builds on it, at roughly 120 to 132 bpm: four modern beats, with chords and bass borrowed from house.

What we chose, and why:

1. **It owns the snare and the uneven kick,** not the tempo. The swing comes with the break, so a famous one offers the swing
   measured on its record.
2. **A break on top of a steady house kick isn't in here.** That's simply house with an extra drum part.
3. **The famous breaks are there by name,** because they're short drum patterns that everybody studies. The famous *bass lines*
   that people would recognise aren't offered as a line for your own track. The one complete line in here, from *Hot Pants*, says so.
4. **A 7 chord isn't called tense here.** In funk it's home.

**Where it comes from**

| In the app | Source |
|---|---|
| Famous breaks | [drums 3](drums.md#3-the-famous-breaks), each under its own name. *Amen, two bars* is 4.2. Amen's crash is played on the ride, because the app has no crash |
| The basic move · With quiet snares | The rules in [drums 2](drums.md#2-what-is-well-supported-and-what-is-one-example) |
| Started again early | drums 4.1 |
| Breakbeat house · A bar without kick · Two kicks and a rim · Stuttering kick | drums 5.4 · 5.6, the lessons after Bicep, MusicRadar's UK techno, and DJ Seinfeld |
| What happens at the end of a phrase | drums 7 |
| Answer after beat 3 · One long one on beat 3 · With the snares · Stabs and silence | [harmony 3](harmony.md#3-chord-and-stab-rhythms): C1 · C4b · C3 · C5 |
| Long, after beat 3 · Rave piano | C6, put together by us · R1 |
| High pairs, low end · Big jumps | [harmony 4](harmony.md#4-bass): B8 · B2, its other bar |
| Three, then silence · Where the kick usually is | The shared start of B4 and B5 · 4.3 |
| Long notes | B13 |
| Chords to start from | [harmony 2](harmony.md#2-chords-per-style), by the record the app names. How long each chord lasts isn't known, except for *Minor, then bright* |

## Things often said that aren't true

- **"Breaks swing."** Some do. A heavy swing ruins Amen.
- **"Funk bass plays the root on beat 1, always."** *Give It Up or Turnit a Loose* plays nothing there.
- **"The Amen break is one bar."** It's four, and the last two are the famous ones.
- **"Broken beat is a kind of breakbeat."** Broken isn't break: its beats are programmed, not cut from old records.
- **"The MIDI file from a shop is right."** Several of the published ones are wrong.
  ([drums 8](drums.md#8-what-people-often-get-wrong-and-where-sources-disagree))

## Learning it

**Drums:** plain beat · move the kick off beat 3 · a double kick · ghost notes · one late snare. Each step is already a
beat worth hearing. ([drums 9](drums.md#9-teaching))

**Bass and chords:** one note on beat 1 · its octave · a chord that answers · three quick notes with odd gaps · a climb to
the next chord. ([harmony 8](harmony.md#8-teaching))

**Listen to:** The Honey Drippers, *Impeach the President* (the first seconds: kick, snare, hat) · The Winstons,
*Amen, Brother* (at 1:26) · Herbie Hancock, *Chameleon* (bass) · James Brown, *Sex Machine* (how everything fits
together) · The Prodigy, *Everybody in the Place* (the moved chord).

## Still open

- **Broken beat:** one record to transcribe would help a lot. Domu's *Save It* is named for its early snare.
- **Hot Pants:** we only have a reading from a picture of its sound wave.
- **Does the recipe sound good?** And is the first bass note of *Think*'s answer F or F♯? Both need ears.
- **Books and theses we couldn't read:** Anne Danielsen's *Presence and Pleasure* (funk), Simon Reynolds' *Energy Flash*
  (rave), and the theses by Rowan Oliver and Jason Hockman (breaks).
