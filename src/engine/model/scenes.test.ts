import { describe, expect, it } from 'vitest';
import { addNote } from './notes';
import { clonePattern, copyScene, playPattern, removePattern, removeScene, sceneCell, scenesPlaying, selectScene, setCell } from './scenes';
import { parseSong, serializeSong } from './serialize';
import { createLane, createSong } from './song';
import { currentPattern, songCycleTicks, type Song } from './types';

function songWith(...fns: ('drums' | 'chords' | 'lead')[]): Song {
  let song = createSong();
  for (const fn of fns) song = { ...song, lanes: [...song.lanes, createLane(song, fn, 1)] };
  return song;
}
const change = (song: Song, i: number, edit: (l: Song['lanes'][number]) => Song['lanes'][number]): Song => ({ ...song, lanes: song.lanes.map((l, at) => (at === i ? edit(l) : l)) });
/** The grid as rows of pattern names, "–" for rest. */
const grid = (song: Song) => song.scenes.map((s) => song.lanes.map((l) => l.patterns.find((p) => p.id === sceneCell(song, s, l))?.name ?? '–').join(' '));

describe('patterns (FR-P1)', () => {
  it('a clone is independent: changing it leaves the original alone', () => {
    const lead = addNote(createLane(createSong(), 'lead', 1), { pitch: 72, start: 0, duration: 24, velocity: 90 }).lane;
    const clone = clonePattern(lead);
    expect(clone.patterns.map((p) => p.name)).toEqual(['1', '2']);
    expect(currentPattern(clone).name).toBe('2');
    const edited = addNote(clone, { pitch: 74, start: 48, duration: 24, velocity: 90 }).lane;
    expect(edited.patterns.map((p) => p.notes.length)).toEqual([1, 2]);
  });

  it('a clone goes right after the one it came from, under the first free number', () => {
    let lane = clonePattern(clonePattern(createLane(createSong(), 'lead', 1)));
    lane = clonePattern(playPattern(lane, lane.patterns[0]!.id));
    expect(lane.patterns.map((p) => p.name)).toEqual(['1', '4', '2', '3']);
    lane = removePattern(lane, lane.patterns[2]!.id);
    expect(clonePattern(lane).patterns.map((p) => p.name)).toContain('2');
  });

  it('keeps at least one', () => {
    const lane = createLane(createSong(), 'lead', 1);
    expect(removePattern(lane, lane.patterns[0]!.id)).toBe(lane);
  });
});

describe('scenes (FR-P2, S7 step 8)', () => {
  it('build up the arrangement of S7', () => {
    let song = songWith('chords', 'drums');
    song = copyScene(song, song.currentSceneId); // scene 2
    song = change(change(song, 0, clonePattern), 1, clonePattern);
    song = copyScene(song, song.currentSceneId); // scene 3
    song = change(song, 1, clonePattern);
    song = { ...song, lanes: [...song.lanes, createLane(song, 'lead', 1)] }; // only here
    expect(song.scenes.map((s) => s.name)).toEqual(['Scene 1', 'Scene 2', 'Scene 3']);
    expect(grid(song)).toEqual(['1 1 –', '2 2 –', '2 3 1']);

    // Back to the first: the lead rests, and nothing in the other scenes moved.
    song = selectScene(song, song.scenes[0]!.id);
    expect(song.lanes.map((l) => l.resting)).toEqual([false, false, true]);
    expect(grid(song)).toEqual(['1 1 –', '2 2 –', '2 3 1']);

    // A cell of another scene changes only that scene.
    song = setCell(song, song.scenes[2]!.id, song.lanes[1]!.id, song.lanes[1]!.patterns[0]!.id);
    expect(grid(song)).toEqual(['1 1 –', '2 2 –', '2 1 1']);
    expect(scenesPlaying(song, song.lanes[1]!, song.lanes[1]!.patterns[0]!.id)).toEqual(['Scene 1', 'Scene 3']);
  });

  it('let a lane rest where its pattern was removed', () => {
    let song = change(songWith('drums'), 0, clonePattern);
    song = copyScene(song, song.currentSceneId);
    song = selectScene(setCell(song, song.currentSceneId, song.lanes[0]!.id, song.lanes[0]!.patterns[0]!.id), song.scenes[0]!.id);
    song = change(song, 0, (l) => removePattern(l, l.patterns[0]!.id));
    expect(grid(song)).toEqual(['2', '–']);
  });

  it('keep at least one, and go to a neighbour when the current one is removed', () => {
    let song = songWith('drums');
    expect(removeScene(song, song.currentSceneId)).toBe(song);
    song = copyScene(song, song.currentSceneId);
    song = removeScene(song, song.currentSceneId);
    expect(song.scenes.map((s) => s.name)).toEqual(['Scene 1']);
    expect(song.currentSceneId).toBe(song.scenes[0]!.id);
  });

  it('are saved, and an older song gets one scene', () => {
    const song = change(copyScene(songWith('drums'), songWith().currentSceneId), 0, clonePattern);
    expect(parseSong(serializeSong(song))).toEqual(song);
    const { scenes: _s, currentSceneId: _c, ...rest } = song;
    const old = { ...rest, version: 3, lanes: [{ ...song.lanes[0]!, patterns: [{ ...song.lanes[0]!.patterns[0]!, name: 'Pattern 1' }], currentPatternId: song.lanes[0]!.patterns[0]!.id, resting: undefined }] };
    const opened = parseSong(JSON.stringify(old))!;
    expect(opened.lanes[0]!.patterns[0]!.name).toBe('1');
    expect(grid(opened)).toEqual(['1']);
    expect(songCycleTicks(opened)).toBe(384);
    expect(parseSong(JSON.stringify({ ...song, currentSceneId: 'gone' }))).toBeNull();
  });
});
