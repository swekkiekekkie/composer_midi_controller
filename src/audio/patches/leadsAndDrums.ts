/**
 * Patches for the families in engine/sound/catalog/leadsAndDrums.ts (M7, D68): three leads and eight
 * drum kits. Kits are data (rows of layers, sounds.ts); a kit's Tune, Decay, Drive, Room and
 * Brightness are applied live by the engine, so they're not here. Grit is.
 */

import { buildKitHit, clap, cowbell, drive, frequency, gritInto, hiss, metal, skin, tone, type DrumKit, type DrumLayer, type Voice } from '../sounds';
import type { Patch } from './types';

type Settings = Record<string, number>;

// --- Leads -------------------------------------------------------------------------------------

/** An amplitude envelope: in, down to a sustain, and out after the note. */
function envelope(ctx: BaseAudioContext, time: number, duration: number, peak: number, attack: number, decay: number, sustain: number, release: number): GainNode {
  const env = ctx.createGain();
  const a = Math.min(attack, duration / 2);
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(peak, time + a);
  env.gain.setTargetAtTime(peak * sustain, time + a, decay / 3);
  env.gain.setTargetAtTime(0, time + duration, release / 4);
  return env;
}

function osc(ctx: BaseAudioContext, type: OscillatorType, freq: number, detune: number, level: number, into: AudioNode, sources: AudioScheduledSourceNode[]): OscillatorNode {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  const gain = ctx.createGain();
  gain.gain.value = level;
  o.connect(gain).connect(into);
  sources.push(o);
  return o;
}

function voiceOf(ctx: BaseAudioContext, env: GainNode, sources: AudioScheduledSourceNode[], time: number, end: number): Voice {
  for (const s of sources) {
    s.start(time);
    s.stop(end);
  }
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

const LEAD_RELEASE = 0.15;

/** Synth lead: one saw (Shape mixes it into a square) and a quiet sub, with vibrato that comes in. */
function synthLead(ctx: BaseAudioContext, dest: AudioNode, pitch: number, time: number, duration: number, velocity: number, s: Settings): Voice {
  const f = frequency(pitch);
  const square = (s.shape ?? 20) / 100;
  const sources: AudioScheduledSourceNode[] = [];
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 2.5;
  filter.frequency.setValueAtTime(Math.min(16000, f * 14 + 2000), time);
  filter.frequency.setTargetAtTime(Math.min(12000, f * 5 + 900), time, 0.12);
  const env = envelope(ctx, time, duration, (velocity / 127) * 0.42, 0.005, 0.4, 0.75, LEAD_RELEASE);
  filter.connect(env).connect(dest);

  const oscs = [
    osc(ctx, 'sawtooth', f, 0, 0.55 * (1 - square), filter, sources),
    osc(ctx, 'sawtooth', f, 6, 0.2 * (1 - square), filter, sources),
    osc(ctx, 'square', f, 0, 0.45 * square, filter, sources),
    osc(ctx, 'square', f / 2, 0, 0.12, filter, sources),
  ];

  // Vibrato: up to 45 cents at 5.5 Hz, fading in after the first tenth of a second, as a player does.
  const depth = ((s.vibrato ?? 0) / 100) * 45;
  if (depth > 0) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.5;
    const amount = ctx.createGain();
    amount.gain.setValueAtTime(0, time);
    amount.gain.setValueAtTime(0, time + 0.12);
    amount.gain.linearRampToValueAtTime(depth, time + 0.6);
    lfo.connect(amount);
    for (const o of oscs) amount.connect(o.detune);
    sources.push(lfo);
  }
  return voiceOf(ctx, env, sources, time, time + duration + LEAD_RELEASE * 2);
}

const BELL_RELEASE = 0.8;

