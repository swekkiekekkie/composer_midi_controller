/**
 * A minimal in-browser preview sound (D4, D23). This is the first of the small set: a soft
 * keys/stab voice. More voices and a proper scheduler come in M1.
 */

import type { Midi } from '../engine/theory/pitch';

let context: AudioContext | null = null;

function audio(): AudioContext {
  // Browsers only allow audio after a user gesture, so the context is created lazily.
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
}

function frequency(midi: Midi): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Play notes together for `seconds`, starting now. */
export function playChord(notes: Midi[], seconds = 1.2): void {
  const ctx = audio();
  const now = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.value = 0.5 / Math.max(1, Math.sqrt(notes.length));

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2400, now);
  filter.frequency.exponentialRampToValueAtTime(700, now + seconds);
  filter.connect(out).connect(ctx.destination);

  for (const midi of notes) {
    for (const [type, detune] of [
      ['triangle', 0],
      ['sawtooth', 7],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = frequency(midi);
      osc.detune.value = detune;
      const env = ctx.createGain();
      const level = type === 'sawtooth' ? 0.25 : 0.6;
      env.gain.setValueAtTime(0, now);
      env.gain.linearRampToValueAtTime(level, now + 0.01);
      env.gain.exponentialRampToValueAtTime(level * 0.4, now + 0.3);
      env.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
      osc.connect(env).connect(filter);
      osc.start(now);
      osc.stop(now + seconds + 0.05);
    }
  }
}
