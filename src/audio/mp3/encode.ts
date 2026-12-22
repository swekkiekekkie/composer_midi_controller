/**
 * The MP3 encoding itself, with the encoder passed in (so it runs in the worker, which loads LAME
 * lazily, and in a test). Floats become 16-bit in blocks, each block goes to LAME, and `onProgress`
 * hears how far along it is.
 *
 * LAME is `@breezystack/lamejs` (LGPL-3.0), a separate lazy chunk: see docs/credits-and-licences.md.
 */

export interface Mp3EncoderLike {
  encodeBuffer(left: Int16Array, right?: Int16Array): Uint8Array;
  flush(): Uint8Array;
}
export type Mp3EncoderClass = new (channels: number, sampleRate: number, kbps: number) => Mp3EncoderLike;

/** LAME takes frames of 1152 samples; a block is a whole number of them. */
const BLOCK = 1152 * 16;

function toInt16(source: Float32Array, from: number, to: number): Int16Array {
  const out = new Int16Array(to - from);
  for (let i = from; i < to; i++) {
    const v = Math.max(-1, Math.min(1, source[i]!));
    out[i - from] = v < 0 ? Math.round(v * 32768) : Math.round(v * 32767);
  }
  return out;
}

/** The MP3 as pieces to join (empty ones left out). */
export function encodeWith(Encoder: Mp3EncoderClass, left: Float32Array, right: Float32Array, rate: number, kbps: number, onProgress: (fraction: number) => void = () => undefined): Uint8Array[] {
  const encoder = new Encoder(2, rate, kbps);
  const pieces: Uint8Array[] = [];
  const keep = (chunk: Uint8Array) => {
    if (chunk.length > 0) pieces.push(chunk);
  };
  for (let at = 0; at < left.length; at += BLOCK) {
    const to = Math.min(left.length, at + BLOCK);
    keep(encoder.encodeBuffer(toInt16(left, at, to), toInt16(right, at, to)));
    onProgress(to / left.length);
  }
  keep(encoder.flush());
  onProgress(1);
  return pieces;
}
