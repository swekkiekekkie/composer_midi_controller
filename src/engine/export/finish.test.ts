import { describe, expect, it } from 'vitest';
import { foldTail, gainFor, normalize } from './finish';
import { peakOf, toDb } from './measure';

const f = (...xs: number[]) => Float32Array.from(xs);

describe('foldTail', () => {
  it('adds the tail onto the start, sample for sample', () => {
    const [out] = foldTail([f(1, 2, 3, 4, 10, 20)], 4);
    expect([...out!]).toEqual([11, 22, 3, 4]);
  });

  it('is exactly the body long, and leaves a file without a tail as it is', () => {
    const [out] = foldTail([f(1, 2, 3, 4)], 4);
    expect([...out!]).toEqual([1, 2, 3, 4]);
    expect(foldTail([f(1, 2)], 4)[0]).toHaveLength(4);
  });

  it('wraps round when the tail is longer than the body', () => {
    const [out] = foldTail([f(1, 1, 5, 5, 7, 7, 9)], 3);
    expect([...out!]).toEqual([15, 8, 12]);
  });

  it('keeps the energy of the tail, now at the start', () => {
    const body = new Float32Array(100);
    const tail = new Float32Array(20).fill(0.25);
    const [out] = foldTail([Float32Array.from([...body, ...tail])], 100);
    expect(out!.slice(0, 20).every((x) => x === 0.25)).toBe(true);
    expect(out!.slice(20).every((x) => x === 0)).toBe(true);
  });

  it('folds each channel on its own', () => {
    const [l, r] = foldTail([f(1, 0, 1), f(0, 2, 2)], 2);
    expect([...l!]).toEqual([2, 0]);
    expect([...r!]).toEqual([2, 2]);
  });
});

describe('normalize', () => {
  it('brings the peak of all channels to -1 dBFS', () => {
    const out = normalize([f(0.1, -0.2), f(0.05, 0.4)]);
    expect(toDb(peakOf(out))).toBeCloseTo(-1, 5);
  });

  it('keeps the balance between channels and samples', () => {
    const [l, r] = normalize([f(0.1, -0.2), f(0.05, 0.4)]);
    expect(l![1]! / l![0]!).toBeCloseTo(-2, 5);
    expect(r![1]! / l![0]!).toBeCloseTo(4, 5);
  });

  it('turns a clipping file down, and leaves silence alone', () => {
    expect(toDb(peakOf(normalize([f(0.5, 1.6)])))).toBeCloseTo(-1, 5);
    expect(normalize([f(0, 0)])[0]).toEqual(f(0, 0));
    expect(gainFor(0)).toBe(1);
  });

  it('returns new arrays', () => {
    const input = f(0.5);
    normalize([input]);
    expect(input[0]).toBe(0.5);
  });
});
