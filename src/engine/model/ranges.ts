/**
 * Stretches of a pattern: a selection can be several separate ones, like beat 2 of every bar.
 * A list of ranges is always in order, without overlaps, and with touching ones joined.
 */

import type { Tick } from './time';

export interface Range {
  start: Tick;
  end: Tick;
}

/** In order, joined where they touch, and without empty ones. */
export function joinRanges(ranges: Range[]): Range[] {
  const result: Range[] = [];
  for (const r of [...ranges].filter((x) => x.end > x.start).sort((a, b) => a.start - b.start)) {
    const last = result.at(-1);
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
    else result.push({ start: r.start, end: r.end });
  }
  return result;
}

/** What's left of `ranges` outside `taken`. */
export function withoutRanges(ranges: Range[], taken: Range[]): Range[] {
  let left = joinRanges(ranges);
  for (const t of taken) left = left.flatMap((r) => [{ start: r.start, end: Math.min(r.end, t.start) }, { start: Math.max(r.start, t.end), end: r.end }].filter((x) => x.end > x.start));
  return left;
}

/** The parts of `ranges` inside [start, end). */
export function clipRanges(ranges: Range[], start: Tick, end: Tick): Range[] {
  return ranges.map((r) => ({ start: Math.max(r.start, start), end: Math.min(r.end, end) })).filter((r) => r.end > r.start);
}

/** The range a moment falls in. */
export function rangeAt<T extends Range>(ranges: T[], tick: Tick): T | undefined {
  return ranges.find((r) => tick >= r.start && tick < r.end);
}

/** Whether `ranges` hold all of [start, end). */
export function coversRange(ranges: Range[], { start, end }: Range): boolean {
  return ranges.some((r) => r.start <= start && r.end >= end);
}

export function sameRanges(a: Range[], b: Range[]): boolean {
  return a.length === b.length && a.every((r, i) => r.start === b[i]!.start && r.end === b[i]!.end);
}
