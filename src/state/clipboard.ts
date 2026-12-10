/**
 * Copy, cut and paste of notes (Ctrl+C, Ctrl+X, Ctrl+V).
 *
 * The clipboard is the app's own, not the system one, and works across lanes: copy in one,
 * paste in another. Paste goes to the step under the mouse if it's over the focused lane's
 * editor; otherwise straight after the copied block, and each further paste continues after
 * the previous one, so pressing Ctrl+V repeatedly fills the loop.
 */

import { copyNotes, deleteNotes, pasteNotes, type CopiedNotes } from '../engine/model/notes';
import type { Tick } from '../engine/model/time';
import { currentPattern, patternTicks, type Id } from '../engine/model/types';
import { getAppStore } from './store';

let clipboard: CopiedNotes | null = null;
let nextPasteAt: Tick = 0;
let hover: { laneId: Id; tick: Tick } | null = null;

/** Editors report where the mouse is, so paste can land there. Null when it leaves. */
export function setPasteTarget(target: { laneId: Id; tick: Tick } | null): void {
  hover = target;
}

function selectedNotes(): { laneId: Id; noteIds: Id[] } | null {
  const sel = getAppStore().getState().selection;
  return sel?.kind === 'notes' && sel.noteIds.length > 0 ? sel : null;
}

export function copySelection(): boolean {
  const sel = selectedNotes();
  const lane = sel && getAppStore().getState().song.lanes.find((l) => l.id === sel.laneId);
  if (!sel || !lane) return false;
  clipboard = copyNotes(lane, sel.noteIds);
  if (clipboard) nextPasteAt = clipboard.originalStart + clipboard.length;
  return clipboard !== null;
}

export function cutSelection(): boolean {
  const sel = selectedNotes();
  if (!sel || !copySelection()) return false;
  const state = getAppStore().getState();
  state.changeLane(sel.laneId, (l) => deleteNotes(l, sel.noteIds));
  state.select(null);
  // After a cut, the natural place to paste back is where it came from.
  if (clipboard) nextPasteAt = clipboard.originalStart;
  return true;
}

export function paste(): boolean {
  const state = getAppStore().getState();
  const laneId = state.focusedLaneId;
  if (!clipboard || !laneId) return false;
  const copied = clipboard;
  const at = hover?.laneId === laneId ? hover.tick : nextPasteAt;
  let ids: Id[] = [];
  state.changeLane(laneId, (l) => {
    const result = pasteNotes(l, copied, at, patternTicks(currentPattern(l)));
    ids = result.ids;
    return result.lane;
  });
  if (ids.length) state.select({ kind: 'notes', laneId, noteIds: ids });
  nextPasteAt = at + copied.length;
  return true;
}
