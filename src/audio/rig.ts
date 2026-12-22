/**
 * The audio chain as an object: one context, its master, its lane buses and its shared reverb and echo.
 * Playing live and rendering a song to a file build the same chain from the same code (buses.ts,
 * voice.ts); only the context and a few flags differ, so what you export sounds like what you play.
 *
 * - `liveRig()` is the browser's real output. Browsers only allow audio after a user gesture, so it is
 *   made on first use, which is pressing play.
 * - `offlineRig()` renders to a buffer. Nothing runs on a wall clock there, parameters are set outright
 *   rather than smoothed (a context that hasn't started has no "now"), and the random noise is seeded,
 *   so the same song renders to the same samples.
 *
 * The master is master.ts: a gain, a compressor and a limiter, so several lanes together don't clip.
 */

import type { Id } from '../engine/model/types';
import { setEchoTempo } from './buses';
import { buildMaster, type Master } from './master';
import { seedNoise } from './sounds';

export interface LaneBus {
  input: GainNode;
  filter: BiquadFilterNode;
  shelf: BiquadFilterNode;
  drive: WaveShaperNode;
  /** The lane's volume (mix.ts). Before `out`, so the reverb and echo sends follow it. */
  fader: GainNode;
  out: GainNode;
  reverbSend: GainNode;
  delaySend: GainNode;
  /** Tremolo: a slow wave moving the lane's level (only on families that have it). */
  tremoloDepth: GainNode;
  /** What the sound controls were last set to, so unchanged settings cost nothing. */
  key: string;
  /** The fader position it was last set to. */
  volume: number | null;
}

export interface SharedEffects {
  reverb: ConvolverNode;
  delay: DelayNode;
  feedback: GainNode;
}

export interface AudioRig {
  ctx: BaseAudioContext;
  master: Master;
  buses: Map<Id, LaneBus>;
  /** The reverb and echo every lane sends to, made when a lane first plays. */
  fx: SharedEffects | null;
  /** The song's tempo, for the echo's time. */
  tempo: number;
  /**
   * True only for the live output: the wall clock exists (so cleanups can be timed with setTimeout, and
   * a recording that isn't ready yet can be covered by playing the patch live) and parameters move
   * smoothly. False for a render, which has neither.
   */
  realtime: boolean;
  /** Math.random live; seeded in a render. */
  rng: () => number;
}

export function createRig(ctx: BaseAudioContext, options: { realtime: boolean; rng?: () => number; tempo?: number; destination?: AudioNode; bypassMaster?: boolean }): AudioRig {
  const rng = options.rng ?? Math.random;
  if (options.rng) seedNoise(ctx, rng);
  return { ctx, master: buildMaster(ctx, options.destination, options.bypassMaster), buses: new Map(), fx: null, tempo: options.tempo ?? 120, realtime: options.realtime, rng };
}

let live: AudioRig | null = null;
/** The echo follows the tempo from before the output exists, as it always did. */
let liveTempo = 120;

/** The browser's own output, made (and woken up if it is suspended) on first use. */
export function liveRig(): AudioRig {
  if (!live) live = createRig(new AudioContext({ latencyHint: 'interactive' }), { realtime: true, tempo: liveTempo });
  const ctx = live.ctx as AudioContext;
  if (ctx.state === 'suspended') void ctx.resume();
  return live;
}

/** The live output if it has been made, without making it: for what mustn't start audio (a fader moving). */
export function existingLiveRig(): AudioRig | null {
  return live;
}

export function liveContext(): AudioContext {
  return liveRig().ctx as AudioContext;
}

/** Tell the live echo the tempo; it is used when the output is made if that hasn't happened yet. */
export function setLiveEchoTempo(bpm: number): void {
  liveTempo = bpm;
  if (live) setEchoTempo(live, bpm);
}

/** A small seeded random generator (mulberry32): the same seed gives the same sequence everywhere. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const EXPORT_SEED = 0x6d63;

/** A rig that renders `seconds` of stereo to a buffer. `bypassMaster`: only the master's gain, no compressor or limiter (lane stems). */
export function offlineRig(seconds: number, rate = 44100, tempo = 120, seed = EXPORT_SEED, options: { bypassMaster?: boolean } = {}): AudioRig {
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate);
  return createRig(ctx, { realtime: false, rng: seededRandom(seed), tempo, bypassMaster: options.bypassMaster });
}
