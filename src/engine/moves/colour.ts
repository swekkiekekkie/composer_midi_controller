/** More or less colour on the chords you have (H23), one step at a time, all of them together. */

import { isDominant, isMajor, isMinor, semitonesTo } from '../analysis/roles';
import { getQuality, type Chord } from '../theory/chord';
import type { Key } from '../theory/key';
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

/** One step richer. A plain major chord that leads home gets the 7th that pulls, not the soft one. */
export function richer(chord: Chord, next: Chord | undefined, key: Key | null): Chord {
  const leads = chord.quality.id === 'maj' && ((next && semitonesTo(chord, next) === 5 && key && pitchClassOf(next.root) === pitchClassOf(key.tonic)) || (key && mod12(pitchClassOf(chord.root) - pitchClassOf(key.tonic)) === 7));
  return to(chord, leads ? '7' : RICHER[chord.quality.id]);
}
export const plainer = (chord: Chord): Chord => to(chord, PLAINER[chord.quality.id]);

/** The colour of swing and older songs: a 6th where later jazz has a major 7th. */
export const older = (chord: Chord): Chord => (isDominant(chord) ? chord : to(chord, isMinor(chord) && ['min', 'm7', 'm9'].includes(chord.quality.id) ? 'm6' : isMajor(chord) ? '6' : undefined));

/** Nothing decided: no 3rd, so neither minor nor major. */
export const open = (chord: Chord): Chord => to(chord, isDominant(chord) ? '7sus4' : 'sus2');
