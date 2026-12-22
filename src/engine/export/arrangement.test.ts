import { describe, expect, it } from 'vitest';
import { addSection, sceneCycleTicks, setRepeats, songTicks } from '../model/arrangement';
import { addLaneTo, copyScene, renameScene, selectScene, setCell } from '../model/scenes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR as BAR } from '../model/time';
import type { Lane, Song } from '../model/types';
import { eventsInWindow } from '../playback/events';
import { partsOf, startSong, startSounding, type PlayMode, type Sounding } from '../playback/switching';
import { exportEvents, tailSeconds, timelineFor, MAX_TAIL_SECONDS, type TailModel } from './arrangement';

/** A lane with two patterns that each play one pitch on every bar line: 60, 61. */
function lane(song: Song, bars: 1 | 2 | 4, name: string, sound = 'pad'): Lane {
  const base = createLane(song, 'lead', bars);
  const patterns = [0, 1].map((p) => ({
    ...base.patterns[0]!,
    id: p === 0 ? base.patterns[0]!.id : `${base.id}-p${p}`,
    name: String(p + 1),
    notes: Array.from({ length: bars }, (_, b) => ({ id: `n${p}-${b}`, pitch: 60 + p, start: b * BAR, duration: 24, velocity: 90 })),
  }));
  return { ...base, name, sound, patterns, currentPatternId: patterns[0]!.id };
}

/** Scene A (pattern 1 everywhere) and scene B (pattern 2), lanes of the given lengths; A is edited. */
function twoScenes(...bars: (1 | 2 | 4)[]): Song {
  let song = bars.reduce((s, b, i) => addLaneTo(s, lane(s, b, `Lane ${i + 1}`)), createSong('Groove'));
  song = renameScene(copyScene(song, song.currentSceneId), song.scenes[0]!.id, 'A');
  for (const l of song.lanes) song = setCell(song, song.currentSceneId, l.id, { patternId: l.patterns[1]!.id });
  song = renameScene(song, song.currentSceneId, 'B');
  return selectScene(song, song.scenes[0]!.id);
}

const heard = (events: { tick: number; pitch: number; laneId: string }[]) => events.map((e) => `${e.tick / BAR}:${e.pitch}`);

