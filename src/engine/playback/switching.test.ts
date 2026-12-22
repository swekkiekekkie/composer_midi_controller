import { describe, expect, it } from 'vitest';
import { addNote, setPatternLength } from '../model/notes';
import { addSection, moveSection, removeSection, sceneCycleTicks, setRepeats, timeline } from '../model/arrangement';
import { addLaneTo, clonePattern, copyScene, newScene, selectScene, setCell } from '../model/scenes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR as BAR } from '../model/time';
import type { Lane, Song } from '../model/types';
import { eventsInWindow } from './events';
import { nextPassEnd, partsOf, startSong, startSounding, waitingLanes, type PlayMode, type Sounding } from './switching';

/** A lane with patterns that each play one pitch on every bar line: 60, 61, 62… */
function lane(song: Song, bars: number, patterns: number): Lane {
  const base = createLane(song, 'lead', bars);
  const made = Array.from({ length: patterns }, (_, p) => ({
    ...base.patterns[0]!,
    id: p === 0 ? base.patterns[0]!.id : `${base.id}-p${p}`,
    name: String(p + 1),
    notes: Array.from({ length: bars }, (_, b) => ({ id: `n${p}-${b}`, pitch: 60 + p, start: b * BAR, duration: 24, velocity: 90 })),
  }));
  return { ...base, patterns: made, currentPatternId: made[0]!.id };
}

/** What plays from `from` to `to`, as "bar: pitch", in small uneven windows like the real player's. */
function listen(song: Song, sounding: Sounding, from: number, to: number, mode?: PlayMode, change?: (song: Song, at: number) => Song) {
  const heard: string[] = [];
  let at = from;
  let now = sounding;
  while (at < to) {
    const next = Math.min(to, at + 37.3);
    if (change) song = change(song, at);
    const r = partsOf(song, now, at, next, mode);
    now = r.sounding;
    for (const p of r.parts) for (const e of eventsInWindow(p.song, p.from - p.origin, p.to - p.origin, p.cycle)) heard.push(`${(e.tick + p.origin) / BAR}: ${e.pitch}`);
    at = next;
  }
  return { heard, sounding: now };
}

