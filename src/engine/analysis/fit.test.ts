import { describe, expect, it } from 'vitest';
import { getLens } from '../lenses/lenses';
import { enterChord } from '../model/chords';
import { addNote } from '../model/notes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR } from '../model/time';
import { currentPattern, type Lane } from '../model/types';
import { parseChordSymbol, type Chord } from '../theory/chord';
import { applyAnalysedChord, moveToChordTones, nearestChordTone } from './apply';
import { laneFits, pitchFit } from './fit';
import type { HarmonySpan } from './harmony';

const chord = (s: string): Chord => parseChordSymbol(s)!;
const span = (start: number, end: number, symbol: string): HarmonySpan => ({
  start,
  end,
  readings: [{ chord: chord(symbol), penalty: 0, missing: [], rootless: false }],
  counted: [],
  bass: null,
  base: null,
});

function leadWith(pitches: [number, number][], bars: 1 | 2 | 4 = 4): Lane {
  let lane = createLane(createSong(), 'lead', bars);
  for (const [pitch, start] of pitches) lane = addNote(lane, { pitch, start, duration: 96, velocity: 90 }).lane;
  return lane;
}

describe('note fit', () => {
  it('sorts pitches into chord tones, colours and clashes', () => {
    expect(pitchFit(64, chord('C'))).toBe('tone'); // E
    expect(pitchFit(62, chord('C'))).toBe('colour'); // D, the 9th
    expect(pitchFit(65, chord('C'))).toBe('clash'); // F, 11th over a major third
    expect(pitchFit(65, chord('Am7'))).toBe('clash'); // F, ♭13 on a minor chord
    expect(pitchFit(62, chord('Am7'))).toBe('colour'); // D, 11th on minor
    expect(pitchFit(61, chord('G7'))).toBe('colour'); // C♯, ♯11 on a dominant
    expect(pitchFit(68, chord('G7'))).toBe('colour'); // A♭, ♭9 on a dominant
    expect(pitchFit(71, chord('C7'))).toBe('clash'); // B, major 7th against B♭
    expect(pitchFit(70, chord('C'))).toBe('colour'); // B♭ over a triad
  });

  it("S9: the lead's E clashes with Fm7, its F and G fit", () => {
    expect(pitchFit(64, chord('Fm7'))).toBe('clash');
    expect(pitchFit(65, chord('Fm7'))).toBe('tone');
    expect(pitchFit(67, chord('Fm7'))).toBe('colour');
  });

  it("measures against the typed chord where there is one: S7's F over Em7 clashes", () => {
    const lane = leadWith([[77, 0]], 1);
    const id = currentPattern(lane).notes[0]!.id;
    const reading = span(0, TICKS_PER_BAR, 'Dm7'); // a reading that includes the F
    expect(laneFits(lane, [reading], TICKS_PER_BAR).get(id)).toBe('tone');
    expect(laneFits(lane, [{ ...reading, base: chord('Em7') }], TICKS_PER_BAR).get(id)).toBe('clash');
  });

  it('takes the worst fit when a short pattern plays under several chords', () => {
    const lane = leadWith([[64, 0]], 1); // E, every bar
    const spans = [span(0, TICKS_PER_BAR, 'C'), span(TICKS_PER_BAR, 2 * TICKS_PER_BAR, 'Fm7')];
    const id = currentPattern(lane).notes[0]!.id;
    expect(laneFits(lane, spans, 2 * TICKS_PER_BAR).get(id)).toBe('clash');
    expect(laneFits(lane, spans.slice(0, 1), TICKS_PER_BAR).get(id)).toBe('tone');
  });
});

describe('editing through the analysed chords lane', () => {
  const texture = getLens('jazz-old').texture;

  it('re-voices chosen chords lanes and marks clashes in other chosen lanes, keeping their pitches (S9)', () => {
    let chords = createLane(createSong(), 'chords', 4);
    chords = enterChord(chords, 2 * TICKS_PER_BAR, 3 * TICKS_PER_BAR, chord('Dm7'), texture);
    const bar3 = 2 * TICKS_PER_BAR;
    const lead = leadWith([
      [67, bar3],
      [64, bar3 + 96],
      [65, bar3 + 192],
    ]);
    const bass = leadWith([[62, bar3]]);
    const result = applyAnalysedChord([chords, lead, bass], [chords.id, lead.id], bar3, bar3 + TICKS_PER_BAR, chord('Fm7'), texture);

    expect(result.changed.map((l) => l.id)).toEqual([chords.id]);
    expect(currentPattern(result.changed[0]!).chordSpans.map((s) => s.chord.qualityId)).toContain('m7');
    const e = currentPattern(lead).notes.find((n) => n.pitch === 64)!;
    expect(result.clashes).toEqual([{ laneId: lead.id, noteIds: [e.id] }]);
  });

  it('moves clashing notes to the nearest chord tone, preferring below on a tie', () => {
    expect(nearestChordTone(64, chord('Fm7'))).toBe(63); // E → E♭
    expect(nearestChordTone(62, chord('C'))).toBe(60); // D → C (tie with E)
    const lead = leadWith([[64, 0]]);
    const moved = moveToChordTones(lead, [currentPattern(lead).notes[0]!.id], chord('Fm7'));
    expect(currentPattern(moved).notes[0]!.pitch).toBe(63);
  });
});
