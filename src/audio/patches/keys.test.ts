import { describe, expect, it } from 'vitest';
import { settingsOf } from '../../engine/sound/families';
import { drawbarLevels, PATCHES } from './keys';

/** Just enough of an audio context to build a note: nodes that record what they're connected to. */
function fakeContext() {
  const nodes: FakeNode[] = [];
  const param = () => {
    const events: number[] = [];
    const p = {
      value: 0,
      events,
      setValueAtTime: (v: number) => (events.push(v), p),
      linearRampToValueAtTime: (v: number) => (events.push(v), p),
      exponentialRampToValueAtTime: (v: number) => {
        if (!(v > 0) || !Number.isFinite(v)) throw new Error(`bad exponential target ${v}`);
        events.push(v);
        return p;
      },
      setTargetAtTime: (v: number, t: number, tau: number) => {
        if (!(tau > 0) || !Number.isFinite(t)) throw new Error(`bad target ${v} ${t} ${tau}`);
        events.push(v);
        return p;
      },
      cancelScheduledValues: () => p,
    };
    return p;
  };
  class FakeNode {
    outputs: unknown[] = [];
    started = false;
    stopped = false;
    gain = param();
    frequency = param();
    detune = param();
    Q = param();
    type = '';
    curve: unknown = null;
    buffer: unknown = null;
    loop = false;
    constructor() {
      nodes.push(this);
    }
    connect<T>(node: T): T {
      this.outputs.push(node);
      return node;
    }
    start() {
      this.started = true;
    }
    stop() {
      this.stopped = true;
    }
    setPeriodicWave() {}
  }
  const ctx = {
    currentTime: 0,
    sampleRate: 8000,
    createGain: () => new FakeNode(),
    createOscillator: () => new FakeNode(),
    createBiquadFilter: () => new FakeNode(),
    createWaveShaper: () => new FakeNode(),
    createBufferSource: () => new FakeNode(),
    createBuffer: (_c: number, length: number) => ({ getChannelData: () => new Float32Array(length) }),
    createPeriodicWave: () => ({}),
  };
  return { ctx: ctx as unknown as BaseAudioContext, nodes, dest: new FakeNode() };
}

describe('keys patches (D68)', () => {
  for (const id of ['organ', 'piano', 'brass']) {
    it(`${id} builds a note at the extremes of its controls and pitches, into dest, and stops`, () => {
      const patch = PATCHES[id]!;
      for (const level of [0, 50, 100]) {
        const own = { drawbars: level, click: level, hardness: level, blare: level, width: level };
        for (const pitch of [24, 60, 96]) {
          for (const duration of [0.01, 1]) {
            const { ctx, nodes, dest } = fakeContext();
            const voice = patch.build(ctx, dest as unknown as AudioNode, pitch, 0, duration, 100, settingsOf(id, own));
            expect(nodes.some((n) => n.outputs.includes(dest)), 'something reaches dest').toBe(true);
            expect(nodes.filter((n) => n.started).length, 'sources started').toBeGreaterThan(0);
            for (const n of nodes) for (const v of [...n.gain.events, ...n.frequency.events]) expect(Number.isFinite(v)).toBe(true);
            // A few nodes per note, no more.
            expect(nodes.length).toBeLessThan(30);
            voice.stop(0.5);
          }
        }
      }
    });
  }

  it('Drawbars goes from a soft pipe to bright and full', () => {
    const soft = drawbarLevels(0);
    const full = drawbarLevels(100);
    expect(soft[0]).toBe(1);
    expect(soft.slice(4).every((l) => l === 0)).toBe(true);
    expect(full.slice(1).every((l, i) => l >= soft[i + 1]!)).toBe(true);
  });
});
