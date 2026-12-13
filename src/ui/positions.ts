/** Stretches of a pattern in words. */

import type { Range } from '../engine/model/ranges';
import { TICKS_PER_BAR, TICKS_PER_BEAT, formatPosition } from '../engine/model/time';

/** "bar 2", "bars 1–2", or "beats 1.3–2.2" when it isn't whole bars. */
function stretchLabel({ start, end }: Range): string {
  if (start % TICKS_PER_BAR === 0 && end % TICKS_PER_BAR === 0) {
    const first = start / TICKS_PER_BAR + 1;
    const last = end / TICKS_PER_BAR;
    return first === last ? `bar ${first}` : `bars ${first}–${last}`;
  }
  const from = formatPosition(start);
  const to = formatPosition(Math.floor((end - 1) / TICKS_PER_BEAT) * TICKS_PER_BEAT);
  return from === to ? `beat ${from}` : `beats ${from}–${to}`;
}

/** Up to three stretches by name ("beat 1.2, beat 2.2"), more as a count ("6 beats in 4 places"). */
export function beatsLabel(ranges: Range[]): string {
  if (ranges.length <= 3) return ranges.map(stretchLabel).join(', ');
  const beats = ranges.reduce((sum, r) => sum + (r.end - r.start) / TICKS_PER_BEAT, 0);
  return `${beats} beats in ${ranges.length} places`;
}