/** Bell: FM, a sine modulated at 3.5 times its pitch; Metal is how hard, and a glassy partial on top. */
function bell(ctx: BaseAudioContext, dest: AudioNode, pitch: number, time: number, duration: number, velocity: number, s: Settings): Voice {
  const f = frequency(pitch);
  const m = (s.metal ?? 50) / 100;
  const sources: AudioScheduledSourceNode[] = [];
  const env = envelope(ctx, time, duration, (velocity / 127) * 0.38, 0.002, 3.6, 0, BELL_RELEASE);
  env.connect(dest);

  // High notes get less modulation, so the sidebands stay below what can be played.
  const index = (0.6 + m * 4.4) * Math.min(1, Math.sqrt(700 / f));
  const pair = (carrier: number, ratio: number, level: number, detune: number, fade: number) => {
    const c = osc(ctx, 'sine', carrier, detune, level, env, sources);
    const mod = ctx.createOscillator();
    mod.frequency.value = carrier * ratio;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(index * carrier, time);
    depth.gain.setTargetAtTime(index * carrier * 0.2, time, fade);
    mod.connect(depth).connect(c.frequency);
    sources.push(mod);
  };
  pair(f, 3.5, 0.7, 0, 0.5);
  pair(f, 3.5, 0.3, 5, 0.3); // a little beating, as a real bell has
  // The glassy strike: an inharmonic partial that fades fast, louder with more Metal.
  const strike = ctx.createGain();
  strike.gain.setValueAtTime(0.1 + m * 0.25, time);
  strike.gain.setTargetAtTime(0, time, 0.15);
  strike.connect(env);
  osc(ctx, 'sine', Math.min(15000, f * 5.43), 0, 1, strike, sources);
  return voiceOf(ctx, env, sources, time, time + duration + BELL_RELEASE * 2);
}

const HOOVER_RELEASE = 0.3;

/**
 * Hoover: five detuned saws and one an octave down, all dipping in pitch at the start (Dive), then a
 * chorus of two slowly wobbling delays.
 */
function hoover(ctx: BaseAudioContext, dest: AudioNode, pitch: number, time: number, duration: number, velocity: number, s: Settings): Voice {
  const f = frequency(pitch);
  const spread = (s.width ?? 60) / 50;
  const dive = ((s.dive ?? 45) / 100) * 1000; // cents, up to most of an octave
  const sources: AudioScheduledSourceNode[] = [];
  const end = time + duration + HOOVER_RELEASE * 2;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(Math.min(16000, f * 16 + 3000), time);
  filter.frequency.setTargetAtTime(Math.min(12000, f * 8 + 1500), time, 0.15);
  const env = envelope(ctx, time, duration, (velocity / 127) * 0.4, 0.01, 0.5, 0.85, HOOVER_RELEASE);
  filter.connect(env);

  const bend = ctx.createConstantSource();
  bend.offset.setValueAtTime(-dive * 0.4, time);
  bend.offset.linearRampToValueAtTime(-dive, time + 0.04);
  bend.offset.setTargetAtTime(0, time + 0.04, 0.07);
  sources.push(bend);
  const oscs = [-22, -9, 0, 9, 22].map((d) => osc(ctx, 'sawtooth', f, d * spread, 0.14, filter, sources));
  oscs.push(osc(ctx, 'sawtooth', f / 2, 4 * spread, 0.22, filter, sources));
  for (const o of oscs) bend.connect(o.detune);

  // Chorus: the dry sound and two copies, delayed 12 and 19 ms, each wobbling a few ms.
  env.connect(dest);
  for (const [delay, rate] of [[0.012, 0.6], [0.019, 0.83]] as const) {
    const line = ctx.createDelay(0.05);
    line.delayTime.value = delay;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = rate;
    const wobble = ctx.createGain();
    wobble.gain.value = 0.003 * Math.max(0.3, spread);
    lfo.connect(wobble).connect(line.delayTime);
    const level = ctx.createGain();
    level.gain.value = 0.6;
    env.connect(line).connect(level).connect(dest);
    sources.push(lfo);
  }
  return voiceOf(ctx, env, sources, time, end);
}

// --- Drum kits ---------------------------------------------------------------------------------

