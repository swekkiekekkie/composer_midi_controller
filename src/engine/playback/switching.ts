/**
 * Which patterns you hear right now (FR-P3), and in song mode which scene (D77). Choosing another
 * pattern or scene while it plays takes effect at the end of the loop, as on the OP-XY:
 *
 * - **A pattern** comes in where the one that's sounding ends. It stays in step with the other lanes,
 *   so a longer pattern may come in partway.
 * - **A scene** (scene mode) comes in when the pass ends, all lanes at once, and starts at its beginning.
 * - **A pattern you've just made** comes in at once. A clone is still the same notes then, and you want
 *   to hear what you change in it.
 *
 * Edits to a pattern that's sounding are heard straight away, as always. So is muting a lane or
 * un-muting it (a lane is muted per scene, but that is a listening switch: it doesn't wait for the loop
 * to end, and it reads the cell of the scene that is *sounding*).
 *
 * **Passes.** Time is cut into passes of the sounding scene. A pass lasts one *cycle*, worked out once
 * when the pass begins and kept until it ends (reconciliation C1, O6): longer patterns, a lane
 * muted or a lane added take effect at the next pass, so one click never shifts a boundary under your ears.
 *
 * **Two modes.** In *scene* mode the edited scene loops, and a scene you pick comes in at the end of the
 * pass. In *song* mode the arrangement plays: each section is its scene for `repeats` passes, then the
 * next section; a click on the scene bar changes nothing you hear, and only a cue (a section you chose to
 * jump to) does. At the end the song wraps (loop) or `ended` says where it stopped. Switching modes while
 * playing applies at the end of the pass.
 */

import { cycleOfPlaying, sceneCycleTicks } from '../model/arrangement';
import { cellOf } from '../model/scenes';
import { currentPattern, patternTicks, type Id, type Section, type Song } from '../model/types';
import type { Tick } from '../model/time';

export type PlayMode = { kind: 'scene' } | { kind: 'song'; loop: boolean; /** A section to jump to when the current one ends. */ cue?: Id | null };

export interface Sounding {
  sceneId: Id;
  /** The pattern each lane is sounding. */
  lanes: Record<Id, Id>;
  /** The absolute tick where the sounding scene (scene mode) or section (song mode) began. */
  origin: number;
  /** The absolute tick where the current pass began. Loops count from here. */
  passStart: number;
  /** How long the current pass lasts: frozen when it began. */
  cycle: Tick;
  /** Which pass of the section this is, from 1. */
  pass: number;
  /** The patterns there were, to tell which are new. */
  known: Id[];
  /**
   * How long each of those patterns was, in bars, when the pass began. A pattern keeps this length until the
   * pass ends, so a length edit applies at the next cycle end and never moves a loop under your ears (D76,
   * reconciliation O6). A pattern that is not here (made since) counts at its current length.
   */
  lengths: Record<Id, number>;
  /** Song mode: the block that sounds. */
  section?: { id: Id; index: number };
  /** Song mode with Loop off: the tick where the song ends. Nothing sounds from there. */
  ended?: number;
}

export interface Part {
  /** The song with the sounding patterns in place and the lanes muted as the sounding scene says. */
  song: Song;
  /** Where the pass began: the window below is played relative to it, with `cycle`. */
  origin: number;
  cycle: Tick;
  from: number;
  to: number;
  sceneId: Id;
  /** Where the scene or section began, and which pass of it this is. */
  sectionOrigin: number;
  pass: number;
  sectionId: Id | null;
}

const allPatterns = (song: Song) => song.lanes.flatMap((l) => l.patterns.map((p) => p.id));

/** The patterns a scene plays. */
const chosen = (song: Song, sceneId: Id): Sounding['lanes'] => {
  const scene = song.scenes.find((s) => s.id === sceneId);
  return Object.fromEntries(song.lanes.map((l) => [l.id, scene ? cellOf(scene, l).patternId : l.currentPatternId]));
};

/**
 * The song as it sounds: today's notes, in the patterns that are sounding, with the lanes muted as
 * the sounding scene says. Its `currentSceneId` is the sounding scene.
 */
