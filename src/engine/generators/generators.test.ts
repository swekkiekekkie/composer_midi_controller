import { describe, expect, it } from 'vitest';
import { DRUM_ROWS } from '../lenses/drums';
import { entryRhythm, getLens } from '../lenses/lenses';
import { enterChord } from '../model/chords';
import { addNote, toggleLock, toggleRowLock } from '../model/notes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR, TICKS_PER_STEP } from '../model/time';
import { currentPattern, type Lane, type LaneFunction, type Song } from '../model/types';
import { parseChordSymbol } from '../theory/chord';
import { mod12 } from '../theory/pitch';
import { chordRuns, guideTones, placeholderChord, redoSpan, rollLane, sameNotes, skeleton } from './generate';
import { seeded } from './random';
import { against, euclid, parseSteps, spread } from './rhythm';

const chord = (s: string) => parseChordSymbol(s)!;
const pitch = (name: string) => DRUM_ROWS.find((r) => r.id === name)!.pitch;
const notesOf = (lane: Lane) => currentPattern(lane).notes;
const steps = (lane: Lane, p?: number) =>
  [...new Set(notesOf(lane).filter((n) => p === undefined || n.pitch === p).map((n) => n.start / TICKS_PER_STEP))].sort((a, b) => a - b);

function emptyLane(song: Song, fn: LaneFunction, bars: 1 | 2 | 4 = 4): Lane {
  const l = createLane(song, fn, bars);
  return { ...l, patterns: [{ ...l.patterns[0]!, notes: [] }] };
}

/** A song with a chords lane holding one chord per bar, entered as held blocks. */
function songWithChords(lensId: string | null, symbols: string[], more: LaneFunction[] = []): Song {
  let song = { ...createSong(), lensId };
  let chords = emptyLane(song, 'chords', symbols.length as 1 | 2 | 4);
  symbols.forEach((s, bar) => {
    chords = enterChord(chords, bar * TICKS_PER_BAR, (bar + 1) * TICKS_PER_BAR, chord(s), getLens(lensId).texture);
  });
  song = { ...song, lanes: [chords] };
  for (const fn of more) song = { ...song, lanes: [...song.lanes, emptyLane(song, fn, symbols.length as 1 | 2 | 4)] };
  return song;
}

describe('rhythm', () => {
  it('parses hits, accents and holds', () => {
    expect(parseSteps('x-.X..x---')).toEqual([
      { step: 0, length: 2, accent: false },
      { step: 3, length: 1, accent: true },
      { step: 6, length: 4, accent: false },
    ]);
    expect(parseSteps('')).toEqual([]);
  });

  it('spreads 3 hits over 8 steps as x..x..x. (R3, S10 step 3)', () => {
    expect(euclid(3, 8).map((b) => (b ? 'x' : '.')).join('')).toBe('x..x..x.');
    expect(spread(3, 8, 16, 4).map((h) => h.step)).toEqual([0, 3, 6, 8, 11, 14]);
  });

  const snare = [4, 12];
  it('doubles another lane', () => {
    expect(against(snare, 16, 'double', seeded(1))).toEqual([4, 12]);
  });
  it('goes sparser, keeping the strongest steps', () => {
    expect(against([0, 3, 4, 6, 8, 11], 16, 'sparser', seeded(1))).toEqual([0, 4, 8]);
  });
  it('fills gaps without landing on the other lane', () => {
    const fills = against([0, 4, 8, 12], 16, 'fill', seeded(3));
    expect(fills).toHaveLength(4);
    for (const s of fills) expect([0, 4, 8, 12]).not.toContain(s);
    for (const s of fills) expect(s % 2).toBe(0);
  });
  it('answers an 8th after each hit (S4 step 7)', () => {
    expect(against(snare, 16, 'answer', seeded(1))).toEqual([6, 14]);
  });
});

