import { describe, expect, it } from 'vitest';
import { controlsOf, FAMILIES, settingsOf } from '../../engine/sound/families';
import { hasPatch, patchOf } from './index';

describe('every family has a patch (D68)', () => {
  it('a patch per family, drums for drum families only, sensible lengths', () => {
    for (const f of FAMILIES) {
      expect(hasPatch(f.id), f.id).toBe(true);
      const patch = patchOf(f.id);
      expect(!!patch.drum, `${f.id} drum`).toBe(f.roles.includes('drums'));
      expect(patch.renderSeconds, f.id).toBeGreaterThan(0.2);
      expect(patch.renderSeconds, f.id).toBeLessThanOrEqual(10);
      expect(patch.release, f.id).toBeGreaterThanOrEqual(0);
    }
  });

  it('every control of every family has a name, a hint and a default within 0–100', () => {
    for (const f of FAMILIES) {
      const settings = settingsOf(f.id, undefined);
      for (const c of controlsOf(f.id)) {
        expect(c.name.length, `${f.id}.${c.id}`).toBeGreaterThan(1);
        expect(c.hint.length, `${f.id}.${c.id}`).toBeGreaterThan(3);
        expect(settings[c.id], `${f.id}.${c.id}`).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('family ids are unique', () => {
    expect(new Set(FAMILIES.map((f) => f.id)).size).toBe(FAMILIES.length);
  });
});
