/**
 * Seeded randomness for re-rolls (R9). A roll is reproducible from its seed, so tests can pin
 * one down, while the app passes a fresh seed on every press.
 */

export type Random = () => number;

/** Mulberry32: small, fast and good enough for picking rhythms. Returns numbers in [0, 1). */
export function seeded(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newSeed(): number {
  return Math.floor(Math.random() * 2 ** 32);
}

export function pick<T>(rand: Random, items: readonly T[]): T {
  if (items.length === 0) throw new Error('Nothing to pick from');
  return items[Math.floor(rand() * items.length)]!;
}

/** `count` different items, in their original order. */
export function sample<T>(rand: Random, items: readonly T[], count: number): T[] {
  const indices = items.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [indices[i], indices[j]] = [indices[j]!, indices[i]!];
  }
  return indices
    .slice(0, Math.max(0, Math.min(count, items.length)))
    .sort((a, b) => a - b)
    .map((i) => items[i]!);
}