export function soundingSong(song: Song, sounding: Pick<Sounding, 'sceneId' | 'lanes'> & Partial<Pick<Sounding, 'lengths'>>): Song {
  const scene = song.scenes.find((s) => s.id === sounding.sceneId);
  return {
    ...song,
    currentSceneId: scene ? scene.id : song.currentSceneId,
    lanes: song.lanes.map((l) => {
      const id = sounding.lanes[l.id];
      const muted = scene ? cellOf(scene, l).muted : l.muted;
      const patternId = id !== undefined && l.patterns.some((p) => p.id === id) ? id : l.currentPatternId; // new lane, or its pattern is gone
      const frozen = sounding.lengths ? { ...l, patterns: l.patterns.map((p) => (sounding.lengths![p.id] === undefined || sounding.lengths![p.id] === p.lengthBars ? p : { ...p, lengthBars: sounding.lengths![p.id]! })) } : l;
      const same = frozen.patterns.every((p, i) => p === l.patterns[i]);
      return patternId === l.currentPatternId && muted === l.muted && same ? l : { ...frozen, currentPatternId: patternId, muted };
    }),
  };
}

/** The same, for a song whose lanes already say what sounds (a `soundingSong`): one pass of it. */
const cycleOfLanes = (song: Song): Tick => cycleOfPlaying(song.lanes.map((l) => ({ pattern: currentPattern(l), muted: l.muted })));

/** A pass of a scene beginning at `at`: its lanes from the scene's cells, its cycle worked out now. */
function beginPass(song: Song, base: Pick<Sounding, 'sceneId' | 'origin' | 'known' | 'section' | 'pass'>, at: number): Sounding {
  const lanes = chosen(song, base.sceneId);
  const lengths = Object.fromEntries(song.lanes.flatMap((l) => l.patterns.map((p) => [p.id, p.lengthBars] as const)));
  return { ...base, lanes, passStart: at, cycle: cycleOfLanes(soundingSong(song, { sceneId: base.sceneId, lanes })), known: allPatterns(song), lengths };
}

/** The edited scene from `origin` (scene mode). */
export function startSounding(song: Song, origin = 0): Sounding {
  return beginPass(song, { sceneId: song.currentSceneId, origin, known: [], pass: 1 }, origin);
}

/** The song from block `index` of the arrangement, from `origin` (song mode). */
export function startSong(song: Song, index: number, origin = 0): Sounding {
  const at = Math.min(song.arrangement.length - 1, Math.max(0, index));
  const section = song.arrangement[at];
  if (!section) return startSounding(song, origin);
  return beginPass(song, { sceneId: section.sceneId, origin, known: [], pass: 1, section: { id: section.id, index: at } }, origin);
}

/** The lanes that will change pattern at the end of a loop. */
export function waitingLanes(song: Song, sounding: Sounding, mode: PlayMode = { kind: 'scene' }): Id[] {
  const want = chosen(song, mode.kind === 'song' ? sounding.sceneId : song.currentSceneId);
  return song.lanes.filter((l) => sounding.lanes[l.id] !== undefined && sounding.lanes[l.id] !== want[l.id]).map((l) => l.id);
}

/** The longest pattern you can hear; with nothing to hear, the longest there is. A thin wrapper of `sceneCycleTicks`. */
export function cycleOf(song: Song, sceneId: Id = song.currentSceneId): Tick {
  return sceneCycleTicks(song, sceneId);
}

/**
 * Where a lane that waits on a pattern change changes: the end of its own pass, or the end of the cycle if that
 * comes first (every lane restarts there, so a 3-bar lane in a 4-bar cycle changes at bar 3 or at bar 4, whichever
 * you reach first, never at bar 6). All in absolute ticks. `origin` is where the cycle began and the lane's passes
 * count from it. `at` exactly on a boundary is that boundary.
 */
export function nextPassEnd(at: Tick, laneLength: Tick, cycle: Tick, origin: Tick): Tick {
  const since = Math.max(0, at - origin);
  return origin + Math.min(Math.ceil(since / laneLength) * laneLength, Math.ceil(since / cycle) * cycle);
}

/** The block after this one: by id, or at the same place if it was deleted meanwhile; or a cue. */
function nextSection(song: Song, sounding: Sounding, mode: Extract<PlayMode, { kind: 'song' }>): { section: Section; index: number } | null {
  const list = song.arrangement;
  const cued = mode.cue ? list.findIndex((s) => s.id === mode.cue) : -1;
  if (cued >= 0) return { section: list[cued]!, index: cued };
  const here = list.findIndex((s) => s.id === sounding.section!.id);
  const next = here >= 0 ? here + 1 : sounding.section!.index; // deleted: the one that took its place
  if (next < list.length) return { section: list[next]!, index: next };
  return mode.loop ? { section: list[0]!, index: 0 } : null;
}

