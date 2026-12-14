import { describe, expect, it } from 'vitest';
import { CLOCK, CONTINUE, nextOnGrid, pulseMs, pulsesInWindow, START, STOP, TICKS_PER_PULSE, transportOf } from './clock';

describe('MIDI clock', () => {
  it('has 24 pulses per quarter, one every 4 ticks', () => {
    expect(TICKS_PER_PULSE).toBe(4);
    expect(pulsesInWindow(0, 96)).toHaveLength(24);
    expect(pulsesInWindow(0, 12)).toEqual([0, 4, 8]);
  });

  it('gives every pulse exactly once over many small fractional windows', () => {
    const pulses: number[] = [];
    let from = 0;
    for (let i = 0; i < 1000; i++) {
      const to = from + 1.37;
      pulses.push(...pulsesInWindow(from, to));
      from = to;
    }
    expect(pulses).toEqual(Array.from({ length: pulses.length }, (_, i) => i * 4));
    expect(pulses.at(-1)).toBeGreaterThan(1300);
  });

  it('spaces pulses by tempo', () => {
    expect(pulseMs(120)).toBeCloseTo(500 / 24);
    expect(pulseMs(125)).toBeCloseTo(20);
  });

  it('starts on the grid the device already counts on', () => {
    expect(nextOnGrid(100, 20, 150)).toBe(160);
    expect(nextOnGrid(100, 20, 160)).toBe(160);
    expect(nextOnGrid(170, 20, 150)).toBe(190);
  });

  it('reads Start, Continue and Stop, and nothing else', () => {
    expect(transportOf([START])).toBe('start');
    expect(transportOf([CONTINUE])).toBe('start');
    expect(transportOf([STOP])).toBe('stop');
    expect(transportOf([CLOCK])).toBeNull();
    expect(transportOf([0x90, 60, 100])).toBeNull();
    expect(transportOf([])).toBeNull();
  });
});
