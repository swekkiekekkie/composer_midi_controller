/**
 * The kit map (FR-K1, D54): which note each drum row plays on the OP-XY. One per drums lane, saved
 * with it. Notes keep their rows (their General MIDI pitch, FR-E6); the map only changes the note
 * that goes out to an OP-XY, whose kits can't be relied on to have a kick where General MIDI does.
 * With an OP-XY as output an unmapped row sends nothing; any other output gets the row's own note.
 */

import { BASIC_ROWS, DRUM_ROWS } from '../lenses/drums';
import { defaultSpelling, formatNote, mod12, type Midi } from '../theory/pitch';
import { currentPattern, type Lane } from './types';

/** Row pitch (General MIDI, as a string key) to the OP-XY's note for it. */
export type KitMap = Record<string, Midi>;

/** The note to send for a pitch of this lane, or null to send nothing. */
export function deviceNote(lane: Pick<Lane, 'function' | 'kitMap'>, pitch: Midi, opxy: boolean): Midi | null {
  if (!opxy || lane.function !== 'drums') return pitch;
  return lane.kitMap?.[pitch] ?? null;
}

export function mappedNote(lane: Pick<Lane, 'kitMap'>, rowPitch: Midi): Midi | undefined {
  return lane.kitMap?.[rowPitch];
}

/** Map a row to a note of the device. */
export function mapRow(lane: Lane, rowPitch: Midi, note: Midi): Lane {
  return { ...lane, kitMap: { ...lane.kitMap, [rowPitch]: note } };
}

export function unmapRow(lane: Lane, rowPitch: Midi): Lane {
  const { [rowPitch]: _gone, ...rest } = lane.kitMap ?? {};
  return { ...lane, kitMap: rest };
}

/** The rows the current pattern plays, in the grid's order. */
export function rowsUsed(lane: Lane): Midi[] {
  const pitches = new Set(currentPattern(lane).notes.map((n) => n.pitch));
  return DRUM_ROWS.filter((r) => pitches.has(r.pitch)).map((r) => r.pitch);
}

/** The rows the current pattern plays that have no note on the device yet. */
export function unmappedUsed(lane: Lane): Midi[] {
  return rowsUsed(lane).filter((p) => mappedNote(lane, p) === undefined);
}

/**
 * What "Map kit" goes through: the rows the pattern plays, unmapped first; with none played,
 * every row. Rows already mapped come after, so you can stop once the gaps are filled.
 */
export function kitOrder(lane: Lane): Midi[] {
  const used = rowsUsed(lane);
  const rows = used.length ? used : BASIC_ROWS.map((r) => r.pitch);
  return [...rows.filter((p) => mappedNote(lane, p) === undefined), ...rows.filter((p) => mappedNote(lane, p) !== undefined)];
}

/** Keep only well-formed entries from a saved map: MIDI notes 0–127 under row pitches. */
export function cleanKitMap(map: unknown): KitMap | undefined {
  if (typeof map !== 'object' || map === null) return undefined;
  const clean: KitMap = {};
  for (const [key, value] of Object.entries(map)) {
    if (/^\d+$/.test(key) && Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 127) clean[key] = value as number;
  }
  return clean;
}

/** A device note as you'd read it on a keyboard: middle C (60) is C4. */
export function noteName(midi: Midi): string {
  return `${formatNote(defaultSpelling(mod12(midi)))}${Math.floor(midi / 12) - 1}`;
}
