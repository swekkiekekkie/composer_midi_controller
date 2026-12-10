/**
 * The song model (P2, P4, D15).
 *
 * Notes are the only truth. A chord span is a marker saying which chord a stretch of a lane
 * is based on; the notes themselves are what plays (P2). Every lane owns its notes, and no
 * lane ever changes another (D9).
 *
 * All model objects are plain JSON-safe data, so they can be saved and compared directly.
 */

import type { Mode } from '../theory/key';
import type { Midi, SpelledNote } from '../theory/pitch';
import type { LoopBars, Tick } from './time';

export type Id = string;

/** What a lane is for (D15). The name "function" isn't final. */
export type LaneFunction = 'chords' | 'bass' | 'lead' | 'drums';

export const LANE_FUNCTIONS: LaneFunction[] = ['chords', 'bass', 'lead', 'drums'];

/** The browser preview sounds (D23). */
export type SoundId = 'keys' | 'stab' | 'pad' | 'pluck' | 'bass' | 'kit';

export const SOUNDS: SoundId[] = ['keys', 'stab', 'pad', 'pluck', 'bass', 'kit'];

export interface Note {
  id: Id;
  pitch: Midi;
  start: Tick;
  duration: Tick;
  /** 1–127. */
  velocity: number;
}

/** A chord as stored: JSON-safe, with the quality referenced by id. */
export interface ChordRef {
  root: SpelledNote;
  qualityId: string;
  bass?: SpelledNote;
}

export interface ChordSpan {
  id: Id;
  start: Tick;
  end: Tick;
  chord: ChordRef;
}

export interface Pattern {
  id: Id;
  name: string;
  notes: Note[];
  /** Only used by chords lanes for now. */
  chordSpans: ChordSpan[];
}

export interface Lane {
  id: Id;
  name: string;
  function: LaneFunction;
  sound: SoundId;
  /** MIDI channel, 1–16. */
  channel: number;
  /** Silent in playback. A listening switch, not an edit, so it isn't part of undo. */
  muted: boolean;
  /** Patterns arrive in M5. Until then each lane has exactly one. */
  patterns: Pattern[];
  currentPatternId: Id;
}

export interface SongKey {
  tonic: SpelledNote;
  mode: Mode;
}

export interface Swing {
  /** 0 = straight, 1 = heaviest swing (the offbeat at 75% of the pair). */
  amount: number;
  /** Which offbeats swing: 8ths or 16ths. */
  grid: 8 | 16;
}

export interface Song {
  version: 1;
  tempo: number;
  swing: Swing;
  loopBars: LoopBars;
  /** Null until set. Reading it from the music comes with analysis (M2). */
  key: SongKey | null;
  /** One lens for the whole song for now (FR-L7). Null means no lens. */
  lensId: string | null;
  lanes: Lane[];
}

export function currentPattern(lane: Lane): Pattern {
  const pattern = lane.patterns.find((p) => p.id === lane.currentPatternId);
  if (!pattern) throw new Error(`Lane ${lane.id} has no pattern ${lane.currentPatternId}`);
  return pattern;
}
