import { describe, expect, it } from 'vitest';
import { getLens } from '../lenses/lenses';
import { parseChordSymbol } from '../theory/chord';
import { clearSpan, enterChord } from './chords';
import { addNote, copyNotes, doublePattern, moveNotes, pasteNotes, stabGroup, toggleHit } from './notes';
import { addLaneTo } from './scenes';
import { parseSong, serializeSong } from './serialize';
import { createLane, createSong } from './song';
import { TICKS_PER_BAR, TICKS_PER_STEP } from './time';
import { currentPattern, type Lane, type LaneFunction } from './types';

const chord = (s: string) => parseChordSymbol(s)!;
const texture = getLens('deep-house').texture;
const BAR = TICKS_PER_BAR;

function chordsLane(): Lane {
  return createLane(createSong(), 'chords');
}

describe('creating lanes', () => {
  it('names lanes by function and numbers duplicates', () => {
    const song = createSong();
    const first = createLane(song, 'chords');
    const second = createLane({ ...song, lanes: [first] }, 'chords');
    expect([first.name, second.name]).toEqual(['Chords', 'Chords 2']);
    expect(second.channel).not.toBe(first.channel);
  });

  it("takes the OP-XY's tracks for channels: drums on 2 then 1, bass 3, chords 4 then 8, lead 5", () => {
    let song = createSong();
    const add = (fn: LaneFunction) => {
      const lane = createLane(song, fn);
      song = { ...song, lanes: [...song.lanes, lane] };
      return lane.channel;
    };
    expect([add('drums'), add('bass'), add('chords'), add('lead'), add('chords'), add('drums'), add('lead')]).toEqual([2, 3, 4, 5, 8, 1, 6]);
    expect(add('bass')).toBe(7); // the first free one, once its own are taken
  });

  it('gives a drum lane the lens pattern (Flow 1)', () => {
    const song = { ...createSong(), lensId: 'deep-house' };
    const drums = createLane(song, 'drums', 2);
    const kicks = currentPattern(drums).notes.filter((n) => n.pitch === 36);
    expect(kicks).toHaveLength(8); // four on the floor, two bars
  });

  it('takes the preview sound from the lens', () => {
    const song = { ...createSong(), lensId: 'deep-house' };
    expect(createLane(song, 'chords').sound).toBe('epiano'); // a soft electric piano (P10);
  });
});

