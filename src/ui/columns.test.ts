import { describe, expect, it } from 'vitest';
import { spreadOverColumns } from './columns';

const spread = (heights: number[], count: number) => spreadOverColumns(heights, (h) => h, count);

describe('spreading families over columns', () => {
  it('gives the others the rest of the width next to a long one', () => {
    expect(spread([10, 4, 3, 3, 4], 4)).toEqual([[10], [4], [3, 3], [4]]);
  });

  it('keeps the order and everything in it, in one column if that is all there is', () => {
    expect(spread([2, 9, 1], 1)).toEqual([[2, 9, 1]]);
    expect(spread([5, 1, 1, 5, 2, 2], 3).flat()).toEqual([5, 1, 1, 5, 2, 2]);
  });

  it('uses no more columns than there are items', () => {
    expect(spread([1, 2], 6)).toEqual([[1], [2]]);
    expect(spread([], 6)).toEqual([]);
  });
});
