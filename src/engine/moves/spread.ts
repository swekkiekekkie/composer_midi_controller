/**
 * The same chord with its notes spread differently (P5). Each way takes one stab, lowest note first,
 * and gives it back, or null if it can't do anything with it. The chord's name stays.
 */

import type { Texture } from '../lenses/types';
import { degreeOf } from '../theory/degrees';
import { isHalfDiminished, isMajor, isMinor, semitonesTo } from '../analysis/roles';
import type { Chord } from '../theory/chord';
import { defaultSpelling, mod12, pitchClassOf, type Midi, type PitchClass } from '../theory/pitch';
import { tonesForCount, voiceChord } from '../voicing/voicing';
import type { Why } from './chords';

const LOWEST = 36;
const HIGHEST = 96;

export interface Spread {
  id: string;
  name: string;
  hint: string;
  why: Why;
  needs: string;
  change: (pitches: Midi[], chord: Chord, texture: Texture, around: { before: Midi[] | null; next: Chord | null }) => Midi[] | null;
}

const sorted = (pitches: Midi[]) => [...new Set(pitches)].sort((a, b) => a - b);
const below = (pc: PitchClass, pitch: Midi) => pitch - (mod12(pitch - pc) || 12);

/** One note more, under the top note: `note`, or else the most important one that's missing. */
export function thicker(pitches: Midi[], chord: Chord, texture: Texture, note?: PitchClass): Midi[] | null {
  const has = new Set(pitches.map(mod12));
  const wanted = note ?? tonesForCount(chord, chord.quality.degrees.length, texture).find((pc) => !has.has(pc));
  const top = pitches.at(-1)!;
  if (wanted === undefined) return pitches.includes(top - 12) ? null : sorted([...pitches, top - 12]);
  let p = below(wanted, top);
  // Not right against the top note if there's room lower.
  if (top - p === 1 && p - 12 >= LOWEST) p -= 12;
  return sorted([...pitches, p]);
}

/** `steps` above `pc`, in the octave that's nearest to where the chord was. */
function near(pitches: Midi[], pc: PitchClass, steps: number[]): Midi[] {
  const middle = (p: Midi[]) => p.reduce((a, b) => a + b, 0) / p.length;
  const options = [36, 48, 60, 72].map((c) => steps.map((s) => c + pc + s));
  return options.sort((a, b) => Math.abs(middle(a) - middle(pitches)) - Math.abs(middle(b) - middle(pitches)))[0]!;
}

/** Stacks of fourths that sound like the chord, with no note that argues with it. */
function fourths(chord: Chord, pitches: Midi[], next: Chord | null): Midi[] | null {
  const root = pitchClassOf(chord.root);
  const { id } = chord.quality;
  const most = (from: number, steps: number[]) => near(pitches, mod12(root + from), steps.slice(0, Math.max(3, Math.min(pitches.length, steps.length))));
  if (['min', 'm7', 'm9', 'm11', 'madd9'].includes(id)) return most(0, [0, 5, 10, 15]); // Dm7: D G C F
  if (['sus4', '7sus4', '9sus4', '13sus4'].includes(id)) return most(0, [0, 5, 10]);
  if (isMajor(chord)) return most(4, [0, 5, 10, 15, 20]); // C: E A D G C
  // C7: B♭ E A D. Those notes are wrong on the way to a minor chord.
  if (['7', '9', '13'].includes(id) && !(next && isMinor(next) && semitonesTo(chord, next) === 5)) return most(10, [0, 6, 11, 16]);
  return null;
}

