/**
 * Song-level actions behind the song menu (FR-H6, Flow 11): new, open, duplicate, delete,
 * and saving to and loading from files (FR-H4).
 *
 * Every switch first writes any pending autosave of the song being left, so nothing is lost,
 * then loads the other song into the store, which clears focus, selection and undo history.
 * Stopping playback is the caller's job (the UI), so state doesn't depend on audio.
 */

import { serializeSong, parseSong } from '../engine/model/serialize';
import { createSong } from '../engine/model/song';
import type { Song } from '../engine/model/types';
import { newSongId } from './library';
import { flushAutosave, getLibrary, saveSong } from './persist';
import { getAppStore } from './store';

function switchTo(id: string, song: Song): void {
  getLibrary().setCurrentId(id);
  getAppStore().getState().loadSong(song, id);
}

/** Start a blank song. The current one stays in the library. */
export function newSong(): void {
  flushAutosave();
  const id = newSongId();
  const song = createSong(getLibrary().freeName());
  saveSong(id, song);
  switchTo(id, song);
}

/** Open a song from the library. False if it can't be read (it's left untouched). */
export function openSong(id: string): boolean {
  flushAutosave();
  if (id === getAppStore().getState().songId) return true;
  const song = getLibrary().load(id);
  if (!song) return false;
  switchTo(id, song);
  return true;
}

/** Copy the open song under a new name, and open the copy. */
export function duplicateSong(): void {
  flushAutosave();
  const { song } = getAppStore().getState();
  const id = newSongId();
  const copy = { ...song, name: getLibrary().freeName(`${song.name} copy`) };
  saveSong(id, copy);
  switchTo(id, copy);
}

/** Delete a song from the library. Deleting the open song opens the most recent other one. */
export function deleteSong(id: string): void {
  const library = getLibrary();
  const open = getAppStore().getState().songId === id;
  library.remove(id);
  if (!open) return;
  for (const entry of library.list()) {
    const song = library.load(entry.id);
    if (song) return switchTo(entry.id, song);
  }
  newSong();
}

/** A safe file name for a song: letters, digits, spaces, dashes and underscores. */
export function fileNameFor(song: Song): string {
  const base = song.name.replace(/[^\p{L}\p{N} _-]+/gu, '').trim() || 'Untitled';
  return `${base}.composer.json`;
}

/** Download the open song as a file. Firefox has no "save to this file" API, so it's a download. */
export function saveToFile(): void {
  const { song } = getAppStore().getState();
  const blob = new Blob([serializeSong(song)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileNameFor(song);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Add a song from a file to the library as a new song, and open it. It never overwrites a
 * song. Returns an error message if the file isn't a song this app can read.
 */
export async function loadFromFile(file: File): Promise<string | null> {
  const song = parseSong(await file.text());
  if (!song) return `"${file.name}" isn't a song file this app can read.`;
  flushAutosave();
  const library = getLibrary();
  const taken = library.list().some((e) => e.name === song.name);
  const named = taken ? { ...song, name: library.freeName(song.name) } : song;
  const id = newSongId();
  saveSong(id, named);
  switchTo(id, named);
  return null;
}
