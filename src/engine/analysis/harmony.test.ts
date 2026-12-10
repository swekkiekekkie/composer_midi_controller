import { describe, expect, it } from 'vitest';
import { addNote } from '../model/notes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR, TICKS_PER_STEP } from '../model/time';
import { songCycleTicks, type Lane, type LaneFunction, type Song } from '../model/types';
import { formatChord, parseChordSymbol } from '../theory/chord';
import { toChordRef } from '../model/chords';
import { analyseHarmony, type HarmonySpan } from './harmony';

type N = [pitch: number, start: number, duration: number];

function lane(song: Song, fn: LaneFunction, bars: 1 | 2 | 4, notes: N[]): Lane {
  let l = createLane(song, fn, bars);
  l = { ...l, patterns: [{ ...l.patterns[0]!, notes: [] }] };
  for (const [pitch, start, duration] of notes) l = addNote(l, { pitch, start, duration, velocity: 90 }).lane;
  return l;
}

function songWith(...build: ((song: Song) => Lane)[]): Song {
  const song = createSong();
  return { ...song, lanes: build.map((b) => b(song)) };
}

const held = (pitches: number[], start: number, duration: number): N[] => pitches.map((p) => [p, start, duration]);
const tops = (spans: HarmonySpan[]) => spans.map((s) => (s.readings[0] ? formatChord(s.readings[0].chord) : null));
const CEGB = [60, 64, 67, 71];

function expectContiguous(song: Song, spans: HarmonySpan[]) {
  expect(spans[0]!.start).toBe(0);
  expect(spans.at(-1)!.end).toBe(songCycleTicks(song));
  for (let i = 1; i < spans.length; i++) expect(spans[i]!.start).toBe(spans[i - 1]!.end);
}

