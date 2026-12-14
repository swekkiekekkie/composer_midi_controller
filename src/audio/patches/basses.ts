/**
 * Patches for the families in engine/sound/catalog/basses.ts (M7, D68): Sub, Organ bass, FM bass,
 * Acid and Reese. Each is rendered ahead at its root and re-pitched (render.ts); long notes loop a
 * stretch of the held part (voice.ts), so whatever moves while a note is held (a reese's beating, its
 * filter sweep) is tuned to repeat exactly within that stretch, and everything else settles first.
 */

import { frequency, noise, type Voice } from '../sounds';
import type { Patch } from './types';

const RENDER_SECONDS = 4;
/** How long each rings after it's let go, as made. */
const RELEASE = { sub: 0.12, organBass: 0.08, fmBass: 0.12, acid: 0.06, reese: 0.15 };

/**
 * How long the stretch voice.ts loops is, for a note held `duration` at `pitch` when recorded: a whole
 * number of waves, about a second and a half. Anything that repeats a whole number of times in it
 * loops without a seam.
 */
export function loopSpan(pitch: number, duration: number): number {
  const period = 1 / frequency(pitch);
  const loopEnd = duration - 0.05;
  return Math.max(period, Math.round(Math.min(1.5, loopEnd / 2) / period) * period);
}

/** The amplitude envelope: in over `attack`, down to `sustain` (of `peak`), held, then let go. */
function envelope(ctx: BaseAudioContext, time: number, duration: number, peak: number, attack: number, sustain: number, decay: number, release: number): GainNode {
  const env = ctx.createGain();
  const a = Math.min(attack, duration / 2);
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(peak, time + a);
  if (sustain < 1) env.gain.setTargetAtTime(peak * sustain, time + a, decay);
  env.gain.setTargetAtTime(0, time + duration, release / 4);
  return env;
}

function voiceOf(ctx: BaseAudioContext, env: GainNode, sources: AudioScheduledSourceNode[]): Voice {
  return {
    stop: (when = ctx.currentTime) => {
      env.gain.cancelScheduledValues(when);
      env.gain.setTargetAtTime(0, when, 0.01);
      for (const s of sources) {
        try {
          s.stop(when + 0.05);
        } catch {
          // already stopped
        }
      }
    },
  };
}

function osc(ctx: BaseAudioContext, type: OscillatorType, hz: number, dest: AudioNode, level: number, from: number, to: number): OscillatorNode {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = hz;
  const g = ctx.createGain();
  g.gain.value = level;
  o.connect(g).connect(dest);
  o.start(from);
  o.stop(to);
  return o;
}

/** A soft clipper that never goes past ±1: keeps a resonant filter's peaks in check. */
function softClip(ctx: BaseAudioContext, drive: number): WaveShaperNode {
  const curve = new Float32Array(1025);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(drive * x) / Math.tanh(drive);
  }
  const shaper = ctx.createWaveShaper();
  shaper.curve = curve;
  shaper.oversample = '2x';
  return shaper;
}

/** Sub: a sine with a trace of its octave, and Click, a short falling blip at the start. */
const sub: Patch = {
  release: RELEASE.sub,
  renderSeconds: RENDER_SECONDS,
  build(ctx, dest, pitch, time, duration, velocity, settings) {
    const peak = (velocity / 127) * 0.5;
    const end = time + duration + RELEASE.sub * 2;
    const env = envelope(ctx, time, duration, peak, 0.004, 1, 0, RELEASE.sub);
    env.connect(dest);
    const f = frequency(pitch);
    const sources = [osc(ctx, 'sine', f, env, 0.96, time, end), osc(ctx, 'sine', 2 * f, env, 0.04, time, end)];

    const click = (settings.click ?? 0) / 100;
    if (click > 0) {
      const blip = ctx.createOscillator();
      blip.frequency.setValueAtTime(1600, time);
      blip.frequency.exponentialRampToValueAtTime(Math.max(120, 2 * f), time + 0.015);
      const g = ctx.createGain();
      g.gain.setValueAtTime(peak * click * 0.5, time);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.03);
      blip.connect(g).connect(dest);
      blip.start(time);
      blip.stop(time + 0.035);
      sources.push(blip);
    }
    return voiceOf(ctx, env, sources);
  },
};

