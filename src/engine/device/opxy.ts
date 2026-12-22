/** What the OP-XY can take. Pure: the UI asks, only while an OP-XY is the output (long patterns, step 4). */

import { STEPS_PER_BAR } from '../model/time';
import { currentPattern, type Lane } from '../model/types';

/** An OP-XY pattern holds at most 64 steps (4 bars at x1); the owner confirmed 3 bars (48 steps) records fine. */
export const OPXY_MAX_PATTERN_STEPS = 64;

/** Why the lane's current pattern can't be recorded into the OP-XY, in words; null when it can. */
export function opxyRecordProblem(lane: Lane): string | null {
  const bars = currentPattern(lane).lengthBars;
  const steps = bars * STEPS_PER_BAR;
  if (steps <= OPXY_MAX_PATTERN_STEPS) return null;
  const max = OPXY_MAX_PATTERN_STEPS / STEPS_PER_BAR;
  return `${bars} bars is ${steps} steps. An OP-XY pattern holds at most ${OPXY_MAX_PATTERN_STEPS} (${max} bars). Make it ${max} bars or shorter to record it.`;
}
