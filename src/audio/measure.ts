/**
 * How loud each family is (lane-volume design, section 15): every family plays the same short
 * phrase for its role through its patch, in an OfflineAudioContext, and the result is measured.
 * Used by the loudness checks in e2e/levels.spec.ts, which produce and guard the default volumes
 * (engine/sound/volumeDefaults.ts). A dev tool like benchmark.ts: nothing in the app calls it.
 *
 * "Loudness" here is the RMS of the whole phrase after a rough K-weighting (a high-pass that stops
 * sub bass counting for more than it is heard, and a small boost above 1.5 kHz). It is a guide
 * for balancing, not a standard measurement.
 */

import { FAMILIES, settingsOf, type Family } from '../engine/sound/families';
import type { LaneFunction } from '../engine/model/types';
import { patchOf } from './patches';

export const RATE = 44100;
export const SECONDS = 4;
/** The velocity the recordings are made at (render.ts RENDER_VELOCITY), so this is what a note at 100 gives. */
const VELOCITY = 100;

interface Hit {
  pitch: number;
  at: number;
  length: number;
}

/** The same phrase for every family of a role: four beats' worth at 120 BPM, twice. */
export function phrase(role: LaneFunction): Hit[] {
  const hits: Hit[] = [];
  for (let bar = 0; bar < 2; bar++) {
    const t = bar * 2;
    if (role === 'chords') for (let b = 0; b < 4; b++) for (const pitch of [48, 52, 55, 59]) hits.push({ pitch, at: t + b * 0.5, length: 0.45 });
    else if (role === 'bass') for (let i = 0; i < 8; i++) hits.push({ pitch: [36, 36, 43, 36][i % 4]!, at: t + i * 0.25, length: 0.22 });
    else if (role === 'lead') for (let i = 0; i < 8; i++) hits.push({ pitch: [72, 75, 79, 77][i % 4]!, at: t + i * 0.25, length: 0.22 });
    else {
      for (let b = 0; b < 4; b++) hits.push({ pitch: 36, at: t + b * 0.5, length: 0.1 });
      for (const b of [1, 3]) hits.push({ pitch: 38, at: t + b * 0.5, length: 0.1 });
      for (let i = 0; i < 8; i++) hits.push({ pitch: 42, at: t + i * 0.25 + 0.125, length: 0.1 });
    }
  }
  return hits;
}

export interface Level {
  role: LaneFunction;
  /** Weighted RMS of the phrase, dBFS. */
  rmsDb: number;
  /** Highest sample, dBFS. */
  peakDb: number;
}

export const db = (x: number) => (x > 0 ? 20 * Math.log10(x) : -Infinity);

export function rmsAndPeak(data: Float32Array): { rms: number; peak: number } {
  let sum = 0;
  let peak = 0;
  for (const x of data) {
    sum += x * x;
    peak = Math.max(peak, Math.abs(x));
  }
  return { rms: Math.sqrt(sum / data.length), peak };
}

/** The family's phrase through its patch at its default settings: weighted RMS, and peak. */
export async function measureFamily(f: Family): Promise<Level> {
  const role = f.roles[0]!;
  const patch = patchOf(f.id);
  const settings = settingsOf(f.id, undefined);
  const render = async (weighted: boolean) => {
    const ctx = new OfflineAudioContext(1, SECONDS * RATE, RATE);
    let out: AudioNode = ctx.destination;
    if (weighted) {
      const high = ctx.createBiquadFilter();
      high.type = 'highpass';
      high.frequency.value = 60;
      const shelf = ctx.createBiquadFilter();
      shelf.type = 'highshelf';
      shelf.frequency.value = 1500;
      shelf.gain.value = 4;
      high.connect(shelf).connect(ctx.destination);
      out = high;
    }
    for (const hit of phrase(role)) patch.build(ctx, out, hit.pitch, hit.at, hit.length, VELOCITY, settings);
    return (await ctx.startRendering()).getChannelData(0);
  };
  return { role, rmsDb: db(rmsAndPeak(await render(true)).rms), peakDb: db(rmsAndPeak(await render(false)).peak) };
}

export async function measureFamilies(): Promise<Record<string, Level>> {
  const levels: Record<string, Level> = {};
  for (const f of FAMILIES) levels[f.id] = await measureFamily(f);
  return levels;
}
