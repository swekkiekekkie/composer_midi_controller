import { describe, expect, it } from 'vitest';
import { sceneCycleTicks, songTicks } from './arrangement';
import { cellOf } from './scenes';
import { parseSong, serializeSong } from './serialize';
import { createLane, createSong } from './song';
import type { Song } from './types';

/** A saved version 4 song: two lanes with two patterns each, three scenes. */
function v4(): Record<string, unknown> {
  let song = createSong();
  for (const fn of ['drums', 'chords'] as const) song = { ...song, lanes: [...song.lanes, createLane(song, fn, 1)] };
  const lanes = song.lanes.map((l, i) => {
    const second = { ...l.patterns[0]!, id: `${l.id}-2`, name: '2' };
    return { ...l, patterns: [l.patterns[0]!, second], currentPatternId: i === 0 ? l.patterns[0]!.id : second.id };
  });
  return { ...song, version: 4, lanes, scenes: [] };
}

function withScenes(base: Record<string, unknown>, lanes: unknown[], scenes: unknown[], current: string): string {
  return JSON.stringify({ ...base, lanes, scenes, currentSceneId: current });
}

describe('version 4 to 5', () => {
  const base = v4();
  const [drums, chords] = base.lanes as Song['lanes'];
  const d2 = drums!.patterns[1]!.id;
  const c1 = chords!.patterns[0]!.id;
  const c2 = chords!.patterns[1]!.id;

  it('a resting lane in the edited scene is muted there; a rest in another scene is muted with the lane’s current pattern', () => {
    const lanes = [{ ...drums, resting: true }, { ...chords, resting: false }];
    const scenes = [
      { id: 'a', name: 'Intro', patterns: { [drums!.id]: d2, [chords!.id]: c1 } },
      { id: 'b', name: 'Verse', patterns: {} },
      { id: 'c', name: 'Chorus', patterns: { [drums!.id]: null, [chords!.id]: c1 } },
    ];
    const song = parseSong(withScenes(base, lanes, scenes, 'b'))!;
    expect(song.version).toBe(5);
    expect(song.currentSceneId).toBe('b');
    const cell = (sceneId: string, i: number) => cellOf(song.scenes.find((s) => s.id === sceneId)!, song.lanes[i]!);
    // The edited scene: what the lanes said.
    expect(cell('b', 0)).toEqual({ patternId: drums!.currentPatternId, muted: true });
    expect(cell('b', 1)).toEqual({ patternId: c2, muted: false });
    // Another scene with a pattern: that pattern; with null (a rest): the lane's current pattern, muted.
    expect(cell('a', 0)).toEqual({ patternId: d2, muted: false });
    expect(cell('a', 1)).toEqual({ patternId: c1, muted: false });
    expect(cell('c', 0)).toEqual({ patternId: drums!.currentPatternId, muted: true });
    // The lanes are the projection of the edited scene, and "resting" is gone.
    expect(song.lanes.map((l) => l.muted)).toEqual([true, false]);
    expect(song.lanes.map((l) => 'resting' in l)).toEqual([false, false]);
    expect(song.lanes[1]!.currentPatternId).toBe(c2);
  });

  it('the old lane-wide mute becomes mute in every scene, so what you hear does not change', () => {
    const lanes = [{ ...drums, muted: true }, chords];
    const scenes = [
      { id: 'a', name: 'A', patterns: { [drums!.id]: d2 } },
      { id: 'b', name: 'B', patterns: {} },
    ];
    const song = parseSong(withScenes(base, lanes, scenes, 'a'))!;
    expect(song.scenes.map((s) => cellOf(s, song.lanes[0]!).muted)).toEqual([true, true]);
    expect(song.scenes.map((s) => cellOf(s, song.lanes[1]!).muted)).toEqual([false, true]); // the chords rest in B: no cell
  });

  it('an unknown pattern id in another scene reads as a rest', () => {
    const scenes = [
      { id: 'a', name: 'A', patterns: {} },
      { id: 'b', name: 'B', patterns: { [drums!.id]: 'gone', [chords!.id]: c1 } },
    ];
    const song = parseSong(withScenes(base, base.lanes as Record<string, unknown>[], scenes, 'a'))!;
    expect(cellOf(song.scenes[1]!, song.lanes[0]!)).toEqual({ patternId: drums!.currentPatternId, muted: true });
    expect(cellOf(song.scenes[1]!, song.lanes[1]!)).toEqual({ patternId: c1, muted: false });
  });

  it('gives two or more scenes an arrangement in order, one repeat each, and plays as before', () => {
    const two = parseSong(withScenes(base, base.lanes as Record<string, unknown>[], [{ id: 'a', name: 'A', patterns: {} }, { id: 'b', name: 'B', patterns: {} }], 'a'))!;
    expect(two.arrangement.map((s) => [s.sceneId, s.repeats])).toEqual([['a', 1], ['b', 1]]);
    expect(new Set(two.arrangement.map((s) => s.id)).size).toBe(2);
    expect('playMode' in two).toBe(false);
    const one = parseSong(withScenes(base, base.lanes as Record<string, unknown>[], [{ id: 'a', name: 'A', patterns: {} }], 'a'))!;
    expect(one.arrangement).toEqual([]);
  });

  it('a version 3 save goes through all the steps', () => {
    const { scenes: _s, currentSceneId: _c, ...rest } = base;
    const song = parseSong(JSON.stringify({ ...rest, version: 3 }))!;
    expect(song.version).toBe(5);
    expect(song.scenes).toHaveLength(1);
    expect(song.arrangement).toEqual([]);
    expect(song.lanes.map((l) => cellOf(song.scenes[0]!, l).patternId)).toEqual(song.lanes.map((l) => l.currentPatternId));
  });
});

