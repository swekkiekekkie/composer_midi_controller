/**
 * Several patterns per lane, and scenes that say which of them play together, and which lanes are
 * muted (P4, FR-P1, FR-P2, D77).
 *
 * Patterns are like save points: clone one, elaborate the clone, and the original stays as it was.
 * Nothing links them afterwards (D9).
 *
 * A scene owns its cells: for every lane, a pattern and whether the lane is muted there. Muting a lane
 * in a scene is what "resting" used to be. The lanes keep `currentPatternId` and `muted` as a
 * projection of the edited scene's cells, so the 140-odd places that read `currentPattern(lane)` keep
 * working. The projection is eager: every operation here ends with `project`, so
 *
 *     lane.currentPatternId === cell.patternId && lane.muted === cell.muted
 *
 * holds for the edited scene after any of them (and a test checks it). Nothing else writes those two
 * fields, so don't.
 */

import { newId } from './ids';
import { currentPattern, type Id, type Lane, type Pattern, type Scene, type SceneCell, type Song } from './types';

/** What a lane does in a scene. A missing or dangling cell reads as the lane's first pattern, muted. */
export function cellOf(scene: Scene, lane: Lane): SceneCell {
  const cell = scene.cells[lane.id];
  if (!cell) return { patternId: lane.patterns[0]!.id, muted: true };
  if (lane.patterns.some((p) => p.id === cell.patternId)) return cell;
  return { patternId: lane.patterns[0]!.id, muted: cell.muted };
}

/** The scene's cells for every lane of the song. */
const allCells = (song: Song, scene: Scene): Scene['cells'] => Object.fromEntries(song.lanes.map((l) => [l.id, cellOf(scene, l)]));

/** Copy the edited scene's cells onto the lanes. Returns the same object when nothing changes. */
export function project(song: Song): Song {
  const scene = song.scenes.find((s) => s.id === song.currentSceneId);
  if (!scene) return song;
  let changed = false;
  const lanes = song.lanes.map((l) => {
    const cell = cellOf(scene, l);
    if (l.currentPatternId === cell.patternId && l.muted === cell.muted) return l;
    changed = true;
    return { ...l, currentPatternId: cell.patternId, muted: cell.muted };
  });
  return changed ? { ...song, lanes } : song;
}

/** Change a lane's pattern and/or mute in one scene. */
export function setCell(song: Song, sceneId: Id, laneId: Id, patch: Partial<SceneCell>): Song {
  const lane = song.lanes.find((l) => l.id === laneId);
  const scene = song.scenes.find((s) => s.id === sceneId);
  if (!lane || !scene) return song;
  if (patch.patternId !== undefined && !lane.patterns.some((p) => p.id === patch.patternId)) return song;
  const before = cellOf(scene, lane);
  const after: SceneCell = { patternId: patch.patternId ?? before.patternId, muted: patch.muted ?? before.muted };
  if (scene.cells[laneId] && before.patternId === after.patternId && before.muted === after.muted) return song;
  return project({ ...song, scenes: song.scenes.map((s) => (s.id === sceneId ? { ...s, cells: { ...s.cells, [laneId]: after } } : s)) });
}

/** Make another scene the edited one. */
export function selectScene(song: Song, sceneId: Id): Song {
  if (sceneId === song.currentSceneId || !song.scenes.some((s) => s.id === sceneId)) return song;
  return project({ ...song, currentSceneId: sceneId });
}

/** "Scene 1", "Scene 2"…, never one that's taken. */
function sceneName(song: Song): string {
  const taken = new Set(song.scenes.map((s) => s.name));
  let n = song.scenes.length + 1;
  while (taken.has(`Scene ${n}`)) n++;
  return `Scene ${n}`;
}

const insertAfter = (song: Song, sceneId: Id, scene: Scene): Song => {
  const at = song.scenes.findIndex((s) => s.id === sceneId);
  return { ...song, scenes: [...song.scenes.slice(0, at + 1), scene, ...song.scenes.slice(at + 1)] };
};

/**
 * A new, empty scene after the edited one, and make it the edited one: every lane keeps the pattern
 * it has now, and every lane is muted. You build it up by un-muting.
 */
export function newScene(song: Song): Song {
  const scene: Scene = { id: newId('sc'), name: sceneName(song), cells: Object.fromEntries(song.lanes.map((l) => [l.id, { patternId: l.currentPatternId, muted: true }])) };
  return selectScene(insertAfter(song, song.currentSceneId, scene), scene.id);
}

/** A new scene after the one it copies, with all its cells, and make it the edited one. */
export function copyScene(song: Song, sceneId: Id): Song {
  const source = song.scenes.find((s) => s.id === sceneId);
  if (!source) return song;
  const copy: Scene = { id: newId('sc'), name: sceneName(song), cells: allCells(song, source) };
  return selectScene(insertAfter(song, sceneId, copy), copy.id);
}

