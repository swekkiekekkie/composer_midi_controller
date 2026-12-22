import { describe, expect, it } from 'vitest';
import type { NoteEvent } from '../engine/playback/events';
import { seededRandom, type AudioRig } from './rig';
import { scheduleEvents, type NotePlayer } from './schedule';

const rig = { realtime: false } as AudioRig;
const lane = (id: string) => ({ id, sound: 'pad', soundSettings: undefined, volume: undefined }) as never;
const event = (laneId: string, tick: number, pitch = 60, duration = 48): NoteEvent => ({ laneId, pitch, velocity: 100, tick, duration });

describe('scheduleEvents', () => {
  it('plays each event in order, at the mapped time and for the duration in seconds', () => {
    const calls: unknown[][] = [];
    const play: NotePlayer = (_r, l, pitch, time, duration, velocity) => {
      calls.push([(l as { id: string }).id, pitch, time, duration, velocity]);
      return { stop() {} };
    };
    const seconds = 0.01;
    scheduleEvents(rig, [event('a', 0), event('b', 96, 62, 24), event('a', 192)], new Map([['a', lane('a')], ['b', lane('b')]]), (tick) => 1 + tick * seconds, seconds, undefined, play);
    expect(calls).toEqual([
      ['a', 60, 1, 0.48, 100],
      ['b', 62, 1.96, 0.24, 100],
      ['a', 60, 2.92, 0.48, 100],
    ]);
  });

  it('skips lanes that are gone, and tells onNote the start and duration', () => {
    const heard: number[][] = [];
    scheduleEvents(rig, [event('gone', 0), event('a', 48)], new Map([['a', lane('a')]]), (t) => t, 0.5, (_v, start, duration) => heard.push([start, duration]), () => ({ stop() {} }));
    expect(heard).toEqual([[48, 24]]);
  });
});

describe('seededRandom', () => {
  it('repeats for the same seed, differs for another, stays within [0, 1)', () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    const c = seededRandom(8);
    const xs = Array.from({ length: 50 }, () => a());
    expect(xs).toEqual(Array.from({ length: 50 }, () => b()));
    expect(xs).not.toEqual(Array.from({ length: 50 }, () => c()));
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
  });
});
