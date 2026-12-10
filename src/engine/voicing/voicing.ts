/**
 * Voicing: turning a chord into actual notes (P5).
 *
 * Three steps:
 * 1. Choose which chord tones to keep, so the note count matches the texture (H8). The 3rd and
 *    7th define a chord and go last; the plain 5th goes first. In a rootless texture the root
 *    goes even before the 5th, because the bass is expected to play it (S1).
 * 2. List close-position arrangements of those tones within the texture's range.
 * 3. Pick the one that moves least from the previous chord's voicing, or without a previous
 *    voicing, the one centred in the range.
 *
 * A slash chord's bass note is added below the rest.
 *
 * `voiceUnderTop` is the other way in, for re-voicing notes that are already there (D35): a
 * given number of notes, built down in close position from a chosen top note.
 */

import type { Texture } from '../lenses/lenses';
import { chordTones, type Chord, type Degree } from '../theory/chord';
import { midiOf, mod12, pitchClassOf, type Midi, type PitchClass } from '../theory/pitch';

/** Higher keeps longer. */
function keepPriority(degree: Degree, rootless: boolean): number {
  if (degree.label === '1') return rootless ? 0 : 5;
  if (degree.label === '5') return 1;
  if (degree.number === 3 || degree.number === 2 || degree.number === 4) return 4; // 3rd, or sus tone
  if (degree.number === 7 || degree.number === 6) return 3;
  return 2; // extensions and altered 5ths
}

/** The pitch classes to voice, in no particular order. */
export function selectTones(chord: Chord, texture: Texture): PitchClass[] {
  const tones = chordTones(chord);
  const ranked = chord.quality.degrees
    .map((degree, i) => ({ degree, pc: pitchClassOf(tones[i]!), i }))
    .sort((a, b) => keepPriority(b.degree, texture.rootless) - keepPriority(a.degree, texture.rootless) || a.i - b.i);
  return ranked.slice(0, Math.max(1, texture.noteCount)).map((t) => t.pc);
}

/** Every close-position stack of `pcs`, with its lowest note anywhere from low−12 to high. */
function closeStacks(pcs: PitchClass[], low: Midi, high: Midi): Midi[][] {
  const sorted = [...new Set(pcs)].sort((a, b) => a - b);
  const stacks: Midi[][] = [];
  for (let rotation = 0; rotation < sorted.length; rotation++) {
    const order = [...sorted.slice(rotation), ...sorted.slice(0, rotation)];
    for (let first = low - 12; first <= high; first++) {
      if (mod12(first) !== order[0]) continue;
      const stack = [first];
      for (const pc of order.slice(1)) {
        let next = stack[stack.length - 1]! + 1;
        while (mod12(next) !== pc) next++;
        stack.push(next);
      }
      stacks.push(stack);
    }
  }
  return stacks;
}

function rangeCost(stack: Midi[], low: Midi, high: Midi): number {
  return stack.reduce((sum, m) => sum + Math.max(0, low - m) + Math.max(0, m - high), 0);
}

function centroid(notes: Midi[]): number {
  return notes.reduce((a, b) => a + b, 0) / notes.length;
}

/** How far the voices move. Voice-by-voice when the counts match, otherwise by centre. */
export function movement(from: Midi[], to: Midi[]): number {
  if (from.length === 0) return 0;
  if (from.length === to.length) {
    const a = [...from].sort((x, y) => x - y);
    const b = [...to].sort((x, y) => x - y);
    return a.reduce((sum, m, i) => sum + Math.abs(m - b[i]!), 0);
  }
  return Math.abs(centroid(from) - centroid(to)) * to.length;
}

export interface VoicingOptions {
  texture: Texture;
  /** The previous chord's upper notes, for smooth voice leading. */
  previous?: Midi[];
}

/** Notes for `chord`, lowest first. */
export function voiceChord(chord: Chord, { texture, previous }: VoicingOptions): Midi[] {
  const pcs = selectTones(chord, texture);
  const stacks = closeStacks(pcs, texture.low, texture.high);
  const centre = (texture.low + texture.high) / 2;
  const prev = previous?.length ? previous : undefined;

  let best = stacks[0]!;
  let bestCost = Infinity;
  for (const stack of stacks) {
    const leading = prev ? movement(prev, stack) : Math.abs(centroid(stack) - centre) * stack.length;
    const cost = rangeCost(stack, texture.low, texture.high) * 10 + leading;
    if (cost < bestCost) {
      best = stack;
      bestCost = cost;
    }
  }

  if (chord.bass) {
    // The bass note goes below the voicing, in the octave just under it.
    let bass = midiOf({ letter: chord.bass.letter, accidental: 0 }, 2) + chord.bass.accidental;
    while (bass + 12 < best[0]!) bass += 12;
    while (bass >= best[0]!) bass -= 12;
    return [bass, ...best];
  }
  return best;
}

/**
 * The pitch classes for `count` notes of `chord`, most important first (the order selectTones
 * keeps them in). With more notes than chord tones, the most important tones are doubled.
 */
export function tonesForCount(chord: Chord, count: number, texture: Texture): PitchClass[] {
  const all = selectTones(chord, { ...texture, noteCount: chord.quality.degrees.length });
  const pcs = all.slice(0, Math.min(count, all.length));
  for (let i = 0; pcs.length < count; i++) pcs.push(all[i % all.length]!);
  return pcs;
}

/** The pitches near `around` (within a tritone either way) whose pitch class is in `pcs`, nearest first. */
export function tonesNear(around: Midi, pcs: PitchClass[]): Midi[] {
  const set = new Set(pcs);
  const found: Midi[] = [];
  for (let d = 0; d <= 6; d++) {
    if (set.has(mod12(around - d))) found.push(around - d);
    if (d > 0 && set.has(mod12(around + d))) found.push(around + d);
  }
  return found;
}

/**
 * `count` notes of `chord`, lowest first, with `top` as the highest. The others are stacked
 * downward in close position: each the nearest remaining chord tone below the last. A slash
 * chord's bass takes the lowest note when there are at least two.
 */
export function voiceUnderTop(chord: Chord, count: number, top: Midi, texture: Texture): Midi[] {
  const withBass = chord.bass !== undefined && count >= 2;
  const upper = withBass ? count - 1 : count;
  const remaining = tonesForCount(chord, upper, texture);
  const topIndex = remaining.indexOf(mod12(top));
  if (topIndex >= 0) remaining.splice(topIndex, 1);
  else remaining.pop(); // the top isn't among the kept tones: it replaces the least important one
  const notes = [top];
  while (remaining.length) {
    const lowest = notes[notes.length - 1]!;
    // The remaining tone that sits nearest below the current lowest note.
    let best = -1;
    let bestPitch = -Infinity;
    remaining.forEach((pc, i) => {
      let p = lowest - 1;
      while (mod12(p) !== pc) p--;
      if (p > bestPitch) {
        bestPitch = p;
        best = i;
      }
    });
    notes.push(bestPitch);
    remaining.splice(best, 1);
  }
  if (withBass) {
    let bass = notes[notes.length - 1]! - 1;
    while (mod12(bass) !== pitchClassOf(chord.bass!)) bass--;
    notes.push(bass);
  }
  return notes.reverse();
}
