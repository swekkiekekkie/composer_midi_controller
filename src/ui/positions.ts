/** Stretches of a pattern in words. */

import { TICKS_PER_BAR, TICKS_PER_BEAT, formatPosition, type Tick } from '../engine/model/time';

/** "bar 2", "bars 1–2", or "beats 1.3–2.2" when it isn't whole bars. */
export function beatsLabel(start: Tick, end: Tick): string {
  if (start % TICKS_PER_BAR === 0 && end % TICKS_PER_BAR === 0) {
    const first = start / TICKS_PER_BAR + 1;
    const last = end / TICKS_PER_BAR;
    return first === last ? `bar ${first}` : `bars ${first}–${last}`;
  }
  const from = formatPosition(start);
  const to = formatPosition(Math.floor((end - 1) / TICKS_PER_BEAT) * TICKS_PER_BEAT);
  return from === to ? `beat ${from}` : `beats ${from}–${to}`;
}
