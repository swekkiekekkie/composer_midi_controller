/**
 * Drum rows and their MIDI notes, General MIDI numbers. Notes are stored with these; on an OP-XY
 * each drums lane's kit map says which note of its kit a row plays (model/kitMap.ts, D54).
 */

import type { Hit } from '../generators/rhythm';
import type { Midi } from '../theory/pitch';

export interface DrumRow {
  id: string;
  label: string;
  pitch: Midi;
  /**
   * Percussion beyond the basic kit (FR-SN10, D68): shown in the grid only when the genre uses it,
   * the pattern has hits on it, or you ask for more rows.
   */
  extra?: true;
}

export const DRUM_ROWS: DrumRow[] = [
  { id: 'kick', label: 'Kick', pitch: 36 },
  { id: 'rim', label: 'Rim', pitch: 37 },
  { id: 'snare', label: 'Snare', pitch: 38 },
  { id: 'clap', label: 'Clap', pitch: 39 },
  { id: 'closedHat', label: 'Closed hat', pitch: 42 },
  { id: 'openHat', label: 'Open hat', pitch: 46 },
  { id: 'ride', label: 'Ride', pitch: 51 },
  { id: 'tambourine', label: 'Tambourine', pitch: 54 },
  { id: 'shaker', label: 'Shaker', pitch: 82 },
  { id: 'lowTom', label: 'Low tom', pitch: 45, extra: true },
  { id: 'midTom', label: 'Mid tom', pitch: 47, extra: true },
  { id: 'highTom', label: 'High tom', pitch: 50, extra: true },
  { id: 'lowConga', label: 'Low conga', pitch: 64, extra: true },
  { id: 'highConga', label: 'High conga', pitch: 63, extra: true },
  { id: 'lowBongo', label: 'Low bongo', pitch: 61, extra: true },
  { id: 'highBongo', label: 'High bongo', pitch: 60, extra: true },
  { id: 'cowbell', label: 'Cowbell', pitch: 56, extra: true },
  { id: 'crash', label: 'Crash', pitch: 49, extra: true },
];

/** The basic kit, always shown. */
export const BASIC_ROWS = DRUM_ROWS.filter((r) => !r.extra);

export const DRUM_ROW_BY_PITCH = new Map(DRUM_ROWS.map((r) => [r.pitch, r]));

export const ACCENT_VELOCITY = 120;
export const NORMAL_VELOCITY = 90;
/** A quiet hit between the main ones (R5). */
export const GHOST_VELOCITY = 45;

export function velocityOf(hit: Hit, normal: number): number {
  return hit.level === 'accent' ? ACCENT_VELOCITY : hit.level === 'ghost' ? GHOST_VELOCITY : normal;
}

/** How loud a hit is, in the three levels the drum grid shows. */
export function hitLevel(velocity: number): Hit['level'] {
  return velocity >= ACCENT_VELOCITY ? 'accent' : velocity <= 60 ? 'ghost' : 'normal';
}
