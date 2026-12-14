import { describe, expect, it } from 'vitest';
import { against, euclid, parseSteps, spread, variations } from '../generators/rhythm';
import { DRUM_ROWS } from '../lenses/drums';
import { getLens } from '../lenses/lenses';
import { analyseHarmony } from '../analysis/harmony';
import { laneFits } from '../analysis/fit';
import { stripMarks } from '../analysis/marks';
import { enterChord } from '../model/chords';
import { addNote } from '../model/notes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR, TICKS_PER_STEP } from '../model/time';
import { currentPattern, type Lane, type LaneFunction, type Song } from '../model/types';
import { formatChord, parseChordSymbol } from '../theory/chord';
import { fromChordRef } from '../model/chords';
import { mod12, parseNoteName } from '../theory/pitch';
import { ideasFor } from './ideas';
import { chordRuns, guideTones } from './pitches';
import { wholeLane } from './scope';
import type { Idea, OpenVariations, Scope } from './types';

const chord = (s: string) => parseChordSymbol(s)!;
const pitch = (name: string) => DRUM_ROWS.find((r) => r.id === name)!.pitch;
const notesOf = (lane: Lane) => currentPattern(lane).notes;
const steps = (lane: Lane, p?: number) =>
  [...new Set(notesOf(lane).filter((n) => p === undefined || n.pitch === p).map((n) => n.start / TICKS_PER_STEP))].sort((a, b) => a - b);

function emptyLane(song: Song, fn: LaneFunction, bars: 1 | 2 | 4 = 4): Lane {
  const l = createLane(song, fn, bars);
  return { ...l, patterns: [{ ...l.patterns[0]!, notes: [] }] };
}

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

function options(song: Song, lane: Lane, scope: Scope = wholeLane(lane), open: OpenVariations = {}): Map<string, Idea> {
  return new Map(ideasFor(song, lane.id, scope, open).flatMap((f) => f.ideas).map((i) => [i.id, i]));
}
function option(song: Song, lane: Lane, id: string, scope?: Scope, open?: OpenVariations): Idea {
  const found = options(song, lane, scope, open).get(id);
  if (!found) throw new Error(`No idea ${id}. There are: ${[...options(song, lane, scope, open).keys()].join(', ')}`);
  return found;
}

describe('rhythm', () => {
  it('parses hits, levels, holds and bass tones', () => {
    expect(parseSteps('x-.X..g')).toEqual([
      { step: 0, length: 2, level: 'normal' },
      { step: 3, length: 1, level: 'accent' },
      { step: 6, length: 1, level: 'ghost' },
    ]);
    expect(parseSteps('R-O5').map((h) => h.tone)).toEqual(['root', 'octave', 'fifth']);
    expect(parseSteps('..n-')).toEqual([{ step: 2, length: 2, level: 'normal', early: true }]);
    expect(parseSteps('ro').map((h) => [h.tone, h.early])).toEqual([['root', true], ['octave', true]]);
    expect(parseSteps('')).toEqual([]);
  });

  it('spreads 3 hits over 8 steps as x..x..x. (R3, S10 step 3)', () => {
    expect(euclid(3, 8).map((b) => (b ? 'x' : '.')).join('')).toBe('x..x..x.');
    expect(spread(3, 8, 16, 4).map((h) => h.step)).toEqual([0, 3, 6, 8, 11, 14]);
  });

  it('doubles, fills the gaps of, and answers another lane (R10, S4 step 7)', () => {
    expect(against([4, 12], 16, 'double')).toEqual([4, 12]);
    expect(against([0, 4, 8, 12], 16, 'fill')).toEqual([2, 6, 10, 14]);
    expect(against([4, 12], 16, 'answer')).toEqual([6, 14]);
  });

  it('varies a rhythm by one hit at a time, never the first', () => {
    const base = parseSteps('x..x..x..x..x.x.');
    const all = variations(base, 16);
    expect(all.length).toBeGreaterThan(5);
    for (const v of all) {
      expect(v.hits.some((h) => h.step === 0)).toBe(true);
      const before = new Set(base.map((h) => h.step));
      const after = new Set(v.hits.map((h) => h.step));
      const changed = [...before].filter((s) => !after.has(s)).length + [...after].filter((s) => !before.has(s)).length;
      expect(changed).toBeGreaterThan(0);
      expect(changed).toBeLessThanOrEqual(2);
    }
  });
});

