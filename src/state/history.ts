/**
 * Undo per pattern (F17, FR-H1). Undoing in the drums never takes back a chord change (S8, step 4),
 * and undoing in a clone never touches the pattern it came from. What isn't in a pattern, a lane's
 * name, sound and channel, is undone in the pattern you were in when you changed it.
 *
 * Each step holds only what it changed, so undoing it leaves the rest of the lane alone. Pure
 * functions; the store holds the result.
 */

import { currentPattern, type Id, type Lane, type Pattern } from '../engine/model/types';

type Props = Pick<Lane, 'name' | 'sound' | 'channel'>;

interface Step {
  pattern?: Pattern;
  props?: Props;
}

export interface PatternHistory {
  past: Step[];
  future: Step[];
}

/** By pattern id. */
export type History = Record<Id, PatternHistory>;

const LIMIT = 200;

const EMPTY: PatternHistory = { past: [], future: [] };

const propsOf = ({ name, sound, channel }: Lane): Props => ({ name, sound, channel });

/** The same kind of step, holding how it is now: what redo or undo needs to come back. */
const reverse = (step: Step, lane: Lane): Step => ({ ...(step.pattern ? { pattern: currentPattern(lane) } : {}), ...(step.props ? { props: propsOf(lane) } : {}) });

const apply = (step: Step, lane: Lane): Lane => ({
  ...lane,
  ...step.props,
  // The pattern's name isn't part of undo.
  patterns: step.pattern ? lane.patterns.map((p) => (p.id === step.pattern!.id ? { ...step.pattern!, name: p.name } : p)) : lane.patterns,
});

/** Record that `before` became `after`. Clears the redo stack, as any new edit does. */
export function record(history: History, before: Lane, after: Lane): History {
  const step: Step = {};
  if (currentPattern(before) !== currentPattern(after)) step.pattern = currentPattern(before);
  if (before.name !== after.name || before.sound !== after.sound || before.channel !== after.channel) step.props = propsOf(before);
  if (!step.pattern && !step.props) return history;
  const id = before.currentPatternId;
  const h = history[id] ?? EMPTY;
  return { ...history, [id]: { past: [...h.past, step].slice(-LIMIT), future: [] } };
}

/** Step back. Returns the lane to restore, or null if there's nothing to undo. */
export function undo(history: History, current: Lane): { history: History; lane: Lane } | null {
  const h = history[current.currentPatternId];
  const step = h?.past.at(-1);
  if (!h || !step) return null;
  return {
    history: { ...history, [current.currentPatternId]: { past: h.past.slice(0, -1), future: [reverse(step, current), ...h.future] } },
    lane: apply(step, current),
  };
}

export function redo(history: History, current: Lane): { history: History; lane: Lane } | null {
  const h = history[current.currentPatternId];
  const step = h?.future[0];
  if (!h || !step) return null;
  return {
    history: { ...history, [current.currentPatternId]: { past: [...h.past, reverse(step, current)], future: h.future.slice(1) } },
    lane: apply(step, current),
  };
}

export function canUndo(history: History, lane: Lane): boolean {
  return (history[lane.currentPatternId]?.past.length ?? 0) > 0;
}

export function canRedo(history: History, lane: Lane): boolean {
  return (history[lane.currentPatternId]?.future.length ?? 0) > 0;
}