describe('entering chords (P2)', () => {
  it('fills an empty span with one held chord', () => {
    const lane = enterChord(chordsLane(), 0, 2 * BAR, chord('Am9'), texture);
    const notes = currentPattern(lane).notes;
    expect(notes.map((n) => n.pitch).sort()).toEqual([60, 64, 67, 71]);
    expect(notes.every((n) => n.start === 0 && n.duration === 2 * BAR)).toBe(true);
    expect(currentPattern(lane).chordSpans).toHaveLength(1);
  });

  it('keeps the rhythm when the chord changes', () => {
    // Two stabs in bar 1, then change the chord: same times, new notes.
    let lane = chordsLane();
    for (const start of [2 * TICKS_PER_STEP, 6 * TICKS_PER_STEP]) {
      lane = addNote(lane, { pitch: 60, start, duration: TICKS_PER_STEP, velocity: 100 }).lane;
    }
    lane = enterChord(lane, 0, BAR, chord('Gm9'), texture);
    const starts = [...new Set(currentPattern(lane).notes.map((n) => n.start))].sort((a, b) => a - b);
    expect(starts).toEqual([2 * TICKS_PER_STEP, 6 * TICKS_PER_STEP]);
    expect(currentPattern(lane).notes.every((n) => n.duration === TICKS_PER_STEP && n.velocity === 100)).toBe(true);
  });

  it('splits an existing span when a chord goes in the middle of it', () => {
    let lane = enterChord(chordsLane(), 0, 4 * BAR, chord('Am9'), texture);
    lane = enterChord(lane, BAR, 2 * BAR, chord('Gm9'), texture);
    const spans = currentPattern(lane).chordSpans.map((s) => [s.start / BAR, s.end / BAR, s.chord.qualityId]);
    expect(spans).toEqual([
      [0, 1, 'm9'],
      [1, 2, 'm9'],
      [2, 4, 'm9'],
    ]);
    // The held Am9 from bar 1 is cut short at bar 2 instead of ringing under the Gm9.
    const first = currentPattern(lane).notes.filter((n) => n.start === 0);
    expect(first.every((n) => n.duration === BAR)).toBe(true);
  });

  describe('over notes already there (D35, FR-E17)', () => {
    /** A chords lane with stabs: [onset step, pitches]. */
    const stabs = (...list: [number, number[]][]) => {
      let lane = chordsLane();
      for (const [step, pitches] of list) {
        for (const pitch of pitches) lane = addNote(lane, { pitch, start: step * TICKS_PER_STEP, duration: TICKS_PER_STEP, velocity: 100 }).lane;
      }
      return lane;
    };
    const byOnset = (lane: Lane) => {
      const notes = currentPattern(lane).notes;
      const onsets = [...new Set(notes.map((n) => n.start))].sort((a, b) => a - b);
      return onsets.map((o) => notes.filter((n) => n.start === o).map((n) => n.pitch).sort((a, b) => a - b));
    };

    it('keeps the number of notes in each stab', () => {
      const lane = enterChord(stabs([0, [60, 64]], [4, [67]], [8, [55, 60, 64, 67, 72]]), 0, BAR, chord('Am7'), texture);
      expect(byOnset(lane).map((s) => s.length)).toEqual([2, 1, 5]);
      for (const stab of byOnset(lane)) for (const p of stab) expect([9, 0, 4, 7]).toContain(p % 12);
    });

    it('keeps the top line moving the same way', () => {
      // Tops go up C, D, E, then stay: re-voiced as F, the tops still go up, up, then stay.
      const lane = enterChord(stabs([0, [64, 67, 72]], [4, [65, 69, 74]], [8, [67, 72, 76]], [12, [67, 72, 76]]), 0, BAR, chord('F'), texture);
      const tops = byOnset(lane).map((s) => s.at(-1)!);
      expect(tops[1]! > tops[0]!).toBe(true);
      expect(tops[2]! > tops[1]!).toBe(true);
      expect(tops[3]).toBe(tops[2]);
      expect(tops[0]).toBe(72); // C is in F: the first top stays where it was
    });

    it('keeps the top close to where it was, and stacks the rest closely below it', () => {
      const lane = enterChord(stabs([0, [60, 64, 67]]), 0, BAR, chord('Am'), texture);
      expect(byOnset(lane)).toEqual([[60, 64, 69]]); // G goes to the nearest A; C and E sit below
    });

    it('keeps note ids, lengths and velocities', () => {
      const before = stabs([0, [60, 64, 67]]);
      const ids = currentPattern(before).notes.map((n) => n.id).sort();
      const after = currentPattern(enterChord(before, 0, BAR, chord('Dm'), texture)).notes;
      expect(after.map((n) => n.id).sort()).toEqual(ids);
      expect(after.every((n) => n.duration === TICKS_PER_STEP && n.velocity === 100)).toBe(true);
    });

    it('puts a slash chord bass at the bottom', () => {
      const lane = enterChord(stabs([0, [60, 64, 67]]), 0, BAR, chord('C/G'), texture);
      const [stab] = byOnset(lane);
      expect(stab).toHaveLength(3);
      expect(stab![0]! % 12).toBe(7);
    });
  });

  it('clears a span', () => {
    let lane = enterChord(chordsLane(), 0, BAR, chord('Am9'), texture);
    lane = clearSpan(lane, 0, BAR);
    expect(currentPattern(lane).notes).toHaveLength(0);
    expect(currentPattern(lane).chordSpans).toHaveLength(0);
  });
});

describe('editing notes', () => {
  it('finds a whole stab from one of its notes (D22)', () => {
    const lane = enterChord(chordsLane(), 0, BAR, chord('Am9'), texture);
    const one = currentPattern(lane).notes[0]!;
    expect(stabGroup(lane, one.id)).toHaveLength(4);
  });

  it('keeps moved notes inside the loop', () => {
    const { lane, id } = addNote(chordsLane(), { pitch: 60, start: 0, duration: 24, velocity: 90 });
    const moved = moveNotes(lane, [id], -500, 0, 4 * BAR);
    expect(currentPattern(moved).notes[0]!.start).toBe(0);
  });

  it('toggles drum hits and accents', () => {
    let lane = createLane(createSong(), 'drums');
    lane = { ...lane, patterns: [{ ...currentPattern(lane), notes: [] }] };
    lane = toggleHit(lane, 36, 0, 24, false);
    expect(currentPattern(lane).notes).toHaveLength(1);
    lane = toggleHit(lane, 36, 0, 24, true);
    expect(currentPattern(lane).notes[0]!.velocity).toBeGreaterThan(100);
    lane = toggleHit(lane, 36, 0, 24, false);
    expect(currentPattern(lane).notes).toHaveLength(0);
  });
});

