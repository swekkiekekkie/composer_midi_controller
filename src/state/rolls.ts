/**
 * Each lane's short history of re-rolls (FR-T3, S8 step 3): "the one from two rolls ago" is a
 * click, not a string of undos. Kept for the session only, like undo; not saved with the song.
 */

import type { Id, Note } from '../engine/model/types';

/** The notes after each roll, oldest first. */
export type Rolls = Record<Id, Note[][]>;

export const ROLL_LIMIT = 8;

export function addRoll(rolls: Rolls, laneId: Id, notes: Note[]): Rolls {
  return { ...rolls, [laneId]: [...(rolls[laneId] ?? []), notes].slice(-ROLL_LIMIT) };
}
