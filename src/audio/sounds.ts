/**
 * The synth patches behind the instrument families (D23, P10): small, hand-written Web Audio voices.
 * Each builds its nodes in any context, so the same patch is rendered ahead into recordings
 * (render.ts) or, while those aren't ready, played live (voice.ts). The real sounds are on the OP-XY.
 */

import type { FamilyId } from '../engine/sound/families';

export interface Voice {
  /** Stop early, for instance when playback stops. */
  stop: (when?: number) => void;
}

const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

interface ToneSpec {
  oscillators: { type: OscillatorType; detune: number; octave: number; level: number }[];
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  filterFrom: number;
  filterTo: number;
  filterTime: number;
  q: number;
}

export const TONES: Record<Exclude<FamilyId, 'kit'>, ToneSpec> = {
  epiano: {
    oscillators: [
      { type: 'triangle', detune: 0, octave: 0, level: 0.7 },
      { type: 'sine', detune: 0, octave: 1, level: 0.2 },
    ],
    attack: 0.005, decay: 0.6, sustain: 0.35, release: 0.25,
    filterFrom: 3500, filterTo: 1800, filterTime: 0.5, q: 0.5,
  },
  stab: {
    oscillators: [
      { type: 'sawtooth', detune: -7, octave: 0, level: 0.35 },
      { type: 'sawtooth', detune: 7, octave: 0, level: 0.35 },
    ],
    attack: 0.003, decay: 0.25, sustain: 0.2, release: 0.12,
    filterFrom: 4000, filterTo: 700, filterTime: 0.18, q: 3,
  },
  pads: {
    oscillators: [
      { type: 'sawtooth', detune: -10, octave: 0, level: 0.25 },
      { type: 'sawtooth', detune: 10, octave: 0, level: 0.25 },
      { type: 'triangle', detune: 0, octave: -1, level: 0.2 },
    ],
    attack: 0.35, decay: 0.5, sustain: 0.8, release: 0.7,
    filterFrom: 900, filterTo: 1600, filterTime: 1.2, q: 0.7,
  },
  pluck: {
    oscillators: [
      { type: 'sawtooth', detune: 0, octave: 0, level: 0.4 },
      { type: 'square', detune: 5, octave: 0, level: 0.15 },
    ],
    attack: 0.002, decay: 0.3, sustain: 0.0, release: 0.15,
    filterFrom: 5000, filterTo: 500, filterTime: 0.25, q: 2,
  },
  synthBass: {
    oscillators: [
      { type: 'sawtooth', detune: 0, octave: 0, level: 0.45 },
      { type: 'sine', detune: 0, octave: -1, level: 0.5 },
    ],
    attack: 0.004, decay: 0.3, sustain: 0.6, release: 0.08,
    filterFrom: 1400, filterTo: 450, filterTime: 0.2, q: 1.5,
  },
};

/**
 * Build one note of a patch in `ctx`, into `dest`. `width` (0–100) scales the detune between the
 * oscillators: 50 is the patch as written.
 */
export function buildTone(ctx: BaseAudioContext, dest: AudioNode, spec: ToneSpec, midi: number, time: number, duration: number, velocity: number, width = 50): Voice {
  const peak = (velocity / 127) * 0.5;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = spec.q;
  filter.frequency.setValueAtTime(spec.filterFrom, time);
  filter.frequency.exponentialRampToValueAtTime(spec.filterTo, time + spec.filterTime);

  const env = ctx.createGain();
  const release = time + duration;
  env.gain.setValueAtTime(0, time);
  // A note shorter than a slow fade-in has to be in before it ends. Otherwise "hold" comes after
  // "let go" and the note drones on.
  const attack = Math.min(spec.attack, duration / 2);
  env.gain.linearRampToValueAtTime(peak, time + attack);
  env.gain.setTargetAtTime(peak * spec.sustain, time + attack, spec.decay / 3);
  env.gain.setTargetAtTime(0, release, spec.release / 4);
  filter.connect(env).connect(dest);

  const spread = width <= 50 ? width / 50 : 1 + ((width - 50) / 50) * 1.5;
  const end = release + spec.release * 2;
  const oscs = spec.oscillators.map((o) => {
    const osc = ctx.createOscillator();
    osc.type = o.type;
    osc.frequency.value = frequency(midi + 12 * o.octave);
    osc.detune.value = o.detune * spread;
    const level = ctx.createGain();
    level.gain.value = o.level;
    osc.connect(level).connect(filter);
    osc.start(time);
    osc.stop(end);
    return osc;
  });

  return {
    stop: (when = ctx.currentTime) => {
      env.gain.cancelScheduledValues(when);
      env.gain.setTargetAtTime(0, when, 0.01);
      for (const osc of oscs) {
        try {
          osc.stop(when + 0.05);
        } catch {
          // already stopped
        }
      }
    },
  };
}

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

