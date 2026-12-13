import { describe, expect, it } from 'vitest';
import { laneClashes } from '../analysis/clashes';
import { pieces } from '../../teach/link';
import { ideasFor } from '../ideas/ideas';
import { wholeLane } from '../ideas/scope';
import type { Idea, Scope } from '../ideas/types';
import { getLens } from '../lenses/lenses';
import { enterChord, fromChordRef } from '../model/chords';
import { addNote } from '../model/notes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR as BAR, TICKS_PER_BEAT as BEAT, TICKS_PER_STEP as STEP } from '../model/time';
import { currentPattern, patternTicks, type Lane, type LaneFunction, type Song } from '../model/types';
import { formatChord, parseChordSymbol } from '../theory/chord';
import { mod12 } from '../theory/pitch';
import { BASS_MOVES } from './bass';
import { CHORD_MOVES } from './chords';
import { DRUM_MOVES } from './drums';
import { MELODY_MOVES, scaleAt } from './melody';
import { SPREADS } from './spread';

const chord = (s: string) => parseChordSymbol(s)!;
const empty = (song: Song, fn: LaneFunction, bars: 1 | 2 | 4): Lane => {
  const l = createLane(song, fn, bars);
  return { ...l, patterns: [{ ...l.patterns[0]!, notes: [] }] };
};
/** One chord per bar. An empty name is an empty bar. */
function songWith(lensId: string | null, symbols: string[], more: LaneFunction[] = []): Song {
  let song = { ...createSong(), lensId };
  let lane = empty(song, 'chords', symbols.length as 1 | 2 | 4);
  symbols.forEach((s, i) => s && (lane = enterChord(lane, i * BAR, (i + 1) * BAR, chord(s), getLens(lensId).texture)));
  song = { ...song, lanes: [lane] };
  for (const fn of more) song = { ...song, lanes: [...song.lanes, empty(song, fn, symbols.length as 1 | 2 | 4)] };
  return song;
}
const withLane = (song: Song, lane: Lane): Song => ({ ...song, lanes: song.lanes.map((l) => (l.id === lane.id ? lane : l)) });
const bars = (from: number, to: number): Scope => ({ ranges: [{ start: (from - 1) * BAR, end: to * BAR }] });
const all = (song: Song, lane: Lane, scope: Scope = wholeLane(lane)) => ideasFor(song, lane.id, scope).flatMap((f) => f.ideas);
function get(song: Song, lane: Lane, id: string, scope?: Scope): Idea {
  const found = all(song, lane, scope).find((i) => i.id === id);
  if (!found) throw new Error(`No ${id}. There are ${all(song, lane, scope).map((i) => i.id).join(' ')}`);
  expect(found.unavailable, id).toBeUndefined();
  return found;
}
const symbols = (lane: Lane) => currentPattern(lane).chordSpans.map((s) => formatChord(fromChordRef(s.chord)));
const notes = (lane: Lane) => [...currentPattern(lane).notes].sort((a, b) => a.start - b.start || a.pitch - b.pitch);
const at = (lane: Lane, tick: number) => notes(lane).filter((n) => n.start === tick).map((n) => n.pitch);
/** "pitch@step" for a line. */
const line = (lane: Lane) => notes(lane).map((n) => `${n.pitch}@${n.start / STEP}`).join(' ');

