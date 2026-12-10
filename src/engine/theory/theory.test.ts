import { describe, expect, it } from 'vitest';
import { chordTones, formatChord, parseChordSymbol } from './chord';
import { romanNumeral, type Key } from './key';
import { formatNote, parseNoteName, transposeSpelled, type SpelledNote } from './pitch';

const note = (name: string): SpelledNote => parseNoteName(name)!.note;
const chord = (symbol: string) => {
  const c = parseChordSymbol(symbol);
  if (!c) throw new Error(`could not parse ${symbol}`);
  return c;
};
const tones = (symbol: string) => chordTones(chord(symbol)).map(formatNote).join(' ');

describe('spelled notes', () => {
  it('parses ASCII and typographic accidentals', () => {
    expect(formatNote(note('Eb'))).toBe('E♭');
    expect(formatNote(note('E♭'))).toBe('E♭');
    expect(formatNote(note('F#'))).toBe('F♯');
  });

  it('keeps letters when transposing', () => {
    // A minor seventh above D♭ is C♭, not B (S2: "D♭7 is D♭ F A♭ C♭").
    expect(formatNote(transposeSpelled(note('Db'), 6, 10))).toBe('C♭');
  });
});

describe('chord symbols', () => {
  it.each([
    ['G7', 'G B D F'],
    ['D♭7', 'D♭ F A♭ C♭'],
    ['Am9', 'A C E G B'],
    ['Cmaj7', 'C E G B'],
    ['Em7♭5', 'E G B♭ D'],
    ['Gm9', 'G B♭ D F A'],
    ['E♭maj7', 'E♭ G B♭ D'],
    ['Cdim7', 'C E♭ G♭ B𝄫'],
    ['C6/9', 'C E G A D'],
    ['G13', 'G B D F A E'],
  ])('%s has tones %s', (symbol, expected) => {
    expect(tones(symbol)).toBe(expected);
  });

  it('reads a slash bass', () => {
    const c = chord('C/G');
    expect(c.quality.id).toBe('maj');
    expect(formatNote(c.bass!)).toBe('G');
  });

  it('treats 6/9 as a quality, not a bass', () => {
    expect(chord('C6/9').bass).toBeUndefined();
  });

  it('accepts alternative suffixes', () => {
    expect(chord('CΔ7').quality.id).toBe('maj7');
    expect(chord('Bø').quality.id).toBe('m7b5');
    expect(chord('C-7').quality.id).toBe('m7');
  });

  it('rejects nonsense', () => {
    expect(parseChordSymbol('H7')).toBeNull();
    expect(parseChordSymbol('Cxyz')).toBeNull();
  });

  it('formats back to a symbol', () => {
    expect(formatChord(chord('Db7'))).toBe('D♭7');
    expect(formatChord(chord('Em7b5'))).toBe('Em7♭5');
    expect(formatChord(chord('C/G'))).toBe('C/G');
  });
});

describe('Roman numerals', () => {
  const cMajor: Key = { tonic: note('C'), mode: 'major' };
  const aMinor: Key = { tonic: note('A'), mode: 'minor' };
  const dMinor: Key = { tonic: note('D'), mode: 'minor' };

  it.each([
    ['Cmaj7', cMajor, 'Imaj7'],
    ['G7', cMajor, 'V7'],
    ['Dm7', cMajor, 'ii7'],
    ['D♭7', cMajor, '♭II7'],
    ['A7', cMajor, 'VI7'],
    ['Fm', cMajor, 'iv'],
    ['B♭', cMajor, '♭VII'],
    ['Am9', aMinor, 'i9'],
    ['E7', aMinor, 'V7'],
    ['G♯dim', aMinor, '♯vii°'],
    ['Em7♭5', dMinor, 'iiø7'],
  ])('%s in %o is %s', (symbol, key, expected) => {
    expect(romanNumeral(chord(symbol), key)).toBe(expected);
  });
});
