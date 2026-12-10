/**
 * Automatic saving (FR-H2). The song is saved to the browser's local storage shortly after
 * every change, and loaded on start. There's no save button to forget.
 *
 * Storage can be unavailable or full (private windows, blocked site data), so every access is
 * guarded and the app keeps working without it.
 */

import { parseSong, serializeSong } from '../engine/model/serialize';
import { createSong } from '../engine/model/song';
import type { Song } from '../engine/model/types';
import type { AppStore } from './store';

const KEY = 'composer.song.v1';
const BACKUP_KEY = 'composer.song.unreadable';

export function loadSavedSong(): Song {
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return createSong();
    const song = parseSong(text);
    if (song) return song;
    // Keep what couldn't be read, instead of overwriting it with a fresh song.
    localStorage.setItem(BACKUP_KEY, text);
  } catch {
    // Storage unavailable: start fresh.
  }
  return createSong();
}

export function startAutosave(store: AppStore, delayMs = 400): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const unsubscribe = store.subscribe((state, previous) => {
    if (state.song === previous.song) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        localStorage.setItem(KEY, serializeSong(state.song));
      } catch {
        // Storage unavailable or full: keep working, unsaved.
      }
    }, delayMs);
  });
  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}
