/**
 * Chord identity: root, quality and an optional bass note (P5).
 *
 * The voicing (which actual notes are played) is separate and lives in engine/voicing.
 * A chord here is what a symbol like "Am9" or "C/G" says, nothing more.
 */

import {
  formatNote,
  normaliseAccidentals,
  parseNoteName,
  pitchClassOf,
  transposeSpelled,
  mod12,
  type PitchClass,
  type SpelledNote,
} from './pitch';

/** A chord tone as a degree above the root, like "3", "b7" or "#11". */
export interface Degree {
  /** 1–13. */
  number: number;
  /** Semitones above the root. */
  semitones: number;
  label: string;
}

const BASE_SEMITONES: Record<number, number> = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 9: 14, 11: 17, 13: 21 };

export function parseDegree(label: string): Degree {
  const match = /^(bb|b|#)?(\d+)$/.exec(label);
  if (!match) throw new Error(`Bad degree: ${label}`);
  const number = Number(match[2]);
  const base = BASE_SEMITONES[number];
  if (base === undefined) throw new Error(`Bad degree number: ${label}`);
  const shift = match[1] === 'b' ? -1 : match[1] === 'bb' ? -2 : match[1] === '#' ? 1 : 0;
  return { number, semitones: base + shift, label };
}

export interface ChordQuality {
  id: string;
  /** Symbol suffixes accepted when parsing. The first one is used when formatting. */
  suffixes: string[];
  degrees: Degree[];
  /** Suffix used after a Roman numeral, like "maj7" in Imaj7 or "9" in i9. */
  numeralSuffix: string;
  /** How the numeral's case is chosen: minor-type chords are lowercase. */
  numeralCase: 'upper' | 'lower';
  /** Extra marker after a lowercase or uppercase numeral, like ° or ø or +. */
  numeralMarker?: string;
}

function quality(
  id: string,
  suffixes: string[],
  degreeLabels: string,
  numeralCase: 'upper' | 'lower',
  numeralSuffix: string,
  numeralMarker?: string,
): ChordQuality {
  return {
    id,
    suffixes,
    degrees: degreeLabels.split(' ').map(parseDegree),
    numeralSuffix,
    numeralCase,
    numeralMarker,
  };
}

/**
 * The qualities the app knows. Order matters only for display; parsing tries longer
 * suffixes first so "m7b5" isn't read as "m7" followed by junk.
 */
export const QUALITIES: ChordQuality[] = [
  quality('maj', ['', 'maj', 'M'], '1 3 5', 'upper', ''),
  quality('min', ['m', 'min', '-'], '1 b3 5', 'lower', ''),
  quality('dim', ['dim', '°', 'o'], '1 b3 b5', 'lower', '', '°'),
  quality('aug', ['aug', '+'], '1 3 #5', 'upper', '', '+'),
  quality('sus2', ['sus2'], '1 2 5', 'upper', 'sus2'),
  quality('sus4', ['sus4', 'sus'], '1 4 5', 'upper', 'sus4'),
  // An open fifth: no third, so neither major nor minor. Common as a stab or a bass layer.
  quality('5', ['5'], '1 5', 'upper', '5'),
  quality('6', ['6'], '1 3 5 6', 'upper', '6'),
  quality('m6', ['m6', 'min6', '-6'], '1 b3 5 6', 'lower', '6'),
  quality('69', ['6/9', '69'], '1 3 5 6 9', 'upper', '6/9'),
  quality('maj7', ['maj7', 'M7', 'Δ7', 'Δ', 'ma7'], '1 3 5 7', 'upper', 'maj7'),
  quality('7', ['7'], '1 3 5 b7', 'upper', '7'),
  quality('m7', ['m7', 'min7', '-7'], '1 b3 5 b7', 'lower', '7'),
  quality('m7b5', ['m7b5', 'ø', 'ø7', '-7b5', 'min7b5'], '1 b3 b5 b7', 'lower', '7', 'ø'),
  quality('dim7', ['dim7', '°7', 'o7'], '1 b3 b5 bb7', 'lower', '7', '°'),
  quality('mMaj7', ['mMaj7', 'm(maj7)', 'mM7', '-Δ7'], '1 b3 5 7', 'lower', 'maj7'),
  quality('7sus4', ['7sus4', '7sus'], '1 4 5 b7', 'upper', '7sus4'),
  // F over G, and B♭maj7 over C: the sus dominants of soul and gospel.
  quality('9sus4', ['9sus4', '9sus'], '1 4 5 b7 9', 'upper', '9sus4'),
  quality('13sus4', ['13sus4', '13sus'], '1 4 5 b7 9 13', 'upper', '13sus4'),
  quality('add9', ['add9'], '1 3 5 9', 'upper', 'add9'),
  quality('madd9', ['madd9', 'm(add9)'], '1 b3 5 9', 'lower', 'add9'),
  quality('maj9', ['maj9', 'M9', 'Δ9'], '1 3 5 7 9', 'upper', 'maj9'),
  quality('9', ['9'], '1 3 5 b7 9', 'upper', '9'),
  quality('m9', ['m9', 'min9', '-9'], '1 b3 5 b7 9', 'lower', '9'),
  quality('7b9', ['7b9'], '1 3 5 b7 b9', 'upper', '7♭9'),
  quality('7#9', ['7#9'], '1 3 5 b7 #9', 'upper', '7♯9'),
  quality('7#11', ['7#11'], '1 3 5 b7 #11', 'upper', '7♯11'),
  quality('maj7#11', ['maj7#11', 'Δ7#11'], '1 3 5 7 #11', 'upper', 'maj7♯11'),
  quality('11', ['11'], '1 3 5 b7 9 11', 'upper', '11'),
  quality('m11', ['m11', 'min11', '-11'], '1 b3 5 b7 9 11', 'lower', '11'),
  quality('13', ['13'], '1 3 5 b7 9 13', 'upper', '13'),
  quality('maj13', ['maj13', 'M13', 'Δ13'], '1 3 5 7 9 13', 'upper', 'maj13'),
];

const QUALITY_BY_ID = new Map(QUALITIES.map((q) => [q.id, q]));

export function getQuality(id: string): ChordQuality {
  const q = QUALITY_BY_ID.get(id);
  if (!q) throw new Error(`Unknown chord quality: ${id}`);
  return q;
}

/** Every accepted suffix, longest first, for parsing. */
const SUFFIX_TABLE: { suffix: string; quality: ChordQuality }[] = QUALITIES.flatMap((q) =>
  q.suffixes.map((suffix) => ({ suffix: normaliseAccidentals(suffix), quality: q })),
).sort((a, b) => b.suffix.length - a.suffix.length);

export interface Chord {
  root: SpelledNote;
  quality: ChordQuality;
  /** A bass note other than the root, as in C/G. */
  bass?: SpelledNote;
}

/** Parse a chord symbol like "Am9", "D♭7", "Em7♭5", "C6/9" or "C/G". Returns null if it can't. */
export function parseChordSymbol(symbol: string): Chord | null {
  const text = normaliseAccidentals(symbol.trim());
  const rootParse = parseNoteName(text);
  if (!rootParse) return null;
  let rest = text.slice(rootParse.length);

  // Split off a slash bass, taking care that "6/9" is a quality and not a bass.
  let bass: SpelledNote | undefined;
  const slash = rest.lastIndexOf('/');
  if (slash !== -1) {
    const bassParse = parseNoteName(rest.slice(slash + 1));
    if (bassParse && bassParse.length === rest.length - slash - 1) {
      bass = bassParse.note;
      rest = rest.slice(0, slash);
    }
  }

  const match = SUFFIX_TABLE.find((entry) => entry.suffix === rest);
  if (!match) return null;
  const chord: Chord = { root: rootParse.note, quality: match.quality };
  if (bass && pitchClassOf(bass) !== pitchClassOf(rootParse.note)) chord.bass = bass;
  return chord;
}

export function formatChord(chord: Chord): string {
  const suffix = chord.quality.suffixes[0]!.replace(/b(?=\d)/g, '♭').replace(/#/g, '♯');
  const bass = chord.bass ? `/${formatNote(chord.bass)}` : '';
  return formatNote(chord.root) + suffix + bass;
}

/** The chord's tones, spelled from the root, in degree order. The bass note isn't included. */
export function chordTones(chord: Chord): SpelledNote[] {
  return chord.quality.degrees.map((d) => transposeSpelled(chord.root, (d.number - 1) % 7, d.semitones));
}

export function chordPitchClasses(chord: Chord): Set<PitchClass> {
  const set = new Set(chord.quality.degrees.map((d) => mod12(pitchClassOf(chord.root) + d.semitones)));
  if (chord.bass) set.add(pitchClassOf(chord.bass));
  return set;
}
