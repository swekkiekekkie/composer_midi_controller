/** Measuring a rendered file (pure): how loud its peak is, and where it can be cut off after the last sound. */

/** Quieter than this counts as silence at the end of a file (-70 dBFS). */
export const SILENCE = 10 ** (-70 / 20);
/** What is kept after the last sound above `SILENCE`, in seconds. */
export const TRIM_KEEP_SECONDS = 0.25;

/** The largest absolute sample over all channels (0 for no samples). */
export function peakOf(channels: readonly Float32Array[]): number {
  let peak = 0;
  for (const c of channels) for (let i = 0; i < c.length; i++) peak = Math.max(peak, Math.abs(c[i]!));
  return peak;
}

/** A linear peak in dBFS; -Infinity for silence. */
export const toDb = (peak: number): number => (peak > 0 ? 20 * Math.log10(peak) : -Infinity);

/** Whether the file would clip when written (a sample beyond full scale). */
export const clips = (peak: number): boolean => peak > 1;

/**
 * How many samples to keep: up to `TRIM_KEEP_SECONDS` after the last sample above -70 dBFS, but never
 * fewer than `minSamples` (the body of the song, which is kept whole even when it ends in rests) and
 * never more than there are.
 */
export function trimmedLength(channels: readonly Float32Array[], rate: number, minSamples: number): number {
  const total = channels[0]?.length ?? 0;
  let last = -1;
  for (const c of channels) {
    for (let i = c.length - 1; i > last; i--) {
      if (Math.abs(c[i]!) > SILENCE) {
        last = i;
        break;
      }
    }
  }
  return Math.min(total, Math.max(Math.ceil(minSamples), last + 1 + Math.round(TRIM_KEEP_SECONDS * rate)));
}