describe('version 5 validation', () => {
  const song = (() => {
    const s = createSong();
    return { ...s, lanes: [createLane(s, 'drums', 1)] };
  })();
  const sceneId = song.scenes[0]!.id;
  const saved = (patch: Record<string, unknown>) => parseSong(JSON.stringify({ ...song, scenes: [{ ...song.scenes[0]!, cells: { [song.lanes[0]!.id]: { patternId: song.lanes[0]!.currentPatternId, muted: false } } }], ...patch }));

  it('round-trips', () => {
    const full = saved({ arrangement: [{ id: 'x', sceneId, repeats: 1 }] })!;
    expect(parseSong(serializeSong(full))).toEqual(full);
  });

  it('an old save with playMode still loads, and the field is dropped (the tab is the mode, D81)', () => {
    const old = saved({ arrangement: [{ id: 'x', sceneId, repeats: 1 }], playMode: 'song' })!;
    expect(old).not.toBeNull();
    expect('playMode' in old).toBe(false);
    expect('playMode' in JSON.parse(serializeSong(old))).toBe(false);
  });

  it('a block saved with repeats becomes that many blocks of one, in place, the first keeping its id (D81)', () => {
    const other = { id: 'b', sceneId, repeats: 2 };
    const opened = saved({ arrangement: [{ id: 'x', sceneId, repeats: 3 }, other, { id: 'z', sceneId }] })!;
    expect(opened.arrangement.map((s) => s.repeats)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(opened.arrangement[0]!.id).toBe('x');
    expect(opened.arrangement[3]!.id).toBe('b');
    expect(opened.arrangement[5]!.id).toBe('z');
    expect(new Set(opened.arrangement.map((s) => s.id)).size).toBe(6);
    expect(songTicks(opened)).toBe(6 * sceneCycleTicks(opened, sceneId)); // no time lost
  });

  it('drops sections of unknown scenes instead of refusing, and clamps repeats', () => {
    const opened = saved({ arrangement: [{ id: 'x', sceneId: 'gone', repeats: 2 }, { id: 'y', sceneId, repeats: 500 }, { sceneId, repeats: 0 }] })!;
    expect(opened.arrangement).toHaveLength(65); // 500 clamps to 64 blocks, repeats 0 to one
    expect(opened.arrangement.every((s) => s.sceneId === sceneId && s.repeats === 1)).toBe(true);
    expect(opened.arrangement[64]!.id).toBeTruthy();
    expect(saved({ arrangement: 'nonsense' })!.arrangement).toEqual([]);
  });

  it('drops cells of unknown lanes and fills missing ones with the first pattern, muted', () => {
    const lane = song.lanes[0]!;
    const opened = parseSong(JSON.stringify({ ...song, scenes: [{ ...song.scenes[0]!, cells: { ghost: { patternId: 'x', muted: false } } }], arrangement: [] }))!;
    expect(Object.keys(opened.scenes[0]!.cells)).toEqual([lane.id]);
    expect(opened.scenes[0]!.cells[lane.id]).toEqual({ patternId: lane.patterns[0]!.id, muted: true });
    expect(opened.lanes[0]!.muted).toBe(true);
  });

  it('refuses an unknown current scene, as before', () => {
    expect(saved({ currentSceneId: 'gone' })).toBeNull();
  });
});
