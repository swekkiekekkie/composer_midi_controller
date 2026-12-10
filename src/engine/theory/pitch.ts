/**
 * Pitches and spelled note names.
 *
 * A pitch class is 0–11 (C = 0). A spelled note keeps its letter, so D♭ and C♯ stay
 * different even though they sound the same. Spelling matters for explanations
 * ("C♭ is the 7th of D♭7") and for reading chords correctly (D6: a chord is more than
 * its numeral, and more than its pitch classes).
 */

export type PitchClass = number; // 0–11
export type Midi = number; // 0–127, middle C = 60

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
export type Letter = (typeof LETTERS)[number];

/** Pitch class of each natural letter. */
const NATURAL_PC: Record<Letter, PitchClass> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export interface SpelledNote {
  letter: Letter;
  /** −2 = double flat, −1 = flat, 0 = natural, 1 = sharp, 2 = double sharp. */
  accidental: number;
}

export function mod12(n: number): PitchClass {
  return ((n % 12) + 12) % 12;
}

export function letterIndex(letter: Letter): number {
  return LETTERS.indexOf(letter);
}

export function pitchClassOf(note: SpelledNote): PitchClass {
  return mod12(NATURAL_PC[note.letter] + note.accidental);
}

/** Replace typographic accidentals with ASCII so parsing has one form to deal with. */
export function normaliseAccidentals(text: string): string {
  return text.replace(/♭/g, 'b').replace(/♯/g, '#').replace(/𝄫/g, 'bb').replace(/𝄪/g, '##');
}

/**
 * Parse a note name at the start of `text`, like "E", "Eb", "E♭", "F#" or "Bbb".
 * Returns the note and how many characters it used, or null.
 */
export function parseNoteName(text: string): { note: SpelledNote; length: number } | null {
  const s = normaliseAccidentals(text);
  const match = /^([A-G])(bb|b|##|#)?/.exec(s);
  if (!match) return null;
  const accidentalText = match[2] ?? '';
  const accidental =
    accidentalText === 'b' ? -1 : accidentalText === 'bb' ? -2 : accidentalText === '#' ? 1 : accidentalText === '##' ? 2 : 0;
  return { note: { letter: match[1] as Letter, accidental }, length: match[0].length };
}

const ACCIDENTAL_TEXT: Record<number, string> = { [-2]: '𝄫', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪' };

export function formatNote(note: SpelledNote): string {
  return note.letter + (ACCIDENTAL_TEXT[note.accidental] ?? '?');
}

/**
 * The note `steps` letters above `root` and `semitones` higher in pitch.
 * For example a major third (2 letters, 4 semitones) above D♭ is F, and a minor
 * seventh (6 letters, 10 semitones) above D♭ is C♭, not B.
 */
export function transposeSpelled(root: SpelledNote, steps: number, semitones: number): SpelledNote {
  const letter = LETTERS[(letterIndex(root.letter) + steps) % 7]!;
  const target = pitchClassOf(root) + semitones;
  let accidental = mod12(target - NATURAL_PC[letter]);
  if (accidental > 6) accidental -= 12;
  return { letter, accidental };
}

/** Default spelling for a bare pitch class, when no key says otherwise. */
const DEFAULT_SPELLING: SpelledNote[] = [
  { letter: 'C', accidental: 0 },
  { letter: 'D', accidental: -1 },
  { letter: 'D', accidental: 0 },
  { letter: 'E', accidental: -1 },
  { letter: 'E', accidental: 0 },
  { letter: 'F', accidental: 0 },
  { letter: 'F', accidental: 1 },
  { letter: 'G', accidental: 0 },
  { letter: 'A', accidental: -1 },
  { letter: 'A', accidental: 0 },
  { letter: 'B', accidental: -1 },
  { letter: 'B', accidental: 0 },
];

export function defaultSpelling(pc: PitchClass): SpelledNote {
  return DEFAULT_SPELLING[mod12(pc)]!;
}

export function midiOf(note: SpelledNote, octave: number): Midi {
  // Octave numbering where middle C (C4) = 60. Accidentals may cross octaves: B♯3 = C4.
  return 12 * (octave + 1) + NATURAL_PC[note.letter] + note.accidental;
}

export function sameSpelling(a: SpelledNote, b: SpelledNote): boolean {
  return a.letter === b.letter && a.accidental === b.accidental;
}
