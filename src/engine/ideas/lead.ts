/**
 * Ideas for a lead lane without a melody yet: skeletons (M9), one long note per chord to build on,
 * broken chords, and rhythms from the other lanes. What you can do with a melody is in laneMoves.ts.
 */

import { spread, type Hit } from '../generators/rhythm';
import { NORMAL_VELOCITY, velocityOf } from '../lenses/drums';
import { clipRanges } from '../model/ranges';
import { REGISTERS } from '../model/registers';
import { STEPS_PER_BAR, TICKS_PER_BEAT, TICKS_PER_STEP } from '../model/time';
import type { Lane } from '../model/types';
import type { Why } from '../moves/why';
import { chordTones } from '../theory/chord';
import { mod12, pitchClassOf, type Midi, type PitchClass } from '../theory/pitch';
import { againstIdeas, idea, otherLanes, rhythmIdeas, type Context } from './build';
import { chordRuns, guideTones, leadPitch, type ChordRun } from './pitches';
import { hitsInScope, notesInScope, replaceInScope, touchesScope, type NewNote } from './scope';
import type { IdeaFamily } from './types';

const BROKEN_WHY: Why = {
  why: 'All notes come from the chord, so it always fits. You hear the harmony as a melody. Musicians call it an arpeggio.',
  when: 'For movement without a real melody: house, trance, disco and film music live on it. It’s also a good quarry: keep it, and take notes out.',
  careful: 'Because every note fits, it has little to say by itself.',
};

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

  /** Each chord's notes one after the other, starting over where the chord changes. */
  const broken = (onsets: number[], order: (tones: Midi[]) => Midi[], fromThird = false): Lane =>
    replaceInScope(
      ctx.lane,
      ctx.scope,
      runs.flatMap((run): NewNote[] => {
        const root = leadPitch(mod12(pitchClassOf(run.chord.root)), 62);
        const stack = run.chord.quality.degrees;
        const tones = stack.map((d) => root + d.semitones).sort((a, b) => a - b);
        // From the 3rd, or what stands in for it. The root only comes back on top if there's no 9th there.
        const turned = order(fromThird ? [...tones.slice(1), ...(stack.some((d) => d.number > 8) ? [] : [root + 12])] : tones);
        const starts = Array.from({ length: Math.ceil(ctx.total / STEPS_PER_BAR) }, (_, b) => onsets.map((s) => b * STEPS_PER_BAR + s)).flat();
        return clipRanges(ctx.scope.ranges, run.start, run.end).flatMap((r) => {
          const inside = starts.map((s) => s * TICKS_PER_STEP).filter((t) => t >= r.start && t < r.end);
          return inside.map((start, i) => ({ pitch: turned[starts.filter((s) => s * TICKS_PER_STEP >= run.start && s * TICKS_PER_STEP < start).length % turned.length]!, start, duration: Math.min((inside[i + 1] ?? r.end) - start, TICKS_PER_BEAT), velocity: NORMAL_VELOCITY }));
        });
      }),
    );
  const upDown = (t: Midi[]) => [...t, ...t.slice(1, -1).reverse()];
  const eighths = [0, 2, 4, 6, 8, 10, 12, 14];
  const brokenIdea = (id: string, name: string, hint: string, lane: Lane) => idea(ctx, { id: `broken:${id}`, name, hint, lane, why: BROKEN_WHY, ...unavailable });

  const own = notesInScope(ctx.lane, ctx.scope);
  const rhythm = (all: Hit[]): Lane =>
    replaceInScope(
      ctx.lane,
      ctx.scope,
      hitsInScope(all, ctx.scope).map((hit): NewNote => {
        const start = hit.step * TICKS_PER_STEP;
        const run = runs.find((r) => r.start <= start && start < r.end);
        const note = own.filter((n) => n.start <= start).at(-1) ?? own[0];
        return { start, pitch: note?.pitch ?? (run ? leadPitch(tone(run, 0), null) : 67), duration: hit.length * TICKS_PER_STEP, velocity: velocityOf(hit, NORMAL_VELOCITY) };
      }),
      true,
    );
  const others = otherLanes(ctx).flatMap((other) =>
    other.function === 'drums'
      ? againstIdeas(ctx, other, { id: 'answer', name: `Answer the clap of ${other.name}`, hint: 'A note half a beat after every clap or snare. Keeps your notes.', mode: 'answer', rows: ['clap', 'snare'], maxLength: 4 }, rhythm)
      : [
          ...againstIdeas(ctx, other, { id: 'fill', name: `Fill the gaps of ${other.name}`, hint: `A note wherever ${other.name} leaves room. Keeps your notes.`, mode: 'fill', maxLength: 4 }, rhythm),
          ...againstIdeas(ctx, other, { id: 'double', name: `Together with ${other.name}`, hint: `The rhythm of ${other.name}, with your notes.`, mode: 'double', maxLength: 4 }, rhythm),
        ],
  );
  const spreads = [[3, 8], [5, 8], [5, 16], [7, 16]].flatMap(([hits, over]) =>
    rhythmIdeas(ctx, { id: `spread:${hits}-${over}`, name: `${hits} over ${over}`, hint: `${hits} notes spread as evenly as possible over ${over} steps. Keeps your notes.`, hits: spread(hits!, over!, ctx.total, 4), phrase: ctx.total }, rhythm),
  );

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
    {
      id: 'broken',
      name: 'Broken chords',
      ideas: [
        brokenIdea('up', 'Up', 'The notes of each chord from low to high, two per beat.', broken(eighths, (t) => t)),
        brokenIdea('up-down', 'Up and down', 'The notes of each chord up and back down, two per beat.', broken(eighths, upDown)),
        brokenIdea('down', 'Down', 'The notes of each chord from high to low, two per beat.', broken(eighths, (t) => [...t].reverse())),
        brokenIdea('from-third', 'Up, from the 3rd', 'Starts on the note that says most about the chord. The root comes last, or not at all.', broken(eighths, (t) => t, true)),
        brokenIdea('fast', 'Up, fast', 'Four notes per beat.', broken([...Array(16).keys()], (t) => t)),
        brokenIdea('threes', 'In threes', 'Four notes of three 16ths and then two of two, in every bar. It pulls against the beat.', broken([0, 3, 6, 9, 12, 14], upDown)),
      ],
    },
    { id: 'others', name: 'With the other lanes', ideas: others },
    { id: 'spread', name: 'Spread evenly', ideas: spreads },
  ];
}
