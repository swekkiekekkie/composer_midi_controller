/**
 * Patches for the families in engine/sound/catalog/keys.ts (M7, D68): organ, piano and brass stab.
 * Live controls (Brightness, Length, Attack, Warmth, Space, Echo) are the engine's, after these.
 */

import { frequency, noise, type Voice } from '../sounds';
import type { Patch } from './types';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** A voice that fades `env` out fast and stops its sources, for stopping early. */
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

// ---------------------------------------------------------------------------------------------------
// Organ: one oscillator per note playing a PeriodicWave made from drawbar levels. Only whole
// harmonics (8', 4', 2 2/3', 2', 1 3/5', 1 1/3', 1'), so the wave repeats every period of the note
// and the engine's loop of the held part is seamless. No vibrato or chorus, for the same reason.
// ---------------------------------------------------------------------------------------------------

/** Harmonic number of each drawbar from 8' up. */
const DRAWBAR_HARMONICS = [1, 2, 3, 4, 5, 6, 8];
/** Soft pipe (8' with a little 4'), and full (nearly all out). Drawbars blends between them. */
const SOFT = [1, 0.35, 0.1, 0.05, 0, 0, 0];
const FULL = [1, 0.9, 0.8, 0.8, 0.55, 0.6, 0.7];

/** The drawbar levels for a Drawbars setting, 0–100. The middle is the house organ: 8', 4', 2 2/3', 2'. */
export function drawbarLevels(drawbars: number): number[] {
  const d = clamp01(drawbars / 100);
  return SOFT.map((soft, i) => {
    // The upper bars come in later than the lower ones, as a player pulls them out.
    const late = i >= 4 ? d ** 1.6 : d;
    return soft + (FULL[i]! - soft) * late;
  });
}

const organWaves = new WeakMap<BaseAudioContext, Map<number, PeriodicWave>>();

function organWave(ctx: BaseAudioContext, drawbars: number): PeriodicWave {
  let byDrawbars = organWaves.get(ctx);
  if (!byDrawbars) organWaves.set(ctx, (byDrawbars = new Map()));
  let wave = byDrawbars.get(drawbars);
  if (!wave) {
    const size = DRAWBAR_HARMONICS[DRAWBAR_HARMONICS.length - 1]! + 1;
    const real = new Float32Array(size);
    const imag = new Float32Array(size);
    drawbarLevels(drawbars).forEach((level, i) => (imag[DRAWBAR_HARMONICS[i]!] = level));
    wave = ctx.createPeriodicWave(real, imag); // normalized: the same peak whatever the drawbars
    byDrawbars.set(drawbars, wave);
  }
  return wave;
}

const ORGAN_RELEASE = 0.08;

const organ: Patch = {
  build(ctx, dest, pitch, time, duration, velocity, settings) {
    const peak = (velocity / 127) * 0.42;
    const click = clamp01((settings.click ?? 45) / 100);
    const f = frequency(pitch);
    const end = time + duration;
    const stopAt = end + ORGAN_RELEASE * 2 + 0.05;

    // On at once (a key is a switch), held level, off fast.
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(peak, time + Math.min(0.012 - click * 0.009, duration / 2));
    env.gain.setTargetAtTime(0, end, ORGAN_RELEASE / 4);
    env.connect(dest);

    const osc = ctx.createOscillator();
    osc.setPeriodicWave(organWave(ctx, Math.round(settings.drawbars ?? 55)));
    osc.frequency.value = f;
    osc.connect(env);
    osc.start(time);
    osc.stop(stopAt);
    const sources: AudioScheduledSourceNode[] = [osc];

    if (click > 0) {
      // The key click: a few milliseconds of bright noise.
      const burst = noise(ctx);
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 2500 + click * 2500;
      band.Q.value = 0.8;
      const level = ctx.createGain();
      level.gain.setValueAtTime(peak * click * 1.2, time);
      level.gain.exponentialRampToValueAtTime(0.0001, time + 0.004 + click * 0.006);
      burst.connect(band).connect(level).connect(dest);
      burst.start(time);
      burst.stop(time + 0.02);
      // And a percussive edge: the 3rd harmonic fading within a quarter second, gone before the held part.
      const perc = ctx.createOscillator();
      perc.frequency.value = f * 3;
      const percLevel = ctx.createGain();
      percLevel.gain.setValueAtTime(peak * click * 0.35, time);
      percLevel.gain.setTargetAtTime(0, time, 0.06);
      perc.connect(percLevel).connect(env);
      perc.start(time);
      perc.stop(Math.min(stopAt, time + 0.5));
      sources.push(burst, perc);
    }
    return voiceOf(ctx, env, sources);
  },
  release: ORGAN_RELEASE,
  renderSeconds: 2.5, // held for 2.2 s, of which the engine loops the steady part for longer notes
};

