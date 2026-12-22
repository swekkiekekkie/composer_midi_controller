/**
 * Saving and loading songs as JSON. Loading checks the structure, so a damaged or outdated
 * save is refused instead of crashing the app later.
 */

import { cleanKitMap } from './kitMap';
import { familiesFor, isFamilyId, LEGACY_SOUNDS, type FamilyId } from '../sound/families';
import type { LaneFunction } from './types';
import { newId } from './ids';
import { MAX_PATTERN_BARS } from './time';
import { clampRepeats } from './arrangement';
import { project } from './scenes';
import type { Lane, Note, Pattern, Scene, Section, Song } from './types';

/** A lane as saved before version 5: it could rest in the scene being edited. */
type LaneV4 = Lane & { resting?: boolean };
/** A version 4 save: scenes say which pattern each lane plays (null: it rests), and the lanes say the rest. */
type SongV4 = Omit<Song, 'version' | 'lanes' | 'scenes' | 'arrangement' | 'playMode'> & {
  version: 4;
  lanes: LaneV4[];
  scenes: { id: string; name: string; patterns: Record<string, string | null> }[];
};
/** A version 3 save: one pattern per lane and no scenes. */
type SongV3 = Omit<SongV4, 'version' | 'scenes' | 'currentSceneId'> & { version: 3 };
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

type Saved = Song | SongV4 | SongV3 | SongV2 | SongV1;

