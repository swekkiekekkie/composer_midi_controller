/**
 * Saving and loading songs as JSON. Loading checks the structure, so a damaged or outdated
 * save is refused instead of crashing the app later.
 */

import type { Note, Pattern, Song } from './types';

/** A version 2 save: no song name yet. */
type SongV2 = Omit<Song, 'version' | 'name'> & { version: 2 };
/** A version 1 save: one song-wide loop length instead of one per pattern. */
type SongV1 = Omit<SongV2, 'version'> & { version: 1; loopBars: 1 | 2 | 4 };

export function serializeSong(song: Song): string {
  return JSON.stringify(song);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isSong(v: unknown): v is Song | SongV2 | SongV1 {
  if (!isObject(v) || ![1, 2, 3].includes(v.version as number)) return false;
  if (v.version === 3 && typeof v.name !== 'string') return false;
  if (typeof v.tempo !== 'number' || !isObject(v.swing)) return false;
  if (v.version === 1 && ![1, 2, 4].includes(v.loopBars as number)) return false;
  if (!Array.isArray(v.lanes)) return false;
  return v.lanes.every(
    (lane: unknown) =>
      isObject(lane) &&
      typeof lane.id === 'string' &&
      typeof lane.function === 'string' &&
      Array.isArray(lane.patterns) &&
      lane.patterns.length > 0 &&
      lane.patterns.every((p: unknown) => isObject(p) && Array.isArray(p.notes) && Array.isArray(p.chordSpans)) &&
      lane.patterns.some((p: unknown) => isObject(p) && p.id === lane.currentPatternId),
  );
}

function withoutLocks(pattern: Pattern & { lockedRows?: unknown }): Pattern {
  const { lockedRows: _rows, ...rest } = pattern;
  return {
    ...rest,
    notes: rest.notes.map((note: Note & { locked?: unknown }) => {
      const { locked: _locked, ...plain } = note;
      return plain;
    }),
  };
}

/** Bring older saves up to date, so they keep loading. */
function upgrade(saved: Song | SongV2 | SongV1): Song {
  let v2: SongV2 | Song;
  if (saved.version === 1) {
    // Version 1 had one loop length for the whole song; give it to every pattern.
    const { loopBars, ...rest } = saved;
    v2 = {
      ...rest,
      version: 2,
      lanes: rest.lanes.map((lane) => ({
        ...lane,
        patterns: lane.patterns.map((p) => ({ ...p, lengthBars: p.lengthBars ?? loopBars })),
      })),
    };
  } else {
    v2 = saved;
  }
  // Version 2 had no song name.
  const song: Song = v2.version === 2 ? { ...v2, version: 3, name: 'Untitled' } : v2;
  // Fields added within a version, and locks, which re-rolls needed and the Ideas panel doesn't.
  return { ...song, lanes: song.lanes.map((lane) => ({ ...lane, muted: lane.muted ?? false, patterns: lane.patterns.map(withoutLocks) })) };
}

/** The song in `text`, or null if it isn't a valid saved song. */
export function parseSong(text: string): Song | null {
  try {
    const value: unknown = JSON.parse(text);
    return isSong(value) ? upgrade(value) : null;
  } catch {
    return null;
  }
}
