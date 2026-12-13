/**
 * What the chord strip says about how the chords sound (FR-A1, the redesign): a marker only where
 * something worth knowing differs from what you typed, and the chords the other lanes imply where
 * you typed nothing.
 *
 * A marker appears when the music around a typed chord gives it another root, another bass note,
 * or turns it from one kind of chord into another (minor into major, plain into dominant). Added
 * colour isn't worth a marker: a 9th in the melody over Am7 is still Am7.
 */

import { fromChordRef } from '../model/chords';
import { TICKS_PER_BEAT, type Tick } from '../model/time';
import { currentPattern, isSilent, patternTicks, type Id, type Lane, type Song } from '../model/types';
import { chordPitchClasses, chordTones, formatChord, type Chord } from '../theory/chord';
import { defaultSpelling, formatNote, mod12, pitchClassOf } from '../theory/pitch';
import type { HarmonySpan } from './harmony';

export interface StripMark {
  kind: 'differs' | 'implied';
  /** In ticks of the song cycle. */
  start: Tick;
  end: Tick;
  /** How it sounds. */
  chord: Chord;
  /** What you typed there. */
  typed: Chord | null;
  /** Other chords it could be. */
  alternatives: Chord[];
  /** One plain sentence. */
  why: string;
}

type Kind = 'major' | 'dominant' | 'minor' | 'half-diminished' | 'diminished' | 'suspended' | 'augmented' | 'open';

/** What kind of chord it is, leaving out added colour. */
export function chordKind(chord: Chord): Kind {
  const has = (number: number, semitones: number) => chord.quality.degrees.some((d) => d.number === number && d.semitones === semitones);
  const any = (number: number) => chord.quality.degrees.some((d) => d.number === number);
  if (has(3, 3)) return has(5, 6) ? (has(7, 10) ? 'half-diminished' : 'diminished') : 'minor';
  if (has(3, 4)) return has(7, 10) ? 'dominant' : has(5, 8) ? 'augmented' : 'major';
  return any(4) || any(2) ? 'suspended' : 'open';
}

/** Whether two chords differ enough to be worth a marker. */
export function differs(typed: Chord, sounds: Chord): boolean {
  if (pitchClassOf(typed.root) !== pitchClassOf(sounds.root)) return true;
  if (pitchClassOf(typed.bass ?? typed.root) !== pitchClassOf(sounds.bass ?? sounds.root)) return true;
  const a = chordKind(typed);
  const b = chordKind(sounds);
  return a !== b && a !== 'open' && b !== 'open';
}

export function stripMarks(song: Song, lane: Lane, harmony: HarmonySpan[]): StripMark[] {
  const pattern = currentPattern(lane);
  const length = patternTicks(pattern);
  const marks: StripMark[] = [];
  for (const span of harmony) {
    const top = span.readings[0]?.chord;
    if (!top) continue;
    const alternatives = span.readings.slice(1, 3).map((r) => r.chord);
    // Cut the reading where the typed chords of this lane start and end.
    for (let pass = Math.floor(span.start / length) * length; pass < span.end; pass += length) {
      const from = Math.max(span.start, pass);
      const to = Math.min(span.end, pass + length);
      const typed = pattern.chordSpans.filter((s) => pass + s.start < to && pass + Math.min(s.end, length) > from);
      let at = from;
      for (const s of [...typed].sort((a, b) => a.start - b.start)) {
        const start = Math.max(at, pass + s.start);
        if (start > at) marks.push(implied(song, lane.id, at, start, top, alternatives));
        const end = Math.min(to, pass + s.end);
        const chord = fromChordRef(s.chord);
        // The next chord coming in early isn't a disagreement.
        const next = end === pass + s.end && end - start < TICKS_PER_BEAT && pattern.chordSpans.find((n) => n.start === s.end % length);
        const early = next && span.base && formatChord(fromChordRef(next.chord)) === formatChord(span.base) && formatChord(span.base) !== formatChord(chord);
        if (differs(chord, top) && !early) marks.push({ kind: 'differs', start, end, chord: top, typed: chord, alternatives, why: whyDifferent(song, start, end, chord, top) });
        at = end;
      }
      if (at < to) marks.push(implied(song, lane.id, at, to, top, alternatives));
    }
  }
  // One marker for one chord, even when a bar line cuts it.
  return marks.reduce<StripMark[]>((merged, m) => {
    const last = merged.at(-1);
    const same = last && last.kind === m.kind && last.end === m.start && m.start % length !== 0 && formatChord(last.chord) === formatChord(m.chord) && sameTyped(last.typed, m.typed);
    if (same) last.end = m.end;
    else merged.push({ ...m });
    return merged;
  }, []);
}

