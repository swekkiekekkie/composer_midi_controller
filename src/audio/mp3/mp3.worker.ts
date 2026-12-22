/**
 * The MP3 encoder's Web Worker. LAME is loaded here, lazily, as its own file, so it can be replaced
 * and so a failure to load it is a message back (`error`) before any audio has been sent, and the
 * caller can write a WAV instead.
 *
 *   main -> {type:'start'}                     worker -> {type:'ready'} | {type:'error'}
 *   main -> {type:'encode', left, right, rate, kbps} (transferred)
 *                                              worker -> {type:'progress'}... {type:'done', pieces}
 */

import { encodeWith, type Mp3EncoderClass } from './encode';

interface Scope {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  onmessage: ((e: MessageEvent) => void) | null;
}
const scope = self as unknown as Scope;

let Encoder: Mp3EncoderClass | null = null;

scope.onmessage = async (e: MessageEvent) => {
  const msg = e.data as { type: 'start' } | { type: 'encode'; left: Float32Array; right: Float32Array; rate: number; kbps: number };
  try {
    if (msg.type === 'start') {
      Encoder = (await import('@breezystack/lamejs')).Mp3Encoder as Mp3EncoderClass;
      scope.postMessage({ type: 'ready' });
    } else if (Encoder) {
      let last = 0;
      const pieces = encodeWith(Encoder, msg.left, msg.right, msg.rate, msg.kbps, (fraction) => {
        if (fraction - last >= 0.02 || fraction === 1) {
          last = fraction;
          scope.postMessage({ type: 'progress', fraction });
        }
      });
      scope.postMessage({ type: 'done', pieces }, pieces.map((p) => p.buffer));
    }
  } catch (error) {
    scope.postMessage({ type: 'error', message: error instanceof Error ? error.message : String(error) });
  }
};
