/**
 * Genre lenses as data (P6). A lens supplies the chord texture used for voicing, a preview
 * sound per lane function, the drum groove (a starting pattern and what each row may play on a
 * re-roll, M3), and stab, comping and bass rhythms (FR-T1, M3). Moves and vocabulary come in
 * later milestones.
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

/**
 * Step strings, one bar of 16ths: "x" a hit, "X" an accented hit, "-" holds the previous hit,
 * "." a rest. An empty string is a bar with no hits.
 */
export type Steps = string;

/**
 * Drum rows and the bars each may play (F6: roles and anchors). The first entry is the lens's
 * starting pattern. A row with one entry is an anchor (the backbeat, four on the floor): a
 * re-roll keeps it, so a roll never puts the kick where the snare belongs (S4).
 */
export type Groove = Record<string, Steps[]>;

/** Rhythms a pitched lane can play, per function (FR-T1). The first is the one chords enter with. */
export interface Rhythms {
  chords: Steps[];
  bass: Steps[];
}

export interface Lens {
  id: string;
  name: string;
  texture: Texture;
  sounds: Record<LaneFunction, SoundId>;
  groove: Groove;
  rhythms: Rhythms;
  /** Longest stab, in steps, when a rhythm is built against another lane or spread (R3, R10). */
  stabSteps: number;
}

export const DEFAULT_TEXTURE: Texture = { noteCount: 4, rootless: false, low: 52, high: 76 };

const NO_LENS: Lens = {
  id: 'none',
  name: 'No lens',
  texture: DEFAULT_TEXTURE,
  sounds: { chords: 'keys', bass: 'bass', lead: 'pluck', drums: 'kit' },
  groove: {
    kick: ['x...x...x...x...', 'x.....x.x.......', 'x...x...x...x..x'],
    snare: ['....x.......x...'],
    closedHat: ['x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx', '..x...x...x...x.'],
  },
  // No lens: chords enter as held blocks, as before lenses had rhythms.
  rhythms: {
    chords: ['x-------x-------', 'x---x---x---x---', 'x--x--x-x--x--x-', '..x-..x-..x-..x-'],
    bass: ['x---x---x---x---', 'x-------x-------', 'x--x--x-x--x--x-'],
  },
  stabSteps: 4,
};

