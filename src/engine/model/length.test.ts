import { describe, expect, it } from 'vitest';
import { analyseHarmony, collect } from '../analysis/harmony';
import { clashesAfterChange } from '../analysis/clashes';
import { patternMidi } from '../export/midiFile';
import { ideasFor } from '../ideas/ideas';
import { wholeLane } from '../ideas/scope';
import { getLens } from '../lenses/lenses';
import { parseChordSymbol } from '../theory/chord';
import { enterChord } from './chords';
import { addNote, doublePattern, hiddenPastEnd, setPatternLength } from './notes';
import { addLaneTo } from './scenes';
import { parseSong, serializeSong } from './serialize';
import { createLane, createSong } from './song';
import { isPatternBars, MAX_PATTERN_BARS, TICKS_PER_BAR as BAR, TICKS_PER_STEP as STEP } from './time';
import { currentPattern, songCycleTicks, type Lane, type Song } from './types';

const texture = getLens('deep-house').texture;
const chord = (s: string) => parseChordSymbol(s)!;
const bare = (song: Song, fn: Lane['function'], bars: number): Lane => {
  const l = createLane(song, fn, bars);
  return { ...l, patterns: [{ ...l.patterns[0]!, notes: [] }] };
};
const bars = (lane: Lane) => currentPattern(lane).lengthBars;

describe('pattern length (D76)', () => {
  it('knows which lengths are legal', () => {
    for (let n = 1; n <= MAX_PATTERN_BARS; n++) expect(isPatternBars(n)).toBe(true);
    for (const n of [0, -1, 2.5, 17, 100, NaN, Infinity, '4', null]) expect(isPatternBars(n)).toBe(false);
  });

  it('sets any whole length from 1 to 16 and refuses the rest, returning the lane unchanged', () => {
    const lane = createLane(createSong(), 'bass', 4);
    for (let n = 1; n <= 16; n++) expect(bars(setPatternLength(lane, n))).toBe(n);
    for (const n of [0, 2.5, 17, -3, NaN]) expect(setPatternLength(lane, n)).toBe(lane);
  });

  it('shrinking hides notes and extending again brings them back', () => {
    let lane = bare(createSong(), 'lead', 8);
    lane = addNote(lane, { pitch: 60, start: 5 * BAR + STEP, duration: STEP, velocity: 90 }).lane;
    const shrunk = setPatternLength(lane, 3);
    expect(bars(shrunk)).toBe(3);
    expect(currentPattern(shrunk).notes).toHaveLength(1); // hidden, not deleted
    expect(currentPattern(setPatternLength(shrunk, 8)).notes).toEqual(currentPattern(lane).notes);
  });

  it('a new lane is as long as the longest pattern, but at most 4 bars', () => {
    const song = createSong();
    const eight = createLane(song, 'chords', 8);
    expect(bars(createLane({ ...song, lanes: [eight] }, 'bass'))).toBe(4);
    const three = createLane(song, 'chords', 3);
    expect(bars(createLane({ ...song, lanes: [three] }, 'bass'))).toBe(3);
    expect(bars(createLane({ ...song, lanes: [createLane(song, 'chords', 2)] }, 'bass'))).toBe(2);
  });
});

