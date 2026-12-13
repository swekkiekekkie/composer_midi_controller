/**
 * Several patterns per lane, and scenes that say which of them play together (P4, FR-P1, FR-P2).
 *
 * Patterns are like save points: clone one, elaborate the clone, and the original stays as it was.
 * Nothing links them afterwards (D9).
 *
 * The lanes themselves say what the current scene plays: their current pattern, or that they rest.
 * So a scene's own list only counts while another scene is current, and is written when you leave it.
 * That way the two can't disagree.
 */

import { newId } from './ids';
import { currentPattern, type Id, type Lane, type Pattern, type Scene, type Song } from './types';

/** The pattern a lane plays in a scene, or null when it rests there. */
export function sceneCell(song: Song, scene: Scene, lane: Lane): Id | null {
  if (scene.id === song.currentSceneId) return lane.resting ? null : lane.currentPatternId;
  const id = scene.patterns[lane.id];
  return id && lane.patterns.some((p) => p.id === id) ? id : null;
}

const allCells = (song: Song, scene: Scene): Scene['patterns'] => Object.fromEntries(song.lanes.map((l) => [l.id, sceneCell(song, scene, l)]));

/** Let a lane play a pattern in the current scene, or rest (null). It keeps its last pattern to edit. */
export function playPattern(lane: Lane, patternId: Id | null): Lane {
  if (patternId === null) return lane.resting ? lane : { ...lane, resting: true };
  if (!lane.patterns.some((p) => p.id === patternId)) return lane;
  return lane.resting || lane.currentPatternId !== patternId ? { ...lane, currentPatternId: patternId, resting: false } : lane;
}

export function selectScene(song: Song, sceneId: Id): Song {
  const target = song.scenes.find((s) => s.id === sceneId);
  if (!target || sceneId === song.currentSceneId) return song;
  const scenes = song.scenes.map((s) => (s.id === song.currentSceneId ? { ...s, patterns: allCells(song, s) } : s));
  return { ...song, scenes, currentSceneId: sceneId, lanes: song.lanes.map((l) => playPattern(l, sceneCell(song, target, l))) };
}

export function setCell(song: Song, sceneId: Id, laneId: Id, patternId: Id | null): Song {
  if (sceneId === song.currentSceneId) return { ...song, lanes: song.lanes.map((l) => (l.id === laneId ? playPattern(l, patternId) : l)) };
  return { ...song, scenes: song.scenes.map((s) => (s.id === sceneId ? { ...s, patterns: { ...s.patterns, [laneId]: patternId } } : s)) };
}

/** "Scene 1", "Scene 2"…, never one that's taken. */
function sceneName(song: Song): string {
  const taken = new Set(song.scenes.map((s) => s.name));
  let n = song.scenes.length + 1;
  while (taken.has(`Scene ${n}`)) n++;
  return `Scene ${n}`;
}

/** A new scene after the one it copies, and make it the current one. Nothing changes in what plays. */
export function copyScene(song: Song, sceneId: Id): Song {
  const at = song.scenes.findIndex((s) => s.id === sceneId);
  if (at < 0) return song;
  const copy: Scene = { id: newId('sc'), name: sceneName(song), patterns: allCells(song, song.scenes[at]!) };
  return selectScene({ ...song, scenes: [...song.scenes.slice(0, at + 1), copy, ...song.scenes.slice(at + 1)] }, copy.id);
}

/** The last one can't go. */
export function removeScene(song: Song, sceneId: Id): Song {
  const at = song.scenes.findIndex((s) => s.id === sceneId);
  if (at < 0 || song.scenes.length === 1) return song;
  const next = sceneId === song.currentSceneId ? selectScene(song, (song.scenes[at + 1] ?? song.scenes[at - 1])!.id) : song;
  return { ...next, scenes: next.scenes.filter((s) => s.id !== sceneId) };
}

/** The lowest number no pattern of the lane has yet. */
export function patternName(lane: Lane): string {
  const taken = new Set(lane.patterns.map((p) => p.name));
  let n = 1;
  while (taken.has(String(n))) n++;
  return String(n);
}

/** Put a pattern after the current one and play it. */
export function addPattern(lane: Lane, content: Omit<Pattern, 'id' | 'name'>): Lane {
  const pattern: Pattern = { ...content, id: newId('p'), name: patternName(lane) };
  const at = lane.patterns.findIndex((p) => p.id === lane.currentPatternId);
  return playPattern({ ...lane, patterns: [...lane.patterns.slice(0, at + 1), pattern, ...lane.patterns.slice(at + 1)] }, pattern.id);
}

/**
 * Clone the current pattern (D10). `content` is what the clone starts as, when it isn't a plain copy:
 * keeping an idea on a clone.
 */
export function clonePattern(lane: Lane, content: Pattern = currentPattern(lane)): Lane {
  const { id: _id, name: _name, ...rest } = content;
  return addPattern(lane, rest);
}

/** The last one can't go. Scenes that played it let the lane rest. */
export function removePattern(lane: Lane, patternId: Id): Lane {
  const at = lane.patterns.findIndex((p) => p.id === patternId);
  if (at < 0 || lane.patterns.length === 1) return lane;
  const patterns = lane.patterns.filter((p) => p.id !== patternId);
  const currentPatternId = lane.currentPatternId === patternId ? (patterns[at - 1] ?? patterns[0]!).id : lane.currentPatternId;
  return { ...lane, patterns, currentPatternId };
}

/** The other scenes that play a pattern, by name. */
export function scenesPlaying(song: Song, lane: Lane, patternId: Id): string[] {
  return song.scenes.filter((s) => sceneCell(song, s, lane) === patternId).map((s) => s.name);
}
