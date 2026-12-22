import { describe, expect, it } from 'vitest';
import { clips, peakOf, toDb, trimmedLength } from './measure';

describe('peak', () => {
  it('is the largest absolute sample over the channels', () => {
    expect(peakOf([Float32Array.from([0.1, -0.5]), Float32Array.from([0.2, 0.3])])).toBeCloseTo(0.5);
    expect(peakOf([])).toBe(0);
  });
  it('in dB, with silence at -Infinity and clipping beyond 1', () => {
    expect(toDb(1)).toBeCloseTo(0);
    expect(toDb(0.5)).toBeCloseTo(-6.02, 1);
    expect(toDb(0)).toBe(-Infinity);
    expect(clips(1)).toBe(false);
    expect(clips(1.2)).toBe(true);
  });
});

describe('trimmedLength', () => {
  const rate = 1000;
  const make = (n: number, lastSound: number) => {
    const c = new Float32Array(n);
    if (lastSound >= 0) c[lastSound] = 0.5;
    return [c, new Float32Array(n)];
  };
  it('cuts silence after the last sound, keeping a quarter second', () => {
    expect(trimmedLength(make(10000, 2000), rate, 0)).toBe(2001 + 250);
  });
  it('never cuts into the body', () => {
    expect(trimmedLength(make(10000, 2000), rate, 5000)).toBe(5000);
  });
  it('never returns more than there is', () => {
    expect(trimmedLength(make(2100, 2000), rate, 0)).toBe(2100);
  });
  it('a silent file is cut to its body', () => {
    expect(trimmedLength(make(10000, -1), rate, 3000)).toBe(3000);
  });
  it('looks at every channel', () => {
    const [a, b] = make(10000, 1000);
    b![4000] = 0.1;
    expect(trimmedLength([a!, b!], rate, 0)).toBe(4001 + 250);
  });
});