describe('every idea', () => {
  const songs: [string, Song][] = [null, 'house', 'deep-house', 'garage-house', 'soulful-house', 'jazzy-house', 'house-breaks', 'techno', 'hardgroove', 'schranz', 'breakbeat', 'drum-and-bass', 'jazz-old', 'jazz-modern'].map((lens) => {
    const base = songWithChords(lens, ['Am9', 'Dm7'], ['bass', 'lead']);
    const drums = createLane(base, 'drums', 2);
    return [lens ?? 'no lens', { ...base, lanes: [...base.lanes, drums] }];
  });

  it.each(songs)('in %s stays inside the pattern, is deterministic, and leaves other lanes out of it', (_, song) => {
    for (const lane of song.lanes) {
      const families = ideasFor(song, lane.id, wholeLane(lane), {});
      const again = ideasFor(song, lane.id, wholeLane(lane), {});
      expect(families.length).toBeGreaterThan(0);
      const ids = families.flatMap((f) => f.ideas.map((i) => i.id));
      expect(new Set(ids).size).toBe(ids.length);
      const shape = (i: Idea) => notesOf(i.lane).map((n) => [n.pitch, n.start, n.duration, n.velocity].join());
      families.forEach((f, a) =>
        f.ideas.forEach((i, b) => {
          expect(shape(i)).toEqual(shape(again[a]!.ideas[b]!));
          expect(i.lane.id).toBe(lane.id);
          for (const n of notesOf(i.lane)) {
            expect(n.start).toBeGreaterThanOrEqual(0);
            expect(n.start + n.duration).toBeLessThanOrEqual(2 * TICKS_PER_BAR);
            expect(n.duration).toBeGreaterThan(0);
          }
        }),
      );
    }
  });

  it.each(songs)('in %s changes nothing outside the selected bar', (_, song) => {
    const scope = { ranges: [{ start: TICKS_PER_BAR, end: 2 * TICKS_PER_BAR }] };
    for (const lane of song.lanes) {
      const before = notesOf(lane).filter((n) => n.start < TICKS_PER_BAR).map((n) => `${n.pitch}:${n.start}:${n.duration}`).sort();
      for (const i of options(song, lane, scope).values()) {
        expect(notesOf(i.lane).filter((n) => n.start < TICKS_PER_BAR).map((n) => `${n.pitch}:${n.start}:${n.duration}`).sort()).toEqual(before);
      }
    }
  });
});

describe('several separate beats (your feedback on M3b)', () => {
  const beat = (bar: number, b: number) => ({ start: (bar - 1) * TICKS_PER_BAR + (b - 1) * 96, end: (bar - 1) * TICKS_PER_BAR + b * 96 });
  const sounding = (lane: Lane, from: number, to: number) => notesOf(lane).filter((n) => n.start < to && n.start + n.duration > from).map((n) => n.pitch).sort((a, b) => a - b);
  const shape = (n: { pitch: number; start: number; duration: number; velocity: number }) => `${n.pitch}:${n.start}:${n.duration}:${n.velocity}`;
  const base = songWithChords('jazzy-house', ['Am9', 'D13'], ['bass', 'lead']);
  const full: Song = { ...base, lanes: [...base.lanes, createLane(base, 'drums', 2)] };
  const scope: Scope = { ranges: [beat(1, 2), beat(2, 2), beat(2, 4)] };

  it('change only those beats, and are the same idea there as on the whole pattern', () => {
    for (const lane of full.lanes) {
      const whole = options(full, lane);
      for (const [id, i] of options(full, lane, scope)) {
        const had = new Set(notesOf(lane).map(shape));
        if (lane.function === 'drums') {
          for (const n of notesOf(i.lane)) if (!had.has(shape(n))) expect(scope.ranges.some((r) => n.start >= r.start && n.start < r.end), id).toBe(true);
          if (id.startsWith('groove:') || id.startsWith('row:')) {
            const there = (l: Lane) => notesOf(l).filter((n) => scope.ranges.some((r) => n.start >= r.start && n.start < r.end)).map(shape).sort();
            if (whole.has(id)) expect(there(i.lane), id).toEqual(there(whole.get(id)!.lane));
          }
        } else {
          // In the other beats you hear the same notes as before, whatever was cut.
          for (const b of [beat(1, 3), beat(1, 4), beat(2, 3)]) expect(sounding(i.lane, b.start, b.end), id).toEqual(sounding(lane, b.start, b.end));
        }
      }
    }
  });

  it('a new rhythm on beat 1 leaves the rest of a held chord', () => {
    const lane = full.lanes[0]!;
    const i = option(full, lane, 'stabs:threes', { ranges: [beat(1, 1)] });
    expect(steps(i.lane).slice(0, 3)).toEqual([0, 3, 4]);
    expect(sounding(i.lane, 96, TICKS_PER_BAR)).toEqual(sounding(lane, 96, TICKS_PER_BAR));
  });

  it('a held chord is already held, whichever beats you pick', () => {
    expect(option(full, full.lanes[0]!, 'own:held', { ranges: [beat(1, 1)] }).current).toBe(true);
  });

  it('"More like this" only offers what you’d hear there, under an id that doesn’t change', () => {
    const drums = full.lanes[3]!;
    const open = { 'groove:rim-and-ghosts': 3 };
    const here = [...options(full, drums, { ranges: [beat(2, 2)] }, open).values()].filter((i) => i.variation);
    expect(here.length).toBeGreaterThan(0);
    const original = option(full, drums, 'groove:rim-and-ghosts', { ranges: [beat(2, 2)] });
    for (const v of here) {
      expect(notesOf(v.lane).map(shape).sort()).not.toEqual(notesOf(original.lane).map(shape).sort());
      // Select something else and it's still findable.
      expect(ideasFor(full, drums.id, wholeLane(drums), {}, v.id).flatMap((f) => f.ideas).find((i) => i.id === v.id)!.hint).toBe(v.hint);
    }
  });
});

