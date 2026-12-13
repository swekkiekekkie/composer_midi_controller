/** Selecting beats by dragging, shared by the chord strip and the ruler. */

import { coversRange, joinRanges, withoutRanges, type Range } from '../engine/model/ranges';
import { getAppStore, type Selection } from '../state/store';

/** The beats of a lane that are selected, if any. */
export function beatsIn(selection: Selection | null, laneId: string): Extract<Selection, { kind: 'span' }> | null {
  return selection?.kind === 'span' && selection.laneId === laneId ? selection : null;
}

export interface BeatSelecting {
  /** What was selected before the drag, when it adds to that or takes from it. */
  before: Range[];
  mode: 'replace' | 'add' | 'remove';
}

/**
 * Start selecting at `first`. With Shift (or Ctrl) it adds to the selection, or takes away when you
 * start on something that's already selected.
 */
export function startSelecting(laneId: string, first: Range, e: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }): BeatSelecting {
  const before = beatsIn(getAppStore().getState().selection, laneId)?.ranges ?? [];
  const more = e.shiftKey || e.ctrlKey || e.metaKey;
  return { before, mode: !more ? 'replace' : coversRange(before, first) ? 'remove' : 'add' };
}

export function selectRange(laneId: string, { before, mode }: BeatSelecting, range: Range): void {
  const store = getAppStore().getState();
  const ranges = mode === 'replace' ? [range] : mode === 'add' ? joinRanges([...before, range]) : withoutRanges(before, [range]);
  const rows = beatsIn(store.selection, laneId)?.rows;
  store.select(ranges.length ? { kind: 'span', laneId, ranges, ...(rows ? { rows } : {}) } : null);
}
