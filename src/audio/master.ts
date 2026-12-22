/**
 * The master: what every lane, the reverb and the echo are summed into, then a compressor to even
 * things out and a limiter to stop the sum clipping. Context-agnostic on purpose: the live output
 * (context.ts) and any offline render of the song build the same chain from here, so what you
 * export sounds like what you play, with no constants copied.
 *
 *   input (MASTER_GAIN) → compressor (gentle, 3:1 above -18 dB) → limiter (-3 dB, fast) → destination
 *
 * The limiter is a second DynamicsCompressorNode with a hard ratio. Web Audio has no true limiter:
 * this stops hard clipping but can pump and let a few dB of overs through. If it is ever heard to
 * misbehave, an AudioWorklet look-ahead limiter is the upgrade.
 */

/**
 * The level before the compressor. Tuned with e2e/levels-guard.spec.ts so a typical balanced mix at
 * the default volumes (volumeDefaults.ts) lands about 0.7 dB under what the old master gave, without
 * clipping: the lanes are now turned down to match the quietest instrument, and this makes up for it.
 */
export const MASTER_GAIN = 1.1;

export const COMPRESSOR = { threshold: -18, knee: 12, ratio: 3, attack: 0.003, release: 0.25 } as const;
export const LIMITER = { threshold: -3, knee: 0, ratio: 20, attack: 0.001, release: 0.08 } as const;

export interface Master {
  /** Everything connects here. */
  input: AudioNode;
}

/**
 * `bypass` keeps only the gain: no compressor, no limiter. A lane stem is rendered that way, so its
 * level stays comparable to the same lane in the mix, which a compressor working on one lane alone
 * would not give (and the compressor's lookahead would shift it a few milliseconds early).
 */
export function buildMaster(ctx: BaseAudioContext, destination: AudioNode = ctx.destination, bypass = false): Master {
  const gain = ctx.createGain();
  gain.gain.value = MASTER_GAIN;
  if (bypass) {
    gain.connect(destination);
    return { input: gain };
  }
  const compressor = ctx.createDynamicsCompressor();
  for (const [name, value] of Object.entries(COMPRESSOR)) compressor[name as keyof typeof COMPRESSOR].value = value;
  const limiter = ctx.createDynamicsCompressor();
  for (const [name, value] of Object.entries(LIMITER)) limiter[name as keyof typeof LIMITER].value = value;
  gain.connect(compressor).connect(limiter).connect(destination);
  return { input: gain };
}
