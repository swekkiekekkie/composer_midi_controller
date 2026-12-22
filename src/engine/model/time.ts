/**
 * Musical time in ticks. Everything in the model is in ticks; seconds only exist in audio/.
 *
 * 96 ticks per quarter note gives a 16th of 24 ticks, room for triplets (32 ticks per triplet
 * 8th) and for small timing offsets like a hand-played push.
 */

export type Tick = number;

export const TICKS_PER_QUARTER = 96;
export const TICKS_PER_STEP = TICKS_PER_QUARTER / 4; // one 16th, the OP-XY's step
export const STEPS_PER_BAR = 16; // 4/4 only, for now
export const TICKS_PER_BAR = TICKS_PER_STEP * STEPS_PER_BAR;
export const TICKS_PER_BEAT = TICKS_PER_QUARTER;

/**
 * A pattern is a whole number of bars, 1 to 16 (D76; it was 1, 2 or 4 before, D19). Each
 * pattern has its own length.
 */
export type LoopBars = number;
export const MAX_PATTERN_BARS = 16;
/** The quick-pick lengths in the lane header; the stepper next to them reaches the rest. */
export const LOOP_BAR_OPTIONS = [1, 2, 4, 8, 16] as const;

/** Whether `n` is a length a pattern can have: a whole number of bars, 1 to 16. */
export function isPatternBars(n: unknown): n is LoopBars {
  return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= MAX_PATTERN_BARS;
}

export function loopTicks(bars: LoopBars): Tick {
  return bars * TICKS_PER_BAR;
}

export function snapDown(tick: Tick, grid: Tick): Tick {
  return Math.floor(tick / grid) * grid;
}

export function snapNearest(tick: Tick, grid: Tick): Tick {
  return Math.round(tick / grid) * grid;
}

/** "1.1" style position: bar.beat, both 1-based. */
export function formatPosition(tick: Tick): string {
  const bar = Math.floor(tick / TICKS_PER_BAR) + 1;
  const beat = Math.floor((tick % TICKS_PER_BAR) / TICKS_PER_BEAT) + 1;
  return `${bar}.${beat}`;
}
