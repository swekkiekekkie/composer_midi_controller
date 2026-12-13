import { describe, expect, it } from 'vitest';
import { addNote } from '../model/notes';
import { createLane, createSong } from '../model/song';
import { TICKS_PER_BAR, TICKS_PER_STEP } from '../model/time';
import type { Song } from '../model/types';
import { eventsInWindow, swingOffset } from './events';

function songWithNotes(starts: number[], lengthBars: 1 | 2 | 4 = 1): Song {
  const song = createSong();
  let lane = createLane(song, 'lead', lengthBars);
  for (const start of starts) lane = addNote(lane, { pitch: 60, start, duration: TICKS_PER_STEP, velocity: 90 }).lane;
  return { ...song, lanes: [lane] };
}

describe('playback events', () => {
  it('returns notes inside the window', () => {
    const song = songWithNotes([0, 96, 192]);
    expect(eventsInWindow(song, 0, 100).map((e) => e.tick)).toEqual([0, 96]);
  });

  it('wraps around the loop', () => {
    const song = songWithNotes([0]);
    const ticks = eventsInWindow(song, TICKS_PER_BAR - 10, TICKS_PER_BAR + 10).map((e) => e.tick);
    expect(ticks).toEqual([TICKS_PER_BAR]);
  });

  it('plays the first step when a window ends just past the loop end (fractional ticks)', () => {
    const song = songWithNotes([0], 1);
    // The transport's windows have fractional edges: this one ends 0.5 ticks into the next pass.
    expect(eventsInWindow(song, 383.7, 384.5).map((e) => e.tick)).toEqual([384]);
  });

  it('plays every note exactly once over consecutive fractional windows', () => {
    const song = songWithNotes([0, 24, 96, 360], 1);
    let ticks: number[] = [];
    let from = 0;
    for (let to = 4.80625; from < 4 * TICKS_PER_BAR; to += 4.80625) { // one window ends at 384.5
      ticks = ticks.concat(eventsInWindow(song, from, to).map((e) => e.tick));
      from = to;
    }
    const expected = [0, 1, 2, 3].flatMap((pass) => [0, 24, 96, 360].map((t) => pass * TICKS_PER_BAR + t));
    expect(ticks.filter((t) => t < 4 * TICKS_PER_BAR)).toEqual(expected);
  });

  it('loops each lane at its own pattern length', () => {
    const song = createSong();
    let oneBar = createLane(song, 'drums', 1);
    oneBar = { ...oneBar, patterns: [{ ...oneBar.patterns[0]!, notes: [] }] };
    oneBar = addNote(oneBar, { pitch: 36, start: 0, duration: 24, velocity: 90 }).lane;
    let fourBars = createLane(song, 'lead', 4);
    fourBars = addNote(fourBars, { pitch: 60, start: 0, duration: 24, velocity: 90 }).lane;
    const events = eventsInWindow({ ...song, lanes: [oneBar, fourBars] }, 0, 4 * TICKS_PER_BAR);
    expect(events.filter((e) => e.pitch === 36).map((e) => e.tick)).toEqual([0, 1, 2, 3].map((b) => b * TICKS_PER_BAR));
    expect(events.filter((e) => e.pitch === 60)).toHaveLength(1);
  });

  it('keeps notes beyond a shortened pattern silent', () => {
    const song = songWithNotes([TICKS_PER_BAR + 10], 1);
    expect(eventsInWindow(song, 0, 4 * TICKS_PER_BAR)).toEqual([]);
  });

  it('skips muted lanes', () => {
    const song = songWithNotes([0, 96]);
    song.lanes[0] = { ...song.lanes[0]!, muted: true };
    expect(eventsInWindow(song, 0, 400)).toEqual([]);
  });

  it('cuts notes at the loop end', () => {
    const song = songWithNotes([]);
    song.lanes[0] = addNote(song.lanes[0]!, { pitch: 60, start: TICKS_PER_BAR - 24, duration: 500, velocity: 90 }).lane;
    expect(eventsInWindow(song, 0, TICKS_PER_BAR)[0]!.duration).toBe(24);
  });
});

describe('swing (D18)', () => {
  it('leaves straight time alone', () => {
    expect(swingOffset(TICKS_PER_STEP, { amount: 0, grid: 16 })).toBe(0);
  });

  it('delays only the offbeat 16th', () => {
    const swing = { amount: 1, grid: 16 as const };
    expect(swingOffset(0, swing)).toBe(0);
    expect(swingOffset(TICKS_PER_STEP, swing)).toBe(12); // 75% of a 48-tick pair is 36, so +12
    expect(swingOffset(TICKS_PER_STEP + 3, swing)).toBe(0); // hand-placed timing isn't moved
  });

  it('moves the end of a note along with the beat it lies on, so swung notes meet and never overlap', () => {
    const song = { ...songWithNotes([]), swing: { amount: 1, grid: 16 as const } };
    for (const step of [0, 1, 2, 15]) song.lanes[0] = addNote(song.lanes[0]!, { pitch: 40, start: step * TICKS_PER_STEP, duration: TICKS_PER_STEP, velocity: 90 }).lane;
    const events = eventsInWindow(song, 0, TICKS_PER_BAR);
    // The first is held until the late one starts; the late one stops where the next begins.
    expect(events.map((e) => [e.tick, e.duration])).toEqual([[0, 36], [36, 12], [48, 36], [TICKS_PER_BAR - 12, 12]]);
  });

  it('swings 8ths on the 8th grid', () => {
    const swing = { amount: 0.5, grid: 8 as const };
    expect(swingOffset(2 * TICKS_PER_STEP, swing)).toBe(12);
    expect(swingOffset(TICKS_PER_STEP, swing)).toBe(0);
  });
});