/** The 808: a long boom, two-tone snare, six-square metal hats and cymbals, its toms and congas. */
const KIT_808: DrumKit = {
  36: [drive(0.15, 1.0, [tone(120, 49, 1.6, 1.0, { drop: 0.08 })]), hiss('lowpass', 3000, 0.008, 0.15)],
  37: [tone(1700, 1700, 0.025, 0.35), tone(480, 480, 0.03, 0.3), hiss('highpass', 3000, 0.01, 0.12)],
  38: [tone(250, 238, 0.15, 0.42), tone(480, 476, 0.1, 0.2), hiss('highpass', 2500, 0.17, 0.42)],
  39: clap(1000, 0.4, 0.3, { q: 1.5, spacing: 0.01, bursts: 4, tailLevel: 0.36 }),
  42: [metal(8000, 0.06, 0.4)],
  46: [metal(8000, 0.5, 0.4)],
  51: [metal(6000, 1.2, 0.3, { q: 0.8 })],
  54: [metal(10000, 0.05, 0.2), hiss('bandpass', 9000, 0.15, 0.15, { q: 4, at: 0.01 })],
  82: [hiss('highpass', 6000, 0.045, 0.22, { attack: 0.005 })],
  45: [...skin(80, 1.25, 0.5, 0.75, 0.04), hiss('bandpass', 640, 0.05, 0.05)],
  47: [...skin(110, 1.25, 0.42, 0.72, 0.04), hiss('bandpass', 880, 0.05, 0.05)],
  50: [...skin(150, 1.25, 0.36, 0.7, 0.04), hiss('bandpass', 1200, 0.05, 0.05)],
  64: skin(220, 1.1, 0.22, 0.6, 0.05, 2200),
  63: skin(310, 1.1, 0.18, 0.56, 0.05, 2500),
  61: skin(400, 1.08, 0.12, 0.5, 0.06, 3500),
  60: skin(520, 1.08, 0.1, 0.48, 0.06, 4000),
  56: cowbell(540, 800, 0.4, 0.18, 1100),
  49: [metal(7000, 2.2, 0.3), hiss('highpass', 5000, 1.8, 0.12)],
};

/** The 707: sampled and crisp, a thinner, tighter kick and bright noise. */
const KIT_707: DrumKit = {
  36: [tone(180, 55, 0.35, 0.95, { drop: 0.04 }), hiss('lowpass', 5000, 0.01, 0.22)],
  37: [tone(1900, 1900, 0.02, 0.35), hiss('bandpass', 3500, 0.02, 0.25, { q: 3 })],
  38: [tone(260, 190, 0.08, 0.3), hiss('bandpass', 4500, 0.15, 0.5, { q: 0.6 })],
  39: clap(1400, 0.4, 0.15, { q: 1.5, spacing: 0.009 }),
  42: [hiss('highpass', 9000, 0.04, 0.28), metal(10000, 0.03, 0.2)],
  46: [hiss('highpass', 8500, 0.3, 0.22), metal(10000, 0.25, 0.15)],
  51: [metal(7000, 0.8, 0.25), hiss('bandpass', 8000, 0.6, 0.06)],
  54: [hiss('bandpass', 7000, 0.025, 0.15, { q: 2 }), hiss('bandpass', 10000, 0.15, 0.16, { q: 4, at: 0.01 }), hiss('bandpass', 9000, 0.1, 0.1, { q: 4, at: 0.04 })],
  82: [hiss('highpass', 7000, 0.05, 0.18)],
  45: [...skin(100, 1.4, 0.3, 0.68, 0.06, 1500)],
  47: [...skin(135, 1.4, 0.27, 0.66, 0.06, 1800)],
  50: [...skin(175, 1.4, 0.24, 0.64, 0.06, 2100)],
  64: skin(210, 1.15, 0.18, 0.56, 0.1, 2500),
  63: skin(300, 1.15, 0.15, 0.52, 0.1, 3000),
  61: skin(390, 1.1, 0.09, 0.48, 0.1, 4000),
  60: skin(500, 1.1, 0.08, 0.46, 0.1, 4500),
  56: cowbell(560, 835, 0.25, 0.16, 1300),
  49: [hiss('highpass', 6000, 1.3, 0.17), metal(9000, 1.0, 0.18)],
};

/** Every row of a kit with a little record hiss under it, fading with the hit. */
const withHiss = (kit: DrumKit, level: number): DrumKit =>
  Object.fromEntries(Object.entries(kit).map(([pitch, layers]) => [pitch, [...layers, hiss('bandpass', 3500, 0.5, level, { q: 0.4 })]]));

