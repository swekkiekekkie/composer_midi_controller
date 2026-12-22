import { describe, expect, it } from 'vitest';
import { scenesHearing, addSection, clampRepeats, isolateLaneIn, usedPatterns, duplicateSection, exportSections, isolateLane, moveSection, removeSection, sceneCycleTicks, sectionsUsing, setRepeats, songTicks, timeline } from './arrangement';
import { addLaneTo, copyScene, newScene, removeScene, selectScene, setCell } from './scenes';
import { createLane, createSong } from './song';
import { TICKS_PER_BAR as BAR } from './time';
import type { Song } from './types';

function songWith(...bars: (1 | 2 | 4)[]): Song {
  return bars.reduce((song, b) => addLaneTo(song, createLane(song, 'lead', b)), createSong());
}
const names = (song: Song) => song.arrangement.map((s) => `${song.scenes.find((x) => x.id === s.sceneId)!.name}x${s.repeats}`);

describe('a scene cycle', () => {
  it('is the longest pattern you hear', () => {
    const song = songWith(1, 2, 4);
    expect(sceneCycleTicks(song, song.currentSceneId)).toBe(4 * BAR);
    const muted = setCell(song, song.currentSceneId, song.lanes[2]!.id, { muted: true });
    expect(sceneCycleTicks(muted, muted.currentSceneId)).toBe(2 * BAR);
  });

  it('with every lane muted is the longest there is, so the scene is a rest of the right length', () => {
    let song = songWith(1, 2);
    for (const l of song.lanes) song = setCell(song, song.currentSceneId, l.id, { muted: true });
    expect(sceneCycleTicks(song, song.currentSceneId)).toBe(2 * BAR);
  });

  it('with no lanes is 4 bars', () => {
    const song = createSong();
    expect(sceneCycleTicks(song, song.currentSceneId)).toBe(4 * BAR);
  });

  it('is read from the scene asked for, not the edited one', () => {
    let song = songWith(1, 4);
    song = setCell(song, song.currentSceneId, song.lanes[1]!.id, { muted: true });
    song = newScene(song); // all muted: the longest there is
    const [one, two] = song.scenes.map((s) => s.id);
    expect(sceneCycleTicks(song, one!)).toBe(BAR);
    expect(sceneCycleTicks(song, two!)).toBe(4 * BAR);
  });
});

describe('the arrangement', () => {
  const three = (): Song => {
    let song = songWith(1, 4);
    song = copyScene(song, song.currentSceneId);
    song = copyScene(song, song.currentSceneId);
    return selectScene(song, song.scenes[0]!.id);
  };

  it('adds, moves, repeats and removes sections', () => {
    let song = three();
    const [a, b, c] = song.scenes.map((s) => s.id);
    song = addSection(addSection(addSection(song, a!), b!), c!, 1, 4);
    expect(names(song)).toEqual(['Scene 1x1', 'Scene 3x4', 'Scene 2x1']);
    const id = song.arrangement[1]!.id;
    song = moveSection(song, id, 0);
    expect(names(song)).toEqual(['Scene 3x4', 'Scene 1x1', 'Scene 2x1']);
    song = moveSection(song, id, 99);
    expect(names(song)).toEqual(['Scene 1x1', 'Scene 2x1', 'Scene 3x4']);
    expect(moveSection(song, id, 2)).toBe(song);
    song = setRepeats(song, id, 2);
    expect(names(song)[2]).toBe('Scene 3x2');
    expect(setRepeats(song, id, 2)).toBe(song);
    song = duplicateSection(song, id);
    expect(names(song)).toEqual(['Scene 1x1', 'Scene 2x1', 'Scene 3x2', 'Scene 3x2']);
    song = removeSection(song, id);
    expect(names(song)).toEqual(['Scene 1x1', 'Scene 2x1', 'Scene 3x2']);
    expect(sectionsUsing(song, c!)).toBe(1);
    expect(addSection(song, 'nope')).toBe(song);
  });

  it('clamps repeats to 1..64', () => {
    expect([clampRepeats(0), clampRepeats(2.6), clampRepeats(500), clampRepeats(NaN)]).toEqual([1, 3, 64, 1]);
    const base = three();
    let song = addSection(base, base.currentSceneId, 0, 1000);
    expect(song.arrangement[0]!.repeats).toBe(64);
    song = setRepeats(song, song.arrangement[0]!.id, -4);
    expect(song.arrangement[0]!.repeats).toBe(1);
  });

  it('knows how long the song is, and lays it out in time', () => {
    let song = three();
    const [a, b] = song.scenes.map((s) => s.id);
    song = setCell(song, b!, song.lanes[1]!.id, { muted: true }); // scene 2 is 1 bar
    song = addSection(addSection(song, a!, 0, 2), b!, 1, 3);
    expect(songTicks(song)).toBe(2 * 4 * BAR + 3 * BAR);
    expect(timeline(song).map((t) => [t.start, t.ticks, t.cycle])).toEqual([
      [0, 8 * BAR, 4 * BAR],
      [8 * BAR, 3 * BAR, BAR],
    ]);
  });

  it('exports the edited scene once when there is no arrangement', () => {
    const song = three();
    expect(exportSections(song)).toEqual([{ id: 'current', sceneId: song.currentSceneId, repeats: 1 }]);
    expect(timeline(song)).toHaveLength(1);
  });

  it('losing a scene takes its sections with it, and the last section going leaves scene mode', () => {
    let song = three();
    song = { ...addSection(addSection(song, song.scenes[1]!.id), song.scenes[2]!.id), playMode: 'song' };
    song = removeScene(song, song.scenes[1]!.id);
    expect(names(song)).toEqual(['Scene 3x1']);
    expect(song.playMode).toBe('song');
    song = removeSection(song, song.arrangement[0]!.id);
    expect(song.playMode).toBe('scene');
  });
});

