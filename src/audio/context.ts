/**
 * The shared Web Audio context and the master output (a gain into a gentle compressor, so
 * several lanes together don't clip).
 *
 * Browsers only allow audio after a user gesture, so it's created on first use, which is
 * pressing play.
 */

let context: AudioContext | null = null;
let master: GainNode | null = null;

export function audioContext(): AudioContext {
  if (!context) {
    context = new AudioContext({ latencyHint: 'interactive' });
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.ratio.value = 4;
    master = context.createGain();
    master.gain.value = 0.7;
    master.connect(compressor).connect(context.destination);
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

export function masterOutput(): AudioNode {
  audioContext();
  return master!;
}