describe('drum ideas', () => {
  const song = { ...createSong(), lensId: 'house' };
  const drums = createLane(song, 'drums', 2);
  const s = { ...song, lanes: [drums] };

  it('a new lane starts on the first groove, and the list says so', () => {
    expect(option(s, drums, 'groove:core').current).toBe(true);
    expect(option(s, drums, 'groove:chicago').current).toBe(false);
  });

  it('"More like this" keeps the kick, clap and offbeat hat (F6)', () => {
    const open = { 'groove:skipping-hat': 9 };
    const found = [...options(s, drums, undefined, open).values()].filter((i) => i.variation);
    expect(found.length).toBeGreaterThanOrEqual(6);
    for (const i of found)
      for (const row of ['kick', 'clap', 'openHat']) expect(steps(i.lane, pitch(row))).toEqual(steps(option(s, drums, 'groove:skipping-hat').lane, pitch(row)));
  });

  it('with a row selected, only that row changes (what locks were for, S4)', () => {
    const scope = { ...wholeLane(drums), rows: [pitch('closedHat')] };
    const found = options(s, drums, scope);
    expect(found.size).toBeGreaterThan(2);
    for (const i of found.values()) {
      expect(steps(i.lane, pitch('kick'))).toEqual(steps(drums, pitch('kick')));
      expect(steps(i.lane, pitch('clap'))).toEqual(steps(drums, pitch('clap')));
    }
  });

  it('changes something at the end of every 2nd bar, and says when there are too few bars (R11)', () => {
    const small = option(s, drums, 'every:2');
    expect(small.unavailable).toBeUndefined();
    expect(steps(small.lane, pitch('snare'))).toEqual([31]);
    expect(option(s, drums, 'every:2-4').unavailable).toMatch(/4 bars/);
  });
});

