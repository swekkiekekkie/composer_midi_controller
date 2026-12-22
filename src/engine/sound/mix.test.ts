import { describe, expect, it } from 'vitest';
import { parseSong, serializeSong } from '../model/serialize';
import { createSong, createLane } from '../model/song';
import { FADER_TOP, clampVolume, dbLabel, gainOf, volumeOf } from './mix';

describe('the fader taper (T1)', () => {
  it('is silent at 0 and unity at the top, with no boost', () => {
    expect(gainOf(0)).toBe(0);
    expect(gainOf(FADER_TOP)).toBe(1);
    expect(gainOf(250)).toBe(1);
  });

  it('is -40 dB at the bottom of the range and linear in dB', () => {
    expect(20 * Math.log10(gainOf(0.0001))).toBeCloseTo(-40, 1);
    expect(20 * Math.log10(gainOf(50))).toBeCloseTo(-20, 5);
    expect(20 * Math.log10(gainOf(80))).toBeCloseTo(-8, 5);
  });

  it('only goes up as the fader does', () => {
    let last = -1;
    for (let p = 0; p <= 100; p++) {
      expect(gainOf(p)).toBeGreaterThan(last);
      last = gainOf(p);
    }
  });

  it('clamps garbage', () => {
    expect(clampVolume(NaN)).toBe(0);
    expect(clampVolume(-5)).toBe(0);
    expect(clampVolume(500)).toBe(100);
    expect(gainOf(NaN)).toBe(0);
  });

  it('labels in dB', () => {
    expect(dbLabel(0)).toBe('-inf dB');
    expect(dbLabel(100)).toBe('0.0 dB');
    expect(dbLabel(70)).toBe('-12.0 dB');
  });
});

describe('volume in the model (T2)', () => {
  const song = () => {
    const s = createSong();
    return { ...s, lanes: [createLane(s, 'bass')] };
  };

  it('a new lane has none set, and it reads as a level', () => {
    const lane = song().lanes[0]!;
    expect(lane.volume).toBeUndefined();
    expect(volumeOf(lane)).toBeGreaterThan(0);
  });

  it('an old save without volume loads unchanged', () => {
    const back = parseSong(serializeSong(song()))!;
    expect('volume' in back.lanes[0]!).toBe(false);
  });

  it('a set volume round-trips, including 0', () => {
    for (const volume of [0, 40, 100]) {
      const s = song();
      const back = parseSong(serializeSong({ ...s, lanes: [{ ...s.lanes[0]!, volume }] }))!;
      expect(back.lanes[0]!.volume).toBe(volume);
    }
  });

  it('garbage volumes are dropped', () => {
    for (const volume of ['loud', 500, -1, null, NaN]) {
      const s = song();
      const text = JSON.stringify({ ...s, lanes: [{ ...s.lanes[0]!, volume }] });
      const back = parseSong(text)!;
      expect('volume' in back.lanes[0]!).toBe(false);
    }
  });
});