describe('chord moves, as the scenarios use them', () => {
  it('S1: the shape of Am9, moved as a block', () => {
    const song = songWith('deep-house', ['Am9', 'Am9']);
    const lane = song.lanes[0]!;
    const before = at(lane, BAR);
    for (const [by, name] of [[-2, 'Gm9'], [3, 'Cm9'], [-5, 'Em9']] as const) {
      const i = get(song, lane, `shape:${by}`, bars(2, 2));
      expect(symbols(i.lane).at(-1)).toBe(name);
      expect(at(i.lane, BAR)).toEqual(before.map((p) => p + by));
      expect(at(i.lane, 0)).toEqual(before);
    }
  });

  it('S8: G in bar 4 slides into C as D♭7, or bars 3 and 4 become Fm7 B♭7', () => {
    const song = songWith('house', ['C', 'Am', 'Dm', 'G']);
    const lane = song.lanes[0]!;
    expect(symbols(get(song, lane, 'swap:slide-swap', bars(4, 4)).lane)).toEqual(['C', 'Am', 'Dm', 'D♭7']);
    expect(symbols(get(song, lane, 'way:side', bars(3, 4)).lane)).toEqual(['C', 'Am', 'Fm7', 'B♭7']);
  });

  it('S9: A7 becomes E♭7, which slides into Dm7', () => {
    const song = songWith('jazz-old', ['C6', 'A7', 'Dm7', 'G7']);
    expect(symbols(get(song, song.lanes[0]!, 'swap:slide-swap', bars(2, 2)).lane)).toEqual(['C6', 'E♭7', 'Dm7', 'G7']);
  });

  it('S2: Am7 becomes A7, to pull into Dm7', () => {
    const song = songWith('jazz-modern', ['Cmaj7', 'Am7', 'Dm7', 'G7']);
    expect(symbols(get(song, song.lanes[0]!, 'swap:make-pull', bars(2, 2)).lane)).toEqual(['Cmaj7', 'A7', 'Dm7', 'G7']);
  });

  it('S11: three ways through two empty bars to E♭maj7, and what you had stays', () => {
    const song = songWith(null, ['Cm', '', '', 'E♭maj7']);
    const lane = song.lanes[0]!;
    for (const [id, two] of [['standard', ['Fm7', 'B♭7']], ['warm', ['A♭maj7', 'B♭']], ['slide', ['Fm7', 'E7']]] as const) {
      const i = get(song, lane, `way:${id}`);
      expect(symbols(i.lane)).toEqual(['Cm', ...two, 'E♭maj7']);
      expect(at(i.lane, 3 * BAR)).toEqual(at(lane, 3 * BAR));
    }
  });

  it('S7: colour keeps three notes where three are enough', () => {
    const song = songWith('techno', ['Am', 'F']);
    const i = get(song, song.lanes[0]!, 'colour:richer');
    expect(symbols(i.lane)).toEqual(['Am7', 'Fmaj7']);
    const had = at(song.lanes[0]!, 0).length;
    expect(at(i.lane, 0).length - had).toBeLessThanOrEqual(1);
    expect(at(i.lane, 0).map(mod12)).toContain(7); // the G
  });
});

describe('chord moves in general', () => {
  it('keep your rhythm', () => {
    const song = songWith('house', ['C', 'Am', 'Dm', 'G']);
    const lane = get(song, song.lanes[0]!, 'stabs:threes').lane;
    const now = withLane(song, lane);
    const onsets = (l: Lane) => [...new Set(notes(l).map((n) => n.start))];
    for (const i of all(now, lane).filter((x) => /^(swap|colour|spread):/.test(x.id) && !x.unavailable && x.id !== 'swap:inner-line')) expect(onsets(i.lane).filter((o) => !onsets(lane).includes(o)).length, i.id).toBeLessThanOrEqual(1);
  });

  it('only change what you selected', () => {
    const song = songWith('jazz-old', ['C6', 'A7', 'Dm7', 'G7']);
    const lane = song.lanes[0]!;
    for (const i of all(song, lane, bars(2, 2))) for (const bar of [0, 2, 3]) expect(at(i.lane, bar * BAR), i.id).toEqual(at(lane, bar * BAR));
  });

  it('spreading the notes never changes which chord it says', () => {
    const song = songWith('jazz-old', ['C6', 'A7', 'Dm7', 'G7']);
    for (const i of all(song, song.lanes[0]!).filter((x) => x.id.startsWith('spread:'))) expect(symbols(i.lane), i.id).toEqual(['C6', 'A7', 'Dm7', 'G7']);
  });

  it('a chord that comes in early takes its early stab along, and leaves the next one’s alone', () => {
    const song = songWith('house', ['Am', 'F']);
    const pushed = get(song, song.lanes[0]!, 'push:16').lane;
    const early = BAR - STEP;
    const before = at(pushed, early);
    expect(before.length).toBeGreaterThan(0);
    const texture = getLens('house').texture;
    const tones = (s: string, pitches: number[]) => pitches.every((p) => chord(s).quality.degrees.some((d) => mod12(chord(s).root.letter === 'D' ? 2 + d.semitones : 4 + d.semitones) === mod12(p)));
    expect(tones('Dm', at(enterChord(pushed, BAR, 2 * BAR, chord('Dm'), texture), early))).toBe(true);
    expect(at(enterChord(pushed, 0, BAR, chord('Em'), texture), early)).toEqual(before);
  });

  it('S1: the last stab before a change can already be the next chord', () => {
    const song = songWith('house', ['Am', 'F']);
    const lane = get(song, song.lanes[0]!, 'stabs:offbeat').lane;
    const i = get(withLane(song, lane), lane, 'push:last');
    const starts = [...new Set(notes(lane).map((n) => n.start))];
    expect([...new Set(notes(i.lane).map((n) => n.start))]).toEqual(starts);
    const last = starts.filter((x) => x < BAR).at(-1)!;
    expect(at(i.lane, last)).toEqual(at(lane, starts.find((x) => x >= BAR)!));
  });

  it('changing the middle of a held chord leaves the rest of it', () => {
    const song = songWith('house', ['Am']);
    const lane = enterChord(song.lanes[0]!, BEAT, 2 * BEAT, chord('E7'), getLens('house').texture);
    expect(symbols(lane)).toEqual(['Am', 'E7', 'Am']);
    expect(at(lane, 2 * BEAT)).toEqual(at(lane, 0));
  });
});

