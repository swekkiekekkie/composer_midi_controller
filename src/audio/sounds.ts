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

/** A MIDI note's frequency in Hz. */
export const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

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
 * How a family's own controls change its patch, each 0–100 with 50 (or absent) as written (D67).
 * Width scales the detune; Snap and Pluck the filter's sweep; Shape mixes saw into square; Bark adds
 * a bright, fast-fading bite; Air a breathy top; Grit reduces the bits, like an old sampler.
 */
export interface ToneShape {
  width?: number;
  snap?: number;
  pluck?: number;
  shape?: number;
  bark?: number;
  air?: number;
  grit?: number;
}

/** A staircase curve: fewer steps is crunchier. 0 grit is clean (no shaper at all). */
export function gritCurve(grit: number): Float32Array<ArrayBuffer> {
  const steps = 2 ** (14 - (grit / 100) * 10); // 16384 down to 16 levels
  const curve = new Float32Array(2048);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.round(x * steps) / steps;
  }
  return curve;
}

/** Where a patch's notes go first: through Grit when there is any. */
export function gritInto(ctx: BaseAudioContext, dest: AudioNode, grit = 0): AudioNode {
  if (grit <= 0) return dest;
  const shaper = ctx.createWaveShaper();
  shaper.curve = gritCurve(grit);
  shaper.connect(dest);
  return shaper;
}

