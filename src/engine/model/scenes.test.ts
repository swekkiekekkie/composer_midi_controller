import { describe, expect, it } from 'vitest';
import { addNote } from './notes';
import { addLaneTo, cellOf, clonePattern, copyScene, newScene, removeLaneFrom, removePattern, removeScene, renameScene, scenesPlaying, selectScene, setCell } from './scenes';
import { parseSong, serializeSong } from './serialize';
import { createLane, createSong } from './song';
import { currentPattern, songCycleTicks, type Song } from './types';

function songWith(...fns: ('drums' | 'chords' | 'lead')[]): Song {
  let song = createSong();
  for (const fn of fns) song = addLaneTo(song, createLane(song, fn, 1));
  return song;
}
const clone = (song: Song, i: number): Song => clonePattern(song, song.lanes[i]!.id);
/** The grid as rows of pattern names, "–" for a muted lane. */
const grid = (song: Song) => song.scenes.map((s) => song.lanes.map((l) => (cellOf(s, l).muted ? '–' : l.patterns.find((p) => p.id === cellOf(s, l).patternId)!.name)).join(' '));

/** After any operation, the edited scene's cell is what the lane shows. */
function expectProjected(song: Song) {
  const scene = song.scenes.find((s) => s.id === song.currentSceneId)!;
  for (const lane of song.lanes) {
    const cell = scene.cells[lane.id]!;
    expect(cell, `cell of ${lane.name}`).toBeDefined();
    expect(lane.currentPatternId).toBe(cell.patternId);
    expect(lane.muted).toBe(cell.muted);
    expect(lane.patterns.some((p) => p.id === cell.patternId)).toBe(true);
  }
  for (const s of song.scenes) for (const lane of song.lanes) expect(lane.patterns.some((p) => p.id === s.cells[lane.id]?.patternId)).toBe(true);
}

describe('patterns (FR-P1)', () => {
  it('a clone is independent: changing it leaves the original alone', () => {
    let song = songWith('lead');
    song = { ...song, lanes: [addNote(song.lanes[0]!, { pitch: 72, start: 0, duration: 24, velocity: 90 }).lane] };
    song = clone(song, 0);
    const lane = song.lanes[0]!;
    expect(lane.patterns.map((p) => p.name)).toEqual(['1', '2']);
    expect(currentPattern(lane).name).toBe('2');
    const edited = addNote(lane, { pitch: 74, start: 48, duration: 24, velocity: 90 }).lane;
    expect(edited.patterns.map((p) => p.notes.length)).toEqual([1, 2]);
    expectProjected(song);
  });

  it('a clone goes right after the one it came from, under the first free number', () => {
    let song = clone(clone(songWith('lead'), 0), 0);
    song = setCell(song, song.currentSceneId, song.lanes[0]!.id, { patternId: song.lanes[0]!.patterns[0]!.id });
    song = clone(song, 0);
    expect(song.lanes[0]!.patterns.map((p) => p.name)).toEqual(['1', '4', '2', '3']);
    song = removePattern(song, song.lanes[0]!.id, song.lanes[0]!.patterns[2]!.id);
    expect(clone(song, 0).lanes[0]!.patterns.map((p) => p.name)).toContain('2');
    expectProjected(song);
  });

  it('keeps at least one', () => {
    const song = songWith('lead');
    expect(removePattern(song, song.lanes[0]!.id, song.lanes[0]!.patterns[0]!.id)).toBe(song);
  });

  it('removing a pattern gives its scenes the previous one, and mutes the lane there', () => {
    let song = clone(songWith('drums'), 0); // patterns 1, 2; scene 1 plays 2
    song = copyScene(song, song.currentSceneId); // scene 2 plays 2
    song = setCell(song, song.scenes[0]!.id, song.lanes[0]!.id, { patternId: song.lanes[0]!.patterns[0]!.id });
    song = selectScene(song, song.scenes[0]!.id);
    expect(grid(song)).toEqual(['1', '2']);
    song = removePattern(song, song.lanes[0]!.id, song.lanes[0]!.patterns[1]!.id);
    expect(grid(song)).toEqual(['1', '–']);
    expect(song.lanes[0]!.patterns.map((p) => p.name)).toEqual(['1']);
    expectProjected(song);
    // Removing the pattern you are looking at mutes it in the edited scene and moves to the previous one.
    song = clone(song, 0);
    song = removePattern(song, song.lanes[0]!.id, song.lanes[0]!.currentPatternId);
    expect(song.lanes[0]!.currentPatternId).toBe(song.lanes[0]!.patterns[0]!.id);
    expect(song.lanes[0]!.muted).toBe(true);
    expectProjected(song);
  });
});

