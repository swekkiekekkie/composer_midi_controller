import { beforeEach, describe, expect, it, vi } from 'vitest';

/** A pretend browser with one OP-XY, recording what it is sent (the unit-test twin of mockOpxy in e2e/helpers.ts). */
function pretendOpxy() {
  const sent: { data: number[]; at?: number }[] = [];
  const output = { id: 'out-1', name: 'OP-XY', state: 'connected', send: (data: number[], at?: number) => sent.push({ data: [...data], at }), clear() {}, open: async () => output };
  const access = { inputs: new Map(), outputs: new Map([[output.id, output]]), onstatechange: null };
  vi.stubGlobal('navigator', { requestMIDIAccess: async () => access, permissions: { query: async () => ({ state: 'granted' }) } });
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined });
  return sent;
}

describe('sendControl', () => {
  beforeEach(() => vi.resetModules());

  it('sends a controller change on the lane’s channel, clamped, and nothing without an output', async () => {
    const sent = pretendOpxy();
    const midi = await import('./midi');
    midi.sendControl(1, 7, 100);
    expect(sent).toEqual([]);
    await midi.requestMidi();
    midi.selectOutput('out-1');
    midi.sendControl(1, 7, 100);
    midi.sendControl(16, 7, 300);
    midi.sendControl(3, 7, -5, 1234);
    expect(sent).toEqual([{ data: [0xb0, 7, 100], at: undefined }, { data: [0xbf, 7, 127], at: undefined }, { data: [0xb2, 7, 0], at: 1234 }]);
  });

  it('device levels go out only to an OP-XY, and only what you set; resetting sends unity', async () => {
    const sent = pretendOpxy();
    const midi = await import('./midi');
    const { sendDeviceChanges, sendDeviceLevels } = await import('./deviceMix');
    const lane = (channel: number, volume?: number) => ({ channel, ...(volume === undefined ? {} : { volume }), muted: false, resting: false }) as never;
    const song = (...lanes: unknown[]) => ({ lanes }) as never;
    sendDeviceLevels(song(lane(1, 100))); // no output yet
    expect(sent).toEqual([]);
    await midi.requestMidi();
    midi.selectOutput('out-1');
    sendDeviceLevels(song(lane(1, 100), lane(2), lane(4, 50)));
    expect(sent.map((m) => m.data)).toEqual([[0xb0, 7, 127], [0xb3, 7, 13]]);
    sent.length = 0;
    sendDeviceChanges(song(lane(1, 100), lane(4, 50)), song(lane(1, 100), lane(4)));
    expect(sent.map((m) => m.data)).toEqual([[0xb3, 7, 127]]); // back to its default: unity
    sent.length = 0;
    sendDeviceChanges(song(lane(1, 100)), song(lane(1, 100)));
    expect(sent).toEqual([]);
  });
});
