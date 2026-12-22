import { describe, expect, it } from 'vitest';
import { FAMILIES } from './families';
import { FADER_TOP, gainOf, volumeOf } from './mix';
import { FAMILY_VOLUME, defaultVolumeOf } from './volumeDefaults';

describe('default volumes', () => {
  it('every family has one, on the fader, and the quietest family sits at the top', () => {
    for (const f of FAMILIES) {
      expect(FAMILY_VOLUME[f.id], f.id).toBeGreaterThan(0);
      expect(FAMILY_VOLUME[f.id], f.id).toBeLessThanOrEqual(FADER_TOP);
    }
    expect(Math.max(...FAMILIES.map((f) => FAMILY_VOLUME[f.id]!))).toBe(FADER_TOP);
  });

  it('has no entries for families that do not exist', () => {
    const ids = new Set(FAMILIES.map((f) => f.id));
    for (const id of Object.keys(FAMILY_VOLUME)) expect(ids.has(id), id).toBe(true);
  });

  it('follows the instrument until you move the slider', () => {
    expect(volumeOf({ sound: 'kit808' })).toBe(defaultVolumeOf({ sound: 'kit808' }));
    expect(volumeOf({ sound: 'pluck' })).not.toBe(volumeOf({ sound: 'kit808' }));
    expect(volumeOf({ sound: 'kit808', volume: 90 })).toBe(90);
    expect(volumeOf({ sound: 'pluck', volume: 90 })).toBe(90);
    expect(volumeOf({ sound: 'kit808', volume: 0 })).toBe(0);
  });

  it('an unknown family starts at the top', () => {
    expect(defaultVolumeOf({ sound: 'nope' })).toBe(100);
    expect(gainOf(defaultVolumeOf({ sound: 'nope' }))).toBe(1);
  });
});
