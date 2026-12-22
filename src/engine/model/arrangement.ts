/**
 * Everything about time in a song: how long a scene lasts, how long the song lasts, and edits of
 * the list of blocks (the arrangement). Pure, no browser, so playback and the exports share it
 * (reconciliation C1, C5, C6, C7).
 *
 * - A **scene's cycle** is the longest pattern among the lanes you hear in it (a muted lane doesn't
 *   count, D76); with nothing to hear, the longest there is, so a scene with every lane muted is a
 *   rest of the right length. With no lanes at all it is 4 bars. One scene pass lasts one cycle.
 * - A **section** is a scene played `repeats` whole cycles. Never "for N bars" (D77).
 * - `timeline` is the static walk of the song for exports. The live scheduler (switching.ts) is the
 *   dynamic one; a test holds them to the same lengths and order.
 */

import { newId } from './ids';
import { cellOf, setCell } from './scenes';
import { loopTicks, type Tick } from './time';
import { patternTicks, type Id, type Lane, type Pattern, type Scene, type Section, type Song } from './types';

export const MAX_REPEATS = 64;

export const clampRepeats = (n: number): number => (Number.isFinite(n) ? Math.min(MAX_REPEATS, Math.max(1, Math.round(n))) : 1);

/** What a scene plays, lane by lane. */
export interface ResolvedCell {
  lane: Lane;
  pattern: Pattern;
  muted: boolean;
}

export function resolveScene(song: Song, scene: Scene): ResolvedCell[] {
  return song.lanes.map((lane) => {
    const cell = cellOf(scene, lane);
    return { lane, pattern: lane.patterns.find((p) => p.id === cell.patternId)!, muted: cell.muted };
  });
}

/**
 * The length of one pass of a scene, from what it plays. The pure core of `sceneCycleTicks`, also
 * used for a sounding scene, whose patterns may differ from its cells for a moment (switching.ts).
 */
export function cycleOfPlaying(playing: readonly { pattern: Pattern; muted: boolean }[]): Tick {
  if (playing.length === 0) return loopTicks(4);
  const heard = playing.filter((c) => !c.muted);
  return Math.max(...(heard.length ? heard : playing).map((c) => patternTicks(c.pattern)));
}

/** One pass of a scene, in ticks. The single place to change if scene lengths ever work differently. */
export function sceneCycleTicks(song: Song, sceneId: Id): Tick {
  const scene = song.scenes.find((s) => s.id === sceneId);
  return scene ? cycleOfPlaying(resolveScene(song, scene)) : loopTicks(4);
}

export function sectionTicks(song: Song, section: Section): Tick {
  return section.repeats * sceneCycleTicks(song, section.sceneId);
}

export function songTicks(song: Song): Tick {
  return song.arrangement.reduce((sum, s) => sum + sectionTicks(song, s), 0);
}

/** What a whole-song export walks: the arrangement, or when there is none, the edited scene once. */
export function exportSections(song: Song): Section[] {
  return song.arrangement.length > 0 ? song.arrangement : [{ id: 'current', sceneId: song.currentSceneId, repeats: 1 }];
}

export interface TimelineEntry {
  section: Section;
  sceneId: Id;
  /** Where the block starts, in ticks from the start of the song. */
  start: Tick;
  ticks: Tick;
  /** One pass of its scene. */
  cycle: Tick;
}

export function timeline(song: Song): TimelineEntry[] {
  let start = 0;
  return exportSections(song).map((section) => {
    const cycle = sceneCycleTicks(song, section.sceneId);
    const entry = { section, sceneId: section.sceneId, start, ticks: section.repeats * cycle, cycle };
    start += entry.ticks;
    return entry;
  });
}

/**
 * The song with one lane heard alone in a scene: it is forced unmuted, every other lane muted. Solo,
 * lane stems and recording one lane use it. A scene's cycle is *not* worked out from the result
 * (reconciliation C1): ask `sceneCycleTicks` of the song you started from.
 */
export function isolateLane(song: Song, sceneId: Id, laneId: Id): Song {
  if (!song.lanes.some((l) => l.id === laneId)) return song;
  return song.lanes.reduce((s, l) => setCell(s, sceneId, l.id, { muted: l.id !== laneId }), song);
}

