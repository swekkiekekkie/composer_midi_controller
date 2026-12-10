/**
 * Editing through the analysed chords lane (D17, FR-A4, FR-A5, Flow 4, S9).
 *
 * You set a chord over a span of the analysed lane and pick which lanes it reaches:
 *
 * - **Chords lanes** take the chord: their notes in the span are re-voiced (chords.ts).
 * - **Other lanes keep their pitches** (01, "keep the pitch"). Notes that now clash with the
 *   chord are returned as clashes, so the app can mark them and offer to move them to the
 *   nearest chord tone, keep them, or redo the span.
 *
 * Lanes you didn't pick are left alone. Every change is per lane, so undo stays per lane.
 */

import { enterChord } from '../model/chords';
import type { Steps, Texture } from '../lenses/lenses';
import { updateNotes } from '../model/notes';
import type { Tick } from '../model/time';
import { currentPattern, patternTicks, type Id, type Lane } from '../model/types';
import { chordPitchClasses, type Chord } from '../theory/chord';
import { mod12 } from '../theory/pitch';
import { pitchFit } from './fit';

export interface Clash {
  laneId: Id;
  noteIds: Id[];
}

/** Where a span of the cycle falls in a lane's pattern, which may be shorter. */
function spanInPattern(lane: Lane, start: Tick, end: Tick): { start: Tick; end: Tick } {
  const length = patternTicks(currentPattern(lane));
  const s = start % length;
  return { start: s, end: Math.min(length, s + (end - start)) };
}

/** Notes of the lane starting in [start, end) of the cycle, on any pass of its pattern. */
export function notesInSpan(lane: Lane, start: Tick, end: Tick): Id[] {
  const span = spanInPattern(lane, start, end);
  return currentPattern(lane)
    .notes.filter((n) => n.start >= span.start && n.start < span.end)
    .map((n) => n.id);
}

export interface ApplyResult {
  /** The lanes that changed, to be stored one by one (each into its own undo history). */
  changed: Lane[];
  clashes: Clash[];
}

export function applyAnalysedChord(
  lanes: Lane[],
  laneIds: Iterable<Id>,
  start: Tick,
  end: Tick,
  chord: Chord,
  texture: Texture,
  rhythm: Steps | null = null,
): ApplyResult {
  const chosen = new Set(laneIds);
  const changed: Lane[] = [];
  const clashes: Clash[] = [];
  for (const lane of lanes) {
    if (!chosen.has(lane.id) || lane.function === 'drums') continue;
    if (lane.function === 'chords') {
      const span = spanInPattern(lane, start, end);
      changed.push(enterChord(lane, span.start, span.end, chord, texture, rhythm));
      continue;
    }
    const ids = new Set(notesInSpan(lane, start, end));
    const clashing = currentPattern(lane)
      .notes.filter((n) => ids.has(n.id) && pitchFit(n.pitch, chord) === 'clash')
      .map((n) => n.id);
    if (clashing.length) clashes.push({ laneId: lane.id, noteIds: clashing });
  }
  return { changed, clashes };
}

/** The chord tone nearest a pitch; on a tie, the one below, so lines don't creep upward. */
export function nearestChordTone(pitch: number, chord: Chord): number {
  const tones = chordPitchClasses(chord);
  for (let distance = 0; distance <= 6; distance++) {
    if (tones.has(mod12(pitch - distance))) return pitch - distance;
    if (tones.has(mod12(pitch + distance))) return pitch + distance;
  }
  return pitch;
}

/** Move the given notes to their nearest chord tones (the "Nearest chord tone" option). */
export function moveToChordTones(lane: Lane, noteIds: Iterable<Id>, chord: Chord): Lane {
  return updateNotes(lane, (n) => ({ ...n, pitch: nearestChordTone(n.pitch, chord) }), noteIds);
}
