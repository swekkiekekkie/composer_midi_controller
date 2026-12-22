/**
 * Rendering a song to samples, ahead of any file format (Phase 3 of the audio export): the same notes
 * and the same sound chain as live playback, through an OfflineAudioContext.
 *
 *   timelineFor -> exportEvents -> prepareAll (every recording made first) -> offlineRig ->
 *   scheduleEvents -> startRendering -> trim the silence after the tail -> measure the peak
 *
 * Everything is scheduled up front and rendered in one go: Firefox has no OfflineAudioContext.suspend,
 * so there is no real progress while it renders and no way to stop it; a cancel just drops the result.
 * A lane stem (scope `lane`) bypasses the master's compressor and limiter (see master.ts).
 */

import { exportEvents, tailSeconds, timelineFor, type ExportScope } from '../engine/export/arrangement';
import { clips, peakOf, trimmedLength } from '../engine/export/measure';
import { TICKS_PER_QUARTER } from '../engine/model/time';
import type { Song } from '../engine/model/types';
import { tailModel } from './exportTail';
import { prepareAll, samplesForNotes } from './render';
import { offlineRig } from './rig';
import { scheduleEvents } from './schedule';

export const SAMPLE_RATE = 44100;
/** A file longer than this isn't offered: the render alone holds 352 KB per second in memory. */
export const MAX_EXPORT_SECONDS = 15 * 60;
/** From here the dialog warns that it will take a while and a lot of memory. */
export const LONG_EXPORT_SECONDS = 8 * 60;

export type Phase = 'preparing' | 'rendering';

export interface Rendered {
  /** The samples, one array per channel (stereo), cut after the last sound. */
  channels: Float32Array[];
  rate: number;
  /** The song itself, without the tail. */
  bodySeconds: number;
  /** What was kept after it. */
  tailSeconds: number;
  /** Largest absolute sample: 1 is full scale. */
  peak: number;
  clipped: boolean;
}

/** The plan for a scope, without any audio: what the dialog shows before you press Export. */
export interface Plan {
  bodySeconds: number;
  /** The most the tail can be (it is trimmed to the real one after rendering). */
  tailSeconds: number;
  notes: number;
}

export const secondsPerTick = (song: Song): number => 60 / (song.tempo * TICKS_PER_QUARTER);

export function planFor(song: Song, scope: ExportScope): Plan {
  const timeline = timelineFor(song, scope);
  const events = exportEvents(timeline);
  return { bodySeconds: timeline.totalTicks * secondsPerTick(song), tailSeconds: tailSeconds(song, events, tailModel), notes: events.length };
}

export class ExportCancelled extends Error {
  constructor() {
    super('Export cancelled');
  }
}

export async function renderExport(song: Song, scope: ExportScope, onPhase?: (phase: Phase, done: number, total: number) => void, signal?: AbortSignal): Promise<Rendered> {
  const check = () => {
    if (signal?.aborted) throw new ExportCancelled();
  };
  const timeline = timelineFor(song, scope);
  const events = exportEvents(timeline);
  const lanes = new Map(song.lanes.map((l) => [l.id, l]));
  const perTick = secondsPerTick(song);
  const body = timeline.totalTicks * perTick;
  const tail = tailSeconds(song, events, tailModel);

  const uses = events.flatMap((e) => {
    const lane = lanes.get(e.laneId);
    return lane ? [{ lane, pitch: e.pitch, velocity: e.velocity }] : [];
  });
  await prepareAll(samplesForNotes(uses), (done, total) => {
    check();
    onPhase?.('preparing', done, total);
  });
  check();

  onPhase?.('rendering', 0, 1);
  const rig = offlineRig(body + tail, SAMPLE_RATE, song.tempo, undefined, { bypassMaster: scope.kind === 'lane' });
  scheduleEvents(rig, events, lanes, (tick) => tick * perTick, perTick);
  const buffer = await (rig.ctx as OfflineAudioContext).startRendering();
  check();

  const raw = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  const keep = trimmedLength(raw, SAMPLE_RATE, Math.round(body * SAMPLE_RATE));
  const channels = raw.map((c) => c.slice(0, keep));
  const peak = peakOf(channels);
  return { channels, rate: SAMPLE_RATE, bodySeconds: body, tailSeconds: Math.max(0, keep / SAMPLE_RATE - body), peak, clipped: clips(peak) };
}
