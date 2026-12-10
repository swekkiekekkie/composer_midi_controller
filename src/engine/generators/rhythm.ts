/**
 * Rhythms as steps (16ths): parsing the lens's step strings, Euclidean spreads (R3), and
 * building a rhythm against another lane's hits (R10).
 *
 * A rhythm is a list of hits, each with a step, a length in steps and an accent. Pitches come
 * later, from the lane's chords (P2: a rhythm says when, never what).
 */

import type { Random } from './random';
import { sample } from './random';

export interface Hit {
  step: number;
  /** In steps, at least 1. */
  length: number;
  accent: boolean;
}

/**
 * Parse a step string: "x" a hit, "X" an accented hit, "-" holds the previous hit one more
 * step, "." a rest. An empty string is a bar with no hits.
 */
export function parseSteps(text: string): Hit[] {
  const hits: Hit[] = [];
  [...text].forEach((ch, step) => {
    if (ch === 'x' || ch === 'X') hits.push({ step, length: 1, accent: ch === 'X' });
    else if (ch === '-' && hits.length > 0 && hits.at(-1)!.step + hits.at(-1)!.length === step) hits.at(-1)!.length++;
  });
  return hits;
}

/** A one-bar rhythm repeated over `steps`. */
export function tile(bar: Hit[], barSteps: number, steps: number): Hit[] {
  const result: Hit[] = [];
  for (let offset = 0; offset < steps; offset += barSteps)
    for (const h of bar) if (offset + h.step < steps) result.push({ ...h, step: offset + h.step });
  return result;
}

/** `hits` spread as evenly as possible over `steps`, starting with a hit (R3, Euclidean). */
export function euclid(hits: number, steps: number): boolean[] {
  const n = Math.max(1, Math.round(steps));
  const k = Math.max(0, Math.min(n, Math.round(hits)));
  return Array.from({ length: n }, (_, i) => (i * k) % n < k);
}

/** A Euclidean spread repeated over `total` steps, each hit lasting until the next (capped). */
export function spread(hits: number, steps: number, total: number, maxLength: number): Hit[] {
  const cycle = euclid(hits, steps);
  const onsets: number[] = [];
  for (let s = 0; s < total; s++) if (cycle[s % cycle.length]) onsets.push(s);
  return withLengths(onsets, total, maxLength);
}

/**
 * Hits at `onsets`, each lasting until the next onset (or the next of `stops`, such as the other
 * lane's hits when filling its gaps), at most `maxLength` steps.
 */
export function withLengths(onsets: number[], total: number, maxLength: number, stops: number[] = []): Hit[] {
  const sorted = [...new Set(onsets)].filter((s) => s >= 0 && s < total).sort((a, b) => a - b);
  const ends = [...new Set([...sorted, ...stops])].sort((a, b) => a - b);
  return sorted.map((step) => {
    const next = ends.find((e) => e > step) ?? total + (ends[0] ?? 0);
    return { step, length: Math.max(1, Math.min(maxLength, next - step)), accent: false };
  });
}

/** How strong a step is in 4/4: the bar's downbeat, then beats, 8ths, 16ths. */
export function strength(step: number): number {
  if (step % 16 === 0) return 3;
  if (step % 4 === 0) return 2;
  if (step % 2 === 0) return 1;
  return 0;
}

/** How to build against another lane (R10). */
export type AgainstMode = 'double' | 'sparser' | 'fill' | 'answer';

export const AGAINST_MODES: { id: AgainstMode; label: string }[] = [
  { id: 'double', label: 'double' },
  { id: 'sparser', label: 'sparser' },
  { id: 'fill', label: 'fill gaps' },
  { id: 'answer', label: 'answer' },
];

/**
 * Onsets built against `reference` (another lane's onset steps within `total`). It reads the
 * reference once: there's no ongoing link (R10).
 *
 * - double: the same steps.
 * - sparser: about half of them, keeping the strongest steps.
 * - fill gaps: as many hits, on free 8ths (or 16ths when the 8ths are full).
 * - answer: a reply an 8th after each hit, or a dotted 8th when that's taken; a few dropped.
 */
export function against(reference: number[], total: number, mode: AgainstMode, rand: Random): number[] {
  const ref = [...new Set(reference)].filter((s) => s >= 0 && s < total).sort((a, b) => a - b);
  const taken = new Set(ref);
  switch (mode) {
    case 'double':
      return ref;
    case 'sparser': {
      if (ref.length <= 1) return ref;
      const keep = Math.ceil(ref.length / 2);
      const ranked = ref.map((s) => ({ s, key: strength(s) + rand() * 0.5 })).sort((a, b) => b.key - a.key);
      return ranked
        .slice(0, keep)
        .map((r) => r.s)
        .sort((a, b) => a - b);
    }
    case 'fill': {
      const eighths = range(total).filter((s) => s % 2 === 0 && !taken.has(s));
      const free = eighths.length > 0 ? eighths : range(total).filter((s) => !taken.has(s));
      const count = Math.max(1, Math.min(free.length, ref.length || Math.ceil(total / 4)));
      return sample(rand, free, count);
    }
    case 'answer': {
      if (ref.length === 0) return [];
      const replies = new Set<number>();
      for (const s of ref) {
        const options = [s + 2, s + 3].map((r) => r % total);
        const reply = options.find((r) => !taken.has(r) && !replies.has(r));
        if (reply !== undefined) replies.add(reply);
      }
      // The other lane leaves no room (16th hats, say): answer on top of it rather than not at all.
      if (replies.size === 0) for (const st of ref) if (strength(st) >= 2) replies.add((st + 2) % total);
      const list = [...replies].sort((a, b) => a - b);
      const drop = list.length > 2 ? Math.floor(rand() * Math.ceil(list.length / 3)) : 0;
      return sample(rand, list, list.length - drop);
    }
  }
}

function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}
