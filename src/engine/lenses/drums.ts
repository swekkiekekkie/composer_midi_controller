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
];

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