// ---------------------------------------------------------------------------------------------------
// Piano: six sine partials, slightly stretched (string inharmonicity), each decaying in two stages
// and the higher ones faster; a filtered saw for the bright, hard M1 attack; and a hammer's thud of
// noise. Hardness (and velocity) tilts the partials brighter and opens the saw and hammer.
// ---------------------------------------------------------------------------------------------------

const PIANO_RELEASE = 0.3;
const PIANO_PARTIALS = 6;

const piano: Patch = {
  build(ctx, dest, pitch, time, duration, velocity, settings) {
    const v = velocity / 127;
    const peak = v * 0.4;
    const hard = clamp01(((settings.hardness ?? 65) / 100) * 0.8 + v * 0.35 - 0.1);
    const f = frequency(pitch);
    const end = time + duration;
    const stopAt = end + PIANO_RELEASE * 2 + 0.05;
    const above = (pitch - 60) / 12; // octaves above middle C
    const inharmonicity = 0.0004 * 2 ** (above * 0.7);
    const fast = 0.35 * 2 ** (-above / 3); // the first, fast fall
    const slow = Math.max(0.6, Math.min(8, 4.5 * 2 ** (-above / 2))); // the long ring after it

    // The damper: held, then off.
    const env = ctx.createGain();
    env.gain.setValueAtTime(peak, time);
    env.gain.setTargetAtTime(0, end, PIANO_RELEASE / 4);
    env.connect(dest);

    const tilt = 1.8 - hard * 1.0;
    const amps = Array.from({ length: PIANO_PARTIALS }, (_, i) => 1 / (i + 1) ** tilt);
    const total = amps.reduce((a, b) => a + b, 0);
    const sources: AudioScheduledSourceNode[] = [];
    amps.forEach((amp, i) => {
      const n = i + 1;
      const freq = f * n * Math.sqrt(1 + inharmonicity * n * n);
      if (freq > 16000) return;
      const level = (amp / total) * 0.85;
      const osc = ctx.createOscillator();
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, time);
      g.gain.linearRampToValueAtTime(level, time + 0.002);
      const fastN = fast / (1 + 0.35 * i);
      g.gain.setTargetAtTime(level * (0.35 - 0.03 * i), time + 0.002, fastN);
      g.gain.setTargetAtTime(0, time + 0.002 + fastN * 2, slow / (1 + 0.6 * i));
      osc.connect(g).connect(env);
      osc.start(time);
      osc.stop(stopAt);
      sources.push(osc);
    });

    // The bright attack: a saw through a low-pass that closes fast, fading out within half a second.
    const saw = ctx.createOscillator();
    saw.type = 'sawtooth';
    saw.frequency.value = f;
    saw.detune.value = 3; // a hair off the partials, as a second string
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.6;
    lp.frequency.setValueAtTime(Math.min(16000, 1200 + 9000 * hard ** 1.5), time);
    lp.frequency.setTargetAtTime(Math.max(200, f * 1.5), time, 0.08 + 0.1 * (1 - hard));
    const sawLevel = ctx.createGain();
    sawLevel.gain.setValueAtTime(0.06 + 0.22 * hard, time);
    sawLevel.gain.setTargetAtTime(0, time, 0.12 + 0.1 * hard);
    saw.connect(lp).connect(sawLevel).connect(env);
    saw.start(time);
    saw.stop(Math.min(stopAt, time + 1.2));
    sources.push(saw);

    // The hammer: a short knock of band-passed noise.
    const knock = noise(ctx);
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = Math.min(9000, 1200 + 3500 * hard + f);
    band.Q.value = 1.2;
    const knockLevel = ctx.createGain();
    knockLevel.gain.setValueAtTime(0.1 + 0.35 * hard, time);
    knockLevel.gain.exponentialRampToValueAtTime(0.0001, time + 0.03);
    knock.connect(band).connect(knockLevel).connect(env);
    knock.start(time);
    knock.stop(time + 0.05);
    sources.push(knock);

    return voiceOf(ctx, env, sources);
  },
  release: PIANO_RELEASE,
  renderSeconds: 5, // held for 4.1 s: the ring has mostly settled before the part the engine loops
};