/**
 * Organ bass: drawbar-like harmonics in one wave (Body moves weight from the 3rd and 4th to the
 * fundamental and octave), a fast dip from the hit to the held level, a percussion harmonic and a
 * key click, like the M1's "Organ 2".
 */
const organBass: Patch = {
  release: RELEASE.organBass,
  renderSeconds: RENDER_SECONDS,
  build(ctx, dest, pitch, time, duration, velocity, settings) {
    const peak = (velocity / 127) * 0.55;
    const end = time + duration + RELEASE.organBass * 2;
    const env = envelope(ctx, time, duration, peak, 0.002, 0.6, 0.08, RELEASE.organBass);
    env.connect(dest);
    const f = frequency(pitch);
    const b = (settings.body ?? 50) / 100;

    const harmonics = [0, 0.6 + 0.4 * b, 0.2 + 0.35 * b, 0.55 - 0.2 * b, 0.28 - 0.12 * b, 0.12 * (1 - b), 0.08, 0, 0.05];
    const tone = ctx.createOscillator();
    tone.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(harmonics.length), Float32Array.from(harmonics))); // normalized to a peak of 1
    tone.frequency.value = f;
    const level = ctx.createGain();
    level.gain.value = 0.85;
    tone.connect(level).connect(env);
    tone.start(time);
    tone.stop(end);
    const sources: AudioScheduledSourceNode[] = [tone];

    // Percussion: the 4th harmonic, gone within a tenth of a second.
    const perc = ctx.createOscillator();
    perc.frequency.value = 4 * f;
    const percEnv = ctx.createGain();
    percEnv.gain.setValueAtTime(peak * 0.3, time);
    percEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
    perc.connect(percEnv).connect(dest);
    perc.start(time);
    perc.stop(time + 0.13);
    sources.push(perc);

    // Key click: a few milliseconds of filtered noise.
    const hiss = noise(ctx);
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 2500;
    band.Q.value = 1;
    const clickEnv = ctx.createGain();
    clickEnv.gain.setValueAtTime(peak * 0.15, time);
    clickEnv.gain.exponentialRampToValueAtTime(0.0001, time + 0.008);
    hiss.connect(band).connect(clickEnv).connect(dest);
    hiss.start(time);
    hiss.stop(time + 0.01);
    sources.push(hiss);

    return voiceOf(ctx, env, sources);
  },
};

/**
 * FM bass: a sine carrier modulated by a sine at the same pitch, whose depth falls from a bright hit
 * to a rounder hold (Metal sets both), plus an off-ratio modulator that pings only at the start.
 */
const fmBass: Patch = {
  release: RELEASE.fmBass,
  renderSeconds: RENDER_SECONDS,
  build(ctx, dest, pitch, time, duration, velocity, settings) {
    const v = velocity / 127;
    const peak = v * 0.55;
    const end = time + duration + RELEASE.fmBass * 2;
    const env = envelope(ctx, time, duration, peak, 0.002, 0.75, 0.25, RELEASE.fmBass);
    env.connect(dest);
    const f = frequency(pitch);
    const metal = (settings.metal ?? 50) / 100;

    const carrier = ctx.createOscillator();
    carrier.frequency.value = f;
    carrier.connect(env);
    carrier.start(time);
    carrier.stop(end);

    // The depth (index) of the main modulator, in Hz: index × its frequency.
    const mod = ctx.createOscillator();
    mod.frequency.value = f;
    const depth = ctx.createGain();
    const hit = (1.2 + metal * 5) * (0.6 + 0.4 * v);
    const hold = 0.3 + metal * 1.3;
    depth.gain.setValueAtTime(hit * f, time);
    depth.gain.setTargetAtTime(hold * f, time + 0.002, 0.06 + (1 - metal) * 0.04);
    mod.connect(depth).connect(carrier.frequency);
    mod.start(time);
    mod.stop(end);

    // The metallic edge: an inharmonic modulator that dies away in a fraction of a second.
    const sources: AudioScheduledSourceNode[] = [carrier, mod];
    if (metal > 0) {
      const ping = ctx.createOscillator();
      ping.frequency.value = f * 7.13;
      const pingDepth = ctx.createGain();
      pingDepth.gain.setValueAtTime(metal * 2.5 * v * f * 7.13, time);
      pingDepth.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      ping.connect(pingDepth).connect(carrier.frequency);
      ping.start(time);
      ping.stop(time + 0.16);
      sources.push(ping);
    }
    return voiceOf(ctx, env, sources);
  },
};