/** The lanes of a song with only one heard, whatever scene they came from: for a part of the sounding song. */
export function isolateLaneIn(song: Song, laneId: Id): Song {
  if (!song.lanes.some((l) => l.id === laneId)) return song;
  return { ...song, lanes: song.lanes.map((l) => (l.muted === (l.id !== laneId) ? l : { ...l, muted: l.id !== laneId })) };
}

// ---- Editing the arrangement ------------------------------------------------------------

const withArrangement = (song: Song, arrangement: Section[]): Song => ({ ...song, arrangement, playMode: arrangement.length === 0 ? 'scene' : song.playMode });

/** A block of a scene at `at` (default: the end). */
export function addSection(song: Song, sceneId: Id, at: number = song.arrangement.length, repeats = 1): Song {
  if (!song.scenes.some((s) => s.id === sceneId)) return song;
  const index = Math.min(song.arrangement.length, Math.max(0, at));
  const section: Section = { id: newId('sec'), sceneId, repeats: clampRepeats(repeats) };
  return withArrangement(song, [...song.arrangement.slice(0, index), section, ...song.arrangement.slice(index)]);
}

export function removeSection(song: Song, sectionId: Id): Song {
  if (!song.arrangement.some((s) => s.id === sectionId)) return song;
  return withArrangement(song, song.arrangement.filter((s) => s.id !== sectionId));
}

/** Move a block to index `to`, counted in the list as it is after taking the block out. */
export function moveSection(song: Song, sectionId: Id, to: number): Song {
  const from = song.arrangement.findIndex((s) => s.id === sectionId);
  if (from < 0) return song;
  const target = Math.min(song.arrangement.length - 1, Math.max(0, to));
  if (target === from) return song;
  const rest = song.arrangement.filter((s) => s.id !== sectionId);
  return withArrangement(song, [...rest.slice(0, target), song.arrangement[from]!, ...rest.slice(target)]);
}

export function setRepeats(song: Song, sectionId: Id, repeats: number): Song {
  const n = clampRepeats(repeats);
  if (!song.arrangement.some((s) => s.id === sectionId && s.repeats !== n)) return song;
  return withArrangement(song, song.arrangement.map((s) => (s.id === sectionId ? { ...s, repeats: n } : s)));
}

/** A copy right after the block. */
export function duplicateSection(song: Song, sectionId: Id): Song {
  const at = song.arrangement.findIndex((s) => s.id === sectionId);
  if (at < 0) return song;
  const original = song.arrangement[at]!;
  return addSection(song, original.sceneId, at + 1, original.repeats);
}

/** Every pattern any block of the song plays, with its lane: what to render ahead before a song plays. */
export function usedPatterns(song: Song): { lane: Lane; pattern: Pattern }[] {
  const seen = new Set<Id>();
  const used: { lane: Lane; pattern: Pattern }[] = [];
  for (const section of song.arrangement) {
    const scene = song.scenes.find((s) => s.id === section.sceneId);
    if (!scene) continue;
    for (const { lane, pattern } of resolveScene(song, scene)) {
      if (seen.has(pattern.id)) continue;
      seen.add(pattern.id);
      used.push({ lane, pattern });
    }
  }
  return used;
}

/**
 * The names of the scenes of the song, in order, where a lane plays this pattern and is heard: the blocks of the
 * arrangement count, not scenes nobody plays. For "heard where" in the Ideas panel: a previewed idea
 * sounds in every block that uses its pattern.
 */
export function scenesHearing(song: Song, laneId: Id, patternId: Id): string[] {
  const names: string[] = [];
  for (const section of song.arrangement) {
    const scene = song.scenes.find((s) => s.id === section.sceneId);
    const lane = song.lanes.find((l) => l.id === laneId);
    if (!scene || !lane || names.includes(scene.name)) continue;
    const cell = cellOf(scene, lane);
    if (!cell.muted && cell.patternId === patternId) names.push(scene.name);
  }
  return names;
}

/** How many blocks use a scene, for the delete confirm. */
export function sectionsUsing(song: Song, sceneId: Id): number {
  return song.arrangement.filter((s) => s.sceneId === sceneId).length;
}
