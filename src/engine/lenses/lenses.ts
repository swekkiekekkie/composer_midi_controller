/**
 * Genre lenses as data (P6). In M1 a lens supplies three things: the chord texture used for
 * voicing, a preview sound per lane function, and a starting drum pattern. Moves, rhythms and
 * vocabulary come in later milestones.
 *
 * A lens never changes existing notes (P6). It only shapes what's created from now on.
 */

import type { LaneFunction, SoundId } from '../model/types';
import type { Midi } from '../theory/pitch';

/** How chords are voiced (P5): how many notes, whether the root is left to the bass, and where. */
export interface Texture {
  noteCount: number;
  rootless: boolean;
  /** Range for the chord's upper notes. */
  low: Midi;
  high: Midi;
}

/** One bar of steps per drum row, "x" = hit, "X" = accented hit, "." = rest. */
export type DrumPattern = Record<string, string>;

export interface Lens {
  id: string;
  name: string;
  texture: Texture;
  sounds: Record<LaneFunction, SoundId>;
  drums: DrumPattern;
}

export const DEFAULT_TEXTURE: Texture = { noteCount: 4, rootless: false, low: 52, high: 76 };

const NO_LENS: Lens = {
  id: 'none',
  name: 'No lens',
  texture: DEFAULT_TEXTURE,
  sounds: { chords: 'keys', bass: 'bass', lead: 'pluck', drums: 'kit' },
  drums: {
    kick: 'x...x...x...x...',
    snare: '....x.......x...',
    closedHat: 'x.x.x.x.x.x.x.x.',
  },
};

export const LENSES: Lens[] = [
  {
    id: 'deep-house',
    name: 'Deep house',
    // Rootless four-note stabs, as in S1: Am9 becomes C E G B.
    texture: { noteCount: 4, rootless: true, low: 55, high: 77 },
    sounds: { chords: 'stab', bass: 'bass', lead: 'pluck', drums: 'kit' },
    drums: {
      kick: 'x...x...x...x...',
      clap: '....x.......x...',
      closedHat: '..x...x...x...x.',
    },
  },
  {
    id: 'house',
    name: 'House',
    texture: { noteCount: 3, rootless: false, low: 55, high: 76 },
    sounds: { chords: 'stab', bass: 'bass', lead: 'pluck', drums: 'kit' },
    drums: {
      kick: 'x...x...x...x...',
      clap: '....x.......x...',
      closedHat: '..x...x...x...x.',
      openHat: '..............x.',
    },
  },
  {
    id: 'techno',
    name: 'Techno',
    texture: { noteCount: 3, rootless: false, low: 53, high: 72 },
    sounds: { chords: 'stab', bass: 'bass', lead: 'pluck', drums: 'kit' },
    drums: {
      kick: 'X...X...X...X...',
      rim: '...x.....x....x.',
      closedHat: '..x...x...x...x.',
    },
  },
  {
    id: 'breakbeat',
    name: 'Breakbeat',
    texture: { noteCount: 3, rootless: false, low: 55, high: 76 },
    sounds: { chords: 'stab', bass: 'bass', lead: 'pluck', drums: 'kit' },
    drums: {
      kick: 'x.x.......x.....',
      snare: '....X.......X...',
      closedHat: 'x.x.x.x.x.x.x.x.',
    },
  },
  {
    id: 'jazz-old',
    name: 'Jazz, old',
    texture: { noteCount: 4, rootless: false, low: 52, high: 74 },
    sounds: { chords: 'keys', bass: 'bass', lead: 'keys', drums: 'kit' },
    drums: {
      // A ride pattern meant for 8th swing, with the hi-hat foot on 2 and 4.
      ride: 'x...x.x.x...x.x.',
      closedHat: '....x.......x...',
    },
  },
  {
    id: 'jazz-modern',
    name: 'Jazz, modern',
    // Rootless four-note voicings (S2, step 7).
    texture: { noteCount: 4, rootless: true, low: 52, high: 74 },
    sounds: { chords: 'keys', bass: 'bass', lead: 'keys', drums: 'kit' },
    drums: {
      ride: 'x...x.x.x...x.x.',
      closedHat: '....x.......x...',
    },
  },
];

export function getLens(id: string | null): Lens {
  if (id === null) return NO_LENS;
  return LENSES.find((l) => l.id === id) ?? NO_LENS;
}