describe('timelineFor', () => {
  it('scene: loops whole passes of the scene, from tick 0', () => {
    const song = twoScenes(1, 4);
    const t = timelineFor(song, { kind: 'scene', sceneId: song.scenes[0]!.id, loops: 3 });
    expect(t.segments).toHaveLength(1);
    expect(t.segments[0]).toMatchObject({ origin: 0, cycle: 4 * BAR, ticks: 12 * BAR });
    expect(t.totalTicks).toBe(12 * BAR);
    // The 1-bar lane plays every bar of every pass.
    expect(exportEvents(t).filter((e) => e.laneId === song.lanes[0]!.id)).toHaveLength(12);
  });

  it('scene: a scene that is not the edited one sounds with its own patterns and mutes', () => {
    let song = twoScenes(1);
    song = setCell(song, song.scenes[1]!.id, song.lanes[0]!.id, { muted: true });
    const b = timelineFor(song, { kind: 'scene', sceneId: song.scenes[1]!.id, loops: 1 });
    expect(exportEvents(b)).toEqual([]);
    const a = timelineFor(song, { kind: 'scene', sceneId: song.scenes[0]!.id, loops: 1 });
    expect(heard(exportEvents(a))).toEqual(['0:60']);
  });

  it('scene: loops is a whole number from 1 up', () => {
    const song = twoScenes(1);
    const at = (loops: number) => timelineFor(song, { kind: 'scene', sceneId: song.currentSceneId, loops }).totalTicks;
    expect(at(0)).toBe(BAR);
    expect(at(2.4)).toBe(2 * BAR);
    expect(at(NaN)).toBe(BAR);
  });

  it('lane: only that lane, even if it is muted in the scene, and as long as the whole scene', () => {
    let song = twoScenes(1, 4);
    song = setCell(song, song.currentSceneId, song.lanes[0]!.id, { muted: true }); // the 1-bar lane is muted here
    const t = timelineFor(song, { kind: 'lane', sceneId: song.currentSceneId, laneId: song.lanes[0]!.id, loops: 1 });
    // The cycle is the scene's own (4 bars from the 4-bar lane that is heard), not the 1-bar stem lane's.
    expect(t.totalTicks).toBe(sceneCycleTicks(song, song.currentSceneId));
    expect(t.totalTicks).toBe(4 * BAR);
    const events = exportEvents(t);
    expect(new Set(events.map((e) => e.laneId))).toEqual(new Set([song.lanes[0]!.id]));
    expect(heard(events)).toEqual(['0:60', '1:60', '2:60', '3:60']); // the hat fills all four bars
  });

  it('lane: the stem of a scene whose other lanes are all muted still lasts the whole scene', () => {
    let song = twoScenes(4, 1);
    song = setCell(song, song.currentSceneId, song.lanes[0]!.id, { muted: true });
    const t = timelineFor(song, { kind: 'lane', sceneId: song.currentSceneId, laneId: song.lanes[1]!.id, loops: 2 });
    expect(t.segments[0]!.cycle).toBe(BAR); // only the 1-bar lane is heard in the scene as it is
    expect(t.totalTicks).toBe(2 * BAR);
  });

  it('song: the arrangement, a block after another, with origins and lengths from `timeline`', () => {
    let song = twoScenes(1, 2);
    song = addSection(song, song.scenes[0]!.id, 0, 2);
    song = addSection(song, song.scenes[1]!.id, 1, 3);
    const t = timelineFor(song, { kind: 'song' });
    expect(t.segments.map((s) => [s.sceneId === song.scenes[0]!.id ? 'A' : 'B', s.origin / BAR, s.ticks / BAR, s.cycle / BAR])).toEqual([
      ['A', 0, 4, 2],
      ['B', 4, 6, 2],
    ]);
    expect(t.totalTicks).toBe(songTicks(song));
    song = setRepeats(song, song.arrangement[0]!.id, 1);
    expect(timelineFor(song, { kind: 'song' }).totalTicks).toBe(songTicks(song));
  });

  it('song: with no arrangement it is the edited scene once', () => {
    const song = twoScenes(2);
    const t = timelineFor(song, { kind: 'song' });
    expect(t.totalTicks).toBe(2 * BAR);
    expect(heard(exportEvents(t))).toEqual(['0:60', '1:60']);
  });
});

describe('export events equal live events', () => {
  /** What the live player gives over [0, bars): partsOf, then eventsInWindow with the pass's cycle, as transport.run does, in small windows. */
  function live(song: Song, mode: PlayMode, start: Sounding, ticks: number) {
    const events: { tick: number; pitch: number; laneId: string; duration: number; velocity: number }[] = [];
    let now = start;
    for (let at = 0; at < ticks; ) {
      const to = Math.min(ticks, at + 37.3);
      const r = partsOf(song, now, at, to, mode);
      now = r.sounding;
      for (const p of r.parts) events.push(...eventsInWindow(p.song, p.from - p.origin, p.to - p.origin, p.cycle).map((e) => ({ ...e, tick: e.tick + p.origin })));
      at = to;
    }
    return events;
  }
  const key = (e: { tick: number; pitch: number; laneId: string; duration: number; velocity: number }) => `${e.tick.toFixed(3)}|${e.laneId}|${e.pitch}|${e.duration.toFixed(3)}|${e.velocity}`;
  const sorted = (events: Parameters<typeof key>[0][]) => events.map(key).sort();

  it('a one-scene song, with swing, a lane of another length and a muted lane', () => {
    let song = twoScenes(1, 2, 4);
    song = { ...song, swing: { grid: 16, amount: 0.5 } };
    song = setCell(song, song.currentSceneId, song.lanes[2]!.id, { muted: true });
    const scope = { kind: 'scene', sceneId: song.currentSceneId, loops: 3 } as const;
    const exported = exportEvents(timelineFor(song, scope));
    expect(exported.length).toBeGreaterThan(0);
    expect(sorted(exported)).toEqual(sorted(live(song, { kind: 'scene' }, startSounding(song), 3 * sceneCycleTicks(song, song.currentSceneId))));
  });

  it('an arranged song with different lengths, patterns and repeats', () => {
    let song = twoScenes(1, 2);
    song = setCell(song, song.scenes[1]!.id, song.lanes[1]!.id, { muted: true });
    song = addSection(song, song.scenes[0]!.id, 0, 2);
    song = addSection(song, song.scenes[1]!.id, 1, 3);
    song = addSection(song, song.scenes[0]!.id, 2, 1);
    const t = timelineFor(song, { kind: 'song' });
    const mode: PlayMode = { kind: 'song', loop: false };
    expect(sorted(exportEvents(t))).toEqual(sorted(live(song, mode, startSong(song, 0), t.totalTicks)));
  });
});