describe('doublePattern past 4 bars', () => {
  const withNotes = (n: number) => {
    let lane = bare(createSong(), 'chords', n);
    lane = enterChord(lane, 0, n * BAR, chord('Am9'), texture);
    return addNote(lane, { pitch: 40, start: n * BAR - STEP, duration: 4 * STEP, velocity: 90 }).lane;
  };

  it('doubles 3 to 6 and 8 to 16, repeating notes and spans', () => {
    for (const [from, to] of [[3, 6], [8, 16]] as const) {
      const d = currentPattern(doublePattern(withNotes(from)));
      expect(d.lengthBars).toBe(to);
      expect(d.notes.some((n) => n.start >= from * BAR)).toBe(true);
      expect(d.chordSpans.map((s) => [s.start, s.end])).toEqual([[0, from * BAR], [from * BAR, 2 * from * BAR]]);
      expect(d.notes.every((n) => n.start + n.duration <= to * BAR)).toBe(true);
    }
  });

  it('at 10 bars gives 16 and cuts the rest off, clipping what straddles bar 16', () => {
    let lane = bare(createSong(), 'chords', 10);
    lane = enterChord(lane, 0, 10 * BAR, chord('Am9'), texture);
    lane = addNote(lane, { pitch: 40, start: 5 * BAR, duration: 2 * BAR, velocity: 90 }).lane; // copy lands at 15 bars, 2 bars long: clipped to 1
    lane = addNote(lane, { pitch: 41, start: 7 * BAR, duration: STEP, velocity: 90 }).lane; // copy at 17 bars: dropped
    const p = currentPattern(doublePattern(lane));
    expect(p.lengthBars).toBe(16);
    expect(p.chordSpans.map((s) => [s.start, s.end])).toEqual([[0, 10 * BAR], [10 * BAR, 16 * BAR]]);
    expect(p.notes.find((n) => n.pitch === 40 && n.start === 15 * BAR)!.duration).toBe(BAR);
    expect(p.notes.some((n) => n.pitch === 41 && n.start >= 16 * BAR)).toBe(false);
    expect(p.notes.every((n) => n.start + n.duration <= 16 * BAR)).toBe(true);
    expect(new Set(p.notes.map((n) => n.id)).size).toBe(p.notes.length);
  });

  it('at exactly 16 bars returns the same lane', () => {
    const lane = bare(createSong(), 'bass', 16);
    expect(doublePattern(lane)).toBe(lane);
  });
});

describe('saves with odd lengths', () => {
  const lengthOf = (v: number, n: unknown) => {
    const song = createSong();
    const lane = createLane(song, 'bass', 4);
    const pattern = { ...lane.patterns[0]!, lengthBars: n, notes: [{ id: 'n1', pitch: 40, start: 9 * BAR, duration: STEP, velocity: 90 }] };
    const old: Record<string, unknown> = { ...song, version: v, lanes: [{ ...lane, patterns: [pattern] }] };
    if (v === 1) {
      old.loopBars = 4;
      delete old.name;
    }
    if (v === 2) delete old.name;
    if (v <= 3) {
      delete old.scenes;
      delete old.currentSceneId;
    }
    if (v === 4) old.scenes = [{ id: song.currentSceneId, name: 'Scene 1', patterns: {} }];
    if (v <= 4) {
      delete old.arrangement;
      delete old.playMode;
    }
    const loaded = parseSong(JSON.stringify(old))!;
    return currentPattern(loaded.lanes[0]!);
  };

  it.each([1, 2, 3, 4, 5])('clamps lengthBars in a version %i save and keeps the notes', (v) => {
    expect(lengthOf(v, 7.5).lengthBars).toBe(8);
    expect(lengthOf(v, 2.4).lengthBars).toBe(2);
    expect(lengthOf(v, 0).lengthBars).toBe(1);
    expect(lengthOf(v, -5).lengthBars).toBe(1);
    expect(lengthOf(v, 99).lengthBars).toBe(16);
    expect(lengthOf(v, 12).lengthBars).toBe(12);
    expect(lengthOf(v, 99).notes).toHaveLength(1);
  });

  it('round-trips an 8-bar song', () => {
    const song = createSong();
    const s = addLaneTo(song, createLane(song, 'chords', 8));
    expect(parseSong(serializeSong(s))).toEqual(s);
  });
});