export const LENSES: Lens[] = [
  {
    id: 'deep-house',
    name: 'Deep house',
    // Rootless four-note stabs, as in S1: Am9 becomes C E G B.
    texture: { noteCount: 4, rootless: true, low: 55, high: 77 },
    sounds: { chords: 'stab', bass: 'bass', lead: 'pluck', drums: 'kit' },
    groove: {
      kick: ['x...x...x...x...'],
      clap: ['....x.......x...'],
      closedHat: ['..x...x...x...x.', '..x...x...x...xx', 'x.x.x.x.x.x.x.x.', '..x..xx...x..xx.'],
      openHat: ['', '..............x.', '......x.......x.'],
      rim: ['', '...x......x.....', '.......x.....x..', '...x..x....x....'],
    },
    rhythms: {
      // Offbeat stabs first (R2), then pushed and syncopated ones.
      chords: ['..x-..x-..x-..x-', '..x-.x-...x-.x-.', '...x-.x-...x-.x-', 'x-.x-.x-..x-.x-.', '..x-....x-x-....', '..x-......x-..x-'],
      bass: ['x-.x....x-.x....', 'x--..x..x--..x..', '..x-..x-..x-..x-', 'x-....x-..x-....', 'x-.....x..x-....'],
    },
    stabSteps: 2,
  },
  {
    id: 'house',
    name: 'House',
    texture: { noteCount: 3, rootless: false, low: 55, high: 76 },
    sounds: { chords: 'stab', bass: 'bass', lead: 'pluck', drums: 'kit' },
    groove: {
      kick: ['x...x...x...x...'],
      clap: ['....x.......x...'],
      closedHat: ['..x...x...x...x.', 'xxxxxxxxxxxxxxxx', 'x.x.x.x.x.x.x.x.', '..x...x...x..xx.'],
      openHat: ['..............x.', '..x...x...x...x.', '', '......x.......x.'],
      rim: ['', '.......x.......x', '...x.......x....'],
    },
    rhythms: {
      chords: ['x-.x-.x-..x-.x-.', '..x-..x-..x-..x-', 'x-....x-..x-....', '...x-.x-...x-.x-', 'x-.x-...x-.x-...'],
      bass: ['..x-..x-..x-..x-', 'x-.x..x-x-.x..x-', 'x--..x..x--..x..', '..x-..xx..x-..xx'],
    },
    stabSteps: 2,
  },
  {
    id: 'techno',
    name: 'Techno',
    texture: { noteCount: 3, rootless: false, low: 53, high: 72 },
    sounds: { chords: 'stab', bass: 'bass', lead: 'pluck', drums: 'kit' },
    groove: {
      kick: ['X...X...X...X...'],
      closedHat: ['..x...x...x...x.', 'x.xxx.xxx.xxx.xx', '..xx..xx..xx..xx', 'xxxxxxxxxxxxxxxx'],
      rim: ['...x.....x....x.', '..x..x..x..x..x.', '.x.....x..x...x.', ''],
      clap: ['', '....x.......x...', '............x...'],
      openHat: ['', '..x...x...x...x.'],
    },
    rhythms: {
      chords: ['..x-..x-..x-..x-', '...x-.x-...x-.x-', 'x-.x-.x-.x-.x-..', '..x-.....x-...x-'],
      // Euclidean spreads first (R3): 3 over 8, then 5 over 16.
      bass: ['x..x..x.x..x..x.', 'x..x..x..x..x...', '..x-..x-..x-..x-', '...x..x....x..x.'],
    },
    stabSteps: 2,
  },
  {
    id: 'breakbeat',
    name: 'Breakbeat',
    texture: { noteCount: 3, rootless: false, low: 55, high: 76 },
    sounds: { chords: 'stab', bass: 'bass', lead: 'pluck', drums: 'kit' },
    groove: {
      kick: ['x.x.......x.....', 'x.........x.x...', 'x.x.......x..x..', 'x......x..x.....', 'x.x....x..x.....', 'x..x......xx....'],
      snare: ['....X.......X...'],
      closedHat: ['x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx', 'x.xxx.xxx.xxx.xx', 'x.x.x.x.x.x.x.xx'],
      openHat: ['', '......x.........', '..............x.'],
    },
    rhythms: {
      chords: ['x-....x-..x-....', '..x-..x-...x-...', 'x-.x-.....x-....', '......x-......x-'],
      bass: ['x-....x-..x-....', 'x--...x...x--...', 'x-.x......x-....', 'x-......x-.x-...'],
    },
    stabSteps: 2,
  },
  {
    id: 'jazz-old',
    name: 'Jazz, old',
    texture: { noteCount: 4, rootless: false, low: 52, high: 74 },
    sounds: { chords: 'keys', bass: 'bass', lead: 'keys', drums: 'kit' },
    groove: {
      // A ride pattern meant for 8th swing, with the hi-hat foot on 2 and 4.
      ride: ['x...x.x.x...x.x.', 'x...x.x.x...x...', 'x...x.xxx...x.x.'],
      closedHat: ['....x.......x...'],
      snare: ['', '......x.........', '..........x...x.', '..x.......x.....'],
      kick: ['', 'x...............', '...........x....'],
    },
    rhythms: {
      // Comping (S9): the Charleston first, then other short and held figures.
      chords: ['x-----x---------', '......x-.....x--', '..x-.......x----', 'x---....x---....', '......x---..x---'],
      bass: ['x---x---x---x---', 'x-------x-------', 'x---x---x---x-x-'],
    },
    stabSteps: 4,
  },
  {
    id: 'jazz-modern',
    name: 'Jazz, modern',
    // Rootless four-note voicings (S2, step 7).
    texture: { noteCount: 4, rootless: true, low: 52, high: 74 },
    sounds: { chords: 'keys', bass: 'bass', lead: 'keys', drums: 'kit' },
    groove: {
      ride: ['x...x.x.x...x.x.', 'x...x.xxx...x.x.', 'x.x.x.x.x.x.x.x.'],
      closedHat: ['....x.......x...'],
      snare: ['', '......x.........', '...x.......x....', '..x.....x.....x.'],
      kick: ['', '.......x........', '...........x....'],
    },
    rhythms: {
      chords: ['x-----x---------', '...x-.....x-....', '......x-.....x--', 'x--.....x-......'],
      bass: ['x---x---x---x---', 'x-------x-----x-', 'x---x---x-----x-'],
    },
    stabSteps: 4,
  },
];

/** The rhythm chords enter with in an empty span (S1 step 3, S9 step 1), or null for held blocks. */
export function entryRhythm(lens: Lens): Steps | null {
  return lens.id === 'none' ? null : (lens.rhythms.chords[0] ?? null);
}

export function getLens(id: string | null): Lens {
  if (id === null) return NO_LENS;
  return LENSES.find((l) => l.id === id) ?? NO_LENS;
}