// ---------------------------------------------------------------------------------------------------
// Brass stab: two saws, detuned by Width, scooping up into pitch; a low-pass that swells open over
// the attack and closes to a held level; then a soft saturation. Blare opens the filter wider, adds
// resonance, scoop and drive, and makes the swell quicker.
// ---------------------------------------------------------------------------------------------------

const BRASS_RELEASE = 0.15;

/** A tanh curve, normalized so a full-scale input still comes out at full scale. */
function driveCurve(amount: number): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(1024);
  const norm = Math.tanh(amount);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(amount * x) / norm;
  }
  return curve;
}

const brass: Patch = {
  build(ctx, dest, pitch, time, duration, velocity, settings) {
    const v = velocity / 127;
    const peak = v * 0.42;
    const blare = clamp01((settings.blare ?? 55) / 100);
    const width = settings.width ?? 40;
    const spread = width <= 50 ? width / 50 : 1 + ((width - 50) / 50) * 1.5;
    const f = frequency(pitch);
    const end = time + duration;
    const stopAt = end + BRASS_RELEASE * 2 + 0.05;

    // Amplitude: a short swell in, then a little lower while held.
    const env = ctx.createGain();
    const attack = Math.min(0.045 - 0.025 * blare, duration / 2);
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(peak, time + attack);
    env.gain.setTargetAtTime(peak * 0.75, time + attack, 0.12);
    env.gain.setTargetAtTime(0, end, BRASS_RELEASE / 4);
    env.connect(dest);

    // The filter: from just above the note, open to its peak over the swell, then closing to a held level.
    const peakCut = Math.min(14000, (900 + 5500 * blare ** 1.3) * (0.6 + 0.4 * v));
    const swell = 0.09 - 0.045 * blare;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.7 + 1.6 * blare;
    lp.frequency.setValueAtTime(Math.max(200, f * 1.5), time);
    lp.frequency.exponentialRampToValueAtTime(Math.max(250, peakCut), time + swell);
    lp.frequency.setTargetAtTime(Math.max(f * 2, peakCut * 0.35), time + swell, 0.15);

    const drive = ctx.createWaveShaper();
    drive.curve = driveCurve(1 + 3 * blare);
    lp.connect(drive).connect(env);

    // Two saws, a scoop up into pitch.
    const scoop = 15 + 30 * blare;
    const sources: AudioScheduledSourceNode[] = [-1, 1].map((side) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = f;
      const cents = side * 7 * spread;
      osc.detune.setValueAtTime(cents - scoop, time);
      osc.detune.linearRampToValueAtTime(cents, time + 0.06);
      const level = ctx.createGain();
      level.gain.value = 0.38;
      osc.connect(level).connect(lp);
      osc.start(time);
      osc.stop(stopAt);
      return osc;
    });
    return voiceOf(ctx, env, sources);
  },
  release: BRASS_RELEASE,
  renderSeconds: 3,
};

export const PATCHES: Record<string, Patch> = { organ, piano, brass };