export const SPREADS: Spread[] = [
  {
    id: 'up',
    name: 'Turn it up',
    hint: 'The lowest note jumps above the others. The rest stays.',
    needs: 'Needs chords of at least 2 notes.',
    why: { why: 'The notes keep their names, only their order changes. So it’s the same chord with another note on top, and the top note is what you hear most.', when: 'When the same chord comes back and you want it a little brighter.' },
    change: (p) => {
      let up = p[0]! + 12;
      while (up <= p.at(-1)!) up += 12;
      return p.length < 2 || up > HIGHEST ? null : [...p.slice(1), up];
    },
  },
  {
    id: 'down',
    name: 'Turn it down',
    hint: 'The highest note drops below the others. The rest stays.',
    needs: 'Needs chords of at least 2 notes.',
    why: { why: 'The same chord in another order, with another note on top and underneath.', when: 'To make room for a melody above it.', careful: 'Close notes get muddy when they’re low.' },
    change: (p) => {
      let down = p.at(-1)! - 12;
      while (down >= p[0]!) down -= 12;
      return p.length < 2 || down < LOWEST ? null : [down, ...p.slice(0, -1)];
    },
  },
  {
    id: 'open',
    name: 'Open it up',
    hint: 'The second note from the top drops an octave, so there’s air between the notes.',
    needs: 'Needs chords of at least 3 notes that are close together.',
    why: { why: 'Close notes blend into one sound. With space between them you hear each of them, and the chord sounds bigger without being louder.', when: 'For pads and slow chords. Guitarists and arrangers call it drop 2.' },
    change: (p) => (p.length < 3 || p.at(-1)! - p[0]! > 12 || p.at(-2)! - 12 < LOWEST ? null : sorted([...p.slice(0, -2), p.at(-2)! - 12, p.at(-1)!])),
  },
  {
    id: 'close',
    name: 'Close together',
    hint: 'All notes within one octave, right under the top note.',
    needs: 'Needs chords that aren’t close together yet.',
    why: { why: 'Close notes blend into one solid sound, so the chord hits like a drum.', when: 'For short stabs.', careful: 'Low and close together gets muddy.' },
    change: (p) => {
      const top = p.at(-1)!;
      return sorted(p.map((x) => (x === top ? x : mod12(x) === mod12(top) ? top - 12 : below(mod12(x), top))));
    },
  },
  {
    id: 'smooth',
    name: 'As smooth as possible',
    hint: 'Each chord stays as near to the one before it as it can.',
    needs: 'They’re already as smooth as they get, or there’s only one.',
    why: { why: 'When notes stay or move by a step, you hear one sound that changes, instead of separate chords.', when: 'For pads, electric piano and jazz.', careful: 'In house, a shape that jumps along with the chord can be exactly what you want.' },
    change: (p, chord, texture, { before }) => {
      // Not when it would take away notes, such as a root that's there twice.
      if (!before || new Set(p.map(mod12)).size < p.length) return p;
      const smooth = voiceChord(chord, { texture: { ...texture, noteCount: Math.max(1, chord.bass ? p.length - 1 : p.length), low: Math.min(...before) - 5, high: Math.max(...before) + 5, rootless: !p.some((x) => mod12(x) === pitchClassOf(chord.root)) }, previous: before });
      return smooth.length < p.length ? p : smooth;
    },
  },
  {
    id: 'more',
    name: 'One note more',
    hint: 'Adds the most useful note that’s missing.',
    needs: 'Needs chords with a note left to add.',
    why: { why: 'More notes make a fuller and softer sound. The added one comes from the chord’s own name.', when: 'When a chord sounds thin.', careful: 'More isn’t always bigger. With a busy bass and lead, three notes are often enough.' },
    change: (p, chord, texture) => thicker(p, chord, texture),
  },
  {
    id: 'fewer',
    name: 'One note fewer',
    hint: 'Leaves out the note you’d miss least.',
    needs: 'Needs chords of at least 3 notes.',
    why: { why: 'Two notes usually say which chord it is: the 3rd and the 7th. The others can be missed, certainly when a bass plays the root.', when: 'When everything gets in each other’s way.' },
    change: (p, chord) => {
      if (p.length < 3) return null;
      const double = p.slice(0, -1).find((x) => p.some((y) => y !== x && mod12(x) === mod12(y)));
      if (double !== undefined) return p.filter((x) => x !== double);
      // First the 5th, then the root, then added colours. The 3rd and 7th say which chord it is.
      const rank = (x: Midi) => {
        const degree = chord.quality.degrees.find((d) => mod12(pitchClassOf(chord.root) + d.semitones) === mod12(x));
        return !degree || degree.label === '5' ? 0 : degree.number === 1 ? 1 : degree.number > 8 ? 2 : [6, 7].includes(degree.number) ? 3 : 9;
      };
      // With four or more, the top note stays: it's what you hear as the melody.
      const free = p.length > 3 ? p.slice(0, -1) : p;
      const least = [...free].sort((a, b) => rank(a) - rank(b))[0]!;
      return rank(least) === 9 ? null : p.filter((x) => x !== least);
    },
  },
  {
    id: 'root-below',
    name: 'With the root below',
    hint: 'Adds the root as the lowest note.',
    needs: 'Needs chords without their root at the bottom.',
    why: { why: 'With its root at the bottom a chord stands firmly, also without a bass.', when: 'When there’s no bass lane.', careful: 'With a bass it doubles the same notes and can get heavy.' },
    change: (p, chord) => {
      const root = pitchClassOf(chord.bass ?? chord.root);
      if (mod12(p[0]!) === root) return null;
      const low = below(root, p[0]! - (p[0]! - 4 > LOWEST + 12 ? 4 : 0));
      return low < LOWEST ? null : [low, ...p];
    },
  },
  {
    id: 'no-root',
    name: 'Without the root',
    hint: 'Leaves the root to the bass.',
    needs: 'Needs chords of at least 3 notes with their root in them.',
    why: { why: 'The bass already plays the root. Without it the chord is lighter, and it can be heard as more than one chord.', when: 'With a bass lane. It’s what jazz pianists do, and many house chords.', careful: 'Without a bass it may sound like another chord. The strip tells you if it does.' },
    change: (p, chord) => {
      const left = p.filter((x) => mod12(x) !== pitchClassOf(chord.root));
      return left.length === p.length || left.length < 2 ? null : left;
    },
  },
  {
    id: 'fourths',
    name: 'Stacked in fourths',
    hint: 'Wider steps than usual between the notes, so it sounds open and modern.',
    needs: 'Needs a chord that’s still itself like this. Not one that pulls to a minor chord, for example.',
    why: { why: 'Most chords are stacked in thirds. In fourths it no longer sounds clearly happy or sad, and it’s easy to move around.', when: 'For modern jazz, and for stabs that shouldn’t tell too much.', careful: 'It can be hard to hear which chord it is. The bass has to say it.' },
    change: (p, chord, _, { next }) => fourths(chord, p, next),
  },
  {
    id: 'so-what',
    name: 'Fourths with a third on top',
    hint: 'Five notes: fourths, and a third on top. The chords of Miles Davis’ “So What”.',
    needs: 'Needs a minor chord with a 7th.',
    why: { why: 'The fourths make it open, and the third on top makes it sweet again.', when: 'On minor chords that stay for a while, and then moved as one shape.' },
    change: (p, chord) => {
      if (!isMinor(chord) || isHalfDiminished(chord) || !chord.quality.degrees.some((d) => d.label === 'b7')) return null;
      return near(p, pitchClassOf(chord.root), [0, 5, 10, 15, 19]);
    },
  },
  {
    id: 'double',
    name: 'Octave on top',
    hint: 'Doubles the top note an octave higher.',
    needs: 'Needs room above the chord.',
    why: { why: 'The top note is the melody of your chords. Doubled, it cuts through everything.', when: 'In piano house, and for a chorus.' },
    change: (p) => (p.at(-1)! + 12 > HIGHEST || p.includes(p.at(-1)! - 12) ? null : [...p, p.at(-1)! + 12]),
  },
  {
    id: 'octave-up',
    name: 'An octave higher',
    hint: 'Everything 12 semitones up.',
    needs: 'Needs room above the chord.',
    why: { why: 'The same music in another place, so it gets in the way of other lanes or out of it.', when: 'When chords and bass or lead sit in each other’s way.' },
    change: (p) => (p.at(-1)! + 12 > HIGHEST ? null : p.map((x) => x + 12)),
  },
  {
    id: 'octave-down',
    name: 'An octave lower',
    hint: 'Everything 12 semitones down.',
    needs: 'Needs room below the chord.',
    why: { why: 'The same music in another place: warmer, and further back.', when: 'When chords and lead sit in each other’s way.', careful: 'Close notes get muddy below the middle of a piano.' },
    change: (p) => (p[0]! - 12 < LOWEST ? null : p.map((x) => x - 12)),
  },
];

/** The root a shape stands on after moving it. */
export const movedRoot = (chord: Chord, semitones: number): Chord => {
  const names = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];
  const name = names[mod12(semitones)]!;
  const root = degreeOf(chord.root, name);
  // B♭maj7 and not A♯maj7.
  const hard = root.accidental > 0 && 'GAD'.includes(root.letter) && !(root.letter === 'G' && isMinor(chord));
  return { ...chord, root: hard ? defaultSpelling(pitchClassOf(root)) : root, ...(chord.bass ? { bass: degreeOf(chord.bass, name) } : {}) };
};
