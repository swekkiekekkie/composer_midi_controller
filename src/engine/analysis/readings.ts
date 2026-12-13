/**
 * Chord readings: which chords a set of sounding notes could be (P3, P5, A1).
 *
 * This is the first building block of effective harmony. Given the notes sounding in a span,
 * across all lanes, it lists candidate chords, most likely first. Ambiguity is normal (S1:
 * C E G B is Cmaj7 alone, but Am9 over an A bass), so it always returns several readings
 * and leaves the choice visible.
 *
 * Scoring is a set of plain penalties, kept simple on purpose so each one can be explained
 * and tested.
 */

import { QUALITIES, type Chord, type ChordQuality } from '../theory/chord';
import { defaultSpelling, mod12, pitchClassOf, type PitchClass } from '../theory/pitch';

export interface Reading {
  chord: Chord;
  /** Lower is more likely. */
  penalty: number;
  /** Chord tones that aren't sounding. */
  missing: string[];
  rootless: boolean;
}

export interface ReadingInput {
  /** Every sounding pitch class. */
  pitchClasses: Iterable<PitchClass>;
  /** The lowest sounding note's pitch class, from whichever lane plays it. */
  bass: PitchClass;
}

/** Penalties. Exported so tests and explanations can refer to them by name. */
export const PENALTY = {
  /** The root isn't sounding at all, as in a rootless voicing. */
  rootMissing: 3,
  /** The bass is a chord tone but not the root (an inversion or slash chord). */
  bassNotRoot: 1.5,
  /** A missing perfect fifth: very common, so cheap. */
  fifthMissing: 0.4,
  /** A missing third or seventh: these define the chord, so expensive. */
  definingToneMissing: 2,
  /** Any other missing tone. */
  otherToneMissing: 1.2,
  /** Per chord tone beyond three, so simpler names win ties. */
  perExtraTone: 0.3,
} as const;

function missingPenalty(label: string): number {
  if (label === '5') return PENALTY.fifthMissing;
  if (/^(b|#)?(3|7)$/.test(label) || label === 'bb7') return PENALTY.definingToneMissing;
  return PENALTY.otherToneMissing;
}

function scoreCandidate(root: PitchClass, quality: ChordQuality, sounding: Set<PitchClass>, bass: PitchClass): Reading | null {
  const tonePcs = quality.degrees.map((d) => mod12(root + d.semitones));
  const toneSet = new Set(tonePcs);

  // Every sounding note must belong to the chord. Notes outside it are handled later by
  // deciding which notes are structural (P3, "which notes count?").
  for (const pc of sounding) if (!toneSet.has(pc)) return null;

  let penalty = PENALTY.perExtraTone * Math.max(0, quality.degrees.length - 3);
  const missing: string[] = [];
  const rootless = !sounding.has(root);
  if (rootless) penalty += PENALTY.rootMissing;

  quality.degrees.forEach((degree, i) => {
    if (degree.label === '1') return;
    if (!sounding.has(tonePcs[i]!)) {
      missing.push(degree.label);
      penalty += missingPenalty(degree.label);
    }
  });

  // Never accept a reading that leaves more missing than sounding: it's no longer a reading.
  if (missing.length + (rootless ? 1 : 0) >= sounding.size) return null;

  const chord: Chord = { root: defaultSpelling(root), quality };
  if (bass !== root) {
    penalty += PENALTY.bassNotRoot;
    chord.bass = defaultSpelling(bass);
  }
  return { chord, penalty, missing, rootless };
}

/**
 * A chord on the same root that holds every sounding note and leaves out less: with D♭ F A♭ C♭
 * sounding, D♭7 makes D♭9 pointless, since nobody plays the 9th.
 */
function explainsBetter(simple: Reading, other: Reading): boolean {
  return (
    pitchClassOf(simple.chord.root) === pitchClassOf(other.chord.root) &&
    simple.missing.length < other.missing.length &&
    simple.missing.every((label) => other.missing.includes(label))
  );
}

/** All plausible readings, most likely first. */
export function readChord(input: ReadingInput, limit = 5): Reading[] {
  const sounding = new Set([...input.pitchClasses].map(mod12));
  sounding.add(mod12(input.bass));
  if (sounding.size < 2) return [];

  const readings: Reading[] = [];
  for (let root = 0; root < 12; root++) {
    for (const quality of QUALITIES) {
      const reading = scoreCandidate(root, quality, sounding, mod12(input.bass));
      if (reading) readings.push(reading);
    }
  }
  const simplest = readings.filter((r) => !readings.some((other) => other !== r && explainsBetter(other, r)));
  simplest.sort((a, b) => a.penalty - b.penalty || a.chord.quality.degrees.length - b.chord.quality.degrees.length);
  return simplest.slice(0, limit);
}