describe('drum re-rolls', () => {
  it('keep anchors such as the backbeat (F6)', () => {
    const song = { ...createSong(), lensId: 'breakbeat' };
    const drums = createLane(song, 'drums', 2);
    const s = { ...song, lanes: [drums] };
    for (let seed = 1; seed <= 20; seed++) {
      const rolled = rollLane(s, drums.id, { kind: 'lens' }, seeded(seed));
      expect(steps(rolled, pitch('snare'))).toEqual([4, 12, 20, 28]);
      expect(steps(rolled, pitch('kick'))).toContain(0);
    }
  });

  it('keep a locked row and a locked hit (S4 step 4)', () => {
    const song = { ...createSong(), lensId: 'breakbeat' };
    let drums = createLane(song, 'drums', 1);
    drums = toggleRowLock(drums, pitch('closedHat'));
    const kick = notesOf(drums).find((n) => n.pitch === pitch('kick') && n.start === 2 * TICKS_PER_STEP)!;
    drums = toggleLock(drums, [kick.id]);
    const hats = steps(drums, pitch('closedHat'));
    const s = { ...song, lanes: [drums] };
    for (let seed = 1; seed <= 20; seed++) {
      const rolled = rollLane(s, drums.id, { kind: 'lens' }, seeded(seed));
      expect(steps(rolled, pitch('closedHat'))).toEqual(hats);
      expect(notesOf(rolled).some((n) => n.id === kick.id)).toBe(true);
    }
  });

  it('are reproducible from a seed, and differ between seeds', () => {
    const song = { ...createSong(), lensId: 'breakbeat' };
    const drums = createLane(song, 'drums', 1);
    const s = { ...song, lanes: [drums] };
    const a = notesOf(rollLane(s, drums.id, { kind: 'lens' }, seeded(7)));
    const b = notesOf(rollLane(s, drums.id, { kind: 'lens' }, seeded(7)));
    expect(sameNotes(a, b)).toBe(true);
    const others = [8, 9, 10, 11].map((seed) => notesOf(rollLane(s, drums.id, { kind: 'lens' }, seeded(seed))));
    expect(others.some((o) => !sameNotes(a, o))).toBe(true);
  });
});

describe('chord entry with the lens rhythm (S1 step 3)', () => {
  it('plays deep house stabs on the offbeats', () => {
    const lens = getLens('deep-house');
    const lane = enterChord(emptyLane(createSong(), 'chords', 1), 0, TICKS_PER_BAR, chord('Am9'), lens.texture, entryRhythm(lens));
    expect(steps(lane)).toEqual([2, 6, 10, 14]);
    expect(notesOf(lane).filter((n) => n.start === 2 * TICKS_PER_STEP).map((n) => n.pitch)).toEqual([60, 64, 67, 71]);
  });

  it('still holds one block without a lens', () => {
    const lane = enterChord(emptyLane(createSong(), 'chords', 1), 0, TICKS_PER_BAR, chord('C'), getLens(null).texture, entryRhythm(getLens(null)));
    expect(steps(lane)).toEqual([0]);
    expect(notesOf(lane)[0]!.duration).toBe(TICKS_PER_BAR);
  });
});

describe('chords lane re-rolls', () => {
  it('keep each span’s pitches (P2)', () => {
    const song = songWithChords('deep-house', ['Am9', 'Gm9']);
    const id = song.lanes[0]!.id;
    const before = notesOf(song.lanes[0]!);
    const rolled = rollLane(song, id, { kind: 'lens' }, seeded(4));
    const bar1 = new Set(before.filter((n) => n.start < TICKS_PER_BAR).map((n) => n.pitch));
    const bar2 = new Set(before.filter((n) => n.start >= TICKS_PER_BAR).map((n) => n.pitch));
    for (const n of notesOf(rolled)) expect((n.start < TICKS_PER_BAR ? bar1 : bar2).has(n.pitch)).toBe(true);
    expect(currentPattern(rolled).chordSpans).toEqual(currentPattern(song.lanes[0]!).chordSpans);
  });

  it('play a placeholder chord when there are no chords (S4 step 7)', () => {
    const song = { ...createSong(), lensId: 'house' };
    const lane = emptyLane(song, 'chords', 1);
    const rolled = rollLane({ ...song, lanes: [lane] }, lane.id, { kind: 'lens' }, seeded(1));
    const pcs = new Set(notesOf(rolled).map((n) => mod12(n.pitch)));
    expect(placeholderChord(song).root.letter).toBe('C');
    for (const pc of pcs) expect([0, 3, 7, 10]).toContain(pc);
  });

  it('can answer the drums (S4 step 7)', () => {
    const song = { ...createSong(), lensId: 'breakbeat' };
    const drums = createLane(song, 'drums', 1);
    const chords = emptyLane(song, 'chords', 1);
    const s = { ...song, lanes: [drums, chords] };
    const kickAndSnare = [0, 2, 4, 10, 12];
    const rolled = rollLane(s, chords.id, { kind: 'against', laneId: drums.id, mode: 'double' }, seeded(1));
    expect(steps(rolled)).toEqual(steps(drums));
    expect(kickAndSnare.every((st) => steps(drums).includes(st))).toBe(true);
  });

  it('keep a locked stab', () => {
    const song = songWithChords('house', ['C']);
    let lane = song.lanes[0]!;
    lane = toggleLock(lane, notesOf(lane).map((n) => n.id));
    const rolled = rollLane({ ...song, lanes: [lane] }, lane.id, { kind: 'lens' }, seeded(2));
    for (const n of notesOf(lane)) expect(notesOf(rolled).some((m) => m.id === n.id)).toBe(true);
  });
});