describe('scenes (FR-P2, S7 step 8)', () => {
  it('build up the arrangement of S7', () => {
    let song = songWith('chords', 'drums');
    song = copyScene(song, song.currentSceneId); // scene 2
    song = clone(clone(song, 0), 1);
    song = copyScene(song, song.currentSceneId); // scene 3
    song = clone(song, 1);
    song = addLaneTo(song, createLane(song, 'lead', 1)); // only here, muted in the others
    expect(song.scenes.map((s) => s.name)).toEqual(['Scene 1', 'Scene 2', 'Scene 3']);
    expect(grid(song)).toEqual(['1 1 –', '2 2 –', '2 3 1']);

    // Back to the first: the lead is muted, and nothing in the other scenes moved.
    song = selectScene(song, song.scenes[0]!.id);
    expect(song.lanes.map((l) => l.muted)).toEqual([false, false, true]);
    expect(grid(song)).toEqual(['1 1 –', '2 2 –', '2 3 1']);
    expectProjected(song);

    // A cell of another scene changes only that scene.
    song = setCell(song, song.scenes[2]!.id, song.lanes[1]!.id, { patternId: song.lanes[1]!.patterns[0]!.id });
    expect(grid(song)).toEqual(['1 1 –', '2 2 –', '2 1 1']);
    expect(scenesPlaying(song, song.lanes[1]!, song.lanes[1]!.patterns[0]!.id)).toEqual(['Scene 1', 'Scene 3']);
    expectProjected(song);
  });

  it('a muted cell keeps its pattern, so unmuting comes back to it', () => {
    let song = clone(songWith('drums'), 0);
    const id = song.lanes[0]!.id;
    song = setCell(song, song.currentSceneId, id, { muted: true });
    expect(song.lanes[0]!.muted).toBe(true);
    expect(currentPattern(song.lanes[0]!).name).toBe('2');
    song = setCell(song, song.currentSceneId, id, { muted: false });
    expect(song.lanes[0]!.muted).toBe(false);
    expect(currentPattern(song.lanes[0]!).name).toBe('2');
    expect(setCell(song, song.currentSceneId, id, { muted: false })).toBe(song);
    expect(setCell(song, song.currentSceneId, id, { patternId: 'nope' })).toBe(song);
  });

  it('new is empty: every lane keeps its pattern, all muted; clone copies everything', () => {
    let song = clone(songWith('chords', 'drums'), 0);
    song = newScene(song);
    expect(song.scenes.map((s) => s.name)).toEqual(['Scene 1', 'Scene 2']);
    expect(song.currentSceneId).toBe(song.scenes[1]!.id);
    expect(grid(song)).toEqual(['2 1', '– –']);
    expect(song.lanes.map((l) => l.currentPatternId)).toEqual(song.lanes.map((l) => song.scenes[0]!.cells[l.id]!.patternId));
    song = setCell(song, song.currentSceneId, song.lanes[0]!.id, { muted: false });
    song = copyScene(song, song.currentSceneId);
    expect(grid(song)).toEqual(['2 1', '2 –', '2 –']);
    expectProjected(song);
  });

  it('new scenes go after the edited one and get a free name', () => {
    let song = songWith('drums');
    song = newScene(copyScene(song, song.currentSceneId)); // 1, 2, 3 (3 after 2)
    song = selectScene(song, song.scenes[0]!.id);
    song = newScene(song);
    expect(song.scenes.map((s) => s.name)).toEqual(['Scene 1', 'Scene 4', 'Scene 2', 'Scene 3']);
  });

  it('rename trims and caps at 24', () => {
    const song = songWith('drums');
    expect(renameScene(song, song.currentSceneId, '  Verse  ').scenes[0]!.name).toBe('Verse');
    expect(renameScene(song, song.currentSceneId, 'x'.repeat(40)).scenes[0]!.name).toHaveLength(24);
    expect(renameScene(song, song.currentSceneId, '   ')).toBe(song);
  });

  it('keep at least one, and go to a neighbour when the current one is removed', () => {
    let song = songWith('drums');
    expect(removeScene(song, song.currentSceneId)).toBe(song);
    song = copyScene(song, song.currentSceneId);
    song = removeScene(song, song.currentSceneId);
    expect(song.scenes.map((s) => s.name)).toEqual(['Scene 1']);
    expect(song.currentSceneId).toBe(song.scenes[0]!.id);
    expectProjected(song);
  });

  it('a new lane plays in the edited scene and is muted in the others; a removed lane takes its cells', () => {
    let song = songWith('drums');
    song = copyScene(song, song.currentSceneId);
    song = addLaneTo(song, createLane(song, 'lead', 1));
    expect(grid(song)).toEqual(['1 –', '1 1']);
    expect(song.currentSceneId).toBe(song.scenes[1]!.id);
    song = removeLaneFrom(song, song.lanes[0]!.id);
    expect(song.scenes.every((s) => Object.keys(s.cells).length === 1)).toBe(true);
    expectProjected(song);
  });

  it('keep the projection through a random run of operations', () => {
    let seed = 7;
    const rnd = (n: number) => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed % n;
    };
    let song = songWith('chords', 'drums', 'lead');
    for (let i = 0; i < 300; i++) {
      const lane = song.lanes[rnd(song.lanes.length)]!;
      const scene = song.scenes[rnd(song.scenes.length)]!;
      switch (rnd(9)) {
        case 0: song = clonePattern(song, lane.id); break;
        case 1: song = setCell(song, scene.id, lane.id, { patternId: lane.patterns[rnd(lane.patterns.length)]!.id }); break;
        case 2: song = setCell(song, scene.id, lane.id, { muted: rnd(2) === 0 }); break;
        case 3: song = selectScene(song, scene.id); break;
        case 4: song = song.scenes.length < 5 ? (rnd(2) ? copyScene(song, scene.id) : newScene(song)) : removeScene(song, scene.id); break;
        case 5: song = removePattern(song, lane.id, lane.patterns[rnd(lane.patterns.length)]!.id); break;
        case 6: song = song.lanes.length < 5 ? addLaneTo(song, createLane(song, 'lead', 1)) : removeLaneFrom(song, lane.id); break;
        case 7: song = removeScene(song, scene.id); break;
        default: song = selectScene(song, scene.id);
      }
      expectProjected(song);
    }
  });

  it('are saved, and an older song gets one scene', () => {
    let song = songWith('drums');
    song = clone(copyScene(song, song.currentSceneId), 0);
    expect(parseSong(serializeSong(song))).toEqual(song);
    const { scenes: _s, currentSceneId: _c, arrangement: _a, playMode: _p, ...rest } = song;
    const old = { ...rest, version: 3, lanes: [{ ...song.lanes[0]!, patterns: [{ ...song.lanes[0]!.patterns[0]!, name: 'Pattern 1' }], currentPatternId: song.lanes[0]!.patterns[0]!.id }] };
    const opened = parseSong(JSON.stringify(old))!;
    expect(opened.lanes[0]!.patterns[0]!.name).toBe('1');
    expect(grid(opened)).toEqual(['1']);
    expect(songCycleTicks(opened)).toBe(384);
    expect(parseSong(JSON.stringify({ ...song, currentSceneId: 'gone' }))).toBeNull();
  });
});
