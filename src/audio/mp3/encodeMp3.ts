/**
 * MP3 encoding off the main thread (design section 4's one-function interface). The worker loads LAME
 * (a lazy chunk); only once it says it is ready is the audio sent, so a chunk that fails to load
 * rejects here with the audio still in hand, and the caller can fall back to WAV. Aborting terminates
 * the worker.
 */

export class Mp3Unavailable extends Error {}

export const MP3_BITRATES = [128, 192, 256, 320] as const;
export type Kbps = (typeof MP3_BITRATES)[number];

/** The MP3's pieces, to be joined in order. Takes the channels: they are transferred, so they are empty afterwards. */
export function encodeMp3(left: Float32Array, right: Float32Array, rate: number, kbps: number, onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<Uint8Array[]> {
  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('./mp3.worker.ts', import.meta.url), { type: 'module' });
    } catch (e) {
      reject(new Mp3Unavailable(e instanceof Error ? e.message : 'No Web Worker'));
      return;
    }
    let sent = false;
    const finish = (settle: () => void) => {
      signal?.removeEventListener('abort', onAbort);
      worker.terminate();
      settle();
    };
    const onAbort = () => finish(() => reject(new DOMException('Cancelled', 'AbortError')));
    if (signal?.aborted) return onAbort();
    signal?.addEventListener('abort', onAbort);

    worker.onerror = (e) => finish(() => reject(sent ? new Error(e.message || 'The MP3 encoder failed') : new Mp3Unavailable(e.message || 'The MP3 encoder could not load')));
    worker.onmessageerror = () => finish(() => reject(new Error('The MP3 encoder sent something unreadable')));
    worker.onmessage = (e: MessageEvent) => {
      const msg = e.data as { type: string; fraction?: number; pieces?: Uint8Array[]; message?: string };
      if (msg.type === 'ready') {
        sent = true;
        worker.postMessage({ type: 'encode', left, right, rate, kbps }, [left.buffer, right.buffer]);
      } else if (msg.type === 'progress') onProgress(msg.fraction ?? 0);
      else if (msg.type === 'done') finish(() => resolve(msg.pieces ?? []));
      else if (msg.type === 'error') finish(() => reject(sent ? new Error(msg.message) : new Mp3Unavailable(msg.message)));
    };
    worker.postMessage({ type: 'start' });
  });
}

/** Join the pieces into one blob. */
export const mp3Blob = (pieces: Uint8Array[]): Blob => new Blob(pieces as BlobPart[], { type: 'audio/mpeg' });