describe('isolating a lane', () => {
  it('unmutes it and mutes the others, without changing the scene cycle you asked for first', () => {
    let song = songWith(1, 4);
    song = setCell(song, song.currentSceneId, song.lanes[0]!.id, { muted: true });
    const cycle = sceneCycleTicks(song, song.currentSceneId);
    const alone = isolateLane(song, song.currentSceneId, song.lanes[0]!.id);
    expect(alone.lanes.map((l) => l.muted)).toEqual([false, true]);
    expect(song.lanes[0]!.muted).toBe(true);
    expect(cycle).toBe(4 * BAR); // the 4-bar lane is heard in the song as it was
  });

  it('solo is applied to what sounds, after the scene decided the mutes: it unmutes the lane and mutes the others', () => {
    let song = songWith(1, 4);
    song = setCell(song, song.currentSceneId, song.lanes[0]!.id, { muted: true });
    const cycle = sceneCycleTicks(song, song.currentSceneId); // worked out before: the 4-bar lane is heard
    const soloed = isolateLaneIn(song, song.lanes[0]!.id);
    expect(soloed.lanes.map((l) => l.muted)).toEqual([false, true]);
    expect(isolateLaneIn(song, 'nope')).toBe(song);
    expect(cycle).toBe(4 * BAR);
  });

  it('lists every pattern any block uses, once', () => {
    let song = songWith(1, 1);
    song = { ...song, lanes: song.lanes.map((l) => ({ ...l, patterns: [...l.patterns, { ...l.patterns[0]!, id: `${l.id}-b`, name: '2' }] })) };
    song = copyScene(song, song.currentSceneId);
    song = setCell(song, song.currentSceneId, song.lanes[0]!.id, { patternId: `${song.lanes[0]!.id}-b` });
    song = addSection(addSection(addSection(song, song.scenes[0]!.id), song.scenes[1]!.id), song.scenes[0]!.id);
    expect(usedPatterns(song).map((u) => u.pattern.name)).toEqual(['1', '1', '2']);
  });

  it('says which scenes of the song hear a pattern: muted cells and scenes outside the song do not', () => {
    let song = songWith(1);
    const lane = song.lanes[0]!.id;
    const pattern = song.lanes[0]!.patterns[0]!.id;
    song = copyScene(copyScene(song, song.currentSceneId), song.currentSceneId); // scenes 1, 3, 2
    song = setCell(song, song.scenes[1]!.id, lane, { muted: true });
    song = addSection(addSection(addSection(song, song.scenes[0]!.id), song.scenes[1]!.id), song.scenes[0]!.id);
    expect(scenesHearing(song, lane, pattern)).toEqual(['Scene 1']);
    expect(scenesHearing({ ...song, arrangement: [] }, lane, pattern)).toEqual([]);
  });
});
