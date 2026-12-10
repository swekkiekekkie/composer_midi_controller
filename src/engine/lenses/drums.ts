/**
 * Drum rows and their MIDI notes. General MIDI numbers for now; mapping to the OP-XY's kit
 * notes is a print-time question (S4) and comes with printing.
 */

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
];

export const DRUM_ROW_BY_PITCH = new Map(DRUM_ROWS.map((r) => [r.pitch, r]));

export const ACCENT_VELOCITY = 120;
export const NORMAL_VELOCITY = 90;