/** Dusty: soft hits as if from records: each row a little saturated, crushed and darkened. */
const dusted = (layers: DrumLayer[], level = 0.9): DrumLayer[] => [drive(0, level, layers, { crush: 45, lowpass: 6500 })];
const KIT_DUSTY: DrumKit = withHiss(
  {
    36: dusted([tone(110, 52, 0.5, 0.95, { drop: 0.05 }), hiss('lowpass', 1200, 0.04, 0.25)]),
    37: dusted([tone(1100, 1100, 0.03, 0.25, { wave: 'triangle' }), hiss('bandpass', 2200, 0.03, 0.3, { q: 4 })]),
    38: dusted([tone(200, 175, 0.12, 0.35), hiss('bandpass', 2500, 0.25, 0.45, { q: 0.7 }), hiss('bandpass', 1800, 0.35, 0.12, { at: 0.01 })]),
    39: dusted(clap(1000, 0.35, 0.25, { q: 1.2, spacing: 0.013 })),
    42: dusted([hiss('bandpass', 7000, 0.05, 0.25, { q: 0.8 }), metal(6500, 0.04, 0.12)]),
    46: dusted([hiss('bandpass', 6500, 0.4, 0.2, { q: 0.7 }), metal(6500, 0.3, 0.08)]),
    51: dusted([metal(4800, 1.1, 0.25, { q: 1.5 }), hiss('bandpass', 5500, 0.8, 0.06)]),
    54: dusted([hiss('bandpass', 6000, 0.03, 0.15, { q: 3 }), hiss('bandpass', 8000, 0.18, 0.14, { q: 4, at: 0.01 })]),
    82: dusted([hiss('bandpass', 5000, 0.08, 0.2, { q: 1.2, attack: 0.015 })]),
    45: dusted([...skin(90, 1.3, 0.4, 0.62, 0.03, 800)]),
    47: dusted([...skin(120, 1.3, 0.35, 0.6, 0.03, 1000)]),
    50: dusted([...skin(155, 1.3, 0.3, 0.58, 0.03, 1200)]),
    64: dusted(skin(190, 1.08, 0.25, 0.55, 0.12, 1500)),
    63: dusted(skin(270, 1.08, 0.2, 0.52, 0.12, 1800)),
    61: dusted(skin(360, 1.06, 0.13, 0.48, 0.12, 2500)),
    60: dusted(skin(460, 1.06, 0.11, 0.46, 0.12, 3000)),
    56: dusted(cowbell(545, 815, 0.3, 0.14, 900)),
    49: dusted([hiss('bandpass', 5000, 1.6, 0.16, { q: 0.5 }), metal(5000, 1.2, 0.12)]),
  },
  0.012,
);

/** Funk: an acoustic kit, close and dry. Skins with overtones, snare wires, hats from dense metal. */
const acousticTom = (f: number, decay: number): DrumLayer[] => [
  tone(f * 1.15, f, decay, 0.62, { drop: 0.12 }),
  tone(f * 1.6, f * 1.5, decay * 0.35, 0.14),
  hiss('lowpass', 3000, 0.015, 0.16),
];
const KIT_FUNK: DrumKit = {
  36: [tone(95, 58, 0.35, 0.95, { drop: 0.03 }), tone(160, 110, 0.06, 0.25), hiss('lowpass', 2500, 0.012, 0.35, { q: 0.7 })],
  37: [tone(520, 520, 0.04, 0.25, { wave: 'triangle' }), hiss('bandpass', 1700, 0.04, 0.35, { q: 3 }), tone(1300, 1300, 0.02, 0.12)],
  38: [tone(200, 180, 0.1, 0.35), tone(340, 330, 0.07, 0.15), hiss('bandpass', 4000, 0.28, 0.45, { q: 0.5 }), hiss('highpass', 1500, 0.02, 0.3)],
  39: clap(1300, 0.35, 0.12, { q: 1, spacing: 0.014 }),
  42: [metal(9000, 0.045, 0.28, { scale: 1.6, q: 0.7 }), hiss('bandpass', 10000, 0.04, 0.12)],
  46: [metal(8500, 0.7, 0.3, { scale: 1.6, q: 0.7 }), hiss('bandpass', 9000, 0.6, 0.1, { q: 0.8 })],
  51: [metal(5500, 1.6, 0.25, { scale: 2.2, q: 1.2 }), hiss('bandpass', 7000, 1.2, 0.05, { q: 2 })],
  54: [hiss('bandpass', 6500, 0.03, 0.16, { q: 3 }), hiss('bandpass', 9500, 0.2, 0.15, { q: 4, at: 0.01 })],
  82: [hiss('bandpass', 6500, 0.09, 0.17, { attack: 0.02 })],
  45: acousticTom(82, 0.6),
  47: acousticTom(110, 0.5),
  50: acousticTom(147, 0.4),
  64: [...skin(185, 1.05, 0.3, 0.55, 0.15, 2500), tone(296, 296, 0.06, 0.12)],
  63: [...skin(260, 1.05, 0.25, 0.52, 0.15, 2800), tone(416, 416, 0.05, 0.11)],
  61: skin(380, 1.05, 0.14, 0.48, 0.15, 4000),
  60: skin(470, 1.05, 0.12, 0.46, 0.15, 4500),
  56: [...cowbell(590, 880, 0.35, 0.15, 1500), hiss('bandpass', 3000, 0.01, 0.1)],
  49: [metal(6000, 2.0, 0.3, { scale: 2 }), hiss('highpass', 4000, 1.8, 0.13)],
};

