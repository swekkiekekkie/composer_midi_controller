/** What a previewed idea changes in a lane, for drawing it as ghost notes (R1 in the redesign). */

import type { Idea } from '../engine/ideas/types';
import { currentPattern, patternTicks, type Id, type Lane, type Note } from '../engine/model/types';
import { useApp } from '../state/store';

export interface Previewed {
  idea: Idea;
  /** Notes the idea would add. */
  added: Note[];
  /** Notes of yours it would take away. */
  removed: Set<Id>;
}

const key = (n: Note) => `${n.pitch}:${n.start}:${n.duration}:${n.velocity}`;

export function changesOf(lane: Lane, idea: Idea): Previewed {
  const length = patternTicks(currentPattern(lane));
  const inside = (notes: Note[]) => notes.filter((n) => n.start < length);
  const before = inside(currentPattern(lane).notes);
  const after = inside(currentPattern(idea.lane).notes);
  const had = new Set(before.map(key));
  const has = new Set(after.map(key));
  return { idea, added: after.filter((n) => !had.has(key(n))), removed: new Set(before.filter((n) => !has.has(key(n))).map((n) => n.id)) };
}

export function usePreviewed(lane: Lane): Previewed | null {
  const preview = useApp((s) => s.preview);
  return preview?.laneId === lane.id ? changesOf(lane, preview.idea) : null;
}
