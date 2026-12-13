/** Notes counted from another note, like "the ♭6 of C", spelled the way you'd want to read them. */

import { defaultSpelling, pitchClassOf, transposeSpelled, type SpelledNote } from './pitch';

/** Letters and semitones above the tonic for a degree like "b3", counted from the major scale. */
const DEGREE: Record<string, [letters: number, semitones: number]> = {
  '1': [0, 0], '#1': [0, 1], b2: [1, 1], '2': [1, 2], b3: [2, 3], '3': [2, 4], '4': [3, 5], '#4': [3, 6], b5: [4, 6], '5': [4, 7], b6: [5, 8], '6': [5, 9], b7: [6, 10], '7': [6, 11],
};

/** No double accidentals, and no C♭, F♭, E♯ or B♯ as the name of a chord. */
export function readable(note: SpelledNote): SpelledNote {
  const odd = Math.abs(note.accidental) > 1 || (note.accidental === -1 && 'CF'.includes(note.letter)) || (note.accidental === 1 && 'EB'.includes(note.letter));
  return odd ? defaultSpelling(pitchClassOf(note)) : note;
}

export function degreeOf(tonic: SpelledNote, degree: string): SpelledNote {
  const found = DEGREE[degree];
  if (!found) throw new Error(`Unknown degree ${degree}`);
  return readable(transposeSpelled(tonic, found[0], found[1]));
}