describe('the scale at a moment', () => {
  const inC = (s: string) => [...scaleAt(chord(s), { tonic: chord('C').root, mode: 'major' })].sort((a, b) => a - b);
  it('is the key’s, with the chord’s own version of a note in place of the key’s', () => {
    expect(inC('Dm7')).toEqual([0, 2, 4, 5, 7, 9, 11]);
    expect(inC('A7')).toEqual([1, 2, 4, 5, 7, 9, 11]);
    expect(inC('Fm7')).toEqual([0, 2, 3, 5, 7, 8, 11]);
  });
});

describe('melody moves (S9)', () => {
  const base = songWith('jazz-old', ['C6', 'A7', 'Dm7', 'G7'], ['lead']);
  const lead = get(base, base.lanes[1]!, 'skeleton:thirds').lane; // E C♯ F B
  const song = withLane(base, lead);

  it('walk from one note to the next through the scale, in one action', () => {
    expect(line(get(song, lead, 'move:passing').lane)).toBe('64@0 62@14 61@16 62@28 64@30 65@32 67@44 69@46 71@48');
  });

  it('circle into the F you selected: G, E, F, inside its own time', () => {
    const f = notes(lead).find((n) => n.pitch === 65)!;
    const i = get(song, lead, 'move:circle', { ...bars(3, 3), noteIds: [f.id] });
    expect(line(i.lane)).toBe('64@0 61@16 67@32 64@34 65@36 71@48');
  });

  it('a passing note of the scale isn’t called a clash', () => {
    const walked = get(song, lead, 'move:passing').lane;
    expect(laneClashes(withLane(song, walked), walked, wholeLane(walked))).toEqual([]);
  });

  it('never leave two notes of the line at the same moment, or one outside the pattern', () => {
    const walked = get(song, lead, 'move:passing').lane;
    for (const start of [lead, walked]) {
      const now = withLane(song, start);
      for (const scope of [wholeLane(start), bars(1, 2), bars(2, 3)])
        for (const i of all(now, start, scope).filter((x) => x.id.startsWith('move:'))) {
          const starts = notes(i.lane).map((n) => n.start);
          expect(new Set(starts).size, `${i.id} ${line(i.lane)}`).toBe(starts.length);
          for (const n of notes(i.lane)) expect(n.start >= 0 && n.start < patternTicks(currentPattern(i.lane)) && n.duration > 0, i.id).toBe(true);
        }
    }
  });
});

describe('bass moves', () => {
  const base = songWith('house', ['C', 'Am', 'Dm', 'G'], ['bass']);
  const bass = get(base, base.lanes[1]!, 'roots:held').lane;
  const song = withLane(base, bass);

  it('lead into each root from the note below it, in the same octave', () => {
    const led = notes(get(song, bass, 'move:below').lane);
    for (const n of led.filter((x) => x.start % BAR === BAR - 2 * STEP)) {
      const next = led.find((x) => x.start === (n.start + 2 * STEP) % (4 * BAR))!;
      expect(next.pitch - n.pitch).toBe(1);
    }
    expect(led).toHaveLength(8);
  });

  it('walk with a note on every beat, the root first and a half step into the next one', () => {
    const walk = notes(get(song, bass, 'move:walk').lane);
    expect(walk.map((n) => n.start)).toEqual(Array.from({ length: 16 }, (_, i) => i * BEAT));
    [0, 9, 2, 7].forEach((root, bar) => {
      expect(mod12(walk[bar * 4]!.pitch)).toBe(root);
      expect(Math.abs(walk[bar * 4 + 3]!.pitch - walk[(bar * 4 + 4) % 16]!.pitch)).toBe(1);
    });
  });
});

