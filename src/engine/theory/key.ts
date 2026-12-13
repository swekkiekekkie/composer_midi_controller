/**
 * Keys and Roman numerals.
 *
 * A Roman numeral is a reading of a chord in a key (P5: identity, voicing, reading). It is
 * never stored as the chord itself (D6).
 */

import type { Chord } from './chord';
import { letterIndex, mod12, pitchClassOf, type SpelledNote, type PitchClass } from './pitch';

export type Mode = 'major' | 'minor';

export interface Key {
  tonic: SpelledNote;
  mode: Mode;
}

const SCALE_SEMITONES: Record<Mode, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  // Natural minor. Raised 6th and 7th show up as ♯ or ♮ degrees in numerals.
  minor: [0, 2, 3, 5, 7, 8, 10],
};

/** The seven pitch classes of a key, natural minor for minor keys, from the tonic up. */
export function scaleOf(key: Key): PitchClass[] {
  return SCALE_SEMITONES[key.mode].map((s) => mod12(pitchClassOf(key.tonic) + s));
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

/** The chord's root as a scale degree: 0-based degree plus an accidental relative to the scale. */
export function scaleDegree(note: SpelledNote, key: Key): { degree: number; accidental: number } {
  const degree = (letterIndex(note.letter) - letterIndex(key.tonic.letter) + 7) % 7;
  const expected = mod12(pitchClassOf(key.tonic) + SCALE_SEMITONES[key.mode][degree]!);
  let accidental = mod12(pitchClassOf(note) - expected);
  if (accidental > 6) accidental -= 12;
  return { degree, accidental };
}

/**
 * The chord as a Roman numeral in `key`, like "i9", "Imaj7", "♭II7" or "iiø7".
 * Accidentals are relative to the major scale or the natural minor scale, so in A minor
 * E7 is V7 and G♯° (on the raised 7th) is ♯vii°.
 */
export function romanNumeral(chord: Chord, key: Key): string {
  const { degree, accidental } = scaleDegree(chord.root, key);
  const prefix = accidental < 0 ? '♭'.repeat(-accidental) : '♯'.repeat(accidental);
  let numeral = NUMERALS[degree]!;
  if (chord.quality.numeralCase === 'lower') numeral = numeral.toLowerCase();
  return prefix + numeral + (chord.quality.numeralMarker ?? '') + chord.quality.numeralSuffix;
}
