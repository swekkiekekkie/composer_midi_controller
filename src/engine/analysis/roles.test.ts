import { describe, expect, it } from 'vitest';
import { parseChordSymbol } from '../theory/chord';
import { guessKey, keyName, roleOf } from './roles';

const chord = (s: string) => parseChordSymbol(s)!;
const key = (...symbols: string[]) => keyName(guessKey(symbols.map((s) => ({ chord: chord(s), ticks: 384 })))!);
const why = (at: number, ...symbols: string[]) => {
  const chords = symbols.map(chord);
  const n = chords.length;
  return roleOf(chords[at]!, chords[(at + 1) % n], chords[(at + n - 1) % n], guessKey(chords.map((c) => ({ chord: c, ticks: 384 })))).short;
};

describe('the key of a few chords', () => {
  it.each([
    [['C6', 'A7', 'Dm7', 'G7'], 'C major'],
    [['C', 'Am', 'Dm', 'G'], 'C major'],
    [['Am7', 'Dm7'], 'A minor'],
    [['Am', 'G', 'F', 'Dm'], 'A minor'],
    [['Am9', 'D13'], 'A minor'],
    [['Dm7', 'G7', 'Cmaj7', 'Cmaj7'], 'C major'],
    [['Dm7b5', 'G7b9', 'Cm7', 'Cm7'], 'C minor'],
    [['Cmaj7', 'Fmaj7'], 'C major'],
    [['Fm7'], 'F minor'],
    [['Am', 'Am', 'F', 'G'], 'A minor'],
    [['Em', 'Am', 'Bm'], 'E minor'],
  ])('%j is in %s', (symbols, expected) => expect(key(...symbols)).toBe(expected));
});

describe('why a chord is there', () => {
  it('says what it does to the next one', () => {
    expect(why(1, 'C6', 'A7', 'Dm7', 'G7')).toMatch(/A7 borrows the pull of a chord that leads home, to lead into Dm7/); // S9 step 6
    expect(why(3, 'C6', 'A7', 'Dm7', 'G7')).toMatch(/G7 is tension that goes home: it leads to C6/);
    expect(why(2, 'C6', 'A7', 'Dm7', 'G7')).toMatch(/Dm7 prepares G7/);
    expect(why(3, 'C', 'Am', 'Dm', 'D♭7')).toMatch(/D♭7 slides into C/);
    expect(why(1, 'Cmaj7', 'B♭7')).toMatch(/B♭7 comes home from the side/);
    expect(why(1, 'C', 'C♯dim7', 'Dm7', 'G7')).toMatch(/stepping stone to Dm7/);
    expect(why(1, 'C', 'Fm', 'C', 'G7')).toMatch(/minor version/);
  });

  it('knows home, staying put, and a moved shape', () => {
    expect(why(0, 'Am7', 'Dm7')).toMatch(/Am7 is home, if you hear this in A minor/);
    expect(why(1, 'Am7', 'Dm7')).toMatch(/Dm7 is a step away from home/);
    expect(why(0, 'Fm7', 'Fm7')).toMatch(/Nothing has to move/);
    expect(why(1, 'Am9', 'F♯m9', 'Fm9')).toMatch(/same kind of chord as Am9, at another height/);
  });
});