describe('drum moves (S4)', () => {
  let song: Song = { ...createSong(), lensId: 'breakbeat' };
  const drums = createLane(song, 'drums', 2);
  song = { ...song, lanes: [drums] };

  it('add soft snares and leave every other hit', () => {
    const i = get(song, drums, 'move:ghosts-few');
    const had = new Set(notes(drums).map((n) => `${n.pitch}@${n.start}`));
    const added = notes(i.lane).filter((n) => !had.has(`${n.pitch}@${n.start}`));
    expect(added.length).toBeGreaterThan(0);
    expect(added.every((n) => n.pitch === 38 && n.velocity <= 60)).toBe(true);
    expect(notes(i.lane)).toHaveLength(notes(drums).length + added.length);
  });

  it('only touch the rows you selected', () => {
    const scope = { ...wholeLane(drums), rows: [36] };
    const i = get(song, drums, 'move:shift:1', scope);
    const others = (l: Lane) => notes(l).filter((n) => n.pitch !== 36).map((n) => `${n.pitch}@${n.start}`);
    expect(others(i.lane)).toEqual(others(drums));
    expect(i.current).toBe(false);
  });
});

describe('what the moves say', () => {
  const texts = [...CHORD_MOVES, ...SPREADS, ...MELODY_MOVES, ...BASS_MOVES, ...DRUM_MOVES];
  it('every move has a reason, what it needs and its own id', () => {
    for (const m of texts) {
      expect(m.why.why.length, m.id).toBeGreaterThan(20);
      expect(m.needs, m.id).toMatch(/\.$/);
      for (const t of [m.why.why, m.why.when, m.why.careful, m.needs]) if (t) expect(pieces(t).length, m.id).toBeGreaterThan(0);
    }
    for (const list of [CHORD_MOVES, SPREADS, MELODY_MOVES, BASS_MOVES, DRUM_MOVES]) expect(new Set(list.map((m) => m.id)).size).toBe(list.length);
  });
  it('every idea that needs something else says so, and every move offered can be asked about', () => {
    const song = songWith('house', ['C', 'Am', 'Dm', 'G'], ['lead']);
    for (const i of all(song, song.lanes[0]!).filter((x) => /^(swap|lead|colour|spread|shape|loop|way):/.test(x.id))) expect(i.why, i.id).toBeDefined();
  });
  it('a note can be added without breaking the list', () => {
    const song = songWith('house', ['C'], ['lead']);
    const lead = addNote(song.lanes[1]!, { pitch: 64, start: 0, duration: BEAT, velocity: 90 }).lane;
    expect(all(withLane(song, lead), lead).length).toBeGreaterThan(10);
  });
});

