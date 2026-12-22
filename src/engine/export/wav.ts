/**
 * A WAV file from audio samples (pure, no browser): 16-bit PCM by default, or 32-bit float for when a
 * file must not lose anything. Interleaved, little-endian, a plain 44-byte header for PCM.
 */

export interface WavOptions {
  /** 16 (default): integer PCM, clamped to [-1, 1]. 32: floating point, as is. */
  bits?: 16 | 32;
}

/** The size of the header before the samples (PCM: RIFF, fmt; float adds a fact chunk). */
export const WAV_HEADER_BYTES = 44;
const FLOAT_HEADER_BYTES = 56;

/** `channels` are equal-length arrays of samples in [-1, 1], one per channel. */
export function encodeWav(channels: readonly Float32Array[], sampleRate: number, options: WavOptions = {}): Uint8Array {
  const bits = options.bits ?? 16;
  const count = channels.length;
  if (count === 0) throw new Error('A WAV needs at least one channel');
  const frames = channels[0]!.length;
  if (channels.some((c) => c.length !== frames)) throw new Error('The channels of a WAV must be the same length');
  const bytes = bits / 8;
  const float = bits === 32;
  const header = float ? FLOAT_HEADER_BYTES : WAV_HEADER_BYTES;
  const dataBytes = frames * count * bytes;
  const out = new Uint8Array(header + dataBytes);
  const view = new DataView(out.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));

  text(0, 'RIFF');
  view.setUint32(4, header - 8 + dataBytes, true);
  text(8, 'WAVE');
  text(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, float ? 3 : 1, true); // 1 = integer PCM, 3 = IEEE float
  view.setUint16(22, count, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * count * bytes, true);
  view.setUint16(32, count * bytes, true);
  view.setUint16(34, bits, true);
  let at = 36;
  if (float) {
    text(at, 'fact'); // required for non-PCM formats: the frames per channel
    view.setUint32(at + 4, 4, true);
    view.setUint32(at + 8, frames, true);
    at += 12;
  }
  text(at, 'data');
  view.setUint32(at + 4, dataBytes, true);
  at += 8;

  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < count; c++) {
      const x = channels[c]![i]!;
      if (float) view.setFloat32(at, x, true);
      else view.setInt16(at, Math.round(x < 0 ? Math.max(-1, x) * 32768 : Math.min(1, x) * 32767), true);
      at += bytes;
    }
  }
  return out;
}
