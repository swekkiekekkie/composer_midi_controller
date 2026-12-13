/** Where the chords of a lane are, and putting other chords there without losing your rhythm. */

import { analyseHarmony } from '../analysis/harmony';
import type { Texture } from '../lenses/types';
import { enterChord, fromChordRef } from '../model/chords';
import { clipRanges, withoutRanges, type Range } from '../model/ranges';
import { TICKS_PER_BEAT } from '../model/time';
import { currentPattern, patternTicks, type Lane, type Song } from '../model/types';
import { formatChord, type Chord } from '../theory/chord';
import type { Placed } from './chords';

/** The chords of a lane: typed ones, and how it sounds where you typed none but there are notes. Equal neighbours are one. */
export function laneChords(song: Song, lane: Lane): Placed[] {
  const pattern = currentPattern(lane);
  const length = patternTicks(pattern);
  const typed: Placed[] = pattern.chordSpans.filter((s) => s.start < length).map((s) => ({ start: s.start, end: Math.min(s.end, length), chord: fromChordRef(s.chord) }));
  const open = withoutRanges([{ start: 0, end: length }], typed).filter((r) => pattern.notes.some((n) => n.start < r.end && n.start + n.duration > r.start));
  const read = open.length === 0 ? [] : analyseHarmony(song).flatMap((span): Placed[] => {
    const chord = span.base ?? span.readings[0]?.chord;
    return chord ? clipRanges(open, span.start, span.end).map((r) => ({ ...r, chord })) : [];
  });
  const all = [...typed, ...read].sort((a, b) => a.start - b.start);
  return all.reduce<Placed[]>((runs, c) => {
    const last = runs.at(-1);
    if (last && last.end === c.start && formatChord(last.chord) === formatChord(c.chord)) last.end = c.end;
    else runs.push({ ...c });
    return runs;
  }, []);
}

export interface Place {
  at: Placed;
  next: Chord;
  previous: Chord;
}

/** Every chord you selected, or the part of it you selected, with what's around it in the loop. */
export function placesIn(chords: Placed[], ranges: Range[]): Place[] {
  return chords.flatMap((c, i) =>
    clipRanges(ranges, c.start, c.end).map((r) => ({
      at: { ...r, chord: c.chord },
      next: r.end < c.end ? c.chord : chords[(i + 1) % chords.length]!.chord,
      previous: r.start > c.start ? c.chord : chords[(i - 1 + chords.length) % chords.length]!.chord,
    })),
  );
}

/**
 * Put `placed` where other chords were. Stabs that are there keep their rhythm. A chord that gets no
 * stab of its own sounds for as long as the old one did there, or as short as your other stabs.
 */
export function replaceChords(lane: Lane, placed: Placed[], texture: Texture): Lane {
  const before = currentPattern(lane);
  const usual = [...before.notes].map((n) => n.duration).sort((a, b) => a - b)[Math.floor(before.notes.length / 2)] ?? Infinity;
  const ringing = (p: Placed) => {
    const until = before.notes.filter((n) => n.start <= p.start && n.start + n.duration > p.start).map((n) => n.start + n.duration - p.start);
    return until.length ? Math.max(...until) : usual;
  };
  return placed.reduce((l, p) => enterChord(l, p.start, p.end, p.chord, texture, ringing(p)), lane);
}

/** Empty stretches of at least two beats: no chord and no notes. */
export function gapsIn(lane: Lane, ranges: Range[]): Range[] {
  const pattern = currentPattern(lane);
  const taken = [...pattern.chordSpans, ...pattern.notes.map((n) => ({ start: n.start, end: n.start + n.duration }))];
  return withoutRanges(ranges, taken)
    .map((r) => ({ start: Math.ceil(r.start / TICKS_PER_BEAT) * TICKS_PER_BEAT, end: Math.floor(r.end / TICKS_PER_BEAT) * TICKS_PER_BEAT }))
    .filter((r) => r.end - r.start >= 2 * TICKS_PER_BEAT);
}