describe('chord ideas', () => {
  it('keep each chord’s pitches and labels (P2)', () => {
    const song = songWithChords('deep-house', ['Am9', 'Gm9']);
    const lane = song.lanes[0]!;
    const pitchesIn = (l: Lane, bar: number) => new Set(notesOf(l).filter((n) => Math.floor(n.start / TICKS_PER_BAR) === bar).map((n) => n.pitch));
    for (const [id, i] of options(song, lane)) {
      if (!id.startsWith('stabs:')) continue;
      for (const n of notesOf(i.lane)) {
        const bar = Math.floor(n.start / TICKS_PER_BAR);
        // Just before a change (or the loop), a stab may already be the next chord.
        const early = n.start % TICKS_PER_BAR > TICKS_PER_BAR - 96 && pitchesIn(lane, 1 - bar).has(n.pitch);
        expect(pitchesIn(lane, bar).has(n.pitch) || early).toBe(true);
      }
      expect(currentPattern(i.lane).chordSpans).toEqual(currentPattern(lane).chordSpans);
    }
  });

  it('a push moves each change early, with the new chord’s notes', () => {
    const song = songWithChords('house', ['Am', 'Dm']);
    const lane = song.lanes[0]!;
    const pushed = option(song, lane, 'push:8').lane;
    expect(steps(pushed)).toEqual([0, 14]);
    expect(notesOf(pushed).filter((n) => n.start > 0).map((n) => mod12(n.pitch)).sort((a, b) => a - b)).toEqual([2, 5, 9]);
    // The next rhythm still gives the pushed stab's notes to the second chord.
    const again = option({ ...song, lanes: [pushed] }, pushed, 'stabs:held').lane;
    expect(notesOf(again).filter((n) => n.start === TICKS_PER_BAR).map((n) => mod12(n.pitch)).sort((a, b) => a - b)).toEqual([2, 5, 9]);
  });

  it('play the next chord early where the rhythm says so, and only there', () => {
    const song = songWithChords('deep-house', ['Am7', 'Dm7']);
    const lane = song.lanes[0]!;
    const at = (l: Lane, step: number) => notesOf(l).filter((n) => n.start === step * TICKS_PER_STEP).map((n) => n.pitch).sort((a, b) => a - b);
    const [am, dm] = [at(lane, 0), at(lane, 16)];
    const piano = option(song, lane, 'stabs:electric-piano').lane;
    expect(steps(piano)).toEqual([0, 8, 14]);
    expect([at(piano, 0), at(piano, 8), at(piano, 14)]).toEqual([am, am, dm]);
    // Early isn't a different chord, and its notes are measured against the chord they belong to,
    // also when the root is left to the bass, and around the end of the loop.
    for (const [lensId, id] of [['deep-house', 'stabs:electric-piano'], ['jazzy-house', 'stabs:electric-piano'], ['garage-house', 'stabs:push-end'], ['garage-house', 'push:8']] as const) {
      const rich = songWithChords(lensId, ['Am9', 'D13']);
      const early = option(rich, rich.lanes[0]!, id).lane;
      const heard = { ...rich, lanes: [early] };
      const harmony = analyseHarmony(heard);
      expect(stripMarks(heard, early, harmony)).toEqual([]);
      expect(new Set(laneFits(early, harmony, 2 * TICKS_PER_BAR).values())).toEqual(new Set(['tone']));
    }

    const threes = option({ ...song, lensId: 'house' }, lane, 'stabs:threes').lane;
    expect(at(threes, 14)).toEqual(am);

    // At the end of the pattern the next chord is the first one, and it's known as that afterwards.
    const garage = { ...song, lensId: 'garage-house' };
    const pushed = option(garage, lane, 'stabs:push-end').lane;
    expect([at(pushed, 14), at(pushed, 30)]).toEqual([dm, am]);
    const back = option({ ...garage, lanes: [pushed] }, pushed, 'stabs:threes').lane;
    expect([at(back, 14), at(back, 30)]).toEqual([am, dm]);
  });

  it('play a placeholder chord when there are none, and say so (S4 step 7)', () => {
    const song = { ...createSong(), lensId: 'house' };
    const lane = emptyLane(song, 'chords', 1);
    const i = option({ ...song, lanes: [lane] }, lane, 'stabs:threes');
    for (const n of notesOf(i.lane)) expect([0, 3, 7, 10]).toContain(mod12(n.pitch));
    expect(i.hint).toMatch(/placeholder Cm7/);
  });

  it('offer chords to start from in the song’s key', () => {
    const song: Song = { ...createSong(), lensId: 'house', key: { tonic: parseNoteName('E')!.note, mode: 'minor' } };
    const lane = emptyLane(song, 'chords', 2);
    const i = option({ ...song, lanes: [lane] }, lane, 'vamp:two-minor');
    expect(currentPattern(i.lane).chordSpans.map((c) => formatChord(fromChordRef(c.chord)))).toEqual(['Em7', 'Am7']);
    expect(options({ ...song, lanes: [lane] }, lane).has('vamp:two-major')).toBe(false);
  });

  it('slide one exact shape where the source does', () => {
    const song: Song = { ...createSong(), lensId: 'deep-house' };
    const lane = emptyLane(song, 'chords', 2);
    const i = option({ ...song, lanes: [lane] }, lane, 'vamp:slide-down');
    const shape = (at: number) => {
      const p = notesOf(i.lane).filter((n) => n.start === at).map((n) => n.pitch).sort((a, b) => a - b);
      return p.map((x) => x - p[0]!);
    };
    expect(shape(TICKS_PER_BAR)).toEqual(shape(0));
    expect(shape(1.5 * TICKS_PER_BAR)).toEqual(shape(0));
  });

  it('answer the clap (S4 step 7)', () => {
    const song = { ...createSong(), lensId: 'house' };
    const drums = createLane(song, 'drums', 1);
    const chords = emptyLane(song, 'chords', 1);
    const i = option({ ...song, lanes: [drums, chords] }, chords, `answer:${drums.id}`);
    expect(steps(i.lane)).toEqual([6, 14]);
    expect(i.against?.laneId).toBe(drums.id);
  });
});

