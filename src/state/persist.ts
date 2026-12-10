/**
 * Automatic saving (FR-H2) into the song library (FR-H6). The open song is saved to its slot
 * in the library shortly after every change. There's no save button to forget.
 *
 * On start, the song that was open last comes back. If there's none (first visit, or it can't
 * be read), the song autosaved before the library existed is brought in, or a new one is made.
 * A song that can't be read is never overwritten: a new song gets a new id.
 *
 * `saveStatus` says whether the last save worked, so the song menu can warn when storage is
 * unavailable or full.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { createSong } from '../engine/model/song';
import type { Song } from '../engine/model/types';
import { Library, browserStorage, newSongId } from './library';
import type { AppStore } from './store';

let library = new Library(browserStorage());

/** The library the app uses. Tests can swap in one over a fake storage. */
export function getLibrary(): Library {
  return library;
}

export function setLibrary(next: Library): void {
  library = next;
}

export const saveStatus = createStore<{ ok: boolean }>()(() => ({ ok: true }));

export function useSaveOk(): boolean {
  return useStore(saveStatus, (s) => s.ok);
}

/** Save now, and record whether it worked. */
export function saveSong(id: string, song: Song): boolean {
  const ok = library.save(id, song);
  saveStatus.setState({ ok });
  return ok;
}

/** The song to open on start, and its id. Always returns a song. */
export function openStartupSong(): { id: string; song: Song } {
  const current = library.currentId();
  const candidates = [...(current ? [current] : []), ...library.list().map((e) => e.id)];
  for (const id of candidates) {
    const song = library.load(id);
    if (song) {
      library.setCurrentId(id);
      return { id, song };
    }
  }
  const legacy = library.legacySong();
  const id = newSongId();
  const song = legacy ?? createSong(library.freeName());
  saveSong(id, song);
  library.setCurrentId(id);
  return { id, song };
}

let flushPending: () => void = () => {};

/** Write a pending autosave right away, before switching songs or leaving the page. */
export function flushAutosave(): void {
  flushPending();
}

export function startAutosave(store: AppStore, delayMs = 400): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: { id: string; song: Song } | null = null;
  const write = () => {
    clearTimeout(timer);
    if (pending) saveSong(pending.id, pending.song);
    pending = null;
  };
  flushPending = write;
  const unsubscribe = store.subscribe((state, previous) => {
    if (state.songId !== previous.songId) {
      // Switched songs: the switch saves what it needs; just remember which one is open.
      library.setCurrentId(state.songId);
      return;
    }
    if (state.song === previous.song) return;
    pending = { id: state.songId, song: state.song };
    clearTimeout(timer);
    timer = setTimeout(write, delayMs);
  });
  const onLeave = () => write();
  window.addEventListener('pagehide', onLeave);
  return () => {
    write();
    flushPending = () => {};
    window.removeEventListener('pagehide', onLeave);
    unsubscribe();
  };
}
