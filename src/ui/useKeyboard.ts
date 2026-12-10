/**
 * App-wide keyboard shortcuts. Every one of them also has a visible button (D7); these are
 * only accelerators. Ignored while typing in a field.
 *
 * Space: play or stop. Delete/Backspace: delete the selection. Escape: clear the selection.
 * Ctrl+Z / Ctrl+Shift+Z (or Ctrl+Y): undo and redo in the focused lane.
 * Ctrl+C / Ctrl+X / Ctrl+V: copy, cut and paste notes (see state/clipboard.ts).
 * Ctrl+A: select every note in the focused lane. While a lane's rhythm tools are open: L locks
 * or unlocks the selected notes, R re-rolls the lane.
 * Ctrl+S: save the song to a file. Ctrl+O: open a song from the library. (Ctrl+N can't be
 * used: the browser keeps it for a new window.)
 */

import { useEffect } from 'react';
import { togglePlay } from '../audio/transport';
import { clearSpan } from '../engine/model/chords';
import { toggleLock, deleteNotes } from '../engine/model/notes';
import { currentPattern } from '../engine/model/types';
import { copySelection, cutSelection, paste } from '../state/clipboard';
import { saveToFile } from '../state/songs';
import { getAppStore } from '../state/store';
import { showSongList } from './songList';

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName);
}

export function useKeyboard(): void {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const state = getAppStore().getState();
      const mod = e.ctrlKey || e.metaKey;

      // Song shortcuts work while typing too, so the browser's own save and open never appear.
      if (mod && !e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveToFile();
        return;
      }
      if (mod && !e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        showSongList(true);
        return;
      }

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
        else if (sel.kind === 'span') state.changeLane(sel.laneId, (l) => clearSpan(l, sel.start, sel.end));
        else return; // the analysed chords lane has nothing to delete
        state.select(null);
      } else if (!mod && e.key.toLowerCase() === 'l' && state.selection?.kind === 'notes' && state.toolsOpen[state.selection.laneId]) {
        const sel = state.selection;
        state.changeLane(sel.laneId, (l) => toggleLock(l, sel.noteIds));
      } else if (!mod && e.key.toLowerCase() === 'r' && state.focusedLaneId && state.toolsOpen[state.focusedLaneId]) {
        state.reroll(state.focusedLaneId);
      } else if (mod && e.key.toLowerCase() === 'z' && state.focusedLaneId) {
        e.preventDefault();
        if (e.shiftKey) state.redoLane(state.focusedLaneId);
        else state.undoLane(state.focusedLaneId);
      } else if (mod && e.key.toLowerCase() === 'y' && state.focusedLaneId) {
        e.preventDefault();
        state.redoLane(state.focusedLaneId);
      } else if (mod && e.key.toLowerCase() === 'c') {
        if (copySelection()) e.preventDefault();
      } else if (mod && e.key.toLowerCase() === 'x') {
        if (cutSelection()) e.preventDefault();
      } else if (mod && e.key.toLowerCase() === 'v') {
        if (paste()) e.preventDefault();
      } else if (mod && e.key.toLowerCase() === 'a' && state.focusedLaneId) {
        const lane = state.song.lanes.find((l) => l.id === state.focusedLaneId);
        if (!lane || lane.function === 'drums') return;
        e.preventDefault();
        const noteIds = currentPattern(lane).notes.map((n) => n.id);
        state.select(noteIds.length ? { kind: 'notes', laneId: lane.id, noteIds } : null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
