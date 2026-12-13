/**
 * The reading test set (03, "A reading test set first"; A3, A13). Short examples in the app's
 * genres, each with the reading a musician would give. Markers, suggestions and later moves
 * build on the analysis, so it has to pass all of these.
 *
 * Most are standard voicings and bass practice that any jazz or keyboard method teaches: rootless
 * left-hand voicings, slash chords, pedal points, walking bass, root-and-fifth bass, anticipated
 * chords. They're written as notes so each can be checked by hand.
 */

import { describe, expect, it } from 'vitest';
import { addNote } from '../model/notes';
import { toChordRef } from '../model/chords';
import { withPattern } from '../model/notes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR, TICKS_PER_STEP } from '../model/time';
import { songCycleTicks, type Lane, type LaneFunction, type Song } from '../model/types';
import { formatChord, parseChordSymbol } from '../theory/chord';
import { midiOf, parseNoteName } from '../theory/pitch';
import { analyseHarmony } from './harmony';

/** "C4 E4 G4" held from `from` for `length` steps. */
type Block = [notes: string, from: number, length: number];

interface Example {
  name: string;
  bars?: 1 | 2 | 4;
  chords?: Block[];
  bass?: Block[];
  lead?: Block[];
  /** Chords typed in the strip: symbol, from, to (steps). */
  typed?: [string, number, number][];
  /** The readings in order, as "chord@step", or just the chord when it starts the example. */
  reads: string[];
}

const BAR = 16;