describe('bass re-rolls', () => {
  it('play the roots of the chords (S1 step 6)', () => {
    const song = songWithChords('deep-house', ['Am9', 'Gm9'], ['bass']);
    const bass = song.lanes[1]!;
    const rolled = rollLane(song, bass.id, { kind: 'lens' }, seeded(5));
    expect(notesOf(rolled).length).toBeGreaterThan(0);
    for (const n of notesOf(rolled)) expect(n.pitch).toBe(n.start < TICKS_PER_BAR ? 45 : 43);
  });

  it('spread 3 hits over 8 steps on F (S10 step 3)', () => {
    const song = songWithChords('techno', ['Fm7'], ['bass']);
    const bass = song.lanes[1]!;
    const rolled = rollLane(song, bass.id, { kind: 'spread', hits: 3, steps: 8 }, seeded(1));
    expect(steps(rolled)).toEqual([0, 3, 6, 8, 11, 14]);
    for (const n of notesOf(rolled)) expect(n.pitch).toBe(41);
  });

  it('fill the gaps of the stabs (S1 step 6)', () => {
    const lens = getLens('deep-house');
    let song = { ...createSong(), lensId: 'deep-house' };
    const chords = enterChord(emptyLane(song, 'chords', 1), 0, TICKS_PER_BAR, chord('Am9'), lens.texture, entryRhythm(lens));
    song = { ...song, lanes: [chords] };
    song = { ...song, lanes: [chords, emptyLane(song, 'bass', 1)] };
    const rolled = rollLane(song, song.lanes[1]!.id, { kind: 'against', laneId: chords.id, mode: 'fill' }, seeded(2));
    for (const st of steps(rolled)) expect([2, 6, 10, 14]).not.toContain(st);
    for (const n of notesOf(rolled)) expect(mod12(n.pitch)).toBe(9);
    // Each stops before the next stab.
    for (const n of notesOf(rolled)) expect(n.duration).toBeLessThanOrEqual(2 * TICKS_PER_STEP);
  });
});

describe('skeleton (FR-T5, M9)', () => {
  it('gives E | C♯ | F | B over C6 A7 Dm7 G7 (S9 step 2)', () => {
    const song = songWithChords('jazz-old', ['C6', 'A7', 'Dm7', 'G7'], ['lead']);
    const lead = skeleton(song, song.lanes[1]!.id, null);
    const notes = [...notesOf(lead)].sort((a, b) => a.start - b.start);
    expect(notes.map((n) => mod12(n.pitch))).toEqual([4, 1, 5, 11]);
    expect(notes.map((n) => n.start / TICKS_PER_BAR)).toEqual([0, 1, 2, 3]);
    expect(notes.every((n) => n.duration === TICKS_PER_BAR)).toBe(true);
    // Small steps between them.
    for (let i = 1; i < notes.length; i++) expect(Math.abs(notes[i]!.pitch - notes[i - 1]!.pitch)).toBeLessThanOrEqual(6);
  });

  it('gives the roots for a bass', () => {
    const song = songWithChords('jazz-old', ['C6', 'A7', 'Dm7', 'G7'], ['bass']);
    const bass = skeleton(song, song.lanes[1]!.id, null);
    expect(notesOf(bass).map((n) => mod12(n.pitch))).toEqual([0, 9, 2, 7]);
  });

  it('merges bars that keep the same chord', () => {
    const song = songWithChords('techno', ['Fm7', 'Fm7'], ['lead']);
    expect(chordRuns(song, song.lanes[1]!.id)).toHaveLength(1);
  });

  it('picks the 3rd first, then the 7th', () => {
    expect(guideTones(chord('G7'))).toEqual([11, 5]);
    expect(guideTones(chord('Csus4'))).toEqual([5]);
  });
});

describe('redo a span (FR-A5)', () => {
  it('gives a lead a guide tone of the new chord in that span', () => {
    let lead = emptyLane(createSong(), 'lead', 1);
    lead = addNote(lead, { pitch: 64, start: 0, duration: 96, velocity: 90 }).lane;
    lead = addNote(lead, { pitch: 67, start: 96, duration: 96, velocity: 90 }).lane;
    const redone = redoSpan(lead, 0, TICKS_PER_BAR, chord('Fm7'));
    expect(notesOf(redone).map((n) => mod12(n.pitch))).toEqual([8]);
  });

  it('moves a bass to the new root, keeping its rhythm', () => {
    let bass = emptyLane(createSong(), 'bass', 1);
    for (const st of [0, 6, 10]) bass = addNote(bass, { pitch: 45, start: st * TICKS_PER_STEP, duration: 24, velocity: 90 }).lane;
    const redone = redoSpan(bass, 0, TICKS_PER_BAR, chord('D7'));
    expect(steps(redone)).toEqual([0, 6, 10]);
    for (const n of notesOf(redone)) expect(mod12(n.pitch)).toBe(2);
  });
});
