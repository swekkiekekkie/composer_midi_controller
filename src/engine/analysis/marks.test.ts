import { describe, expect, it } from 'vitest';
import { getLens } from '../lenses/lenses';
import { enterChord, labelSpan, overrideReading } from '../model/chords';
import { addNote } from '../model/notes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR as BAR } from '../model/time';
import { currentPattern, type Song } from '../model/types';
import { formatChord, parseChordSymbol } from '../theory/chord';
import { clashesAfterChange } from './clashes';
import { describePitch } from './fit';
import { analyseHarmony } from './harmony';
import { differs, stripMarks } from './marks';

const chord = (s: string) => parseChordSymbol(s)!;
const texture = { ...getLens(null).texture, noteCount: 5 };

/** A 2-bar song: chords typed per bar ('' for none), and one held bass and lead note per bar. */
function build(typed: string[], bass: (number | null)[] = [], lead: (number | null)[] = []): Song {
  const song = createSong();
  let chords = createLane(song, 'chords', 2);
  typed.forEach((s, i) => {
    if (s) chords = enterChord(chords, i * BAR, (i + 1) * BAR, chord(s), texture);
  });
  const line = (fn: 'bass' | 'lead', pitches: (number | null)[]) =>
    pitches.reduce((l, p, i) => (p === null ? l : addNote(l, { pitch: p, start: i * BAR, duration: BAR, velocity: 90 }).lane), createLane(song, fn, 2));
  return { ...song, lanes: [chords, line('bass', bass), line('lead', lead)] };
}
const marksOf = (song: Song) => stripMarks(song, song.lanes[0]!, analyseHarmony(song));

describe('chord strip marks', () => {
  it('say nothing when the music agrees with what you typed', () => {
    expect(marksOf(build(['Am7', 'Dm7'], [45, 38]))).toEqual([]);
  });

  it('say nothing about added colour', () => {
    expect(marksOf(build(['Am7'], [45], [71])).filter((m) => m.kind === 'differs')).toEqual([]); // B, the 9th
    expect(differs(chord('Am7'), chord('Am9'))).toBe(false);
    expect(differs(chord('C'), chord('C6'))).toBe(false);
  });

  it('mark another root, with why in plain words', () => {
    const [mark] = marksOf(build(['C'], [45]));
    expect(mark).toMatchObject({ kind: 'differs', start: 0, end: BAR });
    expect(formatChord(mark!.chord)).toBe('Am7');
    expect(mark!.why).toBe('You typed C. Bass plays A, so it sounds like Am7.');
  });

  it('mark a chord that turned into another kind', () => {
    expect(differs(chord('C'), chord('C7'))).toBe(true);
    expect(differs(chord('C'), chord('Cm'))).toBe(true);
    expect(differs(chord('C5'), chord('Cm'))).toBe(false);
  });

  it('show implied chords where nothing is typed', () => {
    const song = build(['Am7', ''], [45, 38], [null, 77]);
    const withChord = { ...song, lanes: song.lanes.map((l, i) => (i === 2 ? addNote(l, { pitch: 69, start: BAR, duration: BAR, velocity: 90 }).lane : l)) };
    const marks = marksOf(withChord);
    expect(marks.map((m) => [m.kind, m.start, formatChord(m.chord)])).toEqual([['implied', BAR, 'Dm']]);
    expect(marks[0]!.why).toMatch(/haven't typed a chord/);
  });

  it('go away when you say "that’s not it", or write the chord down', () => {
    const song = build(['C'], [45]);
    const [mark] = marksOf(song);
    const corrected = overrideReading(song.lanes[0]!, 0, BAR, mark!.chord, chord('C'));
    expect(marksOf({ ...song, lanes: [corrected, ...song.lanes.slice(1)] })).toEqual([]);
    const labelled = labelSpan(song.lanes[0]!, 0, BAR, mark!.chord);
    expect(marksOf({ ...song, lanes: [labelled, ...song.lanes.slice(1)] })).toEqual([]);
    expect(currentPattern(labelled).notes).toEqual(currentPattern(song.lanes[0]!).notes);
  });
});

describe('after a chord change', () => {
  it('says which lanes clash, and how often (S9)', () => {
    const song = build(['Fm7', 'G7'], [41, 43], [76, 77]); // E over Fm7; F fits G7
    expect(clashesAfterChange(song, [{ start: 0, end: BAR }], song.lanes[0]!.id)).toMatchObject([{ name: 'Lead', count: 1, ranges: [{ start: 0, end: BAR }] }]);
    expect(clashesAfterChange(song, [{ start: BAR, end: 2 * BAR }], song.lanes[0]!.id)).toEqual([]);
  });
});

describe('what a note is to its chord', () => {
  it.each([
    [71, 'Am7', 'B', '9th', 'colour'],
    [72, 'Am7', 'C', '3rd', 'tone'],
    [65, 'C', 'F', '11th', 'clash'],
    [64, 'Fm7', 'E', 'major 7th', 'clash'],
    [68, 'G7', 'A♭', '♭9th', 'colour'],
    [70, 'G7', 'A♯', '♯9th', 'colour'],
    [61, 'E♭m7', 'D♭', '7th', 'tone'],
  ])('%i over %s is %s, the %s (%s)', (pitch, symbol, note, role, fit) => {
    expect(describePitch(pitch, chord(symbol))).toEqual({ note, role, fit });
  });
});