describe('what the check of M5 found', () => {
  const names = (pitches: number[]) => pitches.map(mod12);
  const loop = (lens: string | null, text: string) => {
    const song = songWith(lens, text.split(' '));
    return { song, lane: song.lanes[0]! };
  };
  const bassOf = (text: string) => {
    const song = songWith('house', text.split(' '), ['bass']);
    const lane = get(song, song.lanes[1]!, 'roots:held').lane;
    return { song: withLane(song, lane), lane };
  };

  it('moving or spreading a chord takes its early stab along, and no other', () => {
    const { song, lane: plain } = loop('house', 'Am F C G');
    const lane = get(song, plain, 'push:8').lane;
    const now = withLane(song, lane);
    const [f, c] = [BAR - 2 * STEP, 2 * BAR - 2 * STEP];
    expect(names(at(lane, f)).sort()).toEqual([0, 5, 9]);
    for (const [id, by] of [['shape:-2', -2], ['spread:octave-up', 12]] as const) {
      const i = get(now, lane, id, bars(2, 2));
      expect(at(i.lane, f), id).toEqual(at(lane, f).map((p) => p + by));
      expect(at(i.lane, c), id).toEqual(at(lane, c));
      expect(notes(i.lane).map((n) => n.start), id).toEqual(notes(lane).map((n) => n.start));
    }
  });

  it('more colour uses the notes of the key', () => {
    const of = (lens: string, text: string) => { const { song, lane } = loop(lens, text); return symbols(get(song, lane, 'colour:richer').lane).join(' '); };
    expect(of('house', 'Am F C G')).toBe('Am7 Fmaj7 Cmaj7 G7');
    expect(of('house', 'Cm B♭ A♭ G')).toBe('Cm7 B♭7 A♭maj7 G7');
    expect(of('deep-house', 'Am7 Dm7 E7 Am7')).toBe('Am9 Dm9 E7♭9 Am9');
    expect(of('deep-house', 'Am9 Gm9')).toBe('Am11 Gm11');
  });

  it('a colour that’s added is heard', () => {
    const { song, lane } = loop('deep-house', 'Cmaj7 Fmaj7');
    const i = get(song, lane, 'colour:richer2');
    expect(symbols(i.lane)[0]).toBe('Cmaj13');
    expect(names(at(i.lane, 0))).toContain(9);
  });

  it('one note fewer keeps the 3rd', () => {
    const { song, lane } = loop('house', 'C Am Dm G');
    const i = get(song, lane, 'spread:fewer');
    [4, 0, 5, 11].forEach((third, bar) => expect(names(at(i.lane, bar * BAR))).toContain(third));
  });

  it('a line inside goes down by semitones and leaves the rest', () => {
    for (const lens of ['house', 'techno', 'deep-house', 'jazz-old'])
      for (const name of ['Am', 'Dm', 'Em', 'C♯m', 'Cm', 'Bm']) {
        const { song, lane } = loop(lens, `${name} G`);
        const i = get(song, lane, 'swap:inner-line', bars(1, 1));
        const four = [0, 1, 2, 3].map((b) => at(i.lane, b * BEAT));
        const sum = (p: number[]) => p.reduce((a, b) => a + b, 0);
        expect(four.map((p) => sum(p) - sum(four[0]!)), `${lens} ${name}`).toEqual([0, -1, -2, -3]);
      }
  });

  it('one low note under all is one note, under all', () => {
    const { song, lane } = loop('house', 'C Am Dm G');
    const i = get(song, lane, 'loop:bass');
    expect(new Set([0, 1, 2, 3].map((b) => at(i.lane, b * BAR)[0])).size).toBe(1);
    [0, 1, 2, 3].forEach((b) => expect(at(i.lane, b * BAR).slice(1)).toEqual(at(lane, b * BAR)));
  });

  it('a walking bass never stands still', () => {
    for (const text of ['Am F', 'Em C', 'Dm Gm', 'Cm A♭', 'Bm G', 'Cmaj7 Am7', 'C/B Am', 'Bdim C']) {
      const { song, lane } = bassOf(text);
      const walk = notes(get(song, lane, 'move:walk').lane);
      walk.slice(1).forEach((n, i) => {
        expect(n.pitch, `${text}: ${walk.map((x) => x.pitch).join(' ')}`).not.toBe(walk[i]!.pitch);
        expect(Math.abs(n.pitch - walk[i]!.pitch), `${text}: ${walk.map((x) => x.pitch).join(' ')}`).toBeLessThanOrEqual(12);
      });
    }
  });

  it('broken chords from the 3rd start on the 3rd', () => {
    for (const [name, third] of [['Am9', 0], ['Cmaj9', 4], ['G13', 11], ['Dm', 5], ['C6', 4]] as const) {
      const song = songWith('house', [name], ['lead']);
      expect(mod12(notes(get(song, song.lanes[1]!, 'broken:from-third').lane)[0]!.pitch), name).toBe(third);
    }
  });

  it('two voices in a lead move together, and other moves say they need one', () => {
    const song = songWith('house', ['Am', 'F'], ['lead']);
    let lead = song.lanes[1]!;
    for (const pitch of [69, 72]) lead = addNote(lead, { pitch, start: 0, duration: BAR, velocity: 90 }).lane;
    const now = withLane(song, lead);
    expect(at(get(now, lead, 'move:octave:12').lane, 0)).toEqual([81, 84]);
    expect(at(get(now, lead, 'move:late').lane, 2 * STEP)).toEqual([69, 72]);
    expect(all(now, lead).find((i) => i.id === 'move:passing')!.unavailable).toBe('Needs one note at a time.');
  });

  it('home promises nothing, and a diminished chord isn’t a minor one', () => {
    const { song, lane } = loop('house', 'C F G C');
    const first = all(song, lane, bars(2, 2)).filter((i) => !i.unavailable && i.id.startsWith('swap:dodge'));
    expect(first).toEqual([]);
    const dim = loop('house', 'C Bdim');
    expect(all(dim.song, dim.lane, bars(2, 2)).filter((i) => !i.unavailable && /relative|colour:open/.test(i.id))).toEqual([]);
  });
});