describe('tailSeconds', () => {
  const model: TailModel = { reverbSeconds: 2.2, echoFeedback: 0.35, echoSeconds: (bpm) => Math.min(1.9, (60 / bpm) * 0.75), ringOf: () => 0.5 };
  const song = (settings: Record<string, number> | undefined, tempo = 120) => {
    const s = twoScenes(1);
    return { ...s, tempo, lanes: s.lanes.map((l) => ({ ...l, sound: 'pad', soundSettings: settings })) };
  };
  const events = (s: Song) => exportEvents(timelineFor(s, { kind: 'scene', sceneId: s.currentSceneId, loops: 1 }));
  const tail = (s: Song) => tailSeconds(s, events(s), model);

  it('a dry lane carries only the ring of its notes; no notes, no tail', () => {
    const dry = song({ space: 0, echo: 0 });
    expect(tail(dry)).toBeCloseTo(0.5);
    expect(tailSeconds(dry, [], model)).toBe(0);
  });

  it('space adds the reverb, echo adds its repeats and follows the tempo, the longer of the two counts', () => {
    expect(tail(song({ space: 40, echo: 0 }))).toBeCloseTo(0.5 + 2.2);
    const repeats = Math.ceil(Math.log(0.001) / Math.log(0.35)); // 7
    expect(tail(song({ space: 0, echo: 40 }, 120))).toBeCloseTo(0.5 + 0.375 * repeats);
    expect(tail(song({ space: 0, echo: 40 }, 60))).toBeGreaterThan(tail(song({ space: 0, echo: 40 }, 120)));
    expect(tail(song({ space: 40, echo: 40 }, 60))).toBeCloseTo(0.5 + Math.max(2.2, 0.75 * repeats));
  });

  it('only lanes that play count, and it never passes the clamp', () => {
    const s = song({ space: 100, echo: 0 });
    const silent = { ...s, lanes: s.lanes.map((l) => ({ ...l, soundSettings: { space: 0, echo: 0 } })) };
    expect(tailSeconds(silent, events(s), model)).toBeCloseTo(0.5); // the same events, but the lane is dry in `silent`
    expect(tailSeconds(s, events(s).slice(0, 0), model)).toBe(0);
    const slow = song({ echo: 100 }, 30);
    expect(tailSeconds(slow, events(slow), { ...model, ringOf: () => 9 })).toBe(MAX_TAIL_SECONDS);
  });

  it('settings the lane has not changed take the family defaults, as its bus reads them', () => {
    const s = twoScenes(1);
    const t = tailSeconds(s, events(s), model);
    expect(t).toBeGreaterThanOrEqual(0.5);
  });
});
