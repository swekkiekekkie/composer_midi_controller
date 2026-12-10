/**
 * Saving and loading songs as JSON. Loading checks the structure, so a damaged or outdated
 * save is refused instead of crashing the app later.
 */

import type { Song } from './types';

export function serializeSong(song: Song): string {
  return JSON.stringify(song);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isSong(v: unknown): v is Song {
  if (!isObject(v) || v.version !== 1) return false;
  if (typeof v.tempo !== 'number' || !isObject(v.swing) || ![1, 2, 4].includes(v.loopBars as number)) return false;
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

/** Fill in fields added after a song was saved, so older saves keep loading. */
function upgrade(song: Song): Song {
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
