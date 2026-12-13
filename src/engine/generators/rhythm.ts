/**
 * Rhythms as steps (16ths): parsing step strings, Euclidean spreads (R3), and building a rhythm
 * against another lane's hits (R10). Everything here is deterministic: the same situation gives
 * the same rhythm, so options can be browsed and found again (R3 in the redesign).
 *
 * A rhythm is a list of hits. Pitches come from the lane's own notes or the chords (P2: a rhythm
 * says when), except in a bass line, where each hit names a chord tone.
 */

/** Which tone of the chord a bass hit plays. */
export type BassTone = 'root' | 'octave' | 'third' | 'fifth' | 'sixth' | 'seventh';

export interface Hit {
  step: number;
  /** In steps, at least 1. */
  length: number;
  level: 'ghost' | 'normal' | 'accent';
  /** Bass lines only. */
  tone?: BassTone;
  /** Just ahead of a chord change, and already on the chord that's coming. */
  early?: true;
}

const TONES: Record<string, BassTone> = { R: 'root', O: 'octave', '3': 'third', '5': 'fifth', '6': 'sixth', '7': 'seventh' };

/**
 * Parse a step string, one character per 16th:
 *
 * - `x` a hit, `X` an accented hit, `g` a ghost hit (quiet)
 * - `R` `O` `3` `5` `6` `7`: a bass hit on the chord's root, the octave above, 3rd, 5th, 6th, 7th
 * - `n`, `r`, `o`: an early `x`, `R`, `O`, already on the next chord when a change is coming
 * - `-` holds the previous hit one more step, `.` a rest
 */
export function parseSteps(text: string): Hit[] {
  const hits: Hit[] = [];
  [...text].forEach((ch, step) => {
    const last = hits.at(-1);
    if (ch === 'x') hits.push({ step, length: 1, level: 'normal' });
    else if (ch === 'X') hits.push({ step, length: 1, level: 'accent' });
    else if (ch === 'g') hits.push({ step, length: 1, level: 'ghost' });
    else if (ch === 'n') hits.push({ step, length: 1, level: 'normal', early: true });
    else if (ch === 'r' || ch === 'o') hits.push({ step, length: 1, level: 'normal', tone: TONES[ch.toUpperCase()]!, early: true });
    else if (TONES[ch]) hits.push({ step, length: 1, level: 'normal', tone: TONES[ch]! });
    else if (ch === '-' && last && last.step + last.length === step) last.length++;
  });
  return hits;
}

/** Bars as one list of hits, and how long they are. A hold may carry over a bar line. */
export function hitsOf(bars: string[]): { hits: Hit[]; phrase: number } {
  return { hits: parseSteps(bars.map((b) => b.padEnd(16, '.')).join('')), phrase: bars.length * 16 };
}

/** A rhythm of `phrase` steps repeated over `total`. */
export function tile(hits: Hit[], phrase: number, total: number): Hit[] {
  const result: Hit[] = [];
  for (let offset = 0; offset < total; offset += phrase)
    for (const h of hits) if (offset + h.step < total) result.push({ ...h, step: offset + h.step });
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
    return { step, length: Math.max(1, Math.min(maxLength, next - step)), level: 'normal' };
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
export type AgainstMode = 'double' | 'fill' | 'answer';

/**
 * Onsets built against `reference` (another lane's onset steps within `total`). It reads the
 * reference once: there's no ongoing link (R10).
 *
 * - **double:** the same steps.
 * - **fill:** one hit in each gap of two steps or more, in the middle of it, on an 8th if it can.
 * - **answer:** a reply an 8th after each hit, or a dotted 8th when that's taken.
 */
export function against(reference: number[], total: number, mode: AgainstMode): number[] {
  const ref = [...new Set(reference)].filter((s) => s >= 0 && s < total).sort((a, b) => a - b);
  const taken = new Set(ref);
  if (ref.length === 0) return [];
  if (mode === 'double') return ref;
  const result = new Set<number>();
  if (mode === 'answer') {
    for (const s of ref) {
      const reply = [s + 2, s + 3].map((r) => r % total).find((r) => !taken.has(r));
      if (reply !== undefined) result.add(reply);
    }
  } else {
    ref.forEach((from, i) => {
      const to = i + 1 < ref.length ? ref[i + 1]! : total + ref[0]!;
      if (to - from < 2) return;
      const middle = (from + to) / 2;
      const free = Array.from({ length: to - from - 1 }, (_, k) => from + 1 + k);
      free.sort((a, b) => a % 2 - (b % 2) || Math.abs(a - middle) - Math.abs(b - middle) || a - b);
      result.add(free[0]! % total);
    });
  }
  return [...result].sort((a, b) => a - b);
}

/** A close variation of a rhythm: one hit changed, with a description in plain words. */
export interface Varied {
  hits: Hit[];
  hint: string;
}

/**
 * Close variations of a rhythm of `phrase` steps ("More like this", R3 in the redesign): one hit
 * moved a 16th, added or left out. Always in the same order, changes near the end of the phrase
 * first, because that's where a loop usually varies. The first hit of the phrase stays.
 */
export function variations(hits: Hit[], phrase: number): Varied[] {
  const at = new Set(hits.map((h) => h.step));
  const bars = phrase / 16;
  const where = (step: number) => {
    const beat = `beat ${Math.floor((step % 16) / 4) + 1}`;
    return bars > 1 ? `${beat} of bar ${Math.floor(step / 16) + 1}` : beat;
  };
  const early: Varied[] = [];
  const fewer: Varied[] = [];
  const more: Varied[] = [];
  const late: Varied[] = [];
  const ordered = [...hits].sort((a, b) => a.step - b.step);
  for (const h of [...ordered].reverse()) {
    if (h.step === 0) continue;
    const swap = (next: Hit[]) => fitLengths([...ordered.filter((o) => o !== h), ...next], phrase);
    if (!at.has(h.step - 1) && h.step - 1 > 0) early.push({ hits: swap([{ ...h, step: h.step - 1 }]), hint: `the hit on ${where(h.step)} comes a 16th earlier` });
    if (ordered.length > 2) fewer.push({ hits: swap([]), hint: `without the hit on ${where(h.step)}` });
    if (!at.has(h.step + 1) && h.step + 1 < phrase) late.push({ hits: swap([{ ...h, step: h.step + 1 }]), hint: `the hit on ${where(h.step)} comes a 16th later` });
    const extra = h.step + 3 < phrase && !at.has(h.step + 3) && !at.has(h.step + 2) ? h.step + 3 : h.step - 3;
    if (extra > 0 && !at.has(extra)) more.push({ hits: fitLengths([...ordered, { ...h, step: extra, length: Math.min(h.length, 2), level: 'normal' }], phrase), hint: `one more hit on ${where(extra)}` });
  }
  const result: Varied[] = [];
  const seen = new Set<string>([key(ordered)]);
  for (let i = 0; i < ordered.length; i++)
    for (const list of [early, more, fewer, late]) {
      const v = list[i];
      if (v && !seen.has(key(v.hits))) {
        seen.add(key(v.hits));
        result.push(v);
      }
    }
  return result;
}

const key = (hits: Hit[]) => hits.map((h) => h.step).sort((a, b) => a - b).join();

/** Sorted, with no hit ringing into the next one. */
function fitLengths(hits: Hit[], phrase: number): Hit[] {
  const sorted = [...hits].sort((a, b) => a.step - b.step);
  return sorted.map((h, i) => ({ ...h, length: Math.max(1, Math.min(h.length, (sorted[i + 1]?.step ?? phrase) - h.step)) }));
}
