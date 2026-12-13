import { describe, expect, it } from 'vitest';
import { addNote, setPatternLength } from '../model/notes';
import { clonePattern, copyScene, playPattern, selectScene } from '../model/scenes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR as BAR } from '../model/time';
import type { Lane, Song } from '../model/types';
import { eventsInWindow } from './events';
import { partsOf, startSounding, waitingLanes, type Sounding } from './switching';

/** A lane with patterns that each play one pitch on every bar line: 60, 61, 62… */
function lane(song: Song, bars: 1 | 2 | 4, patterns: number): Lane {
  let l: Lane = createLane(song, 'lead', bars);
  for (let p = 0; p < patterns; p++) {
    if (p > 0) l = clonePattern({ ...l, patterns: l.patterns.map((x) => (x.id === l.currentPatternId ? x : x)) });
    l = { ...l, patterns: l.patterns.map((x) => (x.id === l.currentPatternId ? { ...x, notes: [] } : x)) };
    for (let b = 0; b < bars; b++) l = addNote(l, { pitch: 60 + p, start: b * BAR, duration: 24, velocity: 90 }).lane;
  }
  return playPattern(l, l.patterns[0]!.id);
}

/** What plays from `from` to `to`, as "bar: pitch", in small uneven windows like the real player's. */
function listen(song: Song, sounding: Sounding, from: number, to: number) {
  const heard: string[] = [];
  let at = from;
  let now = sounding;
  while (at < to) {
    const next = Math.min(to, at + 37.3);
    const r = partsOf(song, now, at, next);
    now = r.sounding;
    for (const p of r.parts) for (const e of eventsInWindow(p.song, p.from - p.origin, p.to - p.origin)) heard.push(`${(e.tick + p.origin) / BAR}: ${e.pitch}`);
    at = next;
  }
  return { heard, sounding: now };
}

describe('switching while it plays (FR-P3)', () => {
  const make = (...lanes: [1 | 2 | 4, number][]): Song => {
    const song = createSong();
    return { ...song, lanes: lanes.map(([bars, n]) => lane(song, bars, n)) };
  };
  const choose = (song: Song, i: number, p: number): Song => ({ ...song, lanes: song.lanes.map((l, at) => (at === i ? playPattern(l, l.patterns[p]?.id ?? null) : l)) });

  it('a pattern comes in where the sounding one ends, and every note plays once', () => {
    const song = make([2, 2]);
    const first = listen(song, startSounding(song), 0, 100);
    const chosen = choose(song, 0, 1);
    expect(waitingLanes(chosen, first.sounding)).toHaveLength(1);
    const rest = listen(chosen, first.sounding, 100, 4 * BAR);
    expect([...first.heard, ...rest.heard]).toEqual(['0: 60', '1: 60', '2: 61', '3: 61']);
    expect(waitingLanes(chosen, rest.sounding)).toEqual([]);
  });

  it('changing your mind before the loop ends changes nothing you hear', () => {
    const song = make([1, 2]);
    const { sounding } = listen(song, startSounding(song), 0, 100);
    const there = listen(choose(song, 0, 1), sounding, 100, 200);
    expect(listen(song, there.sounding, 200, 2 * BAR).heard).toEqual(['1: 60']);
  });

  it('a pattern you’ve just cloned comes in at once', () => {
    const song = make([4, 1]);
    const { sounding } = listen(song, startSounding(song), 0, 100);
    const cloned: Song = { ...song, lanes: song.lanes.map((l) => { const c = clonePattern(l); return { ...c, patterns: c.patterns.map((p) => (p.id === c.currentPatternId ? { ...p, notes: p.notes.map((n) => ({ ...n, pitch: 70 })) } : p)) }; }) };
    expect(listen(cloned, sounding, 100, 2 * BAR).heard).toEqual(['1: 70']);
  });

  it('a rest, and coming back from one, also wait', () => {
    const song = make([1, 1], [2, 1]);
    const { sounding } = listen(song, startSounding(song), 0, 100);
    const resting = listen(choose(song, 0, 9), sounding, 100, 2 * BAR);
    expect(resting.heard).toEqual(['1: 60']); // only the other lane
    expect(listen(song, resting.sounding, 2 * BAR + 10, 4 * BAR + 10).heard).toEqual(['3: 60', '4: 60', '4: 60']);
  });

  it('a scene comes in when the longest pattern ends, all lanes at once and from its start', () => {
    let song = make([1, 2], [2, 2]);
    song = copyScene(song, song.currentSceneId);
    song = choose(choose(song, 0, 1), 1, 1);
    song = { ...song, lanes: song.lanes.map((l, i) => (i === 1 ? setPatternLength(l, 4) : l)) }; // 4 bars, with notes in the first two
    const [one, two] = song.scenes.map((s) => s.id);
    song = selectScene(song, one!);
    const { sounding } = listen(song, startSounding(song), 0, 1.5 * BAR);
    const { heard } = listen(selectScene(song, two!), sounding, 1.5 * BAR, 5.5 * BAR);
    // From bar 2 on: the 4-bar pattern starts at its first bar, though bar 2 isn't a multiple of 4.
    expect(heard).toEqual(['2: 61', '2: 61', '3: 61', '3: 61', '4: 61', '5: 61']);
  });

  it('editing the sounding pattern is heard straight away', () => {
    const song = make([1, 1]);
    const { sounding } = listen(song, startSounding(song), 0, 100);
    const edited: Song = { ...song, lanes: [addNote(song.lanes[0]!, { pitch: 80, start: 192, duration: 24, velocity: 90 }).lane] };
    expect(listen(edited, sounding, 100, BAR).heard).toEqual(['0.5: 80']);
  });
});