describe('switching while it plays (FR-P3)', () => {
  const make = (...lanes: [1 | 2 | 4, number][]): Song => {
    return lanes.reduce((song, [bars, n]) => addLaneTo(song, lane(song, bars, n)), createSong());
  };
  const choose = (song: Song, i: number, p: number): Song => setCell(song, song.currentSceneId, song.lanes[i]!.id, { patternId: song.lanes[i]!.patterns[p]!.id });
  const mute = (song: Song, i: number, muted: boolean, sceneId = song.currentSceneId): Song => setCell(song, sceneId, song.lanes[i]!.id, { muted });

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
    const cloned0 = clonePattern(song, song.lanes[0]!.id);
    const cloned: Song = { ...cloned0, lanes: cloned0.lanes.map((c) => ({ ...c, patterns: c.patterns.map((p) => (p.id === c.currentPatternId ? { ...p, notes: p.notes.map((n) => ({ ...n, pitch: 70 })) } : p)) })) };
    expect(listen(cloned, sounding, 100, 2 * BAR).heard).toEqual(['1: 70']);
  });

  it('muting a lane, and un-muting it, is heard at once, not at the end of the loop', () => {
    const song = make([1, 1], [2, 1]);
    const { sounding } = listen(song, startSounding(song), 0, 100);
    const muted = listen(mute(song, 0, true), sounding, 100, 2 * BAR);
    expect(muted.heard).toEqual(['1: 60']); // only the other lane
    expect(waitingLanes(mute(song, 0, true), muted.sounding)).toEqual([]);
    expect(listen(song, muted.sounding, 2 * BAR + 10, 4 * BAR + 10).heard).toEqual(['3: 60', '3: 60', '4: 60', '4: 60']);
  });

  it('a leaving scene keeps its own mutes until the loop ends', () => {
    let song = make([1, 1], [2, 1]);
    song = mute(copyScene(song, song.currentSceneId), 1, true); // scene 2: lane 2 muted
    const [one, two] = song.scenes.map((s) => s.id);
    song = selectScene(song, one!);
    const { sounding } = listen(song, startSounding(song), 0, 100);
    const { heard, sounding: later } = listen(selectScene(song, two!), sounding, 100, 4 * BAR);
    // Scene 1's 2-bar loop ends at bar 2: both lanes at bar 1; then scene 2, where lane 2 is muted: only lane 1.
    expect(heard).toEqual(['1: 60', '1: 60', '2: 60', '3: 60']);
    expect(later.sceneId).toBe(two);
  });

  it('a scene whose lane is muted does not count it toward the loop length', () => {
    let song = make([1, 1], [4, 1]);
    song = mute(song, 1, true);
    const { sounding } = listen(song, startSounding(song), 0, 100);
    song = copyScene(song, song.currentSceneId);
    song = mute(song, 1, false);
    song = selectScene(song, song.scenes[0]!.id);
    // Scene 1 sounds only the 1-bar lane, so scene 2 comes in at bar 1, not bar 4: both lanes play there.
    expect(listen(selectScene(song, song.scenes[1]!.id), sounding, 100, 2 * BAR).heard).toEqual(['1: 60', '1: 60']);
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

describe('song mode (D77)', () => {
  const SONG: PlayMode = { kind: 'song', loop: false };
  const LOOP: PlayMode = { kind: 'song', loop: true };

  /** Scenes "A" (every lane on pattern 1) and "B" (pattern 2); lanes of the given lengths, each with two patterns. */
  function twoScenes(...bars: (1 | 2 | 4)[]): Song {
    let song = bars.reduce((s, b) => addLaneTo(s, lane(s, b, 2)), createSong());
    song = copyScene(song, song.currentSceneId);
    for (let i = 0; i < bars.length; i++) song = choose(song, i, 1);
    return selectScene(song, song.scenes[0]!.id);
  }
  const choose = (song: Song, i: number, p: number, sceneId = song.currentSceneId): Song => setCell(song, sceneId, song.lanes[i]!.id, { patternId: song.lanes[i]!.patterns[p]!.id });
  const arrange = (song: Song, ...blocks: [number, number][]): Song => blocks.reduce((s, [scene, repeats]) => addSection(s, s.scenes[scene]!.id, s.arrangement.length, repeats), song);
  const run = (song: Song, mode: PlayMode, bars: number, start = startSong(song, 0)) => listen(song, start, 0, bars * BAR, mode);

  it('plays each block its repeats, then the next, and stops where the song ends', () => {
    const song = arrange(twoScenes(1), [0, 2], [1, 3]);
    const { heard, sounding } = run(song, SONG, 8);
    expect(heard).toEqual(['0: 60', '1: 60', '2: 61', '3: 61', '4: 61']); // nothing after bar 5
    expect(sounding.ended).toBe(5 * BAR);
  });

  it('wraps without a gap when it loops, and never ends', () => {
    const song = arrange(twoScenes(1), [0, 1], [1, 1]);
    const { heard, sounding } = run(song, LOOP, 5);
    expect(heard).toEqual(['0: 60', '1: 61', '2: 60', '3: 61', '4: 60']);
    expect(sounding.ended).toBeUndefined();
  });

  it('a block of a 4-bar scene with a 1-bar lane repeats the whole scene, not the lane', () => {
    const song = arrange(twoScenes(1, 4), [0, 2]);
    const { heard, sounding } = run(song, SONG, 12);
    // Lane 2 plays its pattern 1 notes at bars 0 to 3 of each pass; lane 1 every bar.
    expect(heard.filter((h) => h.endsWith('60'))).toHaveLength(8 + 8);
    expect(sounding.ended).toBe(8 * BAR);
    expect(Math.max(...heard.map((h) => parseFloat(h)))).toBeLessThan(8);
  });

  it('a lane muted in the scene is not heard and does not stretch it; all muted is a silent rest of its length', () => {
    let song = twoScenes(1, 4);
    song = setCell(song, song.scenes[0]!.id, song.lanes[1]!.id, { muted: true }); // scene A: only the 1-bar lane
    song = newScene(song); // after A: all muted, so it lasts the longest there is (4 bars)
    song = selectScene(song, song.scenes[0]!.id);
    song = arrange(song, [0, 2], [1, 1], [2, 1]); // A, the empty one, B
    const { heard, sounding } = run(song, SONG, 20);
    expect(heard.filter((h) => parseFloat(h) < 2)).toEqual(['0: 60', '1: 60']); // A is 1 bar x2
    expect(heard.filter((h) => parseFloat(h) >= 2 && parseFloat(h) < 6)).toEqual([]); // 4 silent bars
    expect(sounding.ended).toBe(2 * BAR + 4 * BAR + 4 * BAR); // then B: 4 bars
  });

  it('counts every note once over many small windows, including on a fractional block boundary', () => {
    const song = arrange(twoScenes(2), [0, 3], [1, 2]);
    const { heard } = run(song, SONG, 20);
    // The 2-bar lane has a note on each bar line: 3 passes of A (6 bars), then 2 of B (4 bars).
    expect(heard.map((h) => parseFloat(h))).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(heard.map((h) => h.split(': ')[1])).toEqual(['60', '60', '60', '60', '60', '60', '61', '61', '61', '61']);
  });

  it('two sections of the same scene are just a longer run of it', () => {
    const song = arrange(twoScenes(1), [0, 1], [0, 2]);
    expect(run(song, SONG, 6).heard).toEqual(['0: 60', '1: 60', '2: 60']);
  });

  it('a block deleted while it sounds hands over to the one that took its place', () => {
    let song = arrange(twoScenes(1), [0, 3], [1, 1], [0, 1]);
    const first = run(song, SONG, 1.5);
    song = removeSection(song, song.arrangement[0]!.id);
    const rest = listen(song, first.sounding, 1.5 * BAR, 8 * BAR, SONG);
    // The pass in progress (bar 1) finishes, then what is now first: B.
    expect(rest.heard).toEqual(['2: 61', '3: 60']);
  });

  it('a repeat count changed while it sounds is respected at the next pass end', () => {
    let song = arrange(twoScenes(1), [0, 4], [1, 1]);
    const first = run(song, SONG, 1.5);
    song = setRepeats(song, song.arrangement[0]!.id, 2);
    expect(listen(song, first.sounding, 1.5 * BAR, 8 * BAR, SONG).heard).toEqual(['2: 61']); // the second pass ends at bar 2, then B
    song = setRepeats(song, song.arrangement[0]!.id, 1); // lowered below the pass in progress: the block is over
    const lowered = listen(song, first.sounding, 1.5 * BAR, 8 * BAR, SONG);
    expect(lowered.heard).toEqual(['2: 61']);
  });

  it('a lane that changes pattern inside a block waits for its own loop end', () => {
    let song = arrange(twoScenes(1, 2), [0, 2]);
    const first = run(song, SONG, 0.5);
    song = choose(song, 0, 1, song.arrangement[0] && song.scenes[0]!.id); // the sounding scene: lane 1 to pattern 2
    const rest = listen(song, first.sounding, 0.5 * BAR, 5 * BAR, SONG);
    expect(waitingLanes(song, first.sounding, SONG)).toHaveLength(1);
    expect(rest.heard.filter((h) => h.endsWith('61'))).toEqual(['1: 61', '2: 61', '3: 61']); // lane 1 from bar 1
    expect(rest.sounding.ended).toBe(4 * BAR);
  });

  it('edited scenes do not change what is heard; muting the sounding scene does, at once', () => {
    let song = arrange(twoScenes(1), [0, 4]);
    const first = run(song, SONG, 0.5);
    const elsewhere = selectScene(song, song.scenes[1]!.id);
    expect(listen(elsewhere, first.sounding, 0.5 * BAR, 3 * BAR, SONG).heard).toEqual(['1: 60', '2: 60']);
    song = setCell(song, song.scenes[0]!.id, song.lanes[0]!.id, { muted: true });
    expect(listen(song, first.sounding, 0.5 * BAR, 3 * BAR, SONG).heard).toEqual([]);
  });

  it('the cycle is frozen for the pass: a lane muted mid-pass shortens the next pass, not this one', () => {
    let song = twoScenes(1, 4);
    song = arrange(song, [0, 2]);
    const first = listen(song, startSong(song, 0), 0, 0.5 * BAR, SONG);
    expect(first.sounding.cycle).toBe(4 * BAR);
    const muted = setCell(song, song.scenes[0]!.id, song.lanes[1]!.id, { muted: true });
    const rest = listen(muted, first.sounding, 0.5 * BAR, 12 * BAR, SONG);
    // The 4-bar pass in progress runs on (lane 1 only), then pass 2 is 1 bar long: it ends at bar 5.
    expect(rest.sounding.ended).toBe(5 * BAR);
  });

  it('a lane that is a pattern longer than the cycle is cut at the cycle', () => {
    const song = arrange(twoScenes(1, 4), [0, 1]);
    const lanes = song.lanes.map((l, i) => (i === 1 ? { ...l, patterns: l.patterns.map((p) => ({ ...p, lengthBars: 8 })) } : l));
    const first = listen(song, startSong(song, 0), 0, 0.5 * BAR, SONG);
    const longer = { ...song, lanes };
    const rest = listen(longer, first.sounding, 0.5 * BAR, 12 * BAR, SONG);
    expect(rest.sounding.ended).toBe(4 * BAR); // the pass already running keeps its 4 bars
  });

  it('a cue jumps to its block when the current one ends', () => {
    const song = arrange(twoScenes(1), [0, 2], [1, 1], [0, 1]);
    const cue: PlayMode = { kind: 'song', loop: false, cue: song.arrangement[2]!.id };
    const { heard } = listen(song, startSong(song, 0), 0, 2.5 * BAR, cue);
    // Block 1 (A, 2 passes) finishes, then the cued block 3 (A, not B). Taking the cue back off is the transport's job.
    expect(heard).toEqual(['0: 60', '1: 60', '2: 60']);
  });

  it('switching from scene mode to song mode comes in at the end of the pass, at the block showing the sounding scene', () => {
    const song = arrange(twoScenes(1), [0, 1], [1, 2]);
    const scene = listen(selectScene(song, song.scenes[1]!.id), startSounding(selectScene(song, song.scenes[1]!.id)), 0, 0.5 * BAR);
    const there = listen(song, scene.sounding, 0.5 * BAR, 8 * BAR, SONG);
    expect(there.heard).toEqual(['1: 61', '2: 61']); // the B block's two passes, counted from the first pass end
    expect(there.sounding.ended).toBe(3 * BAR);
  });

  it('switching from song mode to scene mode loops the edited scene from the end of the pass', () => {
    const song = arrange(twoScenes(1), [0, 4]);
    const first = run(song, SONG, 0.5);
    const edited = selectScene(song, song.scenes[1]!.id);
    const there = listen(edited, first.sounding, 0.5 * BAR, 4 * BAR, { kind: 'scene' });
    expect(there.heard).toEqual(['1: 61', '2: 61', '3: 61']);
    expect(there.sounding.section).toBeUndefined();
  });

  it('an empty arrangement plays the edited scene, whatever the mode', () => {
    const song = twoScenes(1);
    expect(run(song, SONG, 3, startSounding(song)).heard).toEqual(['0: 60', '1: 60', '2: 60']);
  });

  it('after a stall the window carries on from where it is, without replaying what was missed', () => {
    const song = arrange(twoScenes(1), [0, 2], [1, 2]);
    const first = run(song, LOOP, 0.5);
    const later = listen(song, first.sounding, 5.2 * BAR, 6.5 * BAR, LOOP);
    expect(later.heard).toEqual(['6: 61']); // A, A, B, B round again: bar 6 is B's first pass; nothing from before the window
  });

  it('agrees with the static timeline about where blocks start and how long the song is', () => {
    let song = twoScenes(1, 2);
    song = setCell(song, song.scenes[1]!.id, song.lanes[1]!.id, { muted: true });
    song = arrange(song, [0, 2], [1, 3], [0, 1], [1, 1]);
    const walked: number[] = [];
    let now = startSong(song, 0);
    for (let at = 0; at < 40 * BAR; at += 37.3) {
      const r = partsOf(song, now, at, at + 37.3, SONG);
      for (const p of r.parts) if (p.pass === 1 && !walked.includes(p.sectionOrigin)) walked.push(p.sectionOrigin);
      now = r.sounding;
    }
    expect(walked).toEqual(timeline(song).map((t) => t.start));
    expect(now.ended).toBe(timeline(song).reduce((n, t) => n + t.ticks, 0));
  });

  it('reordering sections while it plays takes the new order from the section it is in', () => {
    let song = arrange(twoScenes(1), [0, 1], [1, 1], [0, 1]);
    const first = run(song, SONG, 0.5);
    song = moveSection(song, song.arrangement[2]!.id, 1); // A, A, B
    expect(listen(song, first.sounding, 0.5 * BAR, 8 * BAR, SONG).heard).toEqual(['1: 60', '2: 61']);
  });
});

describe('lengths that do not divide the cycle (long patterns, D76)', () => {
  const SONG: PlayMode = { kind: 'song', loop: false };
  const make = (...bars: number[]): Song => bars.reduce((song, b) => addLaneTo(song, lane(song, b, 2)), createSong());
  const choose = (song: Song, i: number, p: number): Song => setCell(song, song.currentSceneId, song.lanes[i]!.id, { patternId: song.lanes[i]!.patterns[p]!.id });
  const withBars = (song: Song, i: number, bars: number): Song => ({ ...song, lanes: song.lanes.map((l, k) => (k === i ? setPatternLength(l, bars) : l)) });

  it('nextPassEnd: the lane’s own pass end or the cycle end, whichever comes first, counted from the origin', () => {
    // 3-bar lane in a 4-bar cycle starting at tick 1000.
    const o = 1000;
    expect(nextPassEnd(o + 10, 3 * BAR, 4 * BAR, o)).toBe(o + 3 * BAR);
    expect(nextPassEnd(o + 3 * BAR + 1, 3 * BAR, 4 * BAR, o)).toBe(o + 4 * BAR); // the second lane pass would end at 6, the cycle at 4
    expect(nextPassEnd(o + 3 * BAR, 3 * BAR, 4 * BAR, o)).toBe(o + 3 * BAR); // exactly on a boundary is that boundary
    expect(nextPassEnd(o, 3 * BAR, 4 * BAR, o)).toBe(o);
    // Dividing lengths: 1 bar in a 4-bar cycle.
    expect(nextPassEnd(o + BAR + 5, BAR, 4 * BAR, o)).toBe(o + 2 * BAR);
    // A lane longer than the cycle ends at the cycle.
    expect(nextPassEnd(o + 5, 8 * BAR, 4 * BAR, o)).toBe(o + 4 * BAR);
    // 3 in 5: after bar 3 the next boundary is bar 5, not 6.
    expect(nextPassEnd(o + 4 * BAR, 3 * BAR, 5 * BAR, o)).toBe(o + 5 * BAR);
  });

  it('a lane waiting on a change with length 3 in a cycle of 4 changes at bar 3 when it is in bar 2, at bar 4 when it is in bar 3', () => {
    const song = make(4, 3);
    const first = listen(song, startSounding(song), 0, 0.5 * BAR);
    const wants = choose(song, 1, 1);
    // Asked in bar 1: the 3-bar lane changes at bar 3 and plays its new pattern's bar 1 there; the 4-bar lane never waits.
    const early = listen(wants, first.sounding, 0.5 * BAR, 4 * BAR);
    expect(early.heard.filter((h) => h.endsWith('61'))).toEqual(['3: 61']);
    // Asked in bar 3 (after its own pass ended): it waits for the cycle end at bar 4.
    const mid = listen(song, first.sounding, 0.5 * BAR, 3.5 * BAR);
    const late = listen(wants, mid.sounding, 3.5 * BAR, 5 * BAR);
    expect(late.heard.filter((h) => h.endsWith('61'))).toEqual(['4: 61']);
  });

  it('3 under 5 under 4: the pass is 5 bars, every lane restarts at it, and every note plays exactly once', () => {
    const song = make(3, 5, 4);
    expect(sceneCycleTicks(song, song.currentSceneId)).toBe(5 * BAR);
    const { heard } = listen(song, startSounding(song), 0, 10 * BAR);
    // A note on every bar line of each lane. Per pass of 5 bars: the 3-bar lane at bars 0,1,2,3,4 (its first two
    // bars again), the 5-bar lane at 0..4, the 4-bar lane at 0..3 and 4 (its first bar again).
    const bars = heard.map((h) => Number(h.split(':')[0])).sort((x, y) => x - y);
    expect(bars).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((b) => [b, b, b]));
  });

  it('a muted long lane does not lengthen the pass', () => {
    let song = make(3, 8);
    song = setCell(song, song.currentSceneId, song.lanes[1]!.id, { muted: true });
    expect(sceneCycleTicks(song, song.currentSceneId)).toBe(3 * BAR);
    expect(startSounding(song).cycle).toBe(3 * BAR);
    expect(listen(song, startSounding(song), 0, 6 * BAR).heard).toEqual(['0: 60', '1: 60', '2: 60', '3: 60', '4: 60', '5: 60']);
  });

  it('a non-current scene’s cycle reads that scene’s cells, not the lanes’ projection', () => {
    let song = make(3, 8);
    song = copyScene(song, song.currentSceneId);
    const [a, b] = [song.scenes[0]!.id, song.scenes[1]!.id];
    song = setCell(song, b, song.lanes[1]!.id, { muted: true });
    song = selectScene(song, a); // the lanes now show scene A (8 bars audible)
    expect(sceneCycleTicks(song, a)).toBe(8 * BAR);
    expect(sceneCycleTicks(song, b)).toBe(3 * BAR);
    song = setCell(song, b, song.lanes[0]!.id, { muted: true }); // all muted in B: the longest there is
    expect(sceneCycleTicks(song, b)).toBe(8 * BAR);
  });

  it('scene mode: a length changed mid-pass changes nothing until the pass ends, and the playhead never jumps', () => {
    const song = make(4);
    const start = listen(song, startSounding(song), 0, 1.5 * BAR);
    const shorter = withBars(song, 0, 3);
    // The pass in progress keeps its 4 bars (notes at 2, 3), then the next pass is 3 bars.
    const rest = listen(shorter, start.sounding, 1.5 * BAR, 9 * BAR);
    expect(rest.heard).toEqual(['2: 60', '3: 60', '4: 60', '5: 60', '6: 60', '7: 60', '8: 60']);
    const longer = withBars(song, 0, 6);
    // Longer: the running pass is still 4 bars (the new bars are empty anyway), and every note is on time.
    const more = listen(longer, start.sounding, 1.5 * BAR, 9 * BAR);
    expect(more.heard).toEqual(['2: 60', '3: 60', '4: 60', '5: 60', '6: 60', '7: 60']);
    expect(more.sounding.cycle).toBe(6 * BAR);
    expect(rest.sounding.cycle).toBe(3 * BAR);
  });

  it('scene mode: a lane lengthened mid-pass keeps its old length for the pass, so it does not re-phase', () => {
    // A 2-bar lane under a 4-bar lane, made 3 bars mid-pass in bar 1: it still loops every 2 bars until bar 4.
    const song = make(4, 2);
    const start = listen(song, startSounding(song), 0, 1.5 * BAR);
    const rest = listen(withBars(song, 1, 3), start.sounding, 1.5 * BAR, 4 * BAR);
    expect(rest.heard).toEqual(['2: 60', '2: 60', '3: 60', '3: 60']);
    const next = listen(withBars(song, 1, 3), rest.sounding, 4 * BAR, 8 * BAR);
    // The next pass: the 3-bar lane restarts at bar 4 and plays its bars 0,1 (its notes; bar 2 is the empty new one), then bar 0 again at bar 7 (cut by the cycle).
    expect(next.heard.sort()).toEqual(['4: 60', '4: 60', '5: 60', '5: 60', '6: 60', '7: 60', '7: 60']);
  });

  it('song mode: a length changed mid-pass applies from the next pass, in the block and across blocks', () => {
    let song = make(2);
    song = addSection(song, song.currentSceneId, 0, 3);
    const first = listen(song, startSong(song, 0), 0, 0.5 * BAR, SONG);
    const edited = withBars(song, 0, 4);
    const rest = listen(edited, first.sounding, 0.5 * BAR, 20 * BAR, SONG);
    // Pass 1 stays 2 bars, passes 2 and 3 are 4 bars: the song ends at bar 2 + 4 + 4 = 10.
    expect(rest.sounding.ended).toBe(10 * BAR);
    expect(rest.heard.slice(0, 3)).toEqual(['1: 60', '2: 60', '3: 60']);
  });
});
