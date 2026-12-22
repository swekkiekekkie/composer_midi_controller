/**
 * What an audio export plays, as a static walk of the song (pure, no browser). Built on the helpers
 * song mode already has (model/arrangement.ts: `timeline`, `sceneCycleTicks`, `isolateLane`), so a
 * file and the live player agree on order and lengths; a test holds the events of the two equal.
 *
 * - **Song**: the arrangement, a block after another (or the edited scene once when there is none).
 * - **Scene**: one scene, `loops` whole passes.
 * - **Lane**: one lane of a scene heard alone, as long as the whole scene so stems from the same scene
 *   line up in a DAW. The other lanes are muted, but the length is worked out from the scene as it
 *   is, never from the muted copy (reconciliation C1).
 */

import { isolateLane, sceneCycleTicks, timeline } from '../model/arrangement';
import { selectScene } from '../model/scenes';
import type { Tick } from '../model/time';
import { settingsOf } from '../sound/families';
import { eventsInWindow, type NoteEvent } from '../playback/events';
import type { Id, Song } from '../model/types';

export type ExportScope =
  | { kind: 'song' }
  | { kind: 'scene'; sceneId: Id; loops: number }
  | { kind: 'lane'; sceneId: Id; laneId: Id; loops: number };

/** One scene as it sounds, for a stretch of the file. */
export interface Segment {
  /** The song with this scene's patterns in place and its lanes muted (or isolated). */
  song: Song;
  sceneId: Id;
  /** Where it starts in the file, in ticks. */
  origin: Tick;
  ticks: Tick;
  /** One pass of the scene: frozen from the scene before any lane was isolated. */
  cycle: Tick;
}

export interface ExportTimeline {
  segments: Segment[];
  totalTicks: Tick;
}

export const MAX_LOOPS = 64;
const loopsOf = (n: number) => (Number.isFinite(n) ? Math.min(MAX_LOOPS, Math.max(1, Math.round(n))) : 1);

export function timelineFor(song: Song, scope: ExportScope): ExportTimeline {
  if (scope.kind === 'song') {
    const segments = timeline(song).map((e) => ({ song: selectScene(song, e.sceneId), sceneId: e.sceneId, origin: e.start, ticks: e.ticks, cycle: e.cycle }));
    return { segments, totalTicks: segments.reduce((sum, s) => sum + s.ticks, 0) };
  }
  const cycle = sceneCycleTicks(song, scope.sceneId);
  const heard = scope.kind === 'lane' ? isolateLane(song, scope.sceneId, scope.laneId) : song;
  const ticks = loopsOf(scope.loops) * cycle;
  return { segments: [{ song: selectScene(heard, scope.sceneId), sceneId: scope.sceneId, origin: 0, ticks, cycle }], totalTicks: ticks };
}

/** Every note of the file, in ticks from its start (`eventsInWindow`, the function live playback uses). */
export function exportEvents(t: ExportTimeline): NoteEvent[] {
  return t.segments.flatMap((s) => eventsInWindow(s.song, 0, s.ticks, s.cycle).map((e) => ({ ...e, tick: e.tick + s.origin })));
}

// ---- The tail ---------------------------------------------------------------------------

/** What the sound chain does after the last note, which only the audio side knows (audio/exportTail.ts). */
export interface TailModel {
  /** How long the reverb rings, in seconds. */
  reverbSeconds: number;
  /** How much of each echo repeat comes back (0-1). */
  echoFeedback: number;
  /** The echo's delay at a tempo, in seconds. */
  echoSeconds: (bpm: number) => number;
  /** How long a lane's note keeps sounding after it ends, in seconds. */
  ringOf: (lane: Song['lanes'][number]) => number;
}

/** No tail is ever longer than this. */
export const MAX_TAIL_SECONDS = 12;
/** An echo repeat is not worth waiting for once it is this quiet (-60 dB). */
const ECHO_FLOOR = 0.001;

/**
 * How long to keep rendering after the song's last tick: the longest a note rings, plus the reverb or
 * the echo of the lanes that have any, so a dry drum loop isn't followed by seconds of silence. Only
 * lanes that play a note count.
 */
export function tailSeconds(song: Song, events: readonly NoteEvent[], model: TailModel): number {
  const used = new Set(events.map((e) => e.laneId));
  let ring = 0;
  let wash = 0;
  for (const lane of song.lanes) {
    if (!used.has(lane.id)) continue;
    ring = Math.max(ring, model.ringOf(lane));
    const { space = 0, echo = 0 } = settingsOf(lane.sound, lane.soundSettings); // as the lane's bus reads them: with the family's defaults
    if (space > 0) wash = Math.max(wash, model.reverbSeconds);
    if (echo > 0) {
      const repeats = Math.ceil(Math.log(ECHO_FLOOR) / Math.log(model.echoFeedback));
      wash = Math.max(wash, model.echoSeconds(song.tempo) * repeats);
    }
  }
  return used.size === 0 ? 0 : Math.min(MAX_TAIL_SECONDS, ring + wash);
}
