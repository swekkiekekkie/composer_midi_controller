import { describe, expect, it } from 'vitest';
import { LENSES } from '../lenses/lenses';
import { createLane, createSong } from '../model/song';
import { LANE_FUNCTIONS } from '../model/types';
import { family } from './families';
import { genreSounds, isSound, startingSound } from './genreSounds';

describe('each genre’s own sounds (D67)', () => {
  it('every lens offers at least one sound per lane, of a family that suits the lane', () => {
    for (const lens of LENSES) {
      for (const fn of LANE_FUNCTIONS) {
        const sounds = genreSounds(lens.id, fn);
        expect(sounds.length, `${lens.id} ${fn}`).toBeGreaterThan(0);
        for (const s of sounds) {
          expect(family(s.family).roles, `${lens.id} ${fn} ${s.id}`).toContain(fn);
          expect(s.hint.length).toBeGreaterThan(5);
          for (const key of Object.keys(s.settings)) expect(family(s.family).controls, `${s.id}.${key}`).toContain(key);
        }
      }
    }
  });

  it('genres differ: deep house starts chords on a warm Rhodes, techno on a short stab', () => {
    expect(genreSounds('deep-house', 'chords')[0]!.name).toBe('Warm Rhodes');
    expect(genreSounds('techno', 'chords')[0]!.family).toBe('stab');
  });

  it('a new lane starts with the genre’s first sound, settings and all', () => {
    const lane = createLane({ ...createSong(), lensId: 'garage-house' }, 'drums');
    expect(lane.sound).toBe('dusty');
    expect(lane.soundSettings).toMatchObject({ grit: 35 });
    expect(isSound(genreSounds('garage-house', 'drums')[0]!, lane.sound, lane.soundSettings)).toBe(true);
  });

  it('without a lens, a lane gets its family as it comes', () => {
    expect(startingSound(null, 'chords')).toEqual({ sound: 'epiano' });
  });
});