describe('effective harmony', () => {
  it('reads C E G B alone as Cmaj7, in one span (S1)', () => {
    const song = songWith((s) => lane(s, 'chords', 2, held(CEGB, 0, 2 * TICKS_PER_BAR)));
    const spans = analyseHarmony(song);
    expect(tops(spans)).toEqual(['Cmaj7']);
    expectContiguous(song, spans);
  });

  it('reads the same stab over an A bass as Am9, with Cmaj7 among the alternatives (S1)', () => {
    const song = songWith(
      (s) => lane(s, 'chords', 2, held(CEGB, 0, 2 * TICKS_PER_BAR)),
      (s) => lane(s, 'bass', 2, [[33, 0, 2 * TICKS_PER_BAR]]),
    );
    const spans = analyseHarmony(song);
    expect(tops(spans)).toEqual(['Am9']);
    expect(spans[0]!.bass).toBe(9);
    // Cmaj13/A: the same stab with C as root, over the A bass.
    expect(spans[0]!.readings.some((r) => formatChord(r.chord).startsWith('Cmaj'))).toBe(true);
  });

  it('turns C into C7 with a held B♭ in the lead (P3)', () => {
    const song = songWith(
      (s) => lane(s, 'chords', 1, held([60, 64, 67], 0, TICKS_PER_BAR)),
      (s) => lane(s, 'lead', 1, [[70, 0, TICKS_PER_BAR]]),
    );
    expect(tops(analyseHarmony(song))).toEqual(['C7']);
  });

  it('ignores a passing B♭: a 16th off the beat (P3)', () => {
    const song = songWith(
      (s) => lane(s, 'chords', 1, held([60, 64, 67], 0, TICKS_PER_BAR)),
      (s) => lane(s, 'lead', 1, [[70, TICKS_PER_STEP, TICKS_PER_STEP]]),
    );
    const spans = analyseHarmony(song);
    expect(tops(spans)).toEqual(['C']);
    expect(spans[0]!.counted).toEqual([0, 4, 7]);
  });

  it('splits at the bar line when the chord changes', () => {
    const song = songWith(
      (s) => lane(s, 'chords', 2, [...held(CEGB, 0, TICKS_PER_BAR), ...held([62, 65, 69, 72], TICKS_PER_BAR, TICKS_PER_BAR)]),
      (s) => lane(s, 'bass', 2, [[33, 0, TICKS_PER_BAR], [38, TICKS_PER_BAR, TICKS_PER_BAR]]),
    );
    const spans = analyseHarmony(song);
    expect(tops(spans)).toEqual(['Am9', 'Dm7']);
    expect(spans.map((s) => [s.start, s.end])).toEqual([[0, TICKS_PER_BAR], [TICKS_PER_BAR, 2 * TICKS_PER_BAR]]);
  });

  it('repeats a 1-bar bass pattern under a 2-bar chords pattern', () => {
    const song = songWith(
      (s) => lane(s, 'chords', 2, held(CEGB, 0, 2 * TICKS_PER_BAR)),
      (s) => lane(s, 'bass', 1, [[33, 0, TICKS_PER_BAR]]),
    );
    const spans = analyseHarmony(song);
    expect(tops(spans)).toEqual(['Am9']);
    expect(spans[0]!.end).toBe(2 * TICKS_PER_BAR);
  });

  it('sets aside a non-chord tone that no chord holds', () => {
    // C E G with a held C♯ and D in the lead: no chord quality holds C, C♯, D, E and G.
    const song = songWith(
      (s) => lane(s, 'chords', 1, held([60, 64, 67], 0, TICKS_PER_BAR)),
      (s) => lane(s, 'lead', 1, [[73, 0, TICKS_PER_BAR], [74, 0, 2 * 96]]),
    );
    const spans = analyseHarmony(song);
    expect(spans.every((s) => s.readings.length > 0)).toBe(true);
    // The chords lane's notes always stay; only lead notes are set aside.
    for (const span of spans) for (const pc of [0, 4, 7]) expect(span.counted).toContain(pc);
    expect(spans[0]!.counted.length).toBeLessThan(5);
  });

  it('ignores muted lanes and drums', () => {
    const song = songWith(
      (s) => lane(s, 'chords', 2, held(CEGB, 0, 2 * TICKS_PER_BAR)),
      (s) => ({ ...lane(s, 'bass', 2, [[33, 0, 2 * TICKS_PER_BAR]]), muted: true }),
      (s) => createLane(s, 'drums', 2),
    );
    expect(tops(analyseHarmony(song))).toEqual(['Cmaj7']);
  });

  it('returns one empty span for an empty song', () => {
    const song = createSong();
    expect(analyseHarmony(song)).toEqual([{ start: 0, end: songCycleTicks(song), readings: [], counted: [], bass: null, base: null }]);
  });

  it('lets a chord ring on through silence, without gaps', () => {
    const song = songWith((s) => lane(s, 'chords', 4, [...held([60, 64, 67], 0, 96), ...held([62, 65, 69], 2 * TICKS_PER_BAR, TICKS_PER_BAR)]));
    const spans = analyseHarmony(song);
    expectContiguous(song, spans);
    expect(tops(spans)).toEqual(['C', 'Dm']);
    expect(spans.map((s) => s.start)).toEqual([0, 2 * TICKS_PER_BAR]);
  });

  describe('harmonic rhythm', () => {
    const S = TICKS_PER_STEP;
    it('reads two chords a bar', () => {
      const song = songWith((s) => lane(s, 'chords', 1, [...held([60, 64, 67], 0, 8 * S), ...held([60, 65, 69], 8 * S, 8 * S)]));
      expect(tops(analyseHarmony(song))).toEqual(['C', 'F']);
    });
    it('reads a chord a beat', () => {
      const chords = [[60, 64, 67], [60, 64, 69], [60, 65, 69], [59, 62, 67]];
      const song = songWith((s) => lane(s, 'chords', 1, chords.flatMap((c, i) => held(c, i * 4 * S, 4 * S))));
      expect(tops(analyseHarmony(song))).toEqual(['C', 'Am', 'F', 'G']);
    });
    it('reads a change pushed an 8th early, where it happens', () => {
      const song = songWith((s) => lane(s, 'chords', 1, [...held([60, 64, 67], 0, 6 * S), ...held([60, 65, 69], 6 * S, 10 * S)]));
      const spans = analyseHarmony(song);
      expect(tops(spans)).toEqual(['C', 'F']);
      expect(spans[1]!.start).toBe(6 * S);
    });
    it('reads syncopated stabs with gaps between them', () => {
      const stabs = [
        ...held([60, 64, 67], 0, 2 * S),
        ...held([60, 64, 67], 3 * S, 2 * S),
        ...held([60, 65, 69], 6 * S, 2 * S),
        ...held([59, 62, 67], 10 * S, 3 * S),
      ];
      const spans = analyseHarmony(songWith((s) => lane(s, 'chords', 1, stabs)));
      expect(tops(spans)).toEqual(['C', 'F', 'G']);
      expect(spans.map((s) => s.start / S)).toEqual([0, 6, 10]);
    });
    it('keeps one chord under a walking melody', () => {
      const song = songWith(
        (s) => lane(s, 'chords', 1, held([60, 64, 67], 0, TICKS_PER_BAR)),
        (s) => lane(s, 'lead', 1, [72, 74, 76, 77].map((p, i): N => [p, i * 4 * S, 4 * S])),
      );
      expect(tops(analyseHarmony(song))).toEqual(['C']);
    });
  });

  describe('chords typed in a chords lane (base chords)', () => {
    /** A chords lane holding `pitches` for a bar, with `symbol` typed over that bar. */
    const typed = (symbol: string, pitches: number[]) => (song: Song) => {
      const l = lane(song, 'chords', 1, held(pitches, 0, TICKS_PER_BAR));
      const span = { id: 's1', start: 0, end: TICKS_PER_BAR, chord: toChordRef(parseChordSymbol(symbol)!) };
      return { ...l, patterns: [{ ...l.patterns[0]!, chordSpans: [span] }] };
    };
    const names = (spans: HarmonySpan[]) => spans[0]!.readings.map((r) => formatChord(r.chord));

    it('reads A C E G under a typed C6 as C6, with Am7 as an alternative', () => {
      const spans = analyseHarmony(songWith(typed('C6', [57, 60, 64, 67])));
      expect(names(spans)[0]).toBe('C6');
      expect(names(spans)).toContain('Am7');
    });

    it('reads a rootless C E G B under a typed Am9 as Am9, or Cmaj7 (S1)', () => {
      const spans = analyseHarmony(songWith(typed('Am9', CEGB)));
      expect(names(spans)[0]).toBe('Am9');
      expect(names(spans)).toContain('Cmaj7');
    });

    it("doesn't call an inverted voicing a slash chord, but shows a bass lane's note", () => {
      expect(names(analyseHarmony(songWith(typed('Dm7', [57, 60, 62, 65]))))[0]).toBe('Dm7');
      const withBass = songWith(typed('Dm7', [57, 60, 62, 65]), (s) => lane(s, 'bass', 1, held([33], 0, TICKS_PER_BAR)));
      expect(names(analyseHarmony(withBass))[0]).toBe('Dm7/A');
    });

    it('lets the plain reading win when other lanes go outside the typed chord', () => {
      const song = songWith(typed('C', [60, 64, 67]), (s) => lane(s, 'lead', 1, held([70], 0, TICKS_PER_BAR)));
      expect(names(analyseHarmony(song))[0]).toBe('C7');
    });
  });

  it('reads a melody-only bar as a whole: D F A outlines D minor (S3)', () => {
    const melody: N[] = [[74, 0, 96], [77, 96, 96], [81, 192, 192]];
    expect(tops(analyseHarmony(songWith((s) => lane(s, 'lead', 1, melody))))).toEqual(['Dm']);
  });

  it("gives no slash bass without a bass lane: G B D voiced from D plus a held F is G7 (S7)", () => {
    const song = songWith(
      (s) => lane(s, 'chords', 1, held([62, 67, 71], 0, TICKS_PER_BAR)),
      (s) => lane(s, 'lead', 1, held([77], 0, TICKS_PER_BAR)),
    );
    expect(tops(analyseHarmony(song))).toEqual(['G7']);
  });
});