const EXAMPLES: Example[] = [
  // ——— Voicings over a bass ———
  { name: 'a plain Cmaj7', chords: [['C4 E4 G4 B4', 0, BAR]], reads: ['Cmaj7'] },
  { name: 'the same four notes over A: Am9 (S1)', chords: [['C4 E4 G4 B4', 0, BAR]], bass: [['A1', 0, BAR]], reads: ['Am9'] },
  { name: 'rootless ii (3 5 7 9) over D', chords: [['F3 A3 C4 E4', 0, BAR]], bass: [['D2', 0, BAR]], reads: ['Dm9'] },
  { name: 'rootless V (7 9 3 13) over G', chords: [['F3 A3 B3 E4', 0, BAR]], bass: [['G1', 0, BAR]], reads: ['G13'] },
  { name: 'rootless I (3 5 7 9) over C', chords: [['E3 G3 B3 D4', 0, BAR]], bass: [['C2', 0, BAR]], reads: ['Cmaj9'] },
  { name: 'the "So What" voicing on D', chords: [['D3 G3 C4 F4 A4', 0, BAR]], bass: [['D2', 0, BAR]], reads: ['Dm11'] },
  { name: 'stacked fourths over C: C6/9', chords: [['E3 A3 D4 G4', 0, BAR]], bass: [['C2', 0, BAR]], reads: ['C6/9'] },
  { name: 'a tritone sub: D♭9', chords: [['F3 Cb4 Eb4', 0, BAR]], bass: [['Db2', 0, BAR]], reads: ['D♭9'] },
  { name: 'a backdoor dominant: B♭9', chords: [['D3 F3 Ab3 C4', 0, BAR]], bass: [['Bb1', 0, BAR]], reads: ['B♭9'] },
  { name: 'an altered dominant: G7♯9', chords: [['B3 F4 Bb4', 0, BAR]], bass: [['G1', 0, BAR]], reads: ['G7♯9'] },
  { name: 'a dim shape over G: G7♭9', chords: [['B3 D4 F4 Ab4', 0, BAR]], bass: [['G1', 0, BAR]], reads: ['G7♭9'] },
  { name: 'D F A B over D: Dm6', chords: [['F3 A3 B3', 0, BAR]], bass: [['D2', 0, BAR]], reads: ['Dm6'] },
  { name: 'the same notes over B: Bm7♭5', chords: [['D4 F4 A4', 0, BAR]], bass: [['B1', 0, BAR]], reads: ['Bm7♭5'] },
  { name: 'a lydian chord: Fmaj7♯11', chords: [['A3 C4 E4 B4', 0, BAR]], bass: [['F1', 0, BAR]], reads: ['Fmaj7♯11'] },

  // ——— Stabs and slash chords ———
  { name: 'a minor 7th stab over the note below: A♭maj9', chords: [['C4 Eb4 G4 Bb4', 0, BAR]], bass: [['Ab1', 0, BAR]], reads: ['A♭maj9'] },
  { name: 'a triad over its 5th', chords: [['C4 E4 G4', 0, BAR]], bass: [['G1', 0, BAR]], reads: ['C/G'] },
  { name: 'a triad over its 6th: Am7 (P3)', chords: [['C4 E4 G4', 0, BAR]], bass: [['A1', 0, BAR]], reads: ['Am7'] },
  { name: 'F over G: a sus dominant', chords: [['F3 A3 C4', 0, BAR]], bass: [['G1', 0, BAR]], reads: ['G9sus4'] },
  { name: 'B♭maj7 over C: a 13sus', chords: [['Bb3 D4 F4 A4', 0, BAR]], bass: [['C2', 0, BAR]], reads: ['C13sus4'] },
  { name: 'an open fifth stays open', chords: [['C3 G3', 0, BAR]], bass: [['C2', 0, BAR]], reads: ['C5'] },
  {
    name: 'one shape moved in parallel over its roots',
    bars: 2,
    chords: [['C4 E4 G4 B4', 2, 2], ['C4 E4 G4 B4', 10, 2], ['Bb3 D4 F4 A4', 18, 2], ['Bb3 D4 F4 A4', 26, 2]],
    bass: [['A1', 0, BAR], ['G1', BAR, BAR]],
    reads: ['Am9', 'Gm9@16'],
  },
  {
    name: 'one very short stab per bar still names the chord',
    chords: [['C4 Eb4 G4 Bb4', 6, 1]],
    bass: [['C2', 0, 4]],
    reads: ['Cm7'],
  },
  {
    name: 'moving triads over a held bass note',
    bars: 2,
    chords: [['A3 C4 E4', 0, BAR], ['A3 D4 F4', BAR, BAR]],
    bass: [['A1', 0, 2 * BAR]],
    reads: ['Am', 'Dm/A@16'],
  },

  // ——— The bass moves, the chord doesn't ———
  {
    name: 'a walking bass under one chord',
    chords: [['F3 A3 C4', 0, BAR]],
    bass: [['D2', 0, 4], ['F2', 4, 4], ['A2', 8, 4], ['C3', 12, 4]],
    reads: ['Dm7'],
  },
  {
    name: 'a walking bass with a chromatic step into the next chord',
    bars: 2,
    chords: [['F3 A3 C4', 0, BAR], ['F3 B3 D4', BAR, BAR]],
    bass: [['D2', 0, 4], ['F2', 4, 4], ['A2', 8, 4], ['Ab2', 12, 4], ['G2', 16, BAR]],
    reads: ['Dm7', 'G7@16'],
  },
  {
    name: 'root and fifth in the bass',
    chords: [['C4 E4 A4', 0, BAR]],
    bass: [['A1', 0, 8], ['E2', 8, 8]],
    reads: ['Am'],
  },
  {
    name: 'a two-feel: root, then fifth, under a 7th chord',
    chords: [['F3 A3 C4', 0, BAR]],
    bass: [['D2', 0, 8], ['A1', 8, 8]],
    reads: ['Dm7'],
  },
  {
    name: 'root, octave and seventh in a syncopated bass',
    chords: [['C4 E4 G4', 0, BAR]],
    bass: [['A1', 0, 2], ['A2', 3, 1], ['A1', 6, 2], ['G1', 10, 2], ['A1', 14, 2]],
    reads: ['Am7'],
  },
  {
    name: 'a bass that does change the chord halfway',
    chords: [['C4 E4 G4', 0, BAR]],
    bass: [['C2', 0, 8], ['A1', 8, 8]],
    reads: ['C', 'Am7@8'],
  },

  // ——— When the change comes ———
  {
    name: 'a chord pushed an 8th early, the bass landing on the beat',
    bars: 2,
    chords: [['C4 E4 G4 B4', 0, 14], ['C4 E4 F4 A4', 14, 18]],
    bass: [['A1', 0, BAR], ['D2', BAR, BAR]],
    reads: ['Am9', 'Dm9@14'],
  },
  {
    name: 'two chords a bar over their roots',
    chords: [['F3 A3 C4', 0, 8], ['F3 B3 D4', 8, 8]],
    bass: [['D2', 0, 8], ['G1', 8, 8]],
    reads: ['Dm7', 'G7@8'],
  },
  {
    name: 'a broken chord is one chord',
    chords: [['A3', 0, 2], ['C4', 2, 2], ['E4', 4, 2], ['G4', 6, 2], ['A3', 8, 2], ['C4', 10, 2], ['E4', 12, 2], ['G4', 14, 2]],
    reads: ['Am7'],
  },

  // ——— What a melody does ———
  { name: 'a held ♭7 in the lead: C7 (P3)', chords: [['C4 E4 G4', 0, BAR]], lead: [['Bb4', 0, BAR]], reads: ['C7'] },
  { name: "a melody doesn't move the root: A over C is C6", chords: [['C4 E4 G4', 0, BAR]], lead: [['A4', 0, BAR]], reads: ['C6'] },
  {
    name: 'a ♭9 over a typed Em7 is a tense note, not a new chord (S7)',
    chords: [['E4 G4 D5', 0, BAR]],
    lead: [['F5', 0, BAR]],
    typed: [['Em7', 0, BAR]],
    reads: ['Em7'],
  },
  { name: 'a melody outlining a triad', lead: [['D5', 0, 4], ['F5', 4, 4], ['A5', 8, 8]], reads: ['Dm'] },
  {
    name: 'a passing note in a melody',
    lead: [['C5', 0, 4], ['D5', 4, 4], ['E5', 8, 4], ['G5', 12, 4]],
    reads: ['C'],
  },

  // ——— Typed chords ———
  { name: 'a typed rootless Am9 stays Am9 (S1)', chords: [['C4 E4 G4 B4', 0, BAR]], typed: [['Am9', 0, BAR]], reads: ['Am9'] },
  {
    name: 'a typed chord gives way when the bass changes it',
    chords: [['C4 E4 G4', 0, BAR]],
    bass: [['A1', 0, BAR]],
    typed: [['C', 0, BAR]],
    reads: ['Am7'],
  },
];

