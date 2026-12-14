/** The first six patches (M7 batch 1): today's sounds, from sounds.ts. */

import { buildDrum, buildTone, gritInto, TONES, type ToneShape } from '../sounds';
import type { Patch } from './types';

const shapeOf = (s: Record<string, number>): ToneShape => ({ width: s.width, snap: s.snap, pluck: s.pluck, shape: s.shape, bark: s.bark, air: s.air, grit: s.grit });

const tone = (id: keyof typeof TONES, renderSeconds: number): Patch => ({
  build: (ctx, dest, pitch, time, duration, velocity, settings) => buildTone(ctx, dest, TONES[id], pitch, time, duration, velocity, shapeOf(settings)),
  release: TONES[id].release,
  renderSeconds,
});

export const CORE_PATCHES: Record<string, Patch> = {
  epiano: tone('epiano', 4),
  stab: tone('stab', 3),
  pads: tone('pads', 8),
  pluck: tone('pluck', 3),
  synthBass: tone('synthBass', 4),
  kit: {
    build: (ctx, dest, pitch, time, _duration, velocity, settings) => buildDrum(ctx, gritInto(ctx, dest, settings.grit), pitch, time, velocity),
    release: 0,
    renderSeconds: 1.2,
    drum: true,
  },
};
