import { describe, expect, it } from 'vitest';
import { DRUM_ROWS } from '../../engine/lenses/drums';
import { FAMILY_BY_ID, controlsOf } from '../../engine/sound/families';
import { KIT_909, type DrumLayer } from '../sounds';
import { KITS, PATCHES } from './leadsAndDrums';

/** When a layer has died away, from the hit's start. */
const endOf = (layer: DrumLayer): number =>
  layer.kind === 'drive' ? Math.max(...layer.layers.map(endOf)) : (layer.at ?? 0) + layer.decay;

describe('leads and drum kits (D68)', () => {
  it('every kit, the 909 too, has a sound for every drum row, within its recording', () => {
    for (const [id, { kit, seconds }] of [...Object.entries(KITS), ['kit', { kit: KIT_909, seconds: 1.2 }] as const]) {
      for (const row of DRUM_ROWS) {
        const layers = kit[row.pitch];
        expect(layers?.length, `${id} ${row.id}`).toBeGreaterThan(0);
        expect(Math.max(...layers!.map(endOf)), `${id} ${row.id}`).toBeLessThan(seconds);
      }
      expect(seconds, id).toBeLessThanOrEqual(3);
    }
  });

  it('kits have the first kit’s controls and names; leads their own controls', () => {
    const kitControls = controlsOf('kit').map((c) => `${c.id}:${c.name}`);
    for (const id of Object.keys(KITS)) {
      expect(FAMILY_BY_ID.get(id)?.roles, id).toEqual(['drums']);
      expect(controlsOf(id).map((c) => `${c.id}:${c.name}`), id).toEqual(kitControls);
    }
    for (const [id, own] of [['synthLead', ['shape', 'vibrato']], ['bell', ['metal']], ['hoover', ['dive']]] as const) {
      expect(FAMILY_BY_ID.get(id)?.roles[0], id).toBe('lead');
      expect(controlsOf(id).slice(0, own.length).map((c) => c.id), id).toEqual(own);
      for (const c of controlsOf(id).slice(0, own.length)) expect(c.rerender, `${id}.${c.id}`).toBe(true);
      expect(PATCHES[id]?.drum, id).toBeUndefined();
    }
  });
});
