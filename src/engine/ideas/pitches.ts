/** Which pitches an idea plays: chords under a lane, bass tones, guide tones for a lead. */

import { analyseHarmony, type HarmonySpan } from '../analysis/harmony';
import { withPattern } from '../model/notes';
import { REGISTERS } from '../model/registers';
import type { Tick } from '../model/time';
import { currentPattern, patternTicks, type Id, type Song } from '../model/types';
import { formatChord, parseChordSymbol, type Chord } from '../theory/chord';
import { formatNote, mod12, pitchClassOf, type Midi, type PitchClass } from '../theory/pitch';
import type { BassTone } from '../generators/rhythm';

/** The chord that stands in when a lane has no chords yet (S4, step 7): the key's tonic, or Cm7. */
export function placeholderChord(song: Song): Chord {
  const key = song.key;
  return parseChordSymbol(key ? `${formatNote(key.tonic)}${key.mode === 'minor' ? 'm7' : 'maj7'}` : 'Cm7')!;
}

/** The effective harmony with one lane left out, so a lane isn't built on its own old notes. */
export function harmonyWithout(song: Song, laneId: Id): HarmonySpan[] {
  return analyseHarmony({
    ...song,
    // The lane stays, so the cycle keeps its length; typed chords in it still count (P3).
    lanes: song.lanes.map((l) => (l.id === laneId ? withPattern(l, (p) => ({ ...p, notes: [] })) : l)),
  });
}

/** The chord to build on: what you typed where you typed one, else the most likely reading. */
export function chordOf(span: HarmonySpan | undefined): Chord | null {
  return span ? (span.base ?? span.readings[0]?.chord ?? null) : null;
}

export interface ChordRun {
  start: Tick;
  end: Tick;
  chord: Chord;
}

/** The chords under a lane (without it), merged where the chord stays the same. */
export function chordRuns(song: Song, laneId: Id): ChordRun[] {
  const lane = song.lanes.find((l) => l.id === laneId);
  if (!lane) return [];
  const length = patternTicks(currentPattern(lane));
  const runs: ChordRun[] = [];
  for (const span of harmonyWithout(song, laneId)) {
    const chord = chordOf(span);
    if (!chord || span.start >= length) continue;
    const end = Math.min(span.end, length);
    const last = runs.at(-1);
    if (last && last.end === span.start && formatChord(last.chord) === formatChord(chord)) last.end = end;
    else runs.push({ start: span.start, end, chord });
  }
  return runs;
}

// ——— Bass ———

const BASS_LOW = 36; // C2: roots go in C2–B2

/** The pitch class a bass plays for a chord: its slash bass, else its root. */
export function bassClass(chord: Chord): PitchClass {
  return pitchClassOf(chord.bass ?? chord.root);
}

export function bassPitch(pc: PitchClass): Midi {
  return BASS_LOW + mod12(pc - BASS_LOW);
}

/** The octave of `pc` nearest to `around`, inside the bass register. */
export function bassNear(pc: PitchClass, around: Midi): Midi {
  const { low, high } = REGISTERS.bass;
  const options = Array.from({ length: high - low + 1 }, (_, i) => low + i).filter((m) => mod12(m) === pc);
  return options.sort((a, b) => Math.abs(a - around) - Math.abs(b - around) || a - b)[0]!;
}

/**
 * A chord tone for a bass line, above the root. Where the chord has no such tone, the nearest
 * safe one: the 5th for a missing 3rd (sus and open chords) or 6th, the ♭7 for a missing 7th of a
 * minor chord, the octave for a missing 7th of a major one.
 */
export function bassTonePitch(chord: Chord, tone: BassTone): Midi {
  const base = bassPitch(bassClass(chord));
  const semitones = (...numbers: number[]) => chord.quality.degrees.find((d) => numbers.includes(d.number))?.semitones;
  const root = bassPitch(pitchClassOf(chord.root));
  const fifth = (semitones(5) ?? 7) % 12;
  const minor = semitones(3) === 3;
  switch (tone) {
    case 'root':
      return base;
    case 'octave':
      return base + 12;
    case 'third':
      return root + (semitones(3) ?? fifth);
    case 'fifth':
      return root + fifth;
    case 'sixth':
      return root + ((semitones(6, 13) ?? (minor ? fifth : 9)) % 12);
    case 'seventh':
      return root + (semitones(7) ?? (minor ? 10 : 12));
  }
}

// ——— Lead ———

/**
 * The tones that best define a chord, best first (M9): the 3rd (or the 4th or 2nd standing in
 * for it), then the 7th or 6th. A chord with none of them falls back to its root.
 */
export function guideTones(chord: Chord): PitchClass[] {
  const root = pitchClassOf(chord.root);
  const find = (...numbers: number[]) => {
    for (const number of numbers) {
      const degree = chord.quality.degrees.find((d) => d.number === number);
      if (degree) return mod12(root + degree.semitones);
    }
    return null;
  };
  const tones = [find(3, 4, 2), find(7, 6)].filter((pc): pc is PitchClass => pc !== null);
  return tones.length > 0 ? tones : [root];
}

const LEAD_CENTRE = 67; // G4

/** The octave of `pc` nearest to `previous` (or to the centre), inside the lead's register. */
export function leadPitch(pc: PitchClass, previous: Midi | null): Midi {
  const { low, high } = REGISTERS.lead;
  const target = previous ?? LEAD_CENTRE;
  const options: Midi[] = [];
  for (let m = low; m <= high; m++) if (mod12(m) === pc) options.push(m);
  options.sort((a, b) => Math.abs(a - target) - Math.abs(b - target) || Math.abs(a - LEAD_CENTRE) - Math.abs(b - LEAD_CENTRE));
  return options[0]!;
}
