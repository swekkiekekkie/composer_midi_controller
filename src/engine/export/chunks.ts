/**
 * Cutting a render into windows (pure), for browsers whose OfflineAudioContext can be paused
 * (`suspend`): the notes of each window are scheduled only when the render reaches it, which keeps the
 * graph small and gives a real progress and a way to stop.
 */

/** How much audio is rendered between two pauses, in seconds. */
export const WINDOW_SECONDS = 8;
/** An OfflineAudioContext can only pause on a multiple of this many frames. */
export const QUANTUM = 128;

/**
 * The times (seconds) to pause at: about every `window` seconds, each rounded up to a whole render
 * quantum, all strictly inside the file. Empty when the file is no longer than one window.
 */
export function boundaries(totalSeconds: number, rate: number, window = WINDOW_SECONDS): number[] {
  const totalFrames = Math.ceil(totalSeconds * rate);
  const step = Math.max(1, Math.ceil((window * rate) / QUANTUM)) * QUANTUM;
  const out: number[] = [];
  for (let frame = step; frame < totalFrames; frame += step) out.push(frame / rate);
  return out;
}

/**
 * Split `items` into the window each STARTS in: window 0 is before the first boundary, window k from
 * boundary k-1 up to boundary k. Order within a window is kept. There are `bounds.length + 1` windows.
 */
export function splitByStart<T>(items: readonly T[], startOf: (item: T) => number, bounds: readonly number[]): T[][] {
  const windows: T[][] = Array.from({ length: bounds.length + 1 }, () => []);
  for (const item of items) {
    const start = startOf(item);
    let k = 0;
    while (k < bounds.length && start >= bounds[k]!) k++;
    windows[k]!.push(item);
  }
  return windows;
}
