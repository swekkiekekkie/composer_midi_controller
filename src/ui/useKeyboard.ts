/**
 * App-wide keyboard shortcuts. Every one of them also has a visible button (D7); these are
 * only accelerators. Ignored while typing in a field.
 *
 * Space: play or stop. Delete/Backspace: delete the selection. Escape: clear the selection.
 * Ctrl+Z / Ctrl+Shift+Z (or Ctrl+Y): undo and redo in the focused lane.
 */

import { useEffect } from 'react';
import { togglePlay } from '../audio/transport';
import { clearSpan } from '../engine/model/chords';
import { deleteNotes } from '../engine/model/notes';
import { getAppStore } from '../state/store';

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName);
}

export function useKeyboard(): void {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const state = getAppStore().getState();
      const mod = e.ctrlKey || e.metaKey;

      if (e.key === 'Escape') {
        state.select(null);
        if (isTyping(e.target)) (e.target as HTMLElement).blur();
        return;
      }
      if (isTyping(e.target)) return;

      if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        const sel = state.selection;
        if (!sel) return;
        e.preventDefault();
        if (sel.kind === 'notes') state.changeLane(sel.laneId, (l) => deleteNotes(l, sel.noteIds));
        else state.changeLane(sel.laneId, (l) => clearSpan(l, sel.start, sel.end));
        state.select(null);
      } else if (mod && e.key.toLowerCase() === 'z' && state.focusedLaneId) {
        e.preventDefault();
        if (e.shiftKey) state.redoLane(state.focusedLaneId);
        else state.undoLane(state.focusedLaneId);
      } else if (mod && e.key.toLowerCase() === 'y' && state.focusedLaneId) {
        e.preventDefault();
        state.redoLane(state.focusedLaneId);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