describe('breaks', () => {
  it('are listed apart from the other grooves, and bring their own swing', () => {
    const song = { ...createSong(), lensId: 'house-breaks' };
    const drums = createLane(song, 'drums', 2);
    const families = ideasFor({ ...song, lanes: [drums] }, drums.id, wholeLane(drums));
    expect(families.slice(0, 2).map((f) => f.name)).toEqual(['Grooves', 'Famous breaks']);
    expect(families[1]!.ideas.find((i) => i.name === 'Impeach the President')!.swing).toBe(0.4);
  });

  it('a long bass note moves to the new root where the chord changes', () => {
    const bassOver = (symbols: string[]) => {
      const song = songWithChords('house-breaks', symbols, ['bass']);
      return notesOf(option(song, song.lanes[1]!, 'bass:long-sub').lane).sort((a, b) => a.start - b.start).map((n) => [mod12(n.pitch), n.start / TICKS_PER_STEP, n.duration / TICKS_PER_STEP]);
    };
    // One chord: as on the record, A and then a long C.
    expect(bassOver(['Am', 'Am', 'Am', 'Am']).slice(0, 2)).toEqual([[9, 0, 6], [0, 6, 26]]);
    // Every chord gets its root, also where the old note would have fitted.
    expect(bassOver(['Am', 'G', 'Am', 'G']).slice(0, 3)).toEqual([[9, 0, 6], [0, 6, 10], [7, 16, 16]]);
    expect(bassOver(['Am', 'F', 'Am', 'F']).slice(0, 3)).toEqual([[9, 0, 6], [0, 6, 10], [5, 16, 16]]);
  });

  it('chords answer the loud snares, not the quiet ones', () => {
    const song = { ...createSong(), lensId: 'breakbeat' };
    let drums = emptyLane(song, 'drums', 1);
    drums = option({ ...song, lanes: [drums] }, drums, 'groove:move-ghosts').lane;
    const chords = emptyLane(song, 'chords', 1);
    expect(steps(option({ ...song, lanes: [drums, chords] }, chords, `answer:${drums.id}`).lane)).toEqual([6, 14]);
  });
});

describe('bass ideas', () => {
  it('play tones of the chord under each hit (S1 step 6)', () => {
    const song = songWithChords('deep-house', ['Am9', 'Gm9'], ['bass']);
    const bass = song.lanes[1]!;
    for (const [id, i] of options(song, bass)) {
      if (i.unavailable || !id.startsWith('bass:')) continue;
      for (const n of notesOf(i.lane)) expect(n.start < TICKS_PER_BAR ? [9, 0, 4, 7] : [7, 10, 2, 5]).toContain(mod12(n.pitch));
    }
  });

  it('spread 3 hits over 8 steps on F (S10 step 3)', () => {
    const song = songWithChords('techno', ['Fm7'], ['bass']);
    const i = option(song, song.lanes[1]!, 'spread:3-8');
    expect(steps(i.lane)).toEqual([0, 3, 6, 8, 11, 14]);
    for (const n of notesOf(i.lane)) expect(n.pitch).toBe(41);
  });

  it('fill the gaps of the stabs, stopping before the next (S1 step 6)', () => {
    let song: Song = { ...createSong(), lensId: 'deep-house' };
    let chords = emptyLane(song, 'chords', 1);
    for (const st of [2, 6, 10, 14]) for (const p of [60, 64, 67, 71]) chords = addNote(chords, { pitch: p, start: st * TICKS_PER_STEP, duration: 2 * TICKS_PER_STEP, velocity: 90 }).lane;
    chords = enterChord(chords, 0, TICKS_PER_BAR, chord('Am9'), getLens('deep-house').texture);
    song = { ...song, lanes: [chords] };
    const bass = emptyLane(song, 'bass', 1);
    const i = option({ ...song, lanes: [chords, bass] }, bass, `fill:${chords.id}`);
    for (const n of notesOf(i.lane)) {
      expect([2, 6, 10, 14]).not.toContain(n.start / TICKS_PER_STEP);
      expect(mod12(n.pitch)).toBe(9);
      expect(n.duration).toBeLessThanOrEqual(2 * TICKS_PER_STEP);
    }
  });

  it('gives one held root per chord, and can move your own rhythm onto the roots', () => {
    const song = songWithChords('jazz-old', ['C6', 'A7', 'Dm7', 'G7'], ['bass']);
    const bass = song.lanes[1]!;
    expect(notesOf(option(song, bass, 'roots:held').lane).map((n) => mod12(n.pitch))).toEqual([0, 9, 2, 7]);
    let own = bass;
    for (const st of [0, 6, 18]) own = addNote(own, { pitch: 40, start: st * TICKS_PER_STEP, duration: 24, velocity: 90 }).lane;
    const moved = option({ ...song, lanes: [song.lanes[0]!, own] }, own, 'roots:move').lane;
    expect(steps(moved)).toEqual([0, 6, 18]);
    expect(notesOf(moved).map((n) => mod12(n.pitch))).toEqual([0, 0, 9]);
  });
});