function pitches(text: string): number[] {
  return text.split(' ').map((name) => {
    const parsed = parseNoteName(name)!;
    return midiOf(parsed.note, Number(name.slice(parsed.length)));
  });
}

function build(example: Example): Song {
  const bars = example.bars ?? 1;
  const song = createSong();
  const lanes: Lane[] = [];
  for (const fn of ['chords', 'bass', 'lead'] as LaneFunction[]) {
    const blocks = example[fn as 'chords' | 'bass' | 'lead'];
    if (!blocks) continue;
    let lane = createLane(song, fn, bars);
    for (const [text, from, length] of blocks)
      for (const pitch of pitches(text)) lane = addNote(lane, { pitch, start: from * TICKS_PER_STEP, duration: length * TICKS_PER_STEP, velocity: 90 }).lane;
    if (fn === 'chords' && example.typed) {
      const chordSpans = example.typed.map(([symbol, from, to], i) => ({
        id: `s${i}`,
        start: from * TICKS_PER_STEP,
        end: to * TICKS_PER_STEP,
        chord: toChordRef(parseChordSymbol(symbol)!),
      }));
      lane = { ...lane, patterns: [{ ...lane.patterns[0]!, chordSpans }] };
    }
    lanes.push(lane);
  }
  return { ...song, lanes };
}

describe('the reading test set', () => {
  for (const example of EXAMPLES) {
    it(example.name, () => {
      const song = build(example);
      const spans = analyseHarmony(song);
      const read = spans.map((s) => `${s.readings[0] ? formatChord(s.readings[0].chord) : '–'}${s.start ? `@${s.start / TICKS_PER_STEP}` : ''}`);
      expect(read).toEqual(example.reads);
      expect(spans.at(-1)!.end).toBe(songCycleTicks(song));
    });
  }

  it('never offers a chord with tones nobody plays when a simpler one fits', () => {
    const song = build({ name: '', chords: [['Db4 F4 Ab4 Cb5', 0, BAR]], reads: [] });
    const names = analyseHarmony(song)[0]!.readings.map((r) => formatChord(r.chord));
    expect(names[0]).toBe('D♭7');
    expect(names).not.toContain('D♭9');
  });

  it('puts your correction first, until the music changes (FR-A9)', () => {
    const song = build({ name: '', chords: [['C4 E4 G4', 0, BAR]], bass: [['A1', 0, BAR]], reads: [] });
    const [chords, bass] = song.lanes;
    const override = { start: 0, end: TICKS_PER_BAR, instead: 'Am7', chord: toChordRef(parseChordSymbol('C6')!) };
    const corrected = withPattern(chords!, (p) => ({ ...p, readingOverrides: [override] }));
    const top = (s: Song) => formatChord(analyseHarmony(s)[0]!.readings[0]!.chord);
    expect(top(song)).toBe('Am7');
    expect(top({ ...song, lanes: [corrected, bass!] })).toBe('C6');
    expect(top({ ...song, lanes: [corrected] })).toBe('C');
  });
});