/** Build one note of a patch in `ctx`, into `dest`, shaped by the family's own controls. */
export function buildTone(ctx: BaseAudioContext, dest: AudioNode, spec: ToneSpec, midi: number, time: number, duration: number, velocity: number, shape: ToneShape = {}): Voice {
  const peak = (velocity / 127) * 0.5;
  const snap = shape.snap ?? 50;
  const pluck = shape.pluck ?? 50;
  const sweepTime = spec.filterTime * 2 ** ((50 - snap) / 25) * 2 ** ((50 - pluck) / 40);
  const sweepTo = Math.max(60, spec.filterTo * 2 ** ((50 - snap) / 35));
  const sweepFrom = spec.filterFrom * 2 ** ((pluck - 50) / 30);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = spec.q;
  filter.frequency.setValueAtTime(Math.min(18000, sweepFrom), time);
  filter.frequency.exponentialRampToValueAtTime(sweepTo, time + sweepTime);

  const env = ctx.createGain();
  const release = time + duration;
  env.gain.setValueAtTime(0, time);
  // A note shorter than a slow fade-in has to be in before it ends. Otherwise "hold" comes after
  // "let go" and the note drones on.
  const attack = Math.min(spec.attack, duration / 2);
  env.gain.linearRampToValueAtTime(peak, time + attack);
  env.gain.setTargetAtTime(peak * spec.sustain, time + attack, spec.decay / 3);
  env.gain.setTargetAtTime(0, release, spec.release / 4);
  filter.connect(env).connect(gritInto(ctx, dest, shape.grit));

  const width = shape.width ?? 50;
  const spread = width <= 50 ? width / 50 : 1 + ((width - 50) / 50) * 1.5;
  const end = release + spec.release * 2;
  const square = shape.shape === undefined ? 0 : shape.shape / 100;
  const parts = spec.oscillators.flatMap((o) =>
    o.type === 'sawtooth' && square > 0
      ? [
          { ...o, level: o.level * (1 - square) },
          { ...o, type: 'square' as OscillatorType, level: o.level * square * 0.8 },
        ]
      : [o],
  );
  const oscs: AudioScheduledSourceNode[] = parts.map((o) => {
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

  // Bark: a sine two octaves and a fifth up that fades within a tenth of a second, as a tine's bite.
  const bark = (shape.bark ?? 0) / 100;
  if (bark > 0) {
    const tine = ctx.createOscillator();
    tine.frequency.value = frequency(midi + 31);
    const bite = ctx.createGain();
    bite.gain.setValueAtTime(peak * bark * 0.6, time);
    bite.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
    tine.connect(bite).connect(gritInto(ctx, dest, shape.grit));
    tine.start(time);
    tine.stop(time + 0.15);
    oscs.push(tine);
  }

  // Air: filtered noise that follows the note's envelope, a breathy top.
  const air = (shape.air ?? 0) / 100;
  if (air > 0) {
    const hiss = noise(ctx);
    hiss.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = Math.min(12000, frequency(midi) * 8);
    band.Q.value = 0.7;
    const level = ctx.createGain();
    level.gain.value = air * 0.5;
    hiss.connect(band).connect(level).connect(env);
    hiss.start(time);
    hiss.stop(end);
    oscs.push(hiss);
  }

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
const randoms = new WeakMap<BaseAudioContext, () => number>();

/** Make a context's noise repeatable: its noise buffer and where each hit starts in it use `rng` (rig.ts, for renders). */
export function seedNoise(ctx: BaseAudioContext, rng: () => number): void {
  randoms.set(ctx, rng);
}

const randomOf = (ctx: BaseAudioContext): (() => number) => randoms.get(ctx) ?? Math.random;

/** A second of white noise, as a source to start and stop. Made once per context. */
export function noise(ctx: BaseAudioContext): AudioBufferSourceNode {
  let buffer = noiseBuffers.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = randomOf(ctx)() * 2 - 1;
    noiseBuffers.set(ctx, buffer);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

/**
 * Drum hits as layers (D68): each row of a kit is a few layers, each a decaying sound, so kits are
 * plain data and share one way of being built. Levels are at full velocity; a hit scales them.
 */
export type DrumLayer =
  /** An oscillator whose pitch falls from `from` to `to` within `drop` seconds (default 60% of decay). */
  | { kind: 'tone'; from: number; to?: number; drop?: number; decay: number; level: number; wave?: OscillatorType; filter?: { type: BiquadFilterType; freq: number; q?: number }; at?: number }
  /** Filtered white noise. `attack` fades it in, for shakers. */
  | { kind: 'noise'; filter: BiquadFilterType; freq: number; q?: number; decay: number; level: number; attack?: number; at?: number }
  /**
   * Six square waves at the 808's cymbal ratios (times `scale`), band-passed at `freq` and with the
   * lows cut: a metallic hat, ride or cymbal.
   */
  | { kind: 'metal'; freq: number; q?: number; scale?: number; decay: number; level: number; at?: number }
  /**
   * Its layers mixed and then driven (tanh), crushed and darkened: one distorted sound. The layers
   * play at full level so the drive is the same at any velocity; `level` is what comes out.
   */
  | { kind: 'drive'; amount: number; level: number; crush?: number; lowpass?: number; layers: DrumLayer[] };

/** The 808's six cymbal oscillators, in Hz. */
const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];

/** A soft-clipping curve: 0 is almost clean, 1 is a near square. Peaks stay at ±1. */
export function driveCurve(amount: number): Float32Array<ArrayBuffer> {
  const k = 1 + amount * 24;
  const curve = new Float32Array(2048);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(k * x) / Math.tanh(k);
  }
  return curve;
}

function decayingGain(ctx: BaseAudioContext, time: number, level: number, decay: number, attack = 0): GainNode {
  const env = ctx.createGain();
  if (attack > 0) {
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(level, time + attack);
  } else {
    env.gain.setValueAtTime(level, time);
  }
  env.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(decay, attack + 0.005));
  return env;
}

function playLayer(ctx: BaseAudioContext, dest: AudioNode, layer: DrumLayer, time: number, v: number, sources: AudioScheduledSourceNode[]): void {
  switch (layer.kind) {
    case 'tone': {
      const t = time + (layer.at ?? 0);
      const osc = ctx.createOscillator();
      osc.type = layer.wave ?? 'sine';
      osc.frequency.setValueAtTime(layer.from, t);
      const to = layer.to ?? layer.from;
      if (to !== layer.from) osc.frequency.exponentialRampToValueAtTime(to, t + (layer.drop ?? layer.decay * 0.6));
      const env = decayingGain(ctx, t, layer.level * v, layer.decay);
      if (layer.filter) {
        const filter = ctx.createBiquadFilter();
        filter.type = layer.filter.type;
        filter.frequency.value = layer.filter.freq;
        filter.Q.value = layer.filter.q ?? 1;
        osc.connect(filter).connect(env);
      } else {
        osc.connect(env);
      }
      env.connect(dest);
      osc.start(t);
      osc.stop(t + layer.decay + 0.02);
      sources.push(osc);
      return;
    }
    case 'noise': {
      const t = time + (layer.at ?? 0);
      const src = noise(ctx);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = layer.filter;
      filter.frequency.value = layer.freq;
      filter.Q.value = layer.q ?? 1;
      const env = decayingGain(ctx, t, layer.level * v, layer.decay, layer.attack);
      src.connect(filter).connect(env).connect(dest);
      src.start(t, randomOf(ctx)() * 0.5);
      src.stop(t + layer.decay + 0.02);
      sources.push(src);
      return;
    }
    case 'metal': {
      const t = time + (layer.at ?? 0);
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = layer.freq;
      band.Q.value = layer.q ?? 1;
      const cut = ctx.createBiquadFilter();
      cut.type = 'highpass';
      cut.frequency.value = layer.freq * 0.7;
      const env = decayingGain(ctx, t, layer.level * v, layer.decay);
      band.connect(cut).connect(env).connect(dest);
      for (const f of METAL) {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.value = f * (layer.scale ?? 1);
        osc.connect(band);
        osc.start(t);
        osc.stop(t + layer.decay + 0.02);
        sources.push(osc);
      }
      return;
    }
    case 'drive': {
      const out = ctx.createGain();
      out.gain.value = layer.level * v;
      let into: AudioNode = out;
      if (layer.lowpass) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = layer.lowpass;
        filter.connect(into);
        into = filter;
      }
      if (layer.crush) into = gritInto(ctx, into, layer.crush);
      const shaper = ctx.createWaveShaper();
      shaper.curve = driveCurve(layer.amount);
      shaper.oversample = '2x';
      shaper.connect(into);
      out.connect(dest);
      for (const inner of layer.layers) playLayer(ctx, shaper, inner, time, 1, sources);
      return;
    }
  }
}

