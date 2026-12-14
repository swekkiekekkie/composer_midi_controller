import { describe, expect, it } from 'vitest';
import { cleanKitMap, deviceNote, kitOrder, mapRow, noteName, unmapRow, unmappedUsed } from './kitMap';
import { toggleHit } from './notes';
import { parseSong, serializeSong } from './serialize';
import { createLane, createSong } from './song';
import type { Lane } from './types';

const KICK = 36;
const SNARE = 38;
const HAT = 42;

/** A drums lane playing a kick, a snare and a closed hat, nothing else. */
function drums(): Lane {
  let lane = createLane(createSong(), 'drums', 1);
  lane = { ...lane, patterns: lane.patterns.map((p) => ({ ...p, notes: [] })) };
  for (const [pitch, step] of [[KICK, 0], [SNARE, 4], [HAT, 2]] as const) lane = toggleHit(lane, pitch, step * 24, 24, false);
  return lane;
}

describe('the kit map (D54)', () => {
  it('starts empty: on an OP-XY no drum row plays, elsewhere every row plays its own note', () => {
    const lane = drums();
    expect(deviceNote(lane, KICK, true)).toBeNull();
    expect(deviceNote(lane, KICK, false)).toBe(KICK);
  });

  it('sends the mapped note to an OP-XY, and leaves other lanes alone', () => {
    const lane = mapRow(drums(), KICK, 53);
    expect(deviceNote(lane, KICK, true)).toBe(53);
    expect(deviceNote(lane, SNARE, true)).toBeNull();
    const chords = createLane(createSong(), 'chords');
    expect(deviceNote(chords, 60, true)).toBe(60);
  });

  it('remaps and unmaps a row', () => {
    let lane = mapRow(drums(), KICK, 53);
    lane = mapRow(lane, KICK, 48);
    expect(deviceNote(lane, KICK, true)).toBe(48);
    lane = unmapRow(lane, KICK);
    expect(deviceNote(lane, KICK, true)).toBeNull();
  });

  it('keeps the notes on their rows', () => {
    const lane = mapRow(drums(), KICK, 53);
    expect(lane.patterns[0]!.notes.map((n) => n.pitch).sort()).toEqual([KICK, SNARE, HAT]);
  });

  it('goes through the rows the pattern plays, unmapped first, for Map kit', () => {
    const lane = mapRow(drums(), KICK, 53);
    expect(unmappedUsed(lane)).toEqual([SNARE, HAT]);
    expect(kitOrder(lane)).toEqual([SNARE, HAT, KICK]);
  });

  it('offers every row when the pattern is empty', () => {
    const lane = drums();
    const empty = { ...lane, patterns: lane.patterns.map((p) => ({ ...p, notes: [] })) };
    expect(kitOrder(empty)).toHaveLength(9);
  });

  it('is saved with the song, and a damaged one is cleaned on loading', () => {
    const lane = mapRow(drums(), KICK, 53);
    const song = { ...createSong(), lanes: [lane] };
    const back = parseSong(serializeSong(song))!;
    expect(back.lanes[0]!.kitMap).toEqual({ [KICK]: 53 });
    expect(cleanKitMap({ 36: 53, 38: 200, x: 4, 42: 'C3' })).toEqual({ 36: 53 });
  });

  it('names device notes as on a keyboard', () => {
    expect(noteName(60)).toBe('C4');
    expect(noteName(53)).toBe('F3');
  });
});
