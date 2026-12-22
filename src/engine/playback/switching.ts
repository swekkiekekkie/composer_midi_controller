/**
 * Which patterns you hear right now (FR-P3). Choosing another pattern or scene while it plays takes
 * effect at the end of the loop, as on the OP-XY:
 *
 * - **A pattern** comes in where the one that's sounding ends. It stays in step with the other lanes,
 *   so a longer pattern may come in partway.
 * - **A scene** comes in when the longest sounding pattern ends, all lanes at once, and starts at its
 *   beginning.
 *
 * - **A pattern you've just made** comes in at once. A clone is still the same notes then, and you want
 *   to hear what you change in it.
 *
 * Edits to a pattern that's sounding are heard straight away, as always. So is muting a lane or
 * un-muting it (a lane is muted per scene, D77, but that is a listening switch: it doesn't wait for
 * the loop to end, and it reads the cell of the scene that is *sounding*).
 */

import { cycleOfPlaying, sceneCycleTicks } from '../model/arrangement';
import { cellOf } from '../model/scenes';
import { currentPattern, patternTicks, type Id, type Song } from '../model/types';
import type { Tick } from '../model/time';

export interface Sounding {
  sceneId: Id;
  /** The pattern each lane is sounding. */
  lanes: Record<Id, Id>;
  /** The absolute tick where the sounding scene began. Loops count from here. */
  origin: number;
  /** The patterns there were, to tell which are new. */
  known: Id[];
}

export interface Part {
  /** The song with the sounding patterns in place. */
  song: Song;
  origin: number;
  from: number;
  to: number;
}

const allPatterns = (song: Song) => song.lanes.flatMap((l) => l.patterns.map((p) => p.id));
/** The patterns a scene plays. */
const chosen = (song: Song, sceneId: Id): Sounding['lanes'] => {
  const scene = song.scenes.find((s) => s.id === sceneId);
  return Object.fromEntries(song.lanes.map((l) => [l.id, scene ? cellOf(scene, l).patternId : l.currentPatternId]));
};

export function startSounding(song: Song, origin = 0): Sounding {
  return { sceneId: song.currentSceneId, lanes: chosen(song, song.currentSceneId), origin, known: allPatterns(song) };
}

/**
 * The song as it sounds: today's notes, in the patterns that are sounding, with the lanes muted as
 * the sounding scene says. Its `currentSceneId` is the sounding scene.
 */
export function soundingSong(song: Song, sounding: Sounding): Song {
  const scene = song.scenes.find((s) => s.id === sounding.sceneId);
  return {
    ...song,
    currentSceneId: scene ? scene.id : song.currentSceneId,
    lanes: song.lanes.map((l) => {
      const id = sounding.lanes[l.id];
      const muted = scene ? cellOf(scene, l).muted : l.muted;
      const patternId = id !== undefined && l.patterns.some((p) => p.id === id) ? id : l.currentPatternId; // new lane, or its pattern is gone
      return patternId === l.currentPatternId && muted === l.muted ? l : { ...l, currentPatternId: patternId, muted };
    }),
  };
}

/** The lanes that will change pattern at the end of a loop. */
export function waitingLanes(song: Song, sounding: Sounding): Id[] {
  const want = chosen(song, song.currentSceneId);
  return song.lanes.filter((l) => sounding.lanes[l.id] !== undefined && sounding.lanes[l.id] !== want[l.id]).map((l) => l.id);
}

/** The longest pattern you can hear; with nothing to hear, the longest there is. A thin wrapper of `sceneCycleTicks`. */
export function cycleOf(song: Song, sceneId: Id = song.currentSceneId): Tick {
  return sceneCycleTicks(song, sceneId);
}

/** The same, for a song whose lanes already say what sounds (a `soundingSong`). */
const cycleOfLanes = (song: Song): Tick => cycleOfPlaying(song.lanes.map((l) => ({ pattern: currentPattern(l), muted: l.muted })));

/** Cut the window [from, to) where something changes, and say what sounds after it. */
export function partsOf(song: Song, before: Sounding, from: number, to: number): { parts: Part[]; sounding: Sounding } {
  const want = chosen(song, song.currentSceneId);
  const isNew = (id: Id) => !before.known.includes(id);
  // New lanes and new patterns join at once, and lanes or patterns that are gone stop counting.
  let sounding: Sounding = {
    ...before,
    known: allPatterns(song),
    lanes: Object.fromEntries(
      song.lanes.map((l) => {
        const id = before.lanes[l.id];
        return [l.id, id === undefined || isNew(want[l.id]!) || !l.patterns.some((p) => p.id === id) ? want[l.id]! : id];
      }),
    ),
  };
  const parts: Part[] = [];
  let at = from;
  while (at < to) {
    const now = soundingSong(song, sounding);
    const nextEnd = (length: number) => sounding.origin + Math.ceil((at - sounding.origin) / length) * length;
    let change = Infinity;
    let next = sounding;
    if (sounding.sceneId !== song.currentSceneId) {
      change = nextEnd(cycleOfLanes(now));
      next = startSounding(song, change);
    } else {
      const waiting = waitingLanes(song, sounding).map((id) => {
        const lane = now.lanes.find((l) => l.id === id)!;
        return { id, end: nextEnd(patternTicks(currentPattern(lane))) };
      });
      change = Math.min(...waiting.map((w) => w.end));
      const due = Object.fromEntries(waiting.filter((w) => w.end === change).map((w) => [w.id, want[w.id]!]));
      next = { ...sounding, lanes: { ...sounding.lanes, ...due } };
    }
    const end = Math.min(to, change);
    if (end > at) parts.push({ song: now, origin: sounding.origin, from: at, to: end });
    at = end;
    if (change < to) sounding = next;
  }
  return { parts, sounding };
}
