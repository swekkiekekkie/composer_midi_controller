# Project brief (as stated by you)

This records what you asked for, with no ideas of mine added. IDs are there so
later documents can refer back. Correct anything I got wrong.

## What it is

A web-based MIDI controller for composing chord progressions, melodies and
grooves incrementally, in a guided way. The output is recorded as MIDI into a
groovebox, the Teenage Engineering OP-XY.

## Who it is for

You. Today you know:

- the basics of tension and release
- Roman numeral notation
- how to build chords and inversions

You do not yet know much about how to create interesting progressions, or about
"spicier" chords and their functions. This is expected to change, and the app
must still be good to use once you do know this material.

## Harmony (the first part)

- **H1** Build progressions incrementally, with chord functions explained along the way.
- **H2** Start from a basic progression and vary it.
- **H3** Edits are not only additions at the end. Example: "instead of resolving
  here, take another harmonic detour of 1/2/4/... more bars, going to this and
  that place, using strategies x/y/z".
- **H4** You have control over where the music goes and how it sounds.
- **H5** You are guided and taught how all of this works.
- **H6** You recognise that H4 and H5 are in tension.
- **H7** Education is easily accessible but shown only on request, so the app
  stays fast to use without "being smothered in explanations".

### Risks you named

- **RU1** Not being able to create a wide range of progressions.
- **RU2** Progressions sounding formulaic and boring.
- **RU3** Suggestions or guidance not being appropriate for the present song.
- **RU4** Suggestions or guidance not being comprehensive. You want "the whole
  arsenal of arrangement tricks", not the top 5 the app currently finds most applicable.
- **RU5** A cluttered, visually overwhelming UI. There is a lot of functionality,
  so tradeoffs must be recognised and then balanced, or one side chosen.

## Melody

- **M1** Same building experience as harmony: incremental, or start simple
  (probably following the chord tones of an existing progression) and refine.
- **M2** Workflow is not fixed. Melody first and then harmonising it must also work.
- **M3** Risks are roughly the same as for harmony.

## Rhythm

- **R1** You do not care much about concrete rhythms. You expect they won't sound
  good anyway.
- **R2** You care about the **groove**: a repeating tension curve over 1/2/4 bars,
  given mostly by note density, by the level of syncopation and by how repetitive
  that syncopation is.

## Sound

- **S1** The project should not go deep into sound generation, for synths or drums.
- **S2** Some basic sound selection or shaping is needed, because you can't judge a
  progression played by sounds that are completely incongruent with it.

## How the parts relate

- **X1** One instrument at a time is fine. Parallel work is not required, since
  the main purpose is recording MIDI to the OP-XY.
- **X2** Harmony, melody and rhythm should be somewhat in tune with each other.
- **X3** They must not be 100% in sync. They should be able to diverge or contrast,
  or the music will be boring.

## This session

- Ideation and design only, no implementation. A prototype is possible but unlikely today.
- Work collaboratively: you read along and give input, so I shouldn't run too far on my own.
