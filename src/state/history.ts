/**
 * Undo per lane (F17, FR-H1). Each lane keeps its own past and future, so undoing in the drums
 * never takes back a chord change (S8, step 4). Pure functions; the store holds the result.
 */

import type { Id, Lane } from '../engine/model/types';

export interface LaneHistory {
  past: Lane[];
  future: Lane[];
}

export type History = Record<Id, LaneHistory>;

const LIMIT = 200;

const EMPTY: LaneHistory = { past: [], future: [] };

/** Record that `before` was replaced. Clears the redo stack, as any new edit does. */
export function record(history: History, before: Lane): History {
  const h = history[before.id] ?? EMPTY;
  return { ...history, [before.id]: { past: [...h.past, before].slice(-LIMIT), future: [] } };
}

/** Step back. Returns the lane to restore, or null if there's nothing to undo. */
export function undo(history: History, current: Lane): { history: History; lane: Lane } | null {
  const h = history[current.id];
  const previous = h?.past.at(-1);
  if (!h || !previous) return null;
  return {
    history: { ...history, [current.id]: { past: h.past.slice(0, -1), future: [current, ...h.future] } },
    lane: previous,
  };
}

export function redo(history: History, current: Lane): { history: History; lane: Lane } | null {
  const h = history[current.id];
  const next = h?.future[0];
  if (!h || !next) return null;
  return {
    history: { ...history, [current.id]: { past: [...h.past, current], future: h.future.slice(1) } },
    lane: next,
  };
}

export function canUndo(history: History, laneId: Id): boolean {
  return (history[laneId]?.past.length ?? 0) > 0;
}

export function canRedo(history: History, laneId: Id): boolean {
  return (history[laneId]?.future.length ?? 0) > 0;
}
