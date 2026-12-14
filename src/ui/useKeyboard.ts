/**
 * App-wide keyboard shortcuts. Every one of them also has a visible button (D7); these are
 * only accelerators. Ignored while typing in a field.
 *
 * Space: play or stop. Delete/Backspace: delete the selection. Escape: close the Ideas panel,
 * dropping the preview, or clear the selection.
 * I: Ideas for the selection, or the focused lane. The panel's own keys (arrows, Enter) are in
 * IdeasPanel.tsx.
 * Ctrl+Z / Ctrl+Shift+Z (or Ctrl+Y): undo and redo in the focused lane.
 * Ctrl+C / Ctrl+X / Ctrl+V: copy, cut and paste notes (see state/clipboard.ts).
 * Ctrl+A: select every note in the focused lane.
 * Ctrl+S: save the song to a file. Ctrl+O: open a song from the library. (Ctrl+N can't be
 * used: the browser keeps it for a new window.)
 */

import { useEffect } from 'react';
import { togglePlay } from '../audio/transport';
import { isRecordOpen, recordOrStop } from './record';
import { isMapping, stopMapping } from './kitMapping';
import { clearRanges } from '../engine/model/chords';
import { clearRows, deleteNotes } from '../engine/model/notes';
import { currentPattern } from '../engine/model/types';
import { copySelection, cutSelection, paste } from '../state/clipboard';
import { saveToFile } from '../state/songs';
import { getAppStore } from '../state/store';
import { showSongList } from './songList';
import { isTyping } from './typing';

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
        if (isMapping()) stopMapping(); // stop waiting for a key on the OP-XY
        else if (state.soundPanel) state.closeSound();
        else if (state.ideas) state.closeIdeas();
        // One step back at a time: the selection, then the lane's focus (D74).
        else if (state.selection) state.select(null);
        else if (state.focusedLaneId) state.unfocus();
        if (isTyping(e.target)) (e.target as HTMLElement).blur();
        return;
      }
      if (isTyping(e.target)) return;

      if (e.key === ' ') {
        e.preventDefault();
        if (isRecordOpen()) recordOrStop(); // one pass, never a loop into an armed OP-XY
        else togglePlay();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        const sel = state.selection;
        if (!sel) return;
        e.preventDefault();
        if (sel.kind === 'notes') state.changeLane(sel.laneId, (l) => deleteNotes(l, sel.noteIds));
        else state.changeLane(sel.laneId, (l) => (sel.rows ? clearRows(l, sel.ranges, sel.rows) : clearRanges(l, sel.ranges)));
        state.select(null);
      } else if (!mod && e.key.toLowerCase() === 'i') {
        if (state.ideas) state.closeIdeas();
        else if (state.selection) state.openIdeas(state.selection.laneId);
        else if (state.focusedLaneId) state.openIdeas(state.focusedLaneId);
      } else if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) state.redo();
        else state.undo();
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        state.redo();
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
