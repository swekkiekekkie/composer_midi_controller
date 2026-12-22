import { describe, expect, it } from 'vitest';
import { encodeWith, type Mp3EncoderClass } from './encode';

const RATE = 44100;
const sine = (seconds: number, freq: number) => Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => 0.5 * Math.sin((2 * Math.PI * freq * i) / RATE));
const join = (pieces: Uint8Array[]) => Uint8Array.from(pieces.flatMap((p) => [...p]));

describe('encodeWith (a fake encoder)', () => {
  it('feeds the encoder 16-bit blocks, clamped, and reports progress up to 1', () => {
    const seen: Int16Array[] = [];
    class Fake {
      encodeBuffer(left: Int16Array) {
        seen.push(left);
        return new Uint8Array([1]);
      }
      flush() {
        return new Uint8Array(0);
      }
    }
    const loud = Float32Array.from([2, -2, 0, 0.5]);
    const progress: number[] = [];
    const pieces = encodeWith(Fake as Mp3EncoderClass, loud, loud, RATE, 192, (f) => progress.push(f));
    expect([...seen[0]!]).toEqual([32767, -32768, 0, 16384]);
    expect(pieces).toHaveLength(1); // the empty flush is left out
    expect(progress.at(-1)).toBe(1);
  });
});

describe('encodeWith (real LAME)', () => {
  it.each([128, 192, 320])('a sine at %i kbps is an MPEG stream of about the right size', async (kbps) => {
    const { Mp3Encoder } = await import('@breezystack/lamejs');
    const seconds = 3;
    const wave = sine(seconds, 440);
    const progress: number[] = [];
    const bytes = join(encodeWith(Mp3Encoder as Mp3EncoderClass, wave, wave, RATE, kbps, (f) => progress.push(f)));
    expect(bytes[0]).toBe(0xff);
    expect(bytes[1]! & 0xe0).toBe(0xe0); // the frame sync: eleven set bits
    expect((bytes[1]! >> 3) & 3).toBe(3); // MPEG 1
    expect(bytes.length / ((seconds * kbps * 1000) / 8)).toBeGreaterThan(0.95);
    expect(bytes.length / ((seconds * kbps * 1000) / 8)).toBeLessThan(1.05);
    expect(progress.at(-1)).toBe(1);
    expect(progress).toEqual([...progress].sort((a, b) => a - b));
  });
});
