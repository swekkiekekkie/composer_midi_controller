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

describe('the key of common loops (found by the check of M5)', () => {
  const loop = (text: string) => text.split(' ').map((c) => ({ chord: parseChordSymbol(c)!, ticks: 384 }));
  it.each([
    ['Dm7 G7 Cmaj7 A7', 'C major'],
    ['Em7 A7 Dm7 G7', 'C major'],
    ['Am7 Dm7 G7 Cmaj7', 'C major'],
    ['Am9 Dm9 G13 Cmaj9', 'C major'],
    ['F♯m7 Bm7 E7 Amaj7', 'A major'],
    ['Am7 D7 Gmaj7 E7', 'G major'],
    ['Gm7 C7 Fmaj7 D7', 'F major'],
    ['Bm7♭5 E7 Am6 A7', 'A minor'],
    ['C7 F7 C7 G7', 'C major'],
    ['C7 F7 C7 C7', 'C major'],
    ['C7 F7', 'C major'],
    ['E7 A7 D7 G7', 'C major'],
    ['F G C Am', 'C major'],
    ['G Am F C', 'C major'],
    ['C Am Dm G', 'C major'],
    ['C F G C', 'C major'],
    ['Am F C G', 'A minor'],
    ['Am G F G', 'A minor'],
    ['Am7 D7', 'A minor'],
    ['Am Dm E Am', 'A minor'],
    ['C6 A7 Dm7 G7', 'C major'],
  ])('%s is in %s', (text, key) => expect(keyName(guessKey(loop(text))!)).toBe(key));

  const why = (text: string, i: number) => {
    const chords = loop(text).map((c) => c.chord);
    return roleOf(chords[i]!, chords[(i + 1) % chords.length], chords[(i - 1 + chords.length) % chords.length], guessKey(loop(text)));
  };
  it('says what a chord really does', () => {
    expect(why('Am7 Dm7 G7 Cmaj7', 2).short).toBe('G7 is tension that goes home: it leads to Cmaj7.');
    expect(why('Am G F G', 1).short).toBe('G belongs to A minor, but shares no notes with Am.');
    expect(why('Am Dm E Am', 2)).toMatchObject({ short: 'E leads home to Am.', more: expect.stringContaining('G♯, is a semitone below home') });
    expect(why('Am F E7 F', 2).short).toContain('promises Am');
    expect(why('Asus2 Fsus2', 0).short).toContain('without saying whether');
    expect(why('C7 F7 C7 G7', 0).short).toContain('C7 is home');
    expect(why('C F7 G C', 1).short).not.toContain('comes home');
    expect(why('C Bdim', 1).short).toContain('leans on C');
  });
});