function noise(ctx: BaseAudioContext): AudioBufferSourceNode {
  let buffer = noiseBuffers.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffers.set(ctx, buffer);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

/** A decaying burst of filtered noise. */
function noiseHit(ctx: BaseAudioContext, dest: AudioNode, time: number, level: number, decay: number, filterType: BiquadFilterType, freq: number, q = 1): AudioScheduledSourceNode {
  const src = noise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = ctx.createGain();
  env.gain.setValueAtTime(level, time);
  env.gain.exponentialRampToValueAtTime(0.0001, time + decay);
  src.connect(filter).connect(env).connect(dest);
  src.start(time);
  src.stop(time + decay + 0.02);
  return src;
}

/** A pitched sine with a falling pitch, for kick and the body of the snare. */
function sineHit(ctx: BaseAudioContext, dest: AudioNode, time: number, level: number, from: number, to: number, decay: number): AudioScheduledSourceNode {
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(from, time);
  osc.frequency.exponentialRampToValueAtTime(to, time + decay * 0.6);
  const env = ctx.createGain();
  env.gain.setValueAtTime(level, time);
  env.gain.exponentialRampToValueAtTime(0.0001, time + decay);
  osc.connect(env).connect(dest);
  osc.start(time);
  osc.stop(time + decay + 0.02);
  return osc;
}

/** Build one drum hit in `ctx`, into `dest`. */
export function buildDrum(ctx: BaseAudioContext, dest: AudioNode, pitch: number, time: number, velocity: number): Voice {
  const v = velocity / 127;
  const sources: AudioScheduledSourceNode[] = [];
  const sineHit_ = (t: number, level: number, from: number, to: number, decay: number) => sineHit(ctx, dest, t, level, from, to, decay);
  const noiseHit_ = (t: number, level: number, decay: number, type: BiquadFilterType, freq: number, q = 1) => noiseHit(ctx, dest, t, level, decay, type, freq, q);
  switch (pitch) {
    case 36: // kick
      sources.push(sineHit_(time, 1.0 * v, 160, 45, 0.45));
      break;
    case 37: // rim
      sources.push(noiseHit_(time, 0.5 * v, 0.04, 'bandpass', 1800, 6));
      break;
    case 38: // snare
      sources.push(sineHit_(time, 0.4 * v, 220, 160, 0.12), noiseHit_(time, 0.5 * v, 0.2, 'highpass', 1500));
      break;
    case 39: // clap: three quick bursts and a tail
      for (const offset of [0, 0.012, 0.024]) sources.push(noiseHit_(time + offset, 0.4 * v, 0.03, 'bandpass', 1200, 2));
      sources.push(noiseHit_(time + 0.03, 0.35 * v, 0.18, 'bandpass', 1100, 1.5));
      break;
    case 42: // closed hat
      sources.push(noiseHit_(time, 0.25 * v, 0.05, 'highpass', 7500));
      break;
    case 46: // open hat
      sources.push(noiseHit_(time, 0.22 * v, 0.35, 'highpass', 7000));
      break;
    case 51: // ride
      sources.push(noiseHit_(time, 0.12 * v, 0.6, 'bandpass', 6000, 0.8));
      break;
    case 54: // tambourine: a short hit and the jingles after it
      sources.push(noiseHit_(time, 0.16 * v, 0.03, 'bandpass', 5000, 3), noiseHit_(time + 0.01, 0.14 * v, 0.14, 'bandpass', 9000, 5));
      break;
    case 82: // shaker
      sources.push(noiseHit_(time, 0.2 * v, 0.07, 'bandpass', 5500, 1.5));
      break;
    default:
      sources.push(noiseHit_(time, 0.2 * v, 0.1, 'bandpass', 3000, 2));
  }
  return {
    stop: (when) => {
      for (const s of sources) {
        try {
          s.stop(when);
        } catch {
          // already stopped
        }
      }
    },
  };
}

/** How long each family's notes ring after they end, in seconds, as written: for rendering and playback. */
export function releaseOf(id: FamilyId): number {
  return id === 'kit' ? 0 : TONES[id].release;
}
