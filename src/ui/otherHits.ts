/**
 * Where the other lanes hit, in steps of the song cycle, for the faint context marks above an
 * editor (FR-T4).
 */

import { TICKS_PER_STEP } from '../engine/model/time';
import { currentPattern, patternTicks, songCycleTicks, type Id, type Song } from '../engine/model/types';

export function otherOnsetSteps(song: Song, laneId: Id, referenceId: Id | null): { all: Set<number>; reference: Set<number> } {
  const cycle = songCycleTicks(song);
  const all = new Set<number>();
  const reference = new Set<number>();
  for (const other of song.lanes) {
    if (other.id === laneId || other.muted) continue;
    const pattern = currentPattern(other);
    const length = patternTicks(pattern);
    for (let at = 0; at < cycle; at += length) {
      for (const n of pattern.notes) {
        if (n.start >= length) continue;
        const step = Math.floor((at + n.start) / TICKS_PER_STEP);
        all.add(step);
        if (other.id === referenceId) reference.add(step);
      }
    }
  }
  return { all, reference };
}
