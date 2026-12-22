/**
 * The shared Web Audio context and the master output (master.ts: a gain, a compressor and a
 * limiter, so several lanes together don't clip).
 *
 * Browsers only allow audio after a user gesture, so it's created on first use, which is
 * pressing play.
 */

import { buildMaster, type Master } from './master';

let context: AudioContext | null = null;
let master: Master | null = null;

export function audioContext(): AudioContext {
  if (!context) {
    context = new AudioContext({ latencyHint: 'interactive' });
    master = buildMaster(context);
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

export function masterOutput(): AudioNode {
  audioContext();
  return master!.input;
}
