import { describe, expect, it } from 'vitest';
import { boundaries, QUANTUM, splitByStart } from './chunks';

describe('boundaries', () => {
  it('pauses about every 8 s, on whole render quanta, inside the file', () => {
    const b = boundaries(30, 44100);
    expect(b).toHaveLength(3);
    for (const t of b) {
      expect(Math.round(t * 44100) % QUANTUM).toBe(0);
      expect(t).toBeLessThan(30);
    }
    expect(b[0]).toBeGreaterThanOrEqual(8);
    expect(b[0]).toBeLessThan(8.01);
    expect(b[1]! - b[0]!).toBeCloseTo(b[0]!, 6);
  });

  it('has none for a file of one window or less', () => {
    expect(boundaries(8, 44100)).toEqual([]);
    expect(boundaries(3, 44100)).toEqual([]);
  });
});

describe('splitByStart', () => {
  it('puts a note in the window it starts in, a note on the boundary in the later one', () => {
    const w = splitByStart([0, 7.9, 8, 15, 16, 40], (x) => x, [8, 16]);
    expect(w).toEqual([[0, 7.9], [8, 15], [16, 40]]);
  });

  it('keeps every item once, in order', () => {
    const items = Array.from({ length: 50 }, (_, i) => i * 0.7);
    const w = splitByStart(items, (x) => x, [8, 16, 24]);
    expect(w.flat()).toEqual(items);
  });
});
