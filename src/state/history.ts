/**
 * Undo for the whole song (FR-H1, D61): one history, so Ctrl+Z or Undo in the top bar takes back the
 * last edit wherever it was, and Redo puts it back. Each step remembers its lane and pattern, so the
 * app can show you where it happened.
 *
 * A step holds only what it changed: the one pattern as it was, or a lane's name, sound and channel.
 * Undoing it leaves everything else alone, so a later edit in another lane survives undoing an earlier
 * one. Steps of a removed lane or pattern are dropped. Pure functions; the store holds the result.
 */

import { currentPattern, type Id, type Lane, type Pattern, type Song } from '../engine/model/types';

type Props = Pick<Lane, 'name' | 'sound' | 'channel' | 'soundSettings'>;

export interface Step {
  laneId: Id;
  patternId: Id;
  pattern?: Pattern;
  props?: Props;
  /** Edits of one kind in a row (dragging one slider) make one step. */
  group?: string;
}

export interface History {
  past: Step[];
  future: Step[];
}

export const EMPTY_HISTORY: History = { past: [], future: [] };

const LIMIT = 300;

const propsOf = ({ name, sound, channel, soundSettings }: Lane): Props => ({ name, sound, channel, soundSettings });

/** The same kind of step, holding how it is now: what redo or undo needs to come back. */
function reverse(step: Step, lane: Lane): Step | null {
  const pattern = lane.patterns.find((p) => p.id === step.patternId);
  if (step.pattern && !pattern) return null;
  return { laneId: step.laneId, patternId: step.patternId, ...(step.pattern ? { pattern } : {}), ...(step.props ? { props: propsOf(lane) } : {}) };
}

function apply(step: Step, lane: Lane): Lane {
  return {
    ...lane,
    ...step.props,
    // The pattern's name isn't part of undo.
    patterns: step.pattern ? lane.patterns.map((p) => (p.id === step.pattern!.id ? { ...step.pattern!, name: p.name } : p)) : lane.patterns,
  };
}

/**
 * Record that `before` became `after`. Clears the redo list, as any new edit does. With a `group`,
 * an edit right after another of the same group in the same lane joins its step, so dragging a slider
 * is undone in one go.
 */
export function record(history: History, before: Lane, after: Lane, group?: string): History {
  const step: Step = { laneId: before.id, patternId: before.currentPatternId, ...(group ? { group } : {}) };
  if (currentPattern(before) !== currentPattern(after)) step.pattern = currentPattern(before);
  if (before.name !== after.name || before.sound !== after.sound || before.channel !== after.channel || before.soundSettings !== after.soundSettings) step.props = propsOf(before);
  if (!step.pattern && !step.props) return history;
  const last = history.past.at(-1);
  if (group && last?.group === group && last.laneId === before.id) return { past: history.past, future: [] };
  return { past: [...history.past, step].slice(-LIMIT), future: [] };
}

export interface Moved {
  history: History;
  lane: Lane;
  /** The pattern the step was in, to show. */
  patternId: Id;
}

/** Take a step from one list to the other. Steps whose lane or pattern is gone are skipped. */
function move(history: History, song: Song, from: 'past' | 'future'): Moved | null {
  let past = [...history.past];
  let future = [...history.future];
  for (;;) {
    const step = from === 'past' ? past.pop() : future.shift();
    if (!step) return null;
    const lane = song.lanes.find((l) => l.id === step.laneId);
    const back = lane && reverse(step, lane);
    if (!lane || !back) continue;
    if (from === 'past') future = [back, ...future];
    else past = [...past, back];
    return { history: { past, future }, lane: apply(step, lane), patternId: step.patternId };
  }
}

/** Step back. Returns the lane to restore, or null if there's nothing to undo. */
export function undo(history: History, song: Song): Moved | null {
  return move(history, song, 'past');
}

export function redo(history: History, song: Song): Moved | null {
  return move(history, song, 'future');
}

/** Forget the steps of a lane, or of one of its patterns, that's been removed. */
export function forget(history: History, laneId: Id, patternId?: Id): History {
  const keep = (s: Step) => !(s.laneId === laneId && (patternId === undefined || s.patternId === patternId));
  return { past: history.past.filter(keep), future: history.future.filter(keep) };
}

export const canUndo = (history: History): boolean => history.past.length > 0;
export const canRedo = (history: History): boolean => history.future.length > 0;

/** Where the next undo or redo would happen, for its button: the lane's name. */
export function nextStep(history: History, song: Song, which: 'undo' | 'redo'): string | null {
  const step = which === 'undo' ? history.past.at(-1) : history.future[0];
  return (step && song.lanes.find((l) => l.id === step.laneId)?.name) ?? null;
}