export const MAX_SCENE_NAME = 24;

export function renameScene(song: Song, sceneId: Id, name: string): Song {
  const trimmed = name.trim().slice(0, MAX_SCENE_NAME);
  if (!trimmed) return song;
  return { ...song, scenes: song.scenes.map((s) => (s.id === sceneId && s.name !== trimmed ? { ...s, name: trimmed } : s)) };
}

/** The last one can't go. Its blocks leave the song too. */
export function removeScene(song: Song, sceneId: Id): Song {
  const at = song.scenes.findIndex((s) => s.id === sceneId);
  if (at < 0 || song.scenes.length === 1) return song;
  const next = sceneId === song.currentSceneId ? selectScene(song, (song.scenes[at + 1] ?? song.scenes[at - 1])!.id) : song;
  const arrangement = next.arrangement.filter((x) => x.sceneId !== sceneId);
  return { ...next, scenes: next.scenes.filter((s) => s.id !== sceneId), arrangement, playMode: arrangement.length === 0 ? 'scene' : next.playMode };
}

/** A lane joins the song: it plays in the edited scene, and is muted in the others. */
export function addLaneTo(song: Song, lane: Lane): Song {
  const withLane: Song = {
    ...song,
    lanes: [...song.lanes, lane],
    scenes: song.scenes.map((s) => ({ ...s, cells: { ...s.cells, [lane.id]: { patternId: lane.currentPatternId, muted: s.id !== song.currentSceneId } } })),
  };
  return project(withLane);
}

/** A lane leaves the song, with its cells. */
export function removeLaneFrom(song: Song, laneId: Id): Song {
  return {
    ...song,
    lanes: song.lanes.filter((l) => l.id !== laneId),
    scenes: song.scenes.map((s) => {
      const { [laneId]: _gone, ...cells } = s.cells;
      return { ...s, cells };
    }),
  };
}

/** The lowest number no pattern of the lane has yet. */
export function patternName(lane: Lane): string {
  const taken = new Set(lane.patterns.map((p) => p.name));
  let n = 1;
  while (taken.has(String(n))) n++;
  return String(n);
}

const withLane = (song: Song, lane: Lane): Song => ({ ...song, lanes: song.lanes.map((l) => (l.id === lane.id ? lane : l)) });

/** Put a pattern after the lane's current one and play it in the edited scene. */
export function addPattern(song: Song, laneId: Id, content: Omit<Pattern, 'id' | 'name'>): Song {
  const lane = song.lanes.find((l) => l.id === laneId);
  if (!lane) return song;
  const pattern: Pattern = { ...content, id: newId('p'), name: patternName(lane) };
  const at = lane.patterns.findIndex((p) => p.id === lane.currentPatternId);
  const patterns = [...lane.patterns.slice(0, at + 1), pattern, ...lane.patterns.slice(at + 1)];
  return setCell(withLane(song, { ...lane, patterns }), song.currentSceneId, laneId, { patternId: pattern.id });
}

/**
 * Clone the current pattern (D10). `content` is what the clone starts as, when it isn't a plain copy:
 * keeping an idea on a clone.
 */
export function clonePattern(song: Song, laneId: Id, content?: Pattern): Song {
  const lane = song.lanes.find((l) => l.id === laneId);
  if (!lane) return song;
  const { id: _id, name: _name, ...rest } = content ?? currentPattern(lane);
  return addPattern(song, laneId, rest);
}

/** The last one can't go. Scenes that played it get the previous pattern, and mute the lane. */
export function removePattern(song: Song, laneId: Id, patternId: Id): Song {
  const lane = song.lanes.find((l) => l.id === laneId);
  const at = lane ? lane.patterns.findIndex((p) => p.id === patternId) : -1;
  if (!lane || at < 0 || lane.patterns.length === 1) return song;
  const patterns = lane.patterns.filter((p) => p.id !== patternId);
  const fallback = (patterns[at - 1] ?? patterns[0]!).id;
  const scenes = song.scenes.map((s) => {
    const cell = s.cells[laneId];
    if (cell?.patternId !== patternId) return s;
    return { ...s, cells: { ...s.cells, [laneId]: { patternId: fallback, muted: true } } };
  });
  // The lane's projection is rewritten from the scenes by `project`, so it can't point at the removed pattern.
  return project({ ...song, scenes, lanes: song.lanes.map((l) => (l.id === laneId ? { ...l, patterns, currentPatternId: l.currentPatternId === patternId ? fallback : l.currentPatternId } : l)) });
}

/** The scenes that play a pattern, by name. */
export function scenesPlaying(song: Song, lane: Lane, patternId: Id): string[] {
  return song.scenes.filter((s) => cellOf(s, lane).patternId === patternId).map((s) => s.name);
}
