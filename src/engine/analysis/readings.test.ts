import { describe, expect, it } from 'vitest';
import { formatChord } from '../theory/chord';
import { readChord } from './readings';

// Pitch classes, for readability.
const C = 0, E = 4, G = 7, A = 9, Bb = 10, B = 11;

const top = (pcs: number[], bass: number) => readChord({ pitchClasses: pcs, bass }).map((r) => formatChord(r.chord));

describe('chord readings (P3 examples)', () => {
  it('reads C E G alone as C', () => {
    expect(top([C, E, G], C)[0]).toBe('C');
  });

  it('reads C E G with a melody B♭ as C7', () => {
    expect(top([C, E, G, Bb], C)[0]).toBe('C7');
  });

  it('reads C E G over an A bass as Am7', () => {
    expect(top([C, E, G], A)[0]).toBe('Am7');
  });

  it('reads C E G over a G bass as C/G', () => {
    expect(top([C, E, G], G)[0]).toBe('C/G');
  });

  it('reads C E G B alone as Cmaj7, with rootless Am9 among the alternatives (S1)', () => {
    const readings = top([C, E, G, B], C);
    expect(readings[0]).toBe('Cmaj7');
    expect(readings.some((r) => r.startsWith('Am9'))).toBe(true);
  });

  it('reads C E G B over an A bass as Am9 (S1)', () => {
    expect(top([C, E, G, B], A)[0]).toBe('Am9');
  });

  it('returns nothing for a single note', () => {
    expect(readChord({ pitchClasses: [C], bass: C })).toEqual([]);
  });
});
