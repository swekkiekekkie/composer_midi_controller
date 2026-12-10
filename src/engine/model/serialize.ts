/**
 * Saving and loading songs as JSON. Loading checks the structure, so a damaged or outdated
 * save is refused instead of crashing the app later.
 */

import type { Song } from './types';

/** A version 1 save: one song-wide loop length instead of one per pattern. */
type SongV1 = Omit<Song, 'version'> & { version: 1; loopBars: 1 | 2 | 4 };

export function serializeSong(song: Song): string {
  return JSON.stringify(song);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isSong(v: unknown): v is Song | SongV1 {
  if (!isObject(v) || (v.version !== 1 && v.version !== 2)) return false;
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

/** Bring older saves up to date, so they keep loading. */
function upgrade(saved: Song | SongV1): Song {
  let song: Song;
  if (saved.version === 1) {
    // Version 1 had one loop length for the whole song; give it to every pattern.
    const { loopBars, ...rest } = saved;
    song = {
      ...rest,
      version: 2,
      lanes: rest.lanes.map((lane) => ({
        ...lane,
        patterns: lane.patterns.map((p) => ({ ...p, lengthBars: p.lengthBars ?? loopBars })),
      })),
    };
  } else {
    song = saved;
  }
  // Fields added within a version.
  return { ...song, lanes: song.lanes.map((lane) => ({ ...lane, muted: lane.muted ?? false })) };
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
