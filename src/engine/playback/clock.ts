/**
 * MIDI clock (FR-S6): the timing the app sends so the OP-XY plays at the app's tempo.
 *
 * MIDI clock is 24 pulses per quarter note. The app counts 96 ticks per quarter, so a pulse
 * falls on every 4th tick. Pulses are straight: swing is in the notes the app sends, not in the
 * clock. Pure, so the timing is tested without a device.
 */

import { TICKS_PER_QUARTER, type Tick } from '../model/time';

export const PULSES_PER_QUARTER = 24;
export const TICKS_PER_PULSE = TICKS_PER_QUARTER / PULSES_PER_QUARTER;

/** MIDI real-time messages. */
export const CLOCK = 0xf8;
export const START = 0xfa;
export const CONTINUE = 0xfb;
export const STOP = 0xfc;

/** The ticks in [from, to) on which a clock pulse falls. Window edges may be fractional. */
export function pulsesInWindow(from: Tick, to: Tick): Tick[] {
  const pulses: Tick[] = [];
  for (let t = Math.ceil(from / TICKS_PER_PULSE) * TICKS_PER_PULSE; t < to; t += TICKS_PER_PULSE) pulses.push(t);
  return pulses;
}

/** Milliseconds between pulses at a tempo. */
export function pulseMs(bpm: number): number {
  return 60000 / (bpm * PULSES_PER_QUARTER);
}

/**
 * The first point on a steady pulse grid (last pulse plus whole intervals) that is at or after
 * `notBefore`. Play starts there, so the pulses the device already counts on don't stutter.
 */
export function nextOnGrid(lastPulse: number, interval: number, notBefore: number): number {
  if (lastPulse >= notBefore) return lastPulse + interval;
  return lastPulse + Math.ceil((notBefore - lastPulse) / interval) * interval;
}

export type TransportMessage = 'start' | 'stop';

/** What a message from the device asks for: Start and Continue both mean play from the top here. */
export function transportOf(data: ArrayLike<number>): TransportMessage | null {
  if (data.length === 0) return null;
  if (data[0] === START || data[0] === CONTINUE) return 'start';
  if (data[0] === STOP) return 'stop';
  return null;
}
