/** Finishing a rendered file (pure, no browser): folding the tail onto the start for a loop, and normalizing. */

import { peakOf } from './measure';

/**
 * A file that loops: the first `bodySamples` samples with everything after them (the reverb and echo of
 * the last notes) added onto the start, wrapping round as often as it takes if the tail is longer than
 * the body. Played on repeat, the last hit's tail then rings into the first bar as it does live.
 * Always exactly `bodySamples` long (shorter input is padded with silence). Returns new arrays.
 */
export function foldTail(channels: readonly Float32Array[], bodySamples: number): Float32Array[] {
  return channels.map((c) => {
    const out = new Float32Array(bodySamples);
    for (let i = 0; i < c.length; i++) out[i % bodySamples]! += c[i]!;
    return out;
  });
}

/** The loudest a normalized file gets, in dBFS. */
export const NORMALIZE_DB = -1;

/** The multiplier that brings `peak` to `targetDb` (1 for silence). */
export const gainFor = (peak: number, targetDb = NORMALIZE_DB): number => (peak > 0 ? 10 ** (targetDb / 20) / peak : 1);

/** The samples scaled so the loudest is at `targetDb`: louder is turned down too. Silence stays as it is. Returns new arrays. */
export function normalize(channels: readonly Float32Array[], targetDb = NORMALIZE_DB): Float32Array[] {
  const gain = gainFor(peakOf(channels), targetDb);
  return channels.map((c) => c.map((x) => x * gain));
}
