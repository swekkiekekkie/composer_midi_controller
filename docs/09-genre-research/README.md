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
| Techno, breakbeat, old jazz, modern jazz | **Not researched.** The app's content for these is what I know without sources, all marked `mine` | – |
| UK garage, Latin house, Afro house, piano house | Only as far as the house research touched them. Each needs its own before it becomes a lens | [house/subgenres.md](house/subgenres.md) |

Each genre gets a folder: a `README.md` in plain language to read first, the research reports in
full, and the check.

## How to research a genre

This is what worked for house, with what I'd do differently.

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
   The house reports differ in this, which was a mistake. **Use 0–15 from now on.**
5. **Look for disagreements and common misconceptions** on purpose. For house they were among the
   most useful pages, for the app and for teaching.
6. **Put it in the app,** with `evidence` per item and `heard` naming the record where there is one.
7. **Have someone else check the app against the sources,** not against the reports, including
   every one-line description. For house this found 13 real mistakes, most of them in descriptions
   and in what was called "sourced".
8. **Correct the reports themselves,** and mark where.
9. **You listen.** Put the record next to the app. Nothing above replaces this.

**Rights:** a report may quote a sentence and transcribe a short pattern, with the source. Downloaded
pages, pictures, audio and MIDI files from others never go into this repository.

**For teaching, the next one should also ask:** how do good teachers explain this to a beginner, in
what order, and which record shows it most clearly? The house research wasn't asked that.