describe('copy and paste', () => {
  it('pastes a copied stab at a new position, keeping its shape', () => {
    const lane = enterChord(chordsLane(), 0, TICKS_PER_STEP * 2, chord('Am9'), texture);
    const ids = currentPattern(lane).notes.map((n) => n.id);
    const copied = copyNotes(lane, ids)!;
    expect(copied.length).toBe(TICKS_PER_STEP * 2);
    const { lane: pasted, ids: newIds } = pasteNotes(lane, copied, BAR, 4 * BAR);
    expect(newIds).toHaveLength(4);
    const atBar = currentPattern(pasted).notes.filter((n) => n.start === BAR).map((n) => n.pitch).sort();
    expect(atBar).toEqual([60, 64, 67, 71]);
  });

  it('moves chords pasted into a bass lane down by octaves, keeping the shape', () => {
    const chords = enterChord(chordsLane(), 0, BAR, chord('Am9'), texture); // C4 E4 G4 B4
    const copied = copyNotes(chords, currentPattern(chords).notes.map((n) => n.id))!;
    const bass = createLane(createSong(), 'bass');
    const pitches = currentPattern(pasteNotes(bass, copied, 0, 4 * BAR).lane).notes.map((n) => n.pitch).sort((a, b) => a - b);
    expect(pitches).toEqual([36, 40, 43, 47]); // the same notes, two octaves down
  });

  it('keeps pitches when pasting into a lane with the same function', () => {
    const chords = enterChord(chordsLane(), 0, BAR, chord('Am9'), texture);
    const copied = copyNotes(chords, currentPattern(chords).notes.map((n) => n.id))!;
    const pitches = currentPattern(pasteNotes(chordsLane(), copied, 0, 4 * BAR).lane).notes.map((n) => n.pitch).sort();
    expect(pitches).toEqual([60, 64, 67, 71]);
  });

  it('leaves out notes that would start past the loop', () => {
    const { lane, id } = addNote(chordsLane(), { pitch: 60, start: 0, duration: 24, velocity: 90 });
    const copied = copyNotes(lane, [id])!;
    expect(pasteNotes(lane, copied, 4 * BAR, 4 * BAR).ids).toHaveLength(0);
  });
});

describe('saving', () => {
  it('round-trips a song', () => {
    const song = createSong();
    const withLane = addLaneTo(song, enterChord(createLane(song, 'chords'), 0, BAR, chord('Am9'), texture));
    expect(parseSong(serializeSong(withLane))).toEqual(withLane);
  });

  it('makes a new lane as long as the longest pattern', () => {
    const song = createSong();
    const two = createLane(song, 'chords', 2);
    expect(createLane({ ...song, lanes: [two] }, 'bass').patterns[0]!.lengthBars).toBe(2);
    expect(createLane(song, 'bass').patterns[0]!.lengthBars).toBe(4);
  });

  it('doubles a pattern, repeating its notes and chords in the new bars', () => {
    let lane = createLane(createSong(), 'chords', 1);
    lane = enterChord(lane, 0, TICKS_PER_BAR, parseChordSymbol('Am9')!, getLens('deep-house').texture);
    // A note hidden past the 1-bar end is replaced by the repeat.
    lane = addNote(lane, { pitch: 30, start: TICKS_PER_BAR + 24, duration: 24, velocity: 90 }).lane;
    const doubled = currentPattern(doublePattern(lane));
    expect(doubled.lengthBars).toBe(2);
    const first = currentPattern(lane).notes.filter((n) => n.start < TICKS_PER_BAR);
    expect(doubled.notes).toHaveLength(first.length * 2);
    expect(doubled.notes.filter((n) => n.start >= TICKS_PER_BAR).map((n) => [n.pitch, n.start - TICKS_PER_BAR]).sort())
      .toEqual(first.map((n) => [n.pitch, n.start]).sort());
    expect(doubled.chordSpans.map((s) => [s.start, s.end])).toEqual([[0, TICKS_PER_BAR], [TICKS_PER_BAR, 2 * TICKS_PER_BAR]]);
    expect(new Set(doubled.notes.map((n) => n.id)).size).toBe(doubled.notes.length);
    const capped = createLane(createSong(), 'bass', 16);
    expect(doublePattern(capped)).toBe(capped);
  });

  it('upgrades a version 1 save: the song-wide loop becomes each pattern length', () => {
    const lane = createLane(createSong(), 'bass');
    const { lengthBars: _drop, ...pattern } = lane.patterns[0]!;
    void _drop;
    const v1 = { version: 1, tempo: 120, swing: { amount: 0, grid: 16 }, loopBars: 2, key: null, lensId: null, lanes: [{ ...lane, patterns: [pattern] }] };
    const song = parseSong(JSON.stringify(v1))!;
    expect(song.version).toBe(5);
    expect(song.scenes).toHaveLength(1);
    expect(song.name).toBe('Untitled');
    expect(song.lanes[0]!.patterns[0]!.lengthBars).toBe(2);
    expect('loopBars' in song).toBe(false);
  });

  it('upgrades a version 2 save: the song gets a name', () => {
    const { name: _name, ...v2 } = { ...createSong(), version: 2 };
    void _name;
    const song = parseSong(JSON.stringify(v2))!;
    expect(song).toMatchObject({ version: 5, name: 'Untitled' });
  });

  it('refuses a save without a name', () => {
    const { name: _name, ...broken } = createSong();
    void _name;
    expect(parseSong(JSON.stringify(broken))).toBeNull();
  });

  it('loads a song saved before lanes could be muted', () => {
    const empty = createSong();
    const song = addLaneTo(empty, createLane(empty, 'bass'));
    const old = JSON.parse(serializeSong(song));
    delete old.lanes[0].muted;
    expect(parseSong(JSON.stringify(old))!.lanes[0]!.muted).toBe(false);
  });

  it('refuses damaged data', () => {
    expect(parseSong('{"version":1}')).toBeNull();
    expect(parseSong('not json')).toBeNull();
  });
});