/** Minimal: short, dry and clicky; a tight kick, ticks for hats, sine blips for percussion. */
const KIT_MINIMAL: DrumKit = {
  36: [tone(150, 50, 0.28, 1.0, { drop: 0.025 }), hiss('highpass', 2000, 0.004, 0.25)],
  37: [tone(2200, 2200, 0.012, 0.4), hiss('bandpass', 4000, 0.01, 0.2, { q: 6 })],
  38: [tone(240, 200, 0.05, 0.25), hiss('highpass', 3000, 0.07, 0.35)],
  39: clap(1600, 0.3, 0.06, { spacing: 0.008 }),
  42: [hiss('highpass', 10000, 0.02, 0.25)],
  46: [hiss('highpass', 9000, 0.14, 0.18), metal(11000, 0.1, 0.12)],
  51: [metal(8000, 0.35, 0.22)],
  54: [hiss('bandpass', 9000, 0.06, 0.12, { q: 6 })],
  82: [hiss('highpass', 8000, 0.03, 0.2)],
  45: skin(110, 1.2, 0.15, 0.55, 0.03, 3000),
  47: skin(150, 1.2, 0.13, 0.53, 0.03, 3000),
  50: skin(200, 1.2, 0.11, 0.5, 0.03, 3000),
  64: skin(260, 1, 0.08, 0.45, 0.05, 4000),
  63: skin(350, 1, 0.07, 0.43, 0.05, 4000),
  61: skin(450, 1, 0.05, 0.42, 0.05, 5000),
  60: skin(600, 1, 0.045, 0.4, 0.05, 5000),
  56: cowbell(800, 1200, 0.08, 0.12, 1600),
  49: [hiss('highpass', 6000, 0.8, 0.13)],
};