describe('harmony with lengths that do not divide the cycle', () => {
  it('a 3-bar chords lane under a 4-bar cycle gives no span or note that ends before it starts', () => {
    const song = createSong();
    let chords = bare(song, 'chords', 3);
    ['Am9', 'Dm7', 'G7'].forEach((s, i) => (chords = enterChord(chords, i * BAR, (i + 1) * BAR, chord(s), texture)));
    const bass = bare(song, 'bass', 4);
    const full: Song = { ...song, lanes: [chords, bass] };
    expect(songCycleTicks(full)).toBe(4 * BAR);
    const spans = analyseHarmony(full);
    expect(spans.length).toBeGreaterThan(0);
    for (const s of spans) expect(s.end).toBeGreaterThan(s.start);
    expect(spans.at(-1)!.end).toBe(4 * BAR);
    // Bar 4 is bar 1 again: Am9.
    expect(spans.some((s) => s.start >= 3 * BAR)).toBe(true);
  });

  it('a 3-bar lane with notes in its last bar under a 4-bar lane makes no note past the cycle', () => {
    const song = createSong();
    let chords = bare(song, 'chords', 4);
    ['Am9', 'Dm7', 'G7', 'Cmaj7'].forEach((s, i) => (chords = enterChord(chords, i * BAR, (i + 1) * BAR, chord(s), texture)));
    let lead = bare(song, 'lead', 3);
    lead = addNote(lead, { pitch: 72, start: 2 * BAR + 12 * STEP, duration: 2 * BAR, velocity: 90 }).lane; // partial repeat starts at bar 4: note start 3 bars + 12 steps is past the cycle
    const full: Song = { ...song, lanes: [chords, lead] };
    const spans = analyseHarmony(full);
    for (const s of spans) expect(s.end).toBeGreaterThan(s.start);
    expect(spans.at(-1)!.end).toBe(4 * BAR);
    // The partial repeat starts at bar 4, so only notes before bar 1 + 1 bar of it can sound.
    const { notes } = collect(full, 4 * BAR);
    for (const n of notes) {
      expect(n.end).toBeGreaterThan(n.start);
      expect(n.start).toBeLessThan(4 * BAR);
    }
  });

  it('typed chord spans and overrides in a partial last repeat are skipped too', () => {
    const song = createSong();
    let chords = bare(song, 'chords', 3);
    ['Am9', 'Dm7', 'G7'].forEach((s, i) => (chords = enterChord(chords, i * BAR, (i + 1) * BAR, chord(s), texture)));
    const p = currentPattern(chords);
    chords = { ...chords, patterns: [{ ...p, readingOverrides: [{ start: 2 * BAR, end: 3 * BAR, instead: 'G7', chord: p.chordSpans[2]!.chord }] }] };
    const full: Song = { ...song, lanes: [chords, bare(song, 'bass', 4)] };
    const { typed, overrides, notes } = collect(full, 4 * BAR);
    for (const t of [...typed, ...overrides]) {
      expect(t.start).toBeLessThan(4 * BAR);
      expect(t.end).toBeGreaterThan(t.start);
    }
    for (const n of notes) expect(n.end).toBeGreaterThan(n.start);
  });

  it('a 4-bar bass under 8-bar chords is read against both halves', () => {
    const song = createSong();
    let chords = bare(song, 'chords', 8);
    ['Am9', 'Am9', 'Am9', 'Am9', 'Dm7', 'Dm7', 'Dm7', 'Dm7'].forEach((s, i) => (chords = enterChord(chords, i * BAR, (i + 1) * BAR, chord(s), texture)));
    let bass = bare(song, 'bass', 4);
    bass = addNote(bass, { pitch: 45, start: 0, duration: STEP, velocity: 90 }).lane; // A: a tone of Am9, a clash-free note...
    const full: Song = { ...song, lanes: [chords, bass] };
    expect(songCycleTicks(full)).toBe(8 * BAR);
    const spans = analyseHarmony(full);
    expect(spans[0]!.end).toBeLessThanOrEqual(4 * BAR);
    expect(spans.at(-1)!.end).toBe(8 * BAR);
    expect(spans.some((s) => s.start >= 4 * BAR)).toBe(true);
  });

  it('clashesAfterChange finds a 3-bar lane under an 8-bar chords lane, wrapping at its end', () => {
    const song = createSong();
    let chords = bare(song, 'chords', 8);
    for (let i = 0; i < 8; i++) chords = enterChord(chords, i * BAR, (i + 1) * BAR, chord('Am9'), texture);
    let bass = bare(song, 'bass', 3);
    // C# clashes with Am9. It sits in bar 2 of the bass; repeats at bars 5 and 8 of the cycle.
    bass = addNote(bass, { pitch: 37, start: BAR, duration: STEP, velocity: 90 }).lane;
    const full: Song = { ...song, lanes: [chords, bass] };
    // The user changed chords in bar 5 of the cycle: that is bar 2 of the bass's second repeat.
    const found = clashesAfterChange(full, [{ start: 4 * BAR, end: 5 * BAR }], chords.id);
    expect(found).toHaveLength(1);
    expect(found[0]!.ranges).toEqual([{ start: BAR, end: 2 * BAR }]);
    // A change in bar 8 maps to bar 2 of the bass (the third repeat starts at bar 7), a partial repeat.
    expect(clashesAfterChange(full, [{ start: 7 * BAR, end: 8 * BAR }], chords.id)[0]!.ranges).toEqual([{ start: BAR, end: 2 * BAR }]);
    // A stretch that runs over the bass's end and starts again.
    const wrap = clashesAfterChange(full, [{ start: 2 * BAR + 12 * STEP, end: 3 * BAR + 4 * STEP }], chords.id);
    expect(wrap).toEqual([]); // bass bar 2 is not in that stretch: bar 3 of the bass runs to its end, then wraps to bar 1
  });
});

