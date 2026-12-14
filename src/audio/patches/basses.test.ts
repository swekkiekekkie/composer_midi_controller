import { describe, expect, it } from 'vitest';
import { settingsOf } from '../../engine/sound/families';
import { frequency } from '../sounds';
import { heldUntil } from '../render';
import { loopSpan, PATCHES } from './basses';

/** A stand-in audio context: every node takes any call, and params remember what was scheduled. */
function fakeContext() {
  const ramps: number[] = [];
  const param = () => {
    const p = {
      value: 0,
      setValueAtTime: () => p,
      linearRampToValueAtTime: (v: number) => (ramps.push(v), p),
      exponentialRampToValueAtTime: () => p,
      setTargetAtTime: () => p,
      cancelScheduledValues: () => p,
    };
    return p;
  };
  const node = (): Record<string, unknown> =>
    new Proxy({} as Record<string | symbol, unknown>, {
      get(target, key) {
        if (key in target) return target[key];
        if (key === 'connect') return (n: unknown) => n;
        if (['gain', 'frequency', 'detune', 'Q'].includes(String(key))) return (target[key] = param());
        return () => undefined;
      },
      set(target, key, value) {
        target[key] = value;
        return true;
      },
    });
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (_t, key) => (key === 'currentTime' ? 0 : key === 'sampleRate' ? 44100 : key === 'createBuffer' ? () => ({ getChannelData: () => new Float32Array(10) }) : () => node()),
  });
  return { ctx: ctx as unknown as BaseAudioContext, ramps };
}

describe('the basses (D68)', () => {
  it('build every bass at any velocity and setting without throwing, at a level near the synth bass', () => {
    for (const [id, patch] of Object.entries(PATCHES)) {
      for (const velocity of [1, 100, 127]) {
        for (const at of [0, 100]) {
          const settings = Object.fromEntries(Object.keys(settingsOf(id, undefined)).map((k) => [k, at]));
          const { ctx, ramps } = fakeContext();
          const voice = patch.build(ctx, ctx as unknown as AudioNode, 36, 0, 2, velocity, settings);
          voice.stop(1);
          const peak = Math.max(...ramps);
          if (velocity === 100) {
            expect(peak, id).toBeGreaterThan(0.3);
            expect(peak, id).toBeLessThanOrEqual(0.6);
          }
        }
      }
      expect(patch.drum, id).toBeUndefined();
    }
  });

  it('the looped stretch is a whole number of waves, about a second and a half', () => {
    for (const pitch of [24, 33, 36, 45, 60]) {
      const span = loopSpan(pitch, heldUntil('reese'));
      const waves = span * frequency(pitch);
      expect(Math.abs(waves - Math.round(waves))).toBeLessThan(1e-6);
      expect(span).toBeGreaterThan(1.4);
      expect(span).toBeLessThan(1.6);
    }
  });
});