/** What sounds after the pass that ends at `at`. */
function afterPass(song: Song, sounding: Sounding, at: number, mode: PlayMode): Sounding {
  if (mode.kind === 'scene') {
    // Another scene comes in; the same one goes round again.
    if (sounding.sceneId !== song.currentSceneId) return startSounding(song, at);
    const { section: _s, ended: _e, ...scene } = sounding;
    return beginPass(song, { ...scene, pass: sounding.pass + 1 }, at);
  }
  if (!sounding.section) {
    // From scene mode: the first block that shows the sounding scene, else the first.
    const first = song.arrangement.findIndex((s) => s.sceneId === sounding.sceneId);
    return startSong(song, Math.max(0, first), at);
  }
  const section = song.arrangement.find((s) => s.id === sounding.section!.id);
  if (section && sounding.pass < section.repeats) return beginPass(song, { ...sounding, pass: sounding.pass + 1 }, at);
  const next = nextSection(song, sounding, mode);
  if (!next) return { ...sounding, ended: at };
  return beginPass(song, { sceneId: next.section.sceneId, origin: at, known: [], pass: 1, section: { id: next.section.id, index: next.index } }, at);
}

/**
 * Cut the window [from, to) where something changes, and say what sounds after it. `mode` is what Play
 * does right now; it may change between calls.
 */
export function partsOf(song: Song, before: Sounding, from: number, to: number, mode: PlayMode = { kind: 'scene' }): { parts: Part[]; sounding: Sounding; cueTaken: boolean } {
  let songMode: PlayMode = mode.kind === 'song' && song.arrangement.length > 0 ? mode : { kind: 'scene' };
  // Scene mode has no blocks: going from song to scene mode the scene's own loop carries on.
  const { section: _section, ended: _ended, ...bare } = before;
  const start: Sounding = songMode.kind === 'song' ? before : bare;
  const wantOf = (s: Sounding) => chosen(song, songMode.kind === 'song' ? s.sceneId : song.currentSceneId);
  const want = wantOf(start);
  const isNew = (id: Id) => !start.known.includes(id);
  // New lanes and new patterns join at once, and lanes or patterns that are gone stop counting.
  let sounding: Sounding = {
    ...start,
    known: allPatterns(song),
    lanes: Object.fromEntries(
      song.lanes.map((l) => {
        const id = start.lanes[l.id];
        return [l.id, id === undefined || isNew(want[l.id]!) || !l.patterns.some((p) => p.id === id) ? want[l.id]! : id];
      }),
    ),
  };
  const parts: Part[] = [];
  let cueTaken = false;
  let at = from;
  while (at < to) {
    if (sounding.ended !== undefined && at >= sounding.ended) break; // the song is over: nothing sounds
    const now = soundingSong(song, sounding);
    const passEnd = sounding.passStart + sounding.cycle;
    const waitFor = songMode.kind === 'song' || sounding.sceneId === song.currentSceneId; // a scene switch ignores lane changes
    const wanted = wantOf(sounding);
    const waiting = waitFor
      ? waitingLanes(song, sounding, songMode).map((id) => {
          const lane = now.lanes.find((l) => l.id === id)!;
          const length = patternTicks(currentPattern(lane));
          // Its own loop end, but never past the pass: every lane restarts there.
          return { id, end: Math.min(passEnd, nextPassEnd(at, length, sounding.cycle, sounding.passStart)) };
        })
      : [];
    const change = Math.min(passEnd, ...waiting.map((w) => w.end));
    let next = sounding;
    if (change === passEnd) {
      next = afterPass(song, { ...sounding, lanes: { ...sounding.lanes, ...Object.fromEntries(waiting.map((w) => [w.id, wanted[w.id]!])) } }, passEnd, songMode);
    } else {
      const due = Object.fromEntries(waiting.filter((w) => w.end === change).map((w) => [w.id, wanted[w.id]!]));
      next = { ...sounding, lanes: { ...sounding.lanes, ...due } };
    }
    const end = Math.min(to, change);
    if (end > at) parts.push({ song: now, origin: sounding.passStart, cycle: sounding.cycle, from: at, to: end, sceneId: sounding.sceneId, sectionOrigin: sounding.origin, pass: sounding.pass, sectionId: sounding.section?.id ?? null });
    at = Math.max(at, end); // after a stall the pass may have ended before the window: carry on from the window
    if (change < to) {
      sounding = next;
      if (songMode.kind === 'song' && songMode.cue && change === passEnd && next.section?.id === songMode.cue && next.pass === 1 && next.origin === passEnd) {
        cueTaken = true; // the jump was made: the cue is used up
        songMode = { ...songMode, cue: null };
      }
    }
  }
  return { parts, sounding, cueTaken };
}
