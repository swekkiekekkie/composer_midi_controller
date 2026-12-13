/**
 * How a note fits the harmony around it (FR-A6, 01 "note colouring").
 *
 * Three kinds, kept few on purpose so the colours stay readable:
 *
 * - **tone:** a chord tone.
 * - **colour:** not in the chord, but a tension that sits well on it: a 9th on most chords, an
 *   11th on minor chords, a ♯11 on major and dominant chords, a 13th, and the altered tones
 *   (♭9, ♯9, ♭13) on dominant chords.
 * - **clash:** rubs against the chord, like an 11th over a major third (F over C major) or a
 *   major 7th over a ♭7.
 *
 * Notes are measured against the chord you typed over them in a chords lane (the base chord,
 * P3) where there is one, and against the most likely reading elsewhere. Otherwise a held
 * melody note would always count as part of the chord it helps make, and never show as tense:
 * S7's F over a typed Em7 is a ♭9 and shows as a clash, even though the reading includes it.
 *
 * Fit is about pitch only. Whether a clash matters (a short passing note, or a long one on the
 * beat) is for the reading (harmony.ts) and for you to judge by ear.
 */

import { currentPattern, patternTicks, type Id, type Lane } from '../model/types';
import type { Tick } from '../model/time';
import { chordPitchClasses, chordTones, type Chord } from '../theory/chord';
import { formatNote, mod12, pitchClassOf, transposeSpelled } from '../theory/pitch';
import type { HarmonySpan } from './harmony';

export type Fit = 'tone' | 'colour' | 'clash';

const RANK: Record<Fit, number> = { tone: 0, colour: 1, clash: 2 };

/** The worse of two fits. */
export function worse(a: Fit, b: Fit): Fit {
  return RANK[a] >= RANK[b] ? a : b;
}

export function pitchFit(pitch: number, chord: Chord): Fit {
  const tones = chordPitchClasses(chord);
  const pc = mod12(pitch);
  if (tones.has(pc)) return 'tone';
  const root = pitchClassOf(chord.root);
  const has = (interval: number) => tones.has(mod12(root + interval));
  const majorThird = has(4);
  const minorThird = has(3);
  const flatSeven = has(10);
  const dominant = majorThird && flatSeven;

  switch (mod12(pc - root)) {
    case 2: // 9th
    case 9: // 13th (or 6th)
      return 'colour';
    case 1: // ♭9
    case 3: // ♯9, against a major third
    case 8: // ♭13
      return dominant ? 'colour' : 'clash';
    case 5: // 11th: lovely on minor and sus chords, an avoid note over a major third
      return majorThird ? 'clash' : 'colour';
    case 6: // ♯11
      return minorThird ? 'clash' : 'colour';
    case 10: // ♭7 over a triad or 6th chord: turns it into a 7th chord
      return has(11) ? 'clash' : 'colour';
    case 11: // major 7th: clashes with a ♭7
      return flatSeven ? 'clash' : 'colour';
    case 4: // major third against a minor third or a sus chord
    default: // a missing or altered fifth
      return 'clash';
  }
}

/** The span sounding at a tick within the cycle. */
export function spanAt(spans: HarmonySpan[], tick: Tick): HarmonySpan | undefined {
  return spans.find((s) => tick >= s.start && tick < s.end);
}

/**
 * The fit of every note in a lane's current pattern, against the base chord or the most likely
 * reading where it starts. A pattern shorter than the cycle plays under several spans; the worst fit counts, so
 * a clash anywhere shows. Notes with no reading under them, and drum lanes, get no fit.
 */
export function laneFits(lane: Lane, spans: HarmonySpan[], cycle: Tick): Map<Id, Fit> {
  const fits = new Map<Id, Fit>();
  if (lane.function === 'drums') return fits;
  const pattern = currentPattern(lane);
  const length = patternTicks(pattern);
  for (const note of pattern.notes) {
    if (note.start >= length) continue;
    for (let at = note.start; at < cycle; at += length) {
      const span = spanAt(spans, at);
      const chord = span?.base ?? span?.readings[0]?.chord;
      if (!chord) continue;
      const fit = pitchFit(note.pitch, chord);
      const before = fits.get(note.id);
      fits.set(note.id, before ? worse(before, fit) : fit);
    }
  }
  return fits;
}

const INTERVAL_NAMES = ['root', '♭9th', '9th', '3rd', '3rd', '11th', '♯11th', '5th', '♭13th', '13th', '7th', '7th'];

/** The note and what it is to the chord: "B", "9th". Chord tones use the chord's own spelling. */
export function describePitch(pitch: number, chord: Chord): { note: string; role: string; fit: Fit } {
  const fit = pitchFit(pitch, chord);
  const pc = mod12(pitch);
  const interval = mod12(pc - pitchClassOf(chord.root));
  const index = chord.quality.degrees.findIndex((d) => mod12(d.semitones) === interval);
  if (index >= 0) {
    const { number } = chord.quality.degrees[index]!;
    const role = interval === 0 ? 'root' : number === 2 ? '2nd' : number === 3 ? '3rd' : `${number}th`;
    return { note: formatNote(chordTones(chord)[index]!), role, fit };
  }
  if (chord.bass && pitchClassOf(chord.bass) === pc) return { note: formatNote(chord.bass), role: 'bass note', fit };
  const majorThird = chord.quality.degrees.some((d) => d.semitones === 4);
  // A 3rd the chord doesn't have: over a major chord the minor 3rd is heard as a ♯9.
  const role = interval === 3 && majorThird ? '♯9th' : interval === 11 ? 'major 7th' : interval === 4 && !majorThird ? 'major 3rd' : INTERVAL_NAMES[interval]!;
  const letters = [0, 1, 1, role === '♯9th' ? 1 : 2, 2, 3, 3, 4, 5, 5, 6, 6][interval]!;
  return { note: formatNote(transposeSpelled(chord.root, letters, interval)), role, fit };
}
