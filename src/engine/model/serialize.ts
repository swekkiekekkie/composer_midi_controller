/**
 * Saving and loading songs as JSON. Loading checks the structure, so a damaged or outdated
 * save is refused instead of crashing the app later.
 */

import { cleanKitMap } from './kitMap';
import { familiesFor, isFamilyId, LEGACY_SOUNDS, type FamilyId } from '../sound/families';
import type { LaneFunction } from './types';
import { newId } from './ids';
import { MAX_PATTERN_BARS } from './time';
import type { Note, Pattern, Song } from './types';

/** A version 3 save: one pattern per lane and no scenes. */
type SongV3 = Omit<Song, 'version' | 'scenes' | 'currentSceneId'> & { version: 3 };
/** A version 2 save: no song name yet. */
type SongV2 = Omit<SongV3, 'version' | 'name'> & { version: 2 };
/** A version 1 save: one song-wide loop length instead of one per pattern. */
type SongV1 = Omit<SongV2, 'version'> & { version: 1; loopBars: 1 | 2 | 4 };

export function serializeSong(song: Song): string {
  return JSON.stringify(song);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isSong(v: unknown): v is Song | SongV3 | SongV2 | SongV1 {
  if (!isObject(v) || ![1, 2, 3, 4].includes(v.version as number)) return false;
  if (v.version === 4 && !(Array.isArray(v.scenes) && v.scenes.every((s: unknown) => isObject(s) && typeof s.id === 'string' && isObject(s.patterns)) && v.scenes.some((s: unknown) => isObject(s) && s.id === v.currentSceneId))) return false;
  if ((v.version === 3 || v.version === 4) && typeof v.name !== 'string') return false;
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

/** A saved length as a legal one: rounded, at least 1 bar, at most the cap. The notes are kept either way. */
function clampBars(n: unknown): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 4;
  return Math.min(MAX_PATTERN_BARS, Math.max(1, Math.round(n)));
}

/** Bring older saves up to date, so they keep loading. */
function upgrade(saved: Song | SongV3 | SongV2 | SongV1): Song {
  let v2: SongV2 | SongV3 | Song;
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
  const v3: SongV3 | Song = v2.version === 2 ? { ...v2, version: 3, name: 'Untitled' } : v2;
  // Version 3 had no scenes, and called its one pattern "Pattern 1".
  const sceneId = newId('sc');
  const song: Song =
    v3.version === 3
      ? {
          ...v3,
          version: 4,
          lanes: v3.lanes.map((l) => ({ ...l, patterns: l.patterns.map((p) => ({ ...p, name: p.name.replace(/^Pattern (?=\d+$)/, '') })) })),
          scenes: [{ id: sceneId, name: 'Scene 1', patterns: {} }],
          currentSceneId: sceneId,
        }
      : v3;
  // Fields added within a version, and locks, which re-rolls needed and the Ideas panel doesn't.
  return {
    ...song,
    lanes: song.lanes.map((lane) => {
      const kitMap = cleanKitMap(lane.kitMap);
      const { kitMap: _saved, ...rest } = lane;
      // Sounds from before M7 become families (FR-SN8); settings outside 0–100 or not numbers are dropped.
      const saved = lane.sound as string;
      const sound = isFamilyId(saved) ? saved : (LEGACY_SOUNDS[saved] ?? defaultFamily(lane.function));
      const soundSettings = cleanSettings(lane.soundSettings);
      const { volume: savedVolume, ...unvolumed } = rest;
      const volume = typeof savedVolume === 'number' && savedVolume >= 0 && savedVolume <= 100 ? savedVolume : undefined;
      return {
        ...unvolumed,
        sound,
        ...(volume !== undefined ? { volume } : {}),
        ...(soundSettings ? { soundSettings } : {}),
        muted: lane.muted ?? false,
        resting: lane.resting ?? false,
        patterns: lane.patterns.map((p) => ({ ...withoutLocks(p), lengthBars: clampBars(p.lengthBars) })),
        ...(kitMap ? { kitMap } : {}),
      };
    }),
  };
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

function defaultFamily(fn: LaneFunction): FamilyId {
  return familiesFor(fn)[0]?.id ?? 'epiano';
}

function cleanSettings(settings: unknown): Record<string, number> | undefined {
  if (typeof settings !== 'object' || settings === null) return undefined;
  const clean: Record<string, number> = {};
  for (const [key, value] of Object.entries(settings)) if (typeof value === 'number' && value >= 0 && value <= 100) clean[key] = value;
  return Object.keys(clean).length ? clean : undefined;
}