const sameTyped = (a: Chord | null, b: Chord | null) => (a && formatChord(a)) === (b && formatChord(b));

function implied(song: Song, laneId: Id, start: Tick, end: Tick, chord: Chord, alternatives: Chord[]): StripMark {
  const own = new Set(soundingIn(song, start, end).filter((s) => s.lane.id === laneId).map((s) => s.lane.name));
  const others = soundingIn(song, start, end).filter((s) => s.lane.id !== laneId).map((s) => s.lane.name);
  const who = own.size > 0 ? ['the notes here', ...others] : others;
  return { kind: 'implied', start, end, chord, typed: null, alternatives, why: `You haven't typed a chord here. ${sentence(who)} add up to ${formatChord(chord)}.` };
}

/** "Bass plays D, which makes it D…": the lanes that bring the notes your chord doesn't have. */
function whyDifferent(song: Song, start: Tick, end: Tick, typed: Chord, sounds: Chord): string {
  const typedTones = chordPitchClasses(typed);
  const wanted = chordPitchClasses(sounds);
  const names = new Map([...chordTones(sounds), ...(sounds.bass ? [sounds.bass] : []), sounds.root].map((n) => [pitchClassOf(n), formatNote(n)]));
  const bassNote = pitchClassOf(sounds.bass ?? sounds.root);
  const parts: string[] = [];
  for (const { lane, pitches } of soundingIn(song, start, end)) {
    const added = [...pitches].filter((pc) => !typedTones.has(pc) && wanted.has(pc));
    // A bass on a note your chord has can still make it another chord: C E G over A.
    const turning = lane.function === 'bass' && pitches.has(bassNote) && bassNote !== pitchClassOf(typed.bass ?? typed.root) && !added.includes(bassNote) ? [bassNote] : [];
    const notes = [...turning, ...added].map((pc) => names.get(pc) ?? formatNote(defaultSpelling(pc)));
    if (notes.length) parts.push(`${lane.name} plays ${list(notes)}`);
  }
  const result = `You typed ${formatChord(typed)}. `;
  if (parts.length === 0) {
    const missing = [...typedTones].filter((pc) => !wanted.has(pc));
    const spelled = chordTones(typed).filter((n) => missing.includes(pitchClassOf(n))).map(formatNote);
    return result + (spelled.length ? `Nothing plays its ${list(spelled)}, so it sounds like ${formatChord(sounds)}.` : `Together with the other lanes it sounds like ${formatChord(sounds)}.`);
  }
  return `${result}${list(parts)}, so it sounds like ${formatChord(sounds)}.`;
}

/** The pitch classes each lane plays in [start, end) of the cycle, bass first. */
function soundingIn(song: Song, start: Tick, end: Tick): { lane: Lane; pitches: Set<number> }[] {
  const order = { bass: 0, chords: 1, lead: 2, drums: 3 };
  return song.lanes
    .filter((l) => !isSilent(l) && l.function !== 'drums')
    .sort((a, b) => order[a.function] - order[b.function])
    .flatMap((lane) => {
      const pattern = currentPattern(lane);
      const length = patternTicks(pattern);
      const pitches = new Set<number>();
      for (let pass = Math.floor(start / length) * length; pass < end; pass += length)
        for (const n of pattern.notes) {
          if (n.start >= length) continue;
          const from = pass + n.start;
          const to = Math.min(pass + length, from + n.duration);
          if (from < end && to > start) pitches.add(mod12(n.pitch));
        }
      return pitches.size ? [{ lane, pitches }] : [];
    });
}

const list = (items: string[]) => (items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const sentence = (items: string[]) => {
  const text = list(items);
  return text.charAt(0).toUpperCase() + text.slice(1);
};
