/**
 * The song library (FR-H6): every song you make lives in the browser and saves itself.
 *
 * Storage layout (browser local storage, behind the small `KeyValue` interface so it can move
 * to IndexedDB later without touching callers):
 *
 * - `composer.library.v1`: the index, a list of entries with each song's name, dates, lens and
 *   lane count, so the Open list doesn't have to read every song.
 * - `composer.songs.<id>`: one song, as JSON.
 * - `composer.current`: the id of the song that was open, so a reload brings it back.
 * - `composer.song.v1`: the single autosaved song from before the library. Read once, to make
 *   it the library's first song, and left in place.
 *
 * Storage can be unavailable or full (private windows, blocked site data). Every access is
 * guarded: reads fall back to nothing, writes report failure instead of throwing.
 */

import { parseSong, serializeSong } from '../engine/model/serialize';
import type { Song } from '../engine/model/types';

export interface KeyValue {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SongEntry {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  lensId: string | null;
  laneCount: number;
}

const INDEX_KEY = 'composer.library.v1';
const CURRENT_KEY = 'composer.current';
const LEGACY_KEY = 'composer.song.v1';
const songKey = (id: string) => `composer.songs.${id}`;

/** Local storage, or null when the browser won't give access to it. */
export function browserStorage(): KeyValue | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function newSongId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export class Library {
  private readonly storage: KeyValue | null;
  private readonly now: () => number;

  constructor(storage: KeyValue | null, now: () => number = Date.now) {
    this.storage = storage;
    this.now = now;
  }

  private get(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  private set(key: string, value: string): boolean {
    if (!this.storage) return false;
    try {
      this.storage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  private readIndex(): SongEntry[] {
    const text = this.get(INDEX_KEY);
    if (!text) return [];
    try {
      const value: unknown = JSON.parse(text);
      return Array.isArray(value) ? (value as SongEntry[]).filter((e) => typeof e?.id === 'string') : [];
    } catch {
      return [];
    }
  }

  /** Songs, most recently edited first. */
  list(): SongEntry[] {
    // The index keeps entries in the order they were last written, so on a tie (two saves in
    // the same millisecond) the later one in the index is the more recent.
    return this.readIndex()
      .map((entry, order) => ({ entry, order }))
      .sort((a, b) => b.entry.updatedAt - a.entry.updatedAt || b.order - a.order)
      .map(({ entry }) => entry);
  }

  /** The song, or null if it's missing or can't be read. An unreadable song is left as it is. */
  load(id: string): Song | null {
    const text = this.get(songKey(id));
    return text ? parseSong(text) : null;
  }

  /** Save a song and update its index entry. False when storage is unavailable or full. */
  save(id: string, song: Song): boolean {
    if (!this.set(songKey(id), serializeSong(song))) return false;
    const index = this.readIndex();
    const existing = index.find((e) => e.id === id);
    const entry: SongEntry = {
      id,
      name: song.name,
      createdAt: existing?.createdAt ?? this.now(),
      updatedAt: this.now(),
      lensId: song.lensId,
      laneCount: song.lanes.length,
    };
    return this.set(INDEX_KEY, JSON.stringify([...index.filter((e) => e.id !== id), entry]));
  }

  remove(id: string): void {
    try {
      this.storage?.removeItem(songKey(id));
    } catch {
      // Nothing more to do.
    }
    this.set(INDEX_KEY, JSON.stringify(this.readIndex().filter((e) => e.id !== id)));
    if (this.currentId() === id) {
      try {
        this.storage?.removeItem(CURRENT_KEY);
      } catch {
        // Nothing more to do.
      }
    }
  }

  currentId(): string | null {
    return this.get(CURRENT_KEY);
  }

  setCurrentId(id: string): void {
    this.set(CURRENT_KEY, id);
  }

  /** A name not used by any song yet: "Untitled", then "Untitled 2", and so on. */
  freeName(base = 'Untitled'): string {
    const taken = new Set(this.readIndex().map((e) => e.name));
    if (!taken.has(base)) return base;
    for (let n = 2; ; n++) if (!taken.has(`${base} ${n}`)) return `${base} ${n}`;
  }

  /** The song autosaved before the library existed, if there is one and it can be read. */
  legacySong(): Song | null {
    if (this.readIndex().length > 0) return null;
    const text = this.get(LEGACY_KEY);
    return text ? parseSong(text) : null;
  }
}