/** Hardgroove: a pitched, driven kick; tight, gritty hats; a loose open hat and ride; lively percussion. */
const KIT_HARDGROOVE: DrumKit = {
  36: [drive(0.5, 0.75, [tone(200, 58, 0.4, 1.0, { drop: 0.035 })], { lowpass: 7000 }), hiss('bandpass', 3500, 0.006, 0.3)],
  37: [drive(0.4, 0.2, [tone(1600, 1600, 0.03, 0.6, { wave: 'square', filter: { type: 'bandpass', freq: 1700, q: 3 } }), hiss('bandpass', 2500, 0.025, 0.6, { q: 4 })])],
  38: [drive(0.3, 0.4, [tone(230, 185, 0.1, 0.45), hiss('highpass', 1800, 0.14, 0.6)])],
  39: clap(1200, 0.42, 0.2, { q: 2, spacing: 0.011, bursts: 4 }),
  42: [metal(9000, 0.04, 0.35), hiss('highpass', 9000, 0.035, 0.15)],
  46: [metal(8000, 0.45, 0.35), hiss('highpass', 7500, 0.5, 0.13)],
  51: [metal(6000, 1.4, 0.3, { scale: 1.5 }), hiss('bandpass', 8000, 1.1, 0.06, { q: 1.5 })],
  54: [hiss('bandpass', 7000, 0.03, 0.18, { q: 3 }), hiss('bandpass', 10000, 0.16, 0.17, { q: 5, at: 0.01 }), hiss('bandpass', 9000, 0.1, 0.12, { q: 5, at: 0.03 })],
  82: [hiss('highpass', 6500, 0.06, 0.22, { attack: 0.01 })],
  45: [drive(0.3, 0.56, skin(95, 1.6, 0.35, 0.8, 0.12, 2000))],
  47: [drive(0.3, 0.55, skin(130, 1.6, 0.3, 0.8, 0.12, 2200))],
  50: [drive(0.3, 0.54, skin(175, 1.6, 0.26, 0.8, 0.12, 2500))],
  64: skin(210, 1.2, 0.22, 0.65, 0.2, 2500),
  63: skin(300, 1.2, 0.18, 0.62, 0.2, 2800),
  61: skin(400, 1.15, 0.12, 0.55, 0.2, 4000),
  60: skin(520, 1.15, 0.1, 0.52, 0.2, 4500),
  56: cowbell(560, 845, 0.3, 0.18, 1100),
  49: [metal(7000, 2.0, 0.32), hiss('highpass', 5000, 1.8, 0.14)],
};

/** DnB: a tight, short kick, a bright snare with a crack on top, crisp hats and a pinging ride. */
const KIT_DNB: DrumKit = {
  36: [drive(0.25, 0.75, [tone(170, 55, 0.3, 1.0, { drop: 0.03 })]), hiss('highpass', 3000, 0.006, 0.3)],
  37: [tone(1800, 1800, 0.02, 0.3), hiss('bandpass', 3500, 0.02, 0.3, { q: 4 })],
  38: [drive(0.3, 0.35, [tone(260, 200, 0.12, 0.8)]), hiss('highpass', 2000, 0.18, 0.5), hiss('bandpass', 5000, 0.015, 0.45, { q: 0.8 })],
  39: clap(1500, 0.4, 0.17, { q: 1.5 }),
  42: [hiss('highpass', 10000, 0.035, 0.25), metal(11000, 0.03, 0.2, { scale: 1.8 })],
  46: [hiss('highpass', 9000, 0.28, 0.2), metal(10000, 0.25, 0.18, { scale: 1.8 })],
  51: [metal(7500, 1.1, 0.28, { scale: 2 }), hiss('bandpass', 9000, 0.9, 0.07, { q: 2 })],
  54: [hiss('bandpass', 8000, 0.025, 0.15, { q: 3 }), hiss('bandpass', 11000, 0.12, 0.15, { q: 5, at: 0.01 })],
  82: [hiss('highpass', 8000, 0.045, 0.2)],
  45: skin(100, 1.5, 0.3, 0.7, 0.08, 2000),
  47: skin(140, 1.5, 0.26, 0.68, 0.08, 2400),
  50: skin(190, 1.5, 0.22, 0.66, 0.08, 2800),
  64: skin(220, 1.15, 0.18, 0.56, 0.12, 2600),
  63: skin(310, 1.15, 0.15, 0.52, 0.12, 3000),
  61: skin(420, 1.1, 0.09, 0.48, 0.12, 4200),
  60: skin(540, 1.1, 0.08, 0.46, 0.12, 4800),
  56: cowbell(560, 835, 0.25, 0.16, 1300),
  49: [hiss('highpass', 6000, 1.6, 0.16), metal(9000, 1.2, 0.18, { scale: 1.8 })],
};

/**
 * Schranz: everything driven hard. The kick is a sine an octave pair and a noise thud distorted
 * together into a pounding, slightly tonal square-ish boom; hats and percussion metal and noise
 * driven; claps driven and crushed.
 */