/**
 * Acid: a saw through a resonant 24 dB low-pass whose envelope snaps open and falls back, softly
 * clipped. Accented notes (velocity 110 and up) open it further, fall faster and hit harder, by how
 * much Accent says. A 303's slides depend on the next note, so recordings made ahead can't have them.
 */
const acid: Patch = {
  release: RELEASE.acid,
  renderSeconds: RENDER_SECONDS,
  build(ctx, dest, pitch, time, duration, velocity, settings) {
    const res = (settings.resonance ?? 50) / 100;
    const accent = velocity >= 110 ? ((settings.accent ?? 50) / 100) * (0.6 + (0.4 * (velocity - 110)) / 17) : 0;
    const peak = (velocity / 127) * 0.5 * (1 + 0.45 * accent);
    const end = time + duration + RELEASE.acid * 2;
    const env = envelope(ctx, time, duration, peak, 0.003, 0.85, 0.4, RELEASE.acid);
    const f = frequency(pitch);

    const base = Math.min(2000, 1.6 * f + 120);
    const open = Math.min(16000, base * 2 ** (2.8 + 0.6 * (velocity / 127) + 1.6 * accent));
    const fall = 0.11 * (1 - 0.45 * accent);
    const filters = [ctx.createBiquadFilter(), ctx.createBiquadFilter()];
    for (const [i, filter] of filters.entries()) {
      filter.type = 'lowpass';
      filter.Q.value = i === 0 ? 2 + res * 16 + accent * 3 : 0; // in dB
      filter.frequency.setValueAtTime(open, time);
      filter.frequency.setTargetAtTime(base, time + 0.004, fall);
    }
    const drive = ctx.createGain();
    drive.gain.value = 0.9;
    const clip = softClip(ctx, 1.6);
    filters[0]!.connect(filters[1]!).connect(drive).connect(clip).connect(env).connect(dest);

    const saw = osc(ctx, 'sawtooth', f, filters[0]!, 1, time, end);
    return voiceOf(ctx, env, [saw]);
  },
};

/**
 * Reese: two saws a whole number of beats per loop apart (Detune, tight to about ±60 cents), under a
 * low-pass that a slow wave sweeps once per loop (Movement), over a clean sine sub.
 */
const reese: Patch = {
  release: RELEASE.reese,
  renderSeconds: RENDER_SECONDS,
  build(ctx, dest, pitch, time, duration, velocity, settings) {
    const peak = (velocity / 127) * 0.55;
    const end = time + duration + RELEASE.reese * 2;
    const env = envelope(ctx, time, duration, peak, 0.006, 0.9, 0.2, RELEASE.reese);
    env.connect(dest);
    const f = frequency(pitch);
    const span = loopSpan(pitch, duration);
    const detune = (settings.detune ?? 50) / 100;
    const movement = (settings.movement ?? 0) / 100;

    // The beat between the saws, rounded to a whole number of cycles in the loop.
    const cents = 6 + detune * 54;
    const beats = Math.max(1, Math.round(2 * f * (2 ** (cents / 1200) - 1) * span));
    const up = Math.ceil(beats / 2) / span;
    const down = Math.floor(beats / 2) / span;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = Math.min(3000, 12 * f + 300);
    filter.Q.value = 3;
    filter.connect(env);
    const sources = [osc(ctx, 'sawtooth', f + up, filter, 0.28, time, end), osc(ctx, 'sawtooth', f - down, filter, 0.28, time, end)];

    if (movement > 0) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 1 / span;
      const sweep = ctx.createGain();
      sweep.gain.value = movement * 1300; // cents
      lfo.connect(sweep).connect(filter.detune);
      lfo.start(time);
      lfo.stop(end);
      sources.push(lfo);
    }

    sources.push(osc(ctx, 'sine', f, env, 0.4, time, end));
    return voiceOf(ctx, env, sources);
  },
};

export const PATCHES: Record<string, Patch> = { sub, organBass, fmBass, acid, reese };
