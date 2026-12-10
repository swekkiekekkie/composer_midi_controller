/**
 * Where each lane function usually sits in pitch (its home register), and which preview sounds
 * suit it.
 *
 * The register is a home, not a limit: notes may go anywhere, and the piano roll shows the
 * full range. It decides where the roll opens, and where notes land when they're pasted from a
 * lane with a different function (chords copied into a bass lane move down by octaves).
 */

import type { Midi } from '../theory/pitch';
import type { LaneFunction, SoundId } from './types';

export const REGISTERS: Record<LaneFunction, { low: Midi; high: Midi }> = {
  chords: { low: 48, high: 84 },
  bass: { low: 28, high: 55 },
  lead: { low: 55, high: 91 },
  drums: { low: 36, high: 51 },
};

/** The full range any editor shows: an 88-key piano. */
export const FULL_RANGE = { low: 21, high: 108 } as const;

export function registerCentre(fn: LaneFunction): number {
  const { low, high } = REGISTERS[fn];
  return (low + high) / 2;
}

/**
 * How many semitones (a whole number of octaves) to move `pitches` so they sit as close as
 * possible to the middle of `fn`'s register. Keeps the shape and the pitch classes.
 */
export function octaveShiftInto(pitches: Midi[], fn: LaneFunction): number {
  if (pitches.length === 0) return 0;
  const centre = pitches.reduce((a, b) => a + b, 0) / pitches.length;
  let shift = Math.round((registerCentre(fn) - centre) / 12) * 12;
  // Never push notes off the MIDI range.
  while (Math.min(...pitches) + shift < 0) shift += 12;
  while (Math.max(...pitches) + shift > 127) shift -= 12;
  return shift;
}

/** Preview sounds that make sense for each function. */
export const SOUNDS_FOR: Record<LaneFunction, SoundId[]> = {
  chords: ['keys', 'stab', 'pad', 'pluck'],
  bass: ['bass', 'pluck', 'keys'],
  lead: ['pluck', 'keys', 'stab', 'pad'],
  drums: ['kit'],
};