const KIT_SCHRANZ: DrumKit = {
  36: [drive(0.95, 0.62, [tone(240, 60, 0.6, 1.0, { drop: 0.045 }), tone(120, 120, 0.3, 0.3, { wave: 'triangle' }), hiss('bandpass', 1200, 0.08, 0.35, { q: 0.7 })], { lowpass: 5000 })],
  37: [drive(0.7, 0.2, [tone(1500, 1500, 0.04, 0.5, { wave: 'square' }), hiss('bandpass', 3000, 0.03, 0.4, { q: 3 })])],
  38: [drive(0.8, 0.5, [tone(220, 170, 0.12, 0.6), hiss('highpass', 1500, 0.2, 0.7)], { lowpass: 9000 })],
  39: [drive(0.85, 0.2, clap(1300, 0.6, 0.25, { q: 1.5, spacing: 0.01, bursts: 4 }), { crush: 70, lowpass: 9000 })],
  42: [drive(0.6, 0.15, [metal(9000, 0.05, 0.8, { scale: 1.3 }), hiss('highpass', 8000, 0.05, 0.3)])],
  46: [drive(0.6, 0.13, [metal(8000, 0.4, 0.8, { scale: 1.3 }), hiss('highpass', 7000, 0.4, 0.3)])],
  51: [drive(0.5, 0.09, [metal(5000, 1.2, 1.0, { scale: 1.7, q: 2 }), hiss('bandpass', 7000, 1.0, 0.2)])],
  54: [drive(0.6, 0.1, [hiss('bandpass', 7000, 0.03, 0.5, { q: 2 }), hiss('bandpass', 10000, 0.16, 0.5, { q: 4, at: 0.01 })])],
  82: [drive(0.5, 0.12, [hiss('highpass', 6000, 0.06, 0.5)])],
  45: [drive(0.8, 0.35, skin(90, 1.8, 0.3, 1.0, 0.3, 1500), { lowpass: 6000 })],
  47: [drive(0.8, 0.34, skin(120, 1.8, 0.27, 1.0, 0.3, 1500), { lowpass: 6000 })],
  50: [drive(0.8, 0.33, skin(160, 1.8, 0.24, 1.0, 0.3, 1800), { lowpass: 7000 })],
  64: [drive(0.6, 0.25, skin(220, 1.3, 0.18, 1.0, 0.3, 2500))],
  63: [drive(0.6, 0.24, skin(300, 1.3, 0.15, 1.0, 0.3, 2800))],
  61: [drive(0.6, 0.22, skin(420, 1.2, 0.1, 1.0, 0.3, 4000))],
  60: [drive(0.6, 0.21, skin(540, 1.2, 0.09, 1.0, 0.3, 4500))],
  56: [drive(0.7, 0.12, cowbell(560, 845, 0.3, 0.6, 1200))],
  49: [drive(0.5, 0.12, [metal(6000, 1.8, 1.0, { scale: 1.5 }), hiss('highpass', 4000, 1.6, 0.5)])],
};

/** Each kit, by family id, and how long its longest hit rings. Exported for the tests. */
export const KITS: Record<string, { kit: DrumKit; seconds: number }> = {
  kit808: { kit: KIT_808, seconds: 2.4 },
  kit707: { kit: KIT_707, seconds: 1.4 },
  dusty: { kit: KIT_DUSTY, seconds: 1.7 },
  funk: { kit: KIT_FUNK, seconds: 2.1 },
  minimal: { kit: KIT_MINIMAL, seconds: 1.0 },
  hardgroove: { kit: KIT_HARDGROOVE, seconds: 2.1 },
  dnb: { kit: KIT_DNB, seconds: 1.7 },
  schranz: { kit: KIT_SCHRANZ, seconds: 1.9 },
};

const kitPatch = (kit: DrumKit, renderSeconds: number): Patch => ({
  build: (ctx, dest, pitch, time, _duration, velocity, settings) => buildKitHit(ctx, gritInto(ctx, dest, settings.grit), kit, pitch, time, velocity),
  release: 0,
  renderSeconds,
  drum: true,
});

export const PATCHES: Record<string, Patch> = {
  synthLead: { build: synthLead, release: LEAD_RELEASE, renderSeconds: 3 },
  bell: { build: bell, release: BELL_RELEASE, renderSeconds: 5 },
  hoover: { build: hoover, release: HOOVER_RELEASE, renderSeconds: 3 },
  ...Object.fromEntries(Object.entries(KITS).map(([id, { kit, seconds }]) => [id, kitPatch(kit, seconds)])),
};
