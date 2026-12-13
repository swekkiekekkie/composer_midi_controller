/**
 * Ideas for a lead lane: skeletons (M9), one long note per chord to build a melody on. Passing
 * tones and enclosures join with the moves.
 */

import { NORMAL_VELOCITY } from '../lenses/drums';
import { clipRanges } from '../model/ranges';
import { REGISTERS } from '../model/registers';
import type { Lane } from '../model/types';
import { chordTones } from '../theory/chord';
import { mod12, pitchClassOf, type Midi, type PitchClass } from '../theory/pitch';
import { idea, type Context } from './build';
import { chordRuns, guideTones, leadPitch, type ChordRun } from './pitches';
import { replaceInScope, touchesScope, type NewNote } from './scope';
import type { IdeaFamily } from './types';

export function leadIdeas(ctx: Context): IdeaFamily[] {
  const runs = chordRuns(ctx.song, ctx.lane.id);
  const unavailable = !runs.some((r) => touchesScope(ctx.scope, r.start, r.end)) ? { unavailable: 'There are no chords to follow yet.' } : {};

  const line = (choose: (run: ChordRun, previous: Midi | null, i: number) => Midi): Lane => {
    let previous: Midi | null = null;
    const notes = runs.flatMap((run, i): NewNote[] => {
      const pitch = choose(run, previous, i);
      previous = pitch;
      return clipRanges(ctx.scope.ranges, run.start, run.end).map((r) => ({ pitch, start: r.start, duration: r.end - r.start, velocity: NORMAL_VELOCITY }));
    });
    return replaceInScope(ctx.lane, ctx.scope, notes, true);
  };
  const tone = (run: ChordRun, which: number) => {
    const tones = guideTones(run.chord);
    return tones[Math.min(which, tones.length - 1)]!;
  };
  /** The chord tone nearest the previous note, so the line hardly moves. */
  const nearest = (run: ChordRun, previous: Midi | null): Midi => {
    if (previous === null) return leadPitch(tone(run, 0), null);
    const tones = new Set<PitchClass>(chordTones(run.chord).map(pitchClassOf));
    const { low, high } = REGISTERS.lead;
    for (let d = 0; d < 12; d++) {
      if (previous - d >= low && tones.has(mod12(previous - d))) return previous - d;
      if (previous + d <= high && tones.has(mod12(previous + d))) return previous + d;
    }
    return previous;
  };

  return [
    {
      id: 'skeleton',
      name: 'A skeleton from the chords',
      ideas: [
        idea(ctx, { id: 'skeleton:thirds', name: 'The 3rds', hint: "One long note per chord: the one that says most about it, its 3rd.", lane: line((r, p) => leadPitch(tone(r, 0), p)), ...unavailable }),
        idea(ctx, { id: 'skeleton:sevenths', name: 'The 7ths', hint: 'One long note per chord, on its 7th: more floating than the 3rds.', lane: line((r, p) => leadPitch(tone(r, 1), p)), ...unavailable }),
        idea(ctx, { id: 'skeleton:alternate', name: '3rd, then 7th', hint: 'Alternates the two. Where each root falls a fifth (or climbs a fourth), as in Dm7 G7 C, the line stays put or falls by a step.', lane: line((r, p, i) => leadPitch(tone(r, i % 2), p)), ...unavailable }),
        idea(ctx, { id: 'skeleton:alternate-7', name: '7th, then 3rd', hint: 'The partner of “3rd, then 7th”, starting on the other note. The two together carry the whole progression.', lane: line((r, p, i) => leadPitch(tone(r, (i + 1) % 2), p)), ...unavailable }),
        idea(ctx, { id: 'skeleton:still', name: 'Hardly moving', hint: 'Stays on the same note while the chords allow it, then moves as little as possible.', lane: line((r, p) => nearest(r, p)), ...unavailable }),
      ],
    },
  ];
}
