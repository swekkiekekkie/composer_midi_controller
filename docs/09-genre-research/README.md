# Genre research

What we found out about each genre, with sources and how sure we are. It's kept in full, so it can
always be looked up, corrected and added to. It has three uses:

1. **What the app offers.** Every groove, rhythm, bass line and chord loop in a lens comes from here,
   or says that it doesn't (`evidence` in `src/engine/lenses/`).
2. **What the app teaches.** The explanations will be written from this
   ([P9, teaching someone who doesn't know the concepts](../03-design-problems.md#p9-teaching-someone-who-doesnt-know-the-concepts)).
3. **The example for the next genre.** See the method below.

## Genres

| Genre | State | Where |
|---|---|---|
| House, with deep, garage (NY/NJ), soulful and jazzy house | Researched and checked against sources. Not checked by ear | [house/](house/README.md) |
| Techno, with Detroit, minimal, dub, acid and others | Researched and checked. Nearly all from lessons. Not in the app yet | [techno/](techno/README.md) |
| Breakbeat, with the famous breaks and twelve styles | Researched and checked. Best on old funk, thin on modern styles. In the app as Breakbeat and House breaks | [breakbeat/](breakbeat/README.md) |
| Jazz, from swing to modal | Researched and checked, with numbers from large collections. Jazz-funk, bossa and recent jazz are thin. Not in the app yet | [jazz/](jazz/README.md) |
| UK garage, Latin house, Afro house, piano house | Only as far as the house research touched them. Each needs its own before it becomes a lens | [house/subgenres.md](house/subgenres.md) |
| Hardgroove, with tribal techno, schranz and others | Researched (D68) after the survey (D66): drums, styles, sounds. Patterns from lessons only, no record transcribed. Not checked. In the app as Hardgroove and Schranz | [hardgroove/](hardgroove/README.md) |
| Drum and bass, with liquid, rollers, halftime, jungle and neighbours | Researched (D68), after the survey (D66). Patterns from lessons and the famous breaks; no DnB record transcribed. Not checked. In the app as Drum and bass | [drum-and-bass/](drum-and-bass/README.md) |

"Not in the app yet" means that the app's techno and jazz lenses still have what I made up in M3. Nothing in any
genre has been checked by ear.

Each genre gets a folder: a `README.md` in plain language to read first, the research reports in
full, and the check.

**Sounds and instrumentation** (D62): house, breakbeat and techno each have a `sounds.md`, on which instruments and sounds
each role usually gets, the machines and records behind them, and which OP-XY engine suits them, ending in a table per style
the app can suggest from. Not checked by a second agent yet, and nothing checked by ear. Jazz has none, on purpose. How the
browser can play richer sounds is in [11](../11-browser-sound-research.md). What you wanted most from it (D63) is what the typical
instruments sound like; the OP-XY engine suggestions stay but won't drive anything, and chopping breaks is out of scope.

## Roadmap: genres to come (D66)

You like hardgroove and drum and bass a lot (D66), so two surveys looked at what each needs. Mine, from them; the order doesn't matter to you for now, so it stands:

| Order | Lens | Built from | What the app needs first | Effort |
|---|---|---|---|---|
| 1 | **Techno**, rebuilt from its research, with **hardgroove** as its first subgenre; tribal techno folded in as hardgroove's percussion, schranz as a faster, grittier setting | techno/, survey-hardgroove | Drum rows for toms, congas, bongos, cowbell and crash; a *Hardgroove* kit character (a pitched, driven kick, gritty percussion) | Medium |
| 2 | **Drum and bass**, built on liquid and rollers, with halftime as a feel inside it (the *Half as fast* move already makes it) | survey-drum-and-bass | A *DnB* kit character and a crash; a sub that glides; tempo around 172 already works | Small to medium |
| 3 | **Jungle** as a style of the breakbeat lens, programmed (no chopped breaks, D63) | breakbeat/, survey-drum-and-bass | Nothing new beyond 2 | Small |
| Later | UK garage (next to house), neurofunk, jump up and early dubstep (beats first, sounds when they exist), 8-bar lanes | survey-drum-and-bass | Longer patterns; a growl and a wobble for basses | Medium to large |
| Not | Footwork (it lives on triplets), breakcore (break chopping), Birmingham and Swedish loop techno (too little to go on) | both surveys | – | – |

Before a lens is built, its genre gets the full research (drums, harmony, styles, sounds) and the check, as the four before it.

## What the four genres share

Worth knowing for the app and for teaching, because you meet them everywhere:

- **Groups of three 16ths** against a steady beat: in house stabs, techno echoes, rave piano and funk bass.
- **One chord shape moved around,** also out of the key, in house, techno and rave. Jazz usually does the opposite.
- **A chord that comes in early,** already the next one. A 16th early in house, an 8th early in jazz.
- **Ghost notes.** The quiet hits make the groove, in all four.
- **A minor chord and the major chord a fourth higher** (Cm7 F7) in funk and jazz-funk. House more often has two minor ones.
- **House and techno have the same beat.** Breakbeat and UK garage share their simplest kick. Names say less than you'd think.

## How to research a genre

The instructions every research agent gets are in [the brief](brief.md). Four genres have now been done this way. This is
what works, with what I'd do differently.

1. **Split by subject, not by subgenre.** Three reports: drums and swing; chords, chord rhythm and
   bass; and what the subgenres are and where each trait comes from. Each subgenre then shows up
   three times, seen from a different side.
2. **Ask for evidence, not for patterns.** Each claim gets a tag: a source says it (with the link),
   it's inferred (with the reasoning), or it's general knowledge with no source. "I found nothing"
   is a useful answer and goes in the report.
3. **Rank the sources.** A transcription of a named record is worth more than a lesson where the
   author made up a typical pattern, and that more than a vendor's or machine-written page. One
   weak page never carries a pattern alone.
4. **Write patterns exactly,** one character per 16th, and say whether steps count from 0 or 1.
   The house reports differ in this, which was a mistake. The others use 0–15.
5. **Look for disagreements and common misconceptions** on purpose. For house they were among the
   most useful pages, for the app and for teaching.
6. **Put it in the app,** with `evidence` per item and `heard` naming the record where there is one.
7. **Have someone else check the app against the sources,** not against the reports, including
   every one-line description. For house this found 13 real mistakes, most of them in descriptions
   and in what was called "sourced".
8. **Correct the reports themselves,** and mark where. Let the checker do it.
9. **You listen.** Put the record next to the app. Nothing above replaces this.

**Rights:** a report may quote a sentence and transcribe a short pattern, with the source. Downloaded
pages, pictures, audio and MIDI files from others never go into this repository.

**What the second round taught:**

- **Texts for learning need a check of their own.** The research was right and the short versions of it weren't always: shortening turns "in a two–five–one"
  into "always". [That check](check-teaching.md) also found links that explained the wrong meaning of a word.
- **Check what the app plays, not only what's written down.** For breaks, no hit was out of place, but a soft sound turned every short
  chord into a drone, and a bass line never reached the root of some chords. Only running the app's own code showed that.
- **The patterns are nearly always right, and the sentences around them aren't.** Every check found the same: exact copies, with
  "always" where "often" was true. Those sentences are what people read, so check them hardest.
- **Numbers need their small print.** "65% of phrases start off the beat" sounded like a rule until it turned out that 68% of *all*
  notes are off the beat.
- **Large open collections beat any number of lessons,** where they exist. Jazz has them, techno doesn't.
- **Say how pages may be read.** Some agents disguised their program as a browser, or used archived copies. The brief forbids it now.
- **Asking how it's taught** was worth it. Every report has an order of learning, the words you need, and records to hear.
