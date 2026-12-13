/** More or less colour on the chords you have (H23), one step at a time, all of them together. */

import { isDiminished, isDominant, isHalfDiminished, isMajor, isMinor, semitonesTo } from '../analysis/roles';
import { getQuality, type Chord } from '../theory/chord';
import { scaleOf, type Key } from '../theory/key';
import { mod12, pitchClassOf } from '../theory/pitch';

const RICHER: Record<string, string> = {
  min: 'm7', m7: 'm9', m9: 'm11', madd9: 'm9', m6: 'm9',
  maj: 'maj7', maj7: 'maj9', maj9: 'maj13', add9: 'maj9', '6': '69', '5': 'sus2',
  '7': '9', '9': '13', sus4: '7sus4', '7sus4': '9sus4', '9sus4': '13sus4', dim: 'dim7',
};
const PLAINER: Record<string, string> = {
  m11: 'm9', m9: 'm7', m7: 'min', madd9: 'min', m6: 'min', mMaj7: 'min', m7b5: 'dim',
  maj13: 'maj9', maj9: 'maj7', maj7: 'maj', 'maj7#11': 'maj7', add9: 'maj', '69': '6', '6': 'maj',
  '13': '9', '9': '7', '11': '9', '7b9': '7', '7#9': '7', '7#11': '7', '7': 'maj', '13sus4': '9sus4', '9sus4': '7sus4', '7sus4': 'sus4', dim7: 'dim',
};

const to = (chord: Chord, id: string | undefined): Chord => (id ? { ...chord, quality: getQuality(id) } : chord);

/**
 * One step richer, with the notes of the key where there's a choice: G in C gets its low 7th, so it
 * becomes G7 and not Gmaj7. Where the next colour would be from outside the key, it stays as it is.
 */
export function richer(chord: Chord, next: Chord | undefined, key: Key | null): Chord {
  const scale = key && new Set(scaleOf(key));
  const inKey = (semitones: number) => !scale || scale.has(mod12(pitchClassOf(chord.root) + semitones));
  // Only for chords that are in the key themselves. In a shape that's moved around, the key says nothing.
  const belongs = !!scale && inKey(0) && (inKey(7) || inKey(6)) && (isMinor(chord) ? inKey(3) : true);
  const { id } = chord.quality;
  if (id === 'maj') return to(chord, belongs && inKey(10) && !inKey(11) ? '7' : 'maj7');
  if (id === '7') {
    const toMinor = (next && semitonesTo(chord, next) === 5 && isMinor(next)) || (belongs && !inKey(2) && inKey(1));
    return to(chord, toMinor ? '7b9' : '9');
  }
  if (belongs && id === 'm7' && !inKey(2)) return chord;
  if (belongs && id === 'maj9' && !inKey(9)) return chord;
  if (belongs && id === '9' && !inKey(9)) return chord;
  return to(chord, RICHER[id]);
}
export const plainer = (chord: Chord): Chord => to(chord, PLAINER[chord.quality.id]);

/**
 * The colour of swing and older songs: a 6th where later jazz has a 7th. Minor chords only where that's
 * usual: at home in minor, and on the fourth.
 */
export function older(chord: Chord, next: Chord | undefined, key: Key | null): Chord {
  const from = key && mod12(pitchClassOf(chord.root) - pitchClassOf(key.tonic));
  if (isDominant(chord) || from === 7 || (next && chord.quality.id === 'maj' && semitonesTo(chord, next) === 5 && from !== 0)) return chord;
  if (isMinor(chord)) return to(chord, ['min', 'm7', 'm9'].includes(chord.quality.id) && ((key?.mode === 'minor' && from === 0) || from === 5) ? 'm6' : undefined);
  return to(chord, isMajor(chord) && chord.quality.id !== '69' ? '6' : undefined);
}

/** Nothing decided: no 3rd, so neither minor nor major. */
export const open = (chord: Chord): Chord => (isDiminished(chord) || isHalfDiminished(chord) ? chord : to(chord, isDominant(chord) ? '7sus4' : isMinor(chord) || isMajor(chord) ? 'sus2' : undefined));
