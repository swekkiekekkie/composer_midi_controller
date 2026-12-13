import { describe, expect, it } from 'vitest';
import { clipRanges, coversRange, joinRanges, withoutRanges } from './ranges';

const r = (start: number, end: number) => ({ start, end });

describe('stretches of a pattern', () => {
  it('are kept in order and joined where they touch', () => {
    expect(joinRanges([r(8, 12), r(0, 4), r(4, 6), r(5, 5)])).toEqual([r(0, 6), r(8, 12)]);
  });

  it('can have a piece taken out of the middle', () => {
    expect(withoutRanges([r(0, 12)], [r(4, 8)])).toEqual([r(0, 4), r(8, 12)]);
    expect(withoutRanges([r(0, 4)], [r(0, 4)])).toEqual([]);
    expect(withoutRanges([r(0, 4), r(8, 12)], [r(2, 10)])).toEqual([r(0, 2), r(10, 12)]);
  });

  it('can be cut to a part, and asked what they hold', () => {
    expect(clipRanges([r(0, 4), r(8, 12)], 2, 10)).toEqual([r(2, 4), r(8, 10)]);
    expect(coversRange([r(0, 4), r(8, 12)], r(9, 12))).toBe(true);
    expect(coversRange([r(0, 4), r(8, 12)], r(2, 9))).toBe(false);
  });
});
