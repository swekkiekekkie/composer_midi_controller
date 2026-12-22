import { describe, expect, it } from 'vitest';
import { CC_VOLUME, ccValueOf, deviceLevels } from './mix';

const lane = (channel: number, volume: number | undefined, extra: { muted?: boolean; resting?: boolean } = {}) => ({ channel, volume, muted: false, resting: false, ...extra });

describe('CC 7 values', () => {
  it('is the volume controller', () => expect(CC_VOLUME).toBe(7));

  it('maps the gain across 0-127: unity is 127, silence 0, anything audible at least 1', () => {
    expect(ccValueOf(100)).toBe(127);
    expect(ccValueOf(0)).toBe(0);
    expect(ccValueOf(1)).toBeGreaterThanOrEqual(1);
    expect(ccValueOf(50)).toBe(Math.round(127 * 0.1));
  });
});

describe('what a channel is sent', () => {
  it('only lanes whose volume you set', () => {
    const levels = deviceLevels([lane(1, undefined), lane(2, 100), lane(3, 0)]);
    expect([...levels]).toEqual([[2, 127], [3, 0]]);
  });

  it('the loudest lane on a shared channel wins', () => {
    expect(deviceLevels([lane(1, 40), lane(1, 80), lane(1, 60)]).get(1)).toBe(ccValueOf(80));
  });

  it('a lane that is muted or resting does not set the level while another is heard', () => {
    expect(deviceLevels([lane(1, 90, { muted: true }), lane(1, 50)]).get(1)).toBe(ccValueOf(50));
    expect(deviceLevels([lane(1, 90, { resting: true }), lane(1, 50)]).get(1)).toBe(ccValueOf(50));
    expect(deviceLevels([lane(1, 50), lane(1, 90, { muted: true })]).get(1)).toBe(ccValueOf(50));
  });

  it('with none heard, the loudest of them', () => {
    expect(deviceLevels([lane(1, 30, { muted: true }), lane(1, 70, { resting: true })]).get(1)).toBe(ccValueOf(70));
  });
});