/** Play one hit, its layers into `dest` at `time`, scaled by `velocity` (1–127). */
export function playLayers(ctx: BaseAudioContext, dest: AudioNode, layers: DrumLayer[], time: number, velocity: number): Voice {
  const sources: AudioScheduledSourceNode[] = [];
  for (const layer of layers) playLayer(ctx, dest, layer, time, velocity / 127, sources);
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

/** Layer shorthands, for kits. */
export const tone = (from: number, to: number, decay: number, level: number, more: Partial<Extract<DrumLayer, { kind: 'tone' }>> = {}): DrumLayer => ({ kind: 'tone', from, to, decay, level, ...more });
export const hiss = (filter: BiquadFilterType, freq: number, decay: number, level: number, more: Partial<Extract<DrumLayer, { kind: 'noise' }>> = {}): DrumLayer => ({ kind: 'noise', filter, freq, decay, level, ...more });
export const metal = (freq: number, decay: number, level: number, more: Partial<Extract<DrumLayer, { kind: 'metal' }>> = {}): DrumLayer => ({ kind: 'metal', freq, decay, level, ...more });
export const drive = (amount: number, level: number, layers: DrumLayer[], more: { crush?: number; lowpass?: number } = {}): DrumLayer => ({ kind: 'drive', amount, level, layers, ...more });

/** A hand clap: quick bursts of band-passed noise, then a tail. */
export function clap(freq: number, level: number, tail: number, more: { q?: number; spacing?: number; bursts?: number; tailLevel?: number } = {}): DrumLayer[] {
  const { q = 2, spacing = 0.012, bursts = 3, tailLevel = level * 0.875 } = more;
  const layers: DrumLayer[] = [];
  for (let i = 0; i < bursts; i++) layers.push(hiss('bandpass', freq, 0.03, level, { q, at: i * spacing }));
  layers.push(hiss('bandpass', freq * 0.92, tail, tailLevel, { q: q * 0.75, at: bursts * spacing }));
  return layers;
}

/** A tom, conga or bongo: a skin whose pitch bends down into `freq`, with a little stick or slap. */
export function skin(freq: number, bend: number, decay: number, level: number, slap: number, slapFreq = 2000): DrumLayer[] {
  return [tone(freq * bend, freq, decay, level, { drop: Math.min(0.12, decay * 0.3) }), hiss('bandpass', slapFreq, 0.02, slap, { q: 1.5 })];
}

/** A cowbell: two square waves, band-passed. */
export function cowbell(low: number, high: number, decay: number, level: number, band = 1000): DrumLayer[] {
  const filter = { type: 'bandpass' as BiquadFilterType, freq: band, q: 1.2 };
  return [
    tone(low, low, decay, level, { wave: 'square', filter }),
    tone(high, high, decay, level, { wave: 'square', filter }),
    tone(high, high, 0.04, level, { wave: 'square', filter }),
  ];
}

/** A kit: the layers of each row, by pitch (engine/lenses/drums.ts DRUM_ROWS). */
export type DrumKit = Record<number, DrumLayer[]>;

/** The 909-style kit, the first one. */
export const KIT_909: DrumKit = {
  36: [tone(160, 45, 0.45, 1.0)], // kick
  37: [hiss('bandpass', 1800, 0.04, 0.5, { q: 6 })], // rim
  38: [tone(220, 160, 0.12, 0.4), hiss('highpass', 1500, 0.2, 0.5)], // snare
  39: clap(1200, 0.4, 0.18, { q: 2, tailLevel: 0.35 }), // clap: three quick bursts and a tail
  42: [hiss('highpass', 7500, 0.05, 0.25)], // closed hat
  46: [hiss('highpass', 7000, 0.35, 0.22)], // open hat
  51: [hiss('bandpass', 6000, 0.6, 0.12, { q: 0.8 })], // ride
  54: [hiss('bandpass', 5000, 0.03, 0.16, { q: 3 }), hiss('bandpass', 9000, 0.14, 0.14, { q: 5, at: 0.01 })], // tambourine
  82: [hiss('bandpass', 5500, 0.07, 0.2, { q: 1.5 })], // shaker
  45: [...skin(95, 1.5, 0.4, 0.75, 0.08), hiss('lowpass', 3000, 0.015, 0.12)], // low tom
  47: [...skin(125, 1.5, 0.34, 0.72, 0.08), hiss('lowpass', 3000, 0.015, 0.12)], // mid tom
  50: [...skin(165, 1.5, 0.28, 0.7, 0.08), hiss('lowpass', 3500, 0.015, 0.12)], // high tom
  64: skin(200, 1.15, 0.22, 0.6, 0.12, 2200), // low conga
  63: skin(290, 1.15, 0.18, 0.55, 0.12, 2500), // high conga
  61: skin(380, 1.1, 0.12, 0.5, 0.12, 3500), // low bongo
  60: skin(480, 1.1, 0.1, 0.48, 0.12, 4000), // high bongo
  56: cowbell(540, 800, 0.3, 0.16, 1100), // cowbell
  49: [hiss('highpass', 5000, 1.15, 0.2), hiss('bandpass', 8000, 0.7, 0.1, { q: 0.8 })], // crash
};

/** Build one hit of a kit; a pitch it doesn't have is a short noise burst. */
export function buildKitHit(ctx: BaseAudioContext, dest: AudioNode, kit: DrumKit, pitch: number, time: number, velocity: number): Voice {
  return playLayers(ctx, dest, kit[pitch] ?? [hiss('bandpass', 3000, 0.1, 0.2, { q: 2 })], time, velocity);
}

/** Build one drum hit of the 909-style kit in `ctx`, into `dest`. */
export function buildDrum(ctx: BaseAudioContext, dest: AudioNode, pitch: number, time: number, velocity: number): Voice {
  return buildKitHit(ctx, dest, KIT_909, pitch, time, velocity);
}