function isSong(v: unknown): v is Saved {
  if (!isObject(v) || ![1, 2, 3, 4, 5].includes(v.version as number)) return false;
  if (v.version === 4 && !(Array.isArray(v.scenes) && v.scenes.every((s: unknown) => isObject(s) && typeof s.id === 'string' && isObject(s.patterns)) && v.scenes.some((s: unknown) => isObject(s) && s.id === v.currentSceneId))) return false;
  // A song with a scene it can't open is refused, but a damaged arrangement is repaired (cleanArrangement).
  if (v.version === 5 && !(Array.isArray(v.scenes) && v.scenes.every((s: unknown) => isObject(s) && typeof s.id === 'string' && isObject(s.cells)) && v.scenes.some((s: unknown) => isObject(s) && s.id === v.currentSceneId))) return false;
  if ((v.version as number) >= 3 && typeof v.name !== 'string') return false;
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
function upgrade(saved: Saved): Song {
  let v2: SongV2 | SongV3 | SongV4 | Song;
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
  const v3: SongV3 | SongV4 | Song = v2.version === 2 ? { ...v2, version: 3, name: 'Untitled' } : v2;
  // Version 3 had no scenes, and called its one pattern "Pattern 1".
  const sceneId = newId('sc');
  const v4: SongV4 | Song =
    v3.version === 3
      ? {
          ...v3,
          version: 4 as const,
          lanes: v3.lanes.map((l) => ({ ...l, patterns: l.patterns.map((p) => ({ ...p, name: p.name.replace(/^Pattern (?=\d+$)/, '') })) })),
          scenes: [{ id: sceneId, name: 'Scene 1', patterns: {} }],
          currentSceneId: sceneId,
        }
      : v3;
  // Version 4 kept a scene's cells in the lanes while you were in it; version 5 gives each scene its own.
  const song: Song = v4.version === 4 ? fromV4(v4) : v4;
  // Fields added within a version, and locks, which re-rolls needed and the Ideas panel doesn't.
  const lanes = song.lanes.map((lane) => {
      const kitMap = cleanKitMap(lane.kitMap);
      const { kitMap: _saved, ...rest } = lane;
      // Sounds from before M7 become families (FR-SN8); settings outside 0–100 or not numbers are dropped.
      const saved = lane.sound as string;
      const sound = isFamilyId(saved) ? saved : (LEGACY_SOUNDS[saved] ?? defaultFamily(lane.function));
      const soundSettings = cleanSettings(lane.soundSettings);
      const { volume: savedVolume, resting: _resting, ...unvolumed } = rest as typeof rest & { resting?: unknown };
      const volume = typeof savedVolume === 'number' && savedVolume >= 0 && savedVolume <= 100 ? savedVolume : undefined;
      return {
        ...unvolumed,
        sound,
        ...(volume !== undefined ? { volume } : {}),
        ...(soundSettings ? { soundSettings } : {}),
        muted: lane.muted ?? false,
        patterns: lane.patterns.map((p) => ({ ...withoutLocks(p), lengthBars: clampBars(p.lengthBars) })),
        ...(kitMap ? { kitMap } : {}),
      };
  });
  const scenes = cleanScenes(song.scenes, lanes);
  const { playMode: _playMode, ...kept } = song as Song & { playMode?: unknown }; // v5 saves from before D81 carry it; the tab is the mode now
  return project({
    ...kept,
    lanes,
    scenes,
    arrangement: cleanArrangement(song.arrangement, scenes),
  });
}

/**
 * Version 4 to 5. The scene being edited had its cells in the lanes (the pattern, and "resting"); the
 * others had a pattern or null (a rest). A rest becomes "muted, with the lane's current pattern". The
 * old lane-wide mute was heard in every scene, so it is copied into every scene: nothing you hear
 * changes. The song gets an arrangement of its scenes in order when there are two or more.
 */
function fromV4(saved: SongV4): Song {
  const scenes: Scene[] = saved.scenes.map((s) => ({
    id: s.id,
    name: s.name,
    cells: Object.fromEntries(
      saved.lanes.map((l) => {
        const muted = l.muted ?? false;
        if (s.id === saved.currentSceneId) return [l.id, { patternId: l.currentPatternId, muted: muted || (l.resting ?? false) }];
        const id = s.patterns[l.id];
        if (typeof id === 'string' && l.patterns.some((p) => p.id === id)) return [l.id, { patternId: id, muted }];
        return [l.id, { patternId: l.currentPatternId, muted: true }];
      }),
    ),
  }));
  const arrangement: Section[] = scenes.length >= 2 ? scenes.map((s) => ({ id: newId('sec'), sceneId: s.id, repeats: 1 })) : [];
  const { lanes, ...rest } = saved;
  return { ...rest, version: 5, lanes: lanes as Lane[], scenes, arrangement };
}

/** Cells for the song's lanes only: a missing or dangling one is the lane's first pattern, muted. */
function cleanScenes(scenes: Scene[], lanes: Lane[]): Scene[] {
  return scenes.map((s) => ({
    id: s.id,
    name: typeof s.name === 'string' ? s.name : 'Scene',
    cells: Object.fromEntries(
      lanes.map((l) => {
        const cell = (s.cells as Record<string, { patternId?: unknown; muted?: unknown } | undefined>)[l.id];
        const valid = typeof cell?.patternId === 'string' && l.patterns.some((p) => p.id === cell.patternId);
        return [l.id, { patternId: valid ? (cell!.patternId as string) : l.patterns[0]!.id, muted: cell ? cell.muted === true || !valid : true }];
      }),
    ),
  }));
}

/** Blocks of unknown scenes are dropped, not refused: a refusal would lock you out of your own song. */
function cleanArrangement(arrangement: unknown, scenes: Scene[]): Section[] {
  if (!Array.isArray(arrangement)) return [];
  // Repeats are gone from the app (D81): a saved block of N repeats becomes N blocks of one, the first keeping its id.
  return arrangement
    .filter((x: unknown) => isObject(x) && typeof x.sceneId === 'string' && scenes.some((s) => s.id === x.sceneId))
    .flatMap((x: Record<string, unknown>) => {
      const n = x.repeats === undefined ? 1 : clampRepeats(Number(x.repeats));
      return Array.from({ length: n }, (_, i): Section => ({ id: i === 0 && typeof x.id === 'string' ? x.id : newId('sec'), sceneId: x.sceneId as string, repeats: 1 }));
    });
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
