/**
 * Measuring the browser's limits for sounds (P10, 11-browser-sound-research.md, "what to measure
 * first"). Run it in the browser's console with `await soundBenchmark()`; it plays nothing aloud.
 *
 * 1. How long rendering takes: every family at every root a lane might use.
 * 2. How many voices fit: N notes at once, live patches against recordings, rendered offline for a few
 *    seconds. "Speed" is how many times faster than real time that went; below 1 it would crackle.
 *    Offline rendering is a stand-in for the audio thread, not the same: treat the numbers as a guide.
 */

import { REGISTERS } from '../engine/model/registers';
import { FAMILIES } from '../engine/sound/families';
import { buildDrum, buildTone, TONES } from './sounds';
import { prepare, renderedSoFar, rootOf, whenRendered } from './render';
import { patchOf } from './patches';
import { DRUM_ROWS } from '../engine/lenses/drums';

const SECONDS = 4;
const RATE = 44100;

async function speed(voices: number, kind: 'live' | 'recording', recording?: AudioBuffer): Promise<number> {
  const ctx = new OfflineAudioContext(2, SECONDS * RATE, RATE);
  for (let i = 0; i < voices; i++) {
    const at = (i % 16) * 0.05;
    if (kind === 'live') buildTone(ctx, ctx.destination, TONES.stab, 48 + (i % 24), at, SECONDS - 0.5, 90);
    else {
      const source = ctx.createBufferSource();
      source.buffer = recording!;
      source.playbackRate.value = 2 ** ((i % 3) / 12);
      const gain = ctx.createGain();
      gain.gain.value = 0.05;
      source.connect(gain).connect(ctx.destination);
      source.start(at);
    }
  }
  const started = performance.now();
  await ctx.startRendering();
  return SECONDS / ((performance.now() - started) / 1000);
}

export interface BenchmarkResult {
  renderMs: number;
  recordings: number;
  voices: { voices: number; live: number; recording: number }[];
}

export async function soundBenchmark(): Promise<BenchmarkResult> {
  const before = renderedSoFar();
  const started = performance.now();
  for (const f of FAMILIES) {
    const fn = f.roles[0]!;
    const { low, high } = REGISTERS[fn];
    const pitches = patchOf(f.id).drum ? DRUM_ROWS.map((r) => r.pitch) : Array.from({ length: high - low + 1 }, (_, i) => rootOf(low + i));
    prepare(f.id, undefined, pitches);
  }
  await whenRendered();
  const renderMs = Math.round(performance.now() - started);

  const ctx = new OfflineAudioContext(1, 2 * RATE, RATE);
  buildDrum(ctx, ctx.destination, 38, 0, 100);
  buildTone(ctx, ctx.destination, TONES.stab, 60, 0, 1.5, 100);
  const sample = await ctx.startRendering();

  const voices = [];
  for (const n of [16, 64, 150, 300, 600]) {
    voices.push({ voices: n, live: Number((await speed(n, 'live')).toFixed(1)), recording: Number((await speed(n, 'recording', sample)).toFixed(1)) });
  }
  const result = { renderMs, recordings: renderedSoFar() - before, voices };
  console.table(voices);
  console.info(`Rendered ${result.recordings} recordings in ${renderMs} ms.`);
  return result;
}

// Available in the console, for measuring on your own machine.
(globalThis as unknown as { soundBenchmark: typeof soundBenchmark }).soundBenchmark = soundBenchmark;