describe('lead ideas (FR-T5, M9)', () => {
  it('3rds give E | C♯ | F | B over C6 A7 Dm7 G7 (S9 step 2)', () => {
    const song = songWithChords('jazz-old', ['C6', 'A7', 'Dm7', 'G7'], ['lead']);
    const notes = notesOf(option(song, song.lanes[1]!, 'skeleton:thirds').lane).sort((a, b) => a.start - b.start);
    expect(notes.map((n) => mod12(n.pitch))).toEqual([4, 1, 5, 11]);
    expect(notes.every((n) => n.duration === TICKS_PER_BAR)).toBe(true);
    for (let i = 1; i < notes.length; i++) expect(Math.abs(notes[i]!.pitch - notes[i - 1]!.pitch)).toBeLessThanOrEqual(6);
  });

  it('alternating 3rd and 7th stays or falls by a step where the roots fall a fifth', () => {
    const song = songWithChords('jazz-old', ['Dm7', 'G7', 'Cmaj7', 'Cmaj7'], ['lead']);
    const line = (id: string) => notesOf(option(song, song.lanes[1]!, id).lane).sort((a, b) => a.start - b.start).map((n) => n.pitch);
    expect(line('skeleton:alternate').map(mod12)).toEqual([5, 5, 4]); // F F E
    expect(line('skeleton:alternate-7').map(mod12)).toEqual([0, 11, 11]); // C B B
    for (const l of [line('skeleton:alternate'), line('skeleton:alternate-7')]) for (let i = 1; i < l.length; i++) expect([0, -1, -2]).toContain(l[i]! - l[i - 1]!);
  });

  it('say why there is nothing to build on without chords', () => {
    const song = createSong();
    const lead = emptyLane(song, 'lead', 1);
    expect(option({ ...song, lanes: [lead] }, lead, 'skeleton:thirds').unavailable).toMatch(/no chords/);
  });

  it('merge bars that keep the same chord, and pick the 3rd first, then the 7th', () => {
    const song = songWithChords('techno', ['Fm7', 'Fm7'], ['lead']);
    expect(chordRuns(song, song.lanes[1]!.id)).toHaveLength(1);
    expect(guideTones(chord('G7'))).toEqual([11, 5]);
    expect(guideTones(chord('Csus4'))).toEqual([5]);
  });

  it('offer to fix a clash first (FR-A5, S9)', () => {
    const song = songWithChords('jazz-old', ['Fm7'], ['lead']);
    const lead = addNote(song.lanes[1]!, { pitch: 64, start: 0, duration: 96, velocity: 90 }).lane;
    const s = { ...song, lanes: [song.lanes[0]!, lead] };
    expect(ideasFor(s, lead.id, wholeLane(lead)).find((f) => f.section !== 'New')!.id).toBe('fix');
    expect(notesOf(option(s, lead, 'fix:nearest').lane).map((n) => n.pitch)).toEqual([63]);
  });
});