describe('ideas on lengths other than 1, 2 and 4', () => {
  it.each([3, 5, 8, 16])('every idea at %i bars stays inside the pattern and has positive durations', (n) => {
    const base = { ...createSong(), lensId: 'deep-house' };
    let chords = bare(base, 'chords', n);
    const symbols = ['Am9', 'Dm7', 'G7', 'Cmaj7'];
    for (let i = 0; i < n; i++) chords = enterChord(chords, i * BAR, (i + 1) * BAR, chord(symbols[i % 4]!), getLens('deep-house').texture);
    const song: Song = { ...base, lanes: [chords, bare(base, 'bass', n), bare(base, 'lead', n), createLane(base, 'drums', n)] };
    for (const lane of song.lanes) {
      const ideas = ideasFor(song, lane.id, wholeLane(lane), {}).flatMap((f) => f.ideas);
      expect(ideas.length).toBeGreaterThan(0);
      for (const i of ideas) {
        expect(bars(i.lane)).toBe(n);
        for (const note of currentPattern(i.lane).notes) {
          expect(note.start).toBeGreaterThanOrEqual(0);
          expect(note.duration).toBeGreaterThan(0);
          expect(note.start + note.duration).toBeLessThanOrEqual(n * BAR);
        }
      }
    }
  });
});

describe('MIDI file of long patterns', () => {
  it.each([3, 8, 16])('ends the track exactly %i bars in', (n) => {
    const song = createSong();
    const lane = addNote(bare(song, 'lead', n), { pitch: 60, start: 0, duration: STEP, velocity: 90 }).lane;
    const bytes = patternMidi(song, lane);
    // The track ends with a delta then the end-of-track meta (FF 2F 00). Sum all deltas.
    let i = 14 + 8; // header, then track chunk header
    let at = 0;
    while (i < bytes.length) {
      let v = 0;
      let b: number;
      do {
        b = bytes[i++]!;
        v = (v << 7) | (b & 0x7f);
      } while (b & 0x80);
      at += v;
      const status = bytes[i++]!;
      if (status === 0xff) {
        const type = bytes[i++]!;
        const len = bytes[i++]!;
        i += len;
        if (type === 0x2f) break;
      } else i += status >= 0xc0 && status < 0xe0 ? 1 : 2;
    }
    expect(at).toBe(n * 4 * 96);
  });
});

describe('hiddenPastEnd', () => {
  it('counts notes and chord spans at or past the new end, and nothing when it fits', () => {
    const song = createSong();
    let lane = bare(song, 'bass', 4);
    lane = addNote(lane, { pitch: 36, start: 0, duration: STEP, velocity: 90 }).lane;
    lane = addNote(lane, { pitch: 38, start: 2 * BAR, duration: STEP, velocity: 90 }).lane;
    lane = addNote(lane, { pitch: 40, start: 3 * BAR + STEP, duration: STEP, velocity: 90 }).lane;
    expect(hiddenPastEnd(lane)).toEqual({ notes: 0, spans: 0, bars: 4 });
    expect(hiddenPastEnd(setPatternLength(lane, 2))).toEqual({ notes: 2, spans: 0, bars: 2 });
    expect(hiddenPastEnd(setPatternLength(lane, 3))).toEqual({ notes: 1, spans: 0, bars: 3 });
    expect(hiddenPastEnd(setPatternLength(setPatternLength(lane, 1), 4)).notes).toBe(0);
  });
});
