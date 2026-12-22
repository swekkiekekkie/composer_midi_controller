import { describe, expect, it } from 'vitest';
import { encodeWav, WAV_HEADER_BYTES } from './wav';

const text = (b: Uint8Array, at: number, n = 4) => String.fromCharCode(...b.subarray(at, at + n));

describe('encodeWav', () => {
  const left = Float32Array.from([0, 0.5, -0.5, 1]);
  const right = Float32Array.from([1, -1, 0.25, 0]);

  it('writes a 16-bit PCM header: sizes, format, channels, rate, 44 + 4 bytes a frame', () => {
    const wav = encodeWav([left, right], 44100);
    const v = new DataView(wav.buffer);
    expect(wav.length).toBe(WAV_HEADER_BYTES + 4 * 4);
    expect([text(wav, 0), text(wav, 8), text(wav, 12), text(wav, 36)]).toEqual(['RIFF', 'WAVE', 'fmt ', 'data']);
    expect(v.getUint32(4, true)).toBe(wav.length - 8);
    expect(v.getUint32(16, true)).toBe(16);
    expect(v.getUint16(20, true)).toBe(1);
    expect(v.getUint16(22, true)).toBe(2);
    expect(v.getUint32(24, true)).toBe(44100);
    expect(v.getUint32(28, true)).toBe(44100 * 4);
    expect(v.getUint16(32, true)).toBe(4);
    expect(v.getUint16(34, true)).toBe(16);
    expect(v.getUint32(40, true)).toBe(16);
  });

  it('interleaves the channels and scales to 16 bits, clamping what is out of range', () => {
    const v = new DataView(encodeWav([left, right], 48000).buffer);
    const sample = (frame: number, ch: number) => v.getInt16(WAV_HEADER_BYTES + (frame * 2 + ch) * 2, true);
    expect([sample(0, 0), sample(0, 1)]).toEqual([0, 32767]);
    expect([sample(1, 0), sample(1, 1)]).toEqual([16384, -32768]);
    const clipped = new DataView(encodeWav([Float32Array.from([2, -3, 0])], 8000).buffer);
    expect(clipped.getInt16(WAV_HEADER_BYTES, true)).toBe(32767);
    expect(clipped.getInt16(WAV_HEADER_BYTES + 2, true)).toBe(-32768);
  });

  it('round-trips within one 16-bit step', () => {
    const x = Float32Array.from({ length: 200 }, (_, i) => Math.sin(i / 7) * 0.9);
    const v = new DataView(encodeWav([x], 44100).buffer);
    for (let i = 0; i < x.length; i++) expect(Math.abs(v.getInt16(WAV_HEADER_BYTES + i * 2, true) / 32768 - x[i]!)).toBeLessThan(1 / 16384);
  });

  it('can write 32-bit float, exactly, with the fact chunk', () => {
    const wav = encodeWav([left, right], 44100, { bits: 32 });
    const v = new DataView(wav.buffer);
    expect(wav.length).toBe(56 + 4 * 8);
    expect(v.getUint16(20, true)).toBe(3);
    expect(v.getUint16(34, true)).toBe(32);
    expect(text(wav, 36)).toBe('fact');
    expect(v.getUint32(44, true)).toBe(4);
    expect(text(wav, 48)).toBe('data');
    expect(v.getUint32(52, true)).toBe(32);
    expect([0, 1, 2, 3].map((i) => v.getFloat32(56 + 4 * i, true))).toEqual([0, 1, 0.5, -1]); // interleaved: L0 R0 L1 R1
  });

  it('refuses no channels and channels of different lengths; an empty file is just the header', () => {
    expect(() => encodeWav([], 44100)).toThrow();
    expect(() => encodeWav([new Float32Array(2), new Float32Array(3)], 44100)).toThrow();
    expect(encodeWav([new Float32Array(0)], 44100).length).toBe(WAV_HEADER_BYTES);
  });
});
