/**
 * The browser preview sounds (D4, D23): keys, stab, pad, pluck, bass and a drum kit. Small,
 * hand-written Web Audio voices. They only need to be good enough to judge chords and grooves
 * by; the real sounds are on the OP-XY.
 */

import type { SoundId } from '../engine/model/types';
import { audioContext, masterOutput } from './context';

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

const TONES: Record<Exclude<SoundId, 'kit'>, ToneSpec> = {
  keys: {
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
  pad: {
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
  bass: {
    oscillators: [
      { type: 'sawtooth', detune: 0, octave: 0, level: 0.45 },
      { type: 'sine', detune: 0, octave: -1, level: 0.5 },
    ],
    attack: 0.004, decay: 0.3, sustain: 0.6, release: 0.08,
    filterFrom: 1400, filterTo: 450, filterTime: 0.2, q: 1.5,
  },
};

function playTone(spec: ToneSpec, midi: number, time: number, duration: number, velocity: number): Voice {
  const ctx = audioContext();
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
  filter.connect(env).connect(masterOutput());

  const end = release + spec.release * 2;
  const oscs = spec.oscillators.map((o) => {
    const osc = ctx.createOscillator();
    osc.type = o.type;
    osc.frequency.value = frequency(midi + 12 * o.octave);
    osc.detune.value = o.detune;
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

let noiseBuffer: AudioBuffer | null = null;

function noise(ctx: AudioContext): AudioBufferSourceNode {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  return source;
}

/** A decaying burst of filtered noise. */
function noiseHit(time: number, level: number, decay: number, filterType: BiquadFilterType, freq: number, q = 1): AudioScheduledSourceNode {
  const ctx = audioContext();
  const src = noise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = ctx.createGain();
  env.gain.setValueAtTime(level, time);
  env.gain.exponentialRampToValueAtTime(0.0001, time + decay);
  src.connect(filter).connect(env).connect(masterOutput());
  src.start(time);
  src.stop(time + decay + 0.02);
  return src;
}

/** A pitched sine with a falling pitch, for kick and the body of the snare. */
function sineHit(time: number, level: number, from: number, to: number, decay: number): AudioScheduledSourceNode {
  const ctx = audioContext();
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(from, time);
  osc.frequency.exponentialRampToValueAtTime(to, time + decay * 0.6);
  const env = ctx.createGain();
  env.gain.setValueAtTime(level, time);
  env.gain.exponentialRampToValueAtTime(0.0001, time + decay);
  osc.connect(env).connect(masterOutput());
  osc.start(time);
  osc.stop(time + decay + 0.02);
  return osc;
}

function playDrum(pitch: number, time: number, velocity: number): Voice {
  const v = velocity / 127;
  const sources: AudioScheduledSourceNode[] = [];
  switch (pitch) {
    case 36: // kick
      sources.push(sineHit(time, 1.0 * v, 160, 45, 0.45));
      break;
    case 37: // rim
      sources.push(noiseHit(time, 0.5 * v, 0.04, 'bandpass', 1800, 6));
      break;
    case 38: // snare
      sources.push(sineHit(time, 0.4 * v, 220, 160, 0.12), noiseHit(time, 0.5 * v, 0.2, 'highpass', 1500));
      break;
    case 39: // clap: three quick bursts and a tail
      for (const offset of [0, 0.012, 0.024]) sources.push(noiseHit(time + offset, 0.4 * v, 0.03, 'bandpass', 1200, 2));
      sources.push(noiseHit(time + 0.03, 0.35 * v, 0.18, 'bandpass', 1100, 1.5));
      break;
    case 42: // closed hat
      sources.push(noiseHit(time, 0.25 * v, 0.05, 'highpass', 7500));
      break;
    case 46: // open hat
      sources.push(noiseHit(time, 0.22 * v, 0.35, 'highpass', 7000));
      break;
    case 51: // ride
      sources.push(noiseHit(time, 0.12 * v, 0.6, 'bandpass', 6000, 0.8));
      break;
    case 54: // tambourine: a short hit and the jingles after it
      sources.push(noiseHit(time, 0.16 * v, 0.03, 'bandpass', 5000, 3), noiseHit(time + 0.01, 0.14 * v, 0.14, 'bandpass', 9000, 5));
      break;
    case 82: // shaker
      sources.push(noiseHit(time, 0.2 * v, 0.07, 'bandpass', 5500, 1.5));
      break;
    default:
      sources.push(noiseHit(time, 0.2 * v, 0.1, 'bandpass', 3000, 2));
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

export function playSound(sound: SoundId, pitch: number, time: number, duration: number, velocity: number): Voice {
  if (sound === 'kit') return playDrum(pitch, time, velocity);
  return playTone(TONES[sound], pitch, time, duration, velocity);
}
