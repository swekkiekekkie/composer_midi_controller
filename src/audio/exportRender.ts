/**
 * Rendering a song to samples, ahead of any file format (Phase 3 of the audio export): the same notes
 * and the same sound chain as live playback, through an OfflineAudioContext.
 *
 *   timelineFor -> exportEvents -> prepareAll (every recording made first) -> offlineRig ->
 *   scheduleEvents -> startRendering -> trim the silence after the tail -> measure the peak
 *
 * Where OfflineAudioContext.suspend exists (Chromium, Safari) the render is cut into 8 s windows: the
 * notes of a window are scheduled when the render reaches it, which gives a real progress and a cancel
 * that stops the render. Firefox has no `suspend`: everything is scheduled up front and rendered in one
 * go, with no progress, and a cancel just drops the result. Both give the same samples (a test holds
 * them equal). A lane stem (scope `lane`) bypasses the master's compressor and limiter (see master.ts).
 * Last come the options that change the samples: the loop-ready fold and normalizing (engine/export/finish.ts).
 */

import { exportEvents, tailSeconds, timelineFor, type ExportScope } from '../engine/export/arrangement';
import { boundaries, splitByStart } from '../engine/export/chunks';
import { foldTail, normalize, NORMALIZE_DB } from '../engine/export/finish';
import { clips, peakOf, trimmedLength } from '../engine/export/measure';
import { TICKS_PER_QUARTER } from '../engine/model/time';
import type { Song } from '../engine/model/types';
import { tailModel } from './exportTail';
import { prepareAll, samplesForNotes } from './render';
import { offlineRig } from './rig';
import { scheduleEvents } from './schedule';
import type { NoteEvent } from '../engine/playback/events';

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
  /** Largest absolute sample: 1 is full scale. After normalizing, if that was asked. */
  peak: number;
  /** The peak before normalizing (the same as `peak` when it wasn't). */
  peakBefore: number;
  clipped: boolean;
}

export interface RenderOptions {
  /** Fold the tail onto the start, so the file loops seamlessly (scene and lane scopes). The tail is then inside the body. */
  loopReady?: boolean;
  /** Bring the peak to -1 dBFS. */
  normalize?: boolean;
  /** Render in windows where the browser can pause an offline render (default on; off gives the one-go path anywhere). */
  chunked?: boolean;
}

/** Whether this browser can pause an offline render, which progress and a real cancel need (not Firefox). */
export const canChunk = (): boolean => typeof OfflineAudioContext !== 'undefined' && typeof OfflineAudioContext.prototype.suspend === 'function';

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

/**
 * Render the notes to a buffer. With `suspend`, in windows: a note is scheduled by the window it STARTS
 * in (the first before rendering starts, each later one while the render is paused at its start).
 */
async function renderNotes(
  rig: ReturnType<typeof offlineRig>,
  events: NoteEvent[],
  lanes: Parameters<typeof scheduleEvents>[2],
  perTick: number,
  seconds: number,
  chunked: boolean,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<AudioBuffer> {
  const ctx = rig.ctx as OfflineAudioContext;
  const at = (tick: number) => tick * perTick;
  const bounds = chunked ? boundaries(seconds, SAMPLE_RATE) : [];
  const windows = splitByStart(events, (e) => at(e.tick), bounds);
  scheduleEvents(rig, windows[0]!, lanes, at, perTick);
  if (bounds.length === 0) return ctx.startRendering();

  let stop!: () => void;
  const cancelled = new Promise<never>((_, reject) => {
    stop = () => reject(new ExportCancelled());
  });
  signal?.addEventListener('abort', stop, { once: true });
  bounds.forEach((t, k) => {
    ctx
      .suspend(t)
      .then(() => {
        if (signal?.aborted) return; // never resumed: the render stops here and the context is dropped
        onProgress(t / seconds);
        scheduleEvents(rig, windows[k + 1]!, lanes, at, perTick);
        return ctx.resume();
      })
      .catch(() => {});
  });
  return Promise.race([ctx.startRendering(), cancelled]);
}

export async function renderExport(
  song: Song,
  scope: ExportScope,
  onPhase?: (phase: Phase, done: number, total: number) => void,
  signal?: AbortSignal,
  options: RenderOptions = {},
): Promise<Rendered> {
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
  const chunked = (options.chunked ?? true) && canChunk();
  const buffer = await renderNotes(rig, events, lanes, perTick, body + tail, chunked, (f) => onPhase?.('rendering', f, 1), signal);
  check();

  const raw = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  const bodySamples = Math.round(body * SAMPLE_RATE);
  const keep = trimmedLength(raw, SAMPLE_RATE, bodySamples);
  let channels: Float32Array[] = raw.map((c) => c.slice(0, keep));
  let keptTail = Math.max(0, keep / SAMPLE_RATE - body);
  if (options.loopReady && scope.kind !== 'song') {
    channels = foldTail(channels, bodySamples);
    keptTail = 0;
  }
  const peakBefore = peakOf(channels);
  if (options.normalize) channels = normalize(channels, NORMALIZE_DB);
  const peak = options.normalize ? peakOf(channels) : peakBefore;
  return { channels, rate: SAMPLE_RATE, bodySeconds: body, tailSeconds: keptTail, peak, peakBefore, clipped: clips(peak) };
}
