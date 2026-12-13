/**
 * Moves on chords (M5, FR-M1): each is one musical intention, like "pull into the next chord", and
 * says what it does, why it works, when to use it and how it goes wrong. The numbers (H1, H2…) are
 * those in docs/05, where the sources are.
 *
 * A move looks at one chord, the one before it and the one after it, around the loop. It only says
 * which chords come where. Entering them keeps your rhythm, the number of notes and the top line (D35).
 */

import { isDiminished, isDominant, isHalfDiminished, isMajor, isMinor, semitonesTo } from '../analysis/roles';
import { formatChord, getQuality, type Chord } from '../theory/chord';
import { degreeOf } from '../theory/degrees';
import { scaleOf, type Key } from '../theory/key';
import { defaultSpelling, mod12, pitchClassOf, type SpelledNote } from '../theory/pitch';
import { TICKS_PER_BEAT, type Tick } from '../model/time';
import type { Why } from './why';

export interface Placed {
  start: Tick;
  end: Tick;
  chord: Chord;
}

export type { Why } from './why';

export interface ChordMoveOption {
  id: string;
  name: string;
  hint: string;
  chords: Placed[];
  /** When this version works for another reason than the rest of the move. */
  why?: Why;
}

export interface MoveContext {
  at: Placed;
  next: Chord;
  previous: Chord;
  key: Key | null;
  /** How rich the chords around are: 0 plain, 1 with 7ths, 2 with 9ths and more. */
  level: 0 | 1 | 2;
}

export interface ChordMove {
  id: string;
  family: 'lead' | 'swap';
  /** For the list when it can't be used, with what it needs. */
  name: string;
  needs: string;
  /** 1 familiar to 5 adventurous, for a pop listener's ear. */
  adventure: number;
  why: Why;
  options: (m: MoveContext) => ChordMoveOption[];
}

const make = (root: SpelledNote, quality: string): Chord => ({ root, quality: getQuality(quality) });
export const levelOf = (chords: Chord[]): 0 | 1 | 2 => {
  const rich = chords.map((c) => (c.quality.degrees.some((d) => d.number > 8) ? 2 : c.quality.degrees.length > 3 ? 1 : 0));
  const average = rich.reduce<number>((a, b) => a + b, 0) / Math.max(1, rich.length);
  return average < 0.5 ? 0 : average < 1.5 ? 1 : 2;
};

const minor = (root: SpelledNote, level: number) => make(root, ['min', 'm7', 'm9'][level]!);
const major = (root: SpelledNote, level: number) => make(root, ['maj', 'maj7', 'maj9'][level]!);
/** A chord that pulls. Before a minor chord, a 9th that fits minor. */
const pulling = (root: SpelledNote, level: number, to: Chord) => make(root, level < 2 ? '7' : isMinor(to) ? '7b9' : '9');

const beats = (p: Placed) => (p.end - p.start) / TICKS_PER_BEAT;
/** Keep the chord and give its last beats, at most half, to `extra`, evenly. Empty when it's too short. */
function endWith({ at }: MoveContext, extra: Chord[], most = 4): Placed[] {
  const each = Math.min(Math.floor(beats(at) / 2 / extra.length), most);
  if (each < 1) return [];
  const from = at.end - each * extra.length * TICKS_PER_BEAT;
  return [{ ...at, end: from }, ...extra.map((chord, i) => ({ chord, start: from + i * each * TICKS_PER_BEAT, end: from + (i + 1) * each * TICKS_PER_BEAT }))];
}
const instead = ({ at }: MoveContext, chord: Chord): Placed[] => [{ ...at, chord }];
const split = ({ at }: MoveContext, chords: Chord[]): Placed[] => {
  const each = Math.floor(beats(at) / chords.length);
  if (each < 1) return [];
  return chords.map((chord, i) => ({ chord, start: at.start + i * each * TICKS_PER_BEAT, end: i === chords.length - 1 ? at.end : at.start + (i + 1) * each * TICKS_PER_BEAT }));
};
const names = (chords: Chord[]) => chords.map(formatChord).join(' ');
const option = (id: string, words: string, hint: string, added: Chord[], chords: Placed[]): ChordMoveOption[] => (chords.length ? [{ id, name: `${words}: ${names(added)}`, hint, chords }] : []);
const same = (a: Chord, b: Chord) => pitchClassOf(a.root) === pitchClassOf(b.root) && a.quality.id === b.quality.id;
/** A chord that leads a fifth down: one with the ♭7, or a plain major one that isn't home itself. */
const leads = (from: Chord, to: Chord, key: Key | null) => semitonesTo(from, to) === 5 && (isDominant(from) || (from.quality.id === 'maj' && !(key?.mode === 'major' && pitchClassOf(key.tonic) === pitchClassOf(from.root))));
/** A major chord as rich as the others, with the 7th and 9th of the key. Outside a key, the soft 7th. */
const majorIn = (root: SpelledNote, level: number, key: Key | null) => {
  const scale = key && new Set(scaleOf(key));
  const low = scale && !scale.has(mod12(pitchClassOf(root) + 11)) && scale.has(mod12(pitchClassOf(root) + 10)) && scale.has(mod12(pitchClassOf(root) + 4));
  return make(root, (low ? ['maj', '7', '9'] : ['maj', 'maj7', 'maj9'])[level]!);
};
/** The same for a minor chord: no 9th from outside the key. */
const minorIn = (root: SpelledNote, level: number, key: Key | null) => {
  const scale = key && new Set(scaleOf(key));
  const odd = scale && scale.has(mod12(pitchClassOf(root) + 3)) && scale.has(pitchClassOf(root)) && !scale.has(mod12(pitchClassOf(root) + 2));
  return minor(root, odd ? Math.min(1, level) : level);
};
/** B♭maj7 and not A♯maj7. */
const easy = (chord: Chord): Chord => (chord.root.accidental > 0 && ('GAD'.includes(chord.root.letter) && !(chord.root.letter === 'G' && isMinor(chord))) ? { ...chord, root: defaultSpelling(pitchClassOf(chord.root)) } : chord);
const fromKey = (chord: Chord, key: Key | null) => (key ? mod12(pitchClassOf(chord.root) - pitchClassOf(key.tonic)) : null);

const SOFT_WHY: Why = {
  why: 'It doesn’t have the two notes that pull. It’s a soft chord right above home, and nearly everything in it sinks down into it.',
  when: 'For an ending that lands like a feather. Jazz uses it at the very end of a song.',
  careful: 'It’s outside the key. Listen to your melody over it.',
};

export const CHORD_MOVES: ChordMove[] = [
  // ——— Lead into the next chord ———
  {
    id: 'pull', // H2
    family: 'lead',
    name: 'Pull',
    needs: 'Needs a chord of at least 2 beats that doesn’t do this already.',
    adventure: 2,
    why: {
      why: 'A chord with a major 3rd and a low 7th wants to fall a fifth. Put one a fifth above the next chord, and for a moment that chord sounds like home.',
      when: 'When a change feels flat and you want it to arrive.',
      careful: 'It usually brings a note from outside the key. Check that your melody doesn’t hold the old one against it.',
    },
    options: (m) => {
      const v = pulling(degreeOf(m.next.root, '5'), m.level, m.next);
      return same(v, m.at.chord) ? [] : option('pull', 'Pull', `${formatChord(v)} at the end pulls into ${formatChord(m.next)}.`, [v], endWith(m, [v]));
    },
  },
  {
    id: 'two-five', // H3
    family: 'lead',
    name: 'Two steps',
    needs: 'Needs a chord of at least 4 beats.',
    adventure: 2,
    why: {
      why: 'Away, tension, home: the bass falls a fifth twice. Inside it, notes stay or fall by one small step, so it sounds smooth however fast it goes.',
      when: 'For a jazzy way in. It’s the most used move in jazz.',
      careful: 'In house a chain of these can sound like a lesson. Once in four or eight bars is plenty.',
    },
    options: (m) => {
      const ii = isMinor(m.next) ? make(degreeOf(m.next.root, '2'), 'm7b5') : minor(degreeOf(m.next.root, '2'), Math.max(1, m.level));
      const v = pulling(degreeOf(m.next.root, '5'), m.level, m.next);
      return option('two-five', 'Two steps', `${names([ii, v])}: a two–five into ${formatChord(m.next)}.`, [ii, v], endWith(m, [ii, v]));
    },
  },
  {
    id: 'slide-in', // H1 as an approach
    family: 'lead',
    name: 'Slide in',
    needs: 'Needs a chord of at least 2 beats, before another one.',
    adventure: 3,
    why: {
      why: 'This chord has the same two important notes as the one that usually leads there. But its bass is a semitone above the next chord, so it slides in.',
      when: 'For a smooth, sinking bass, or when the usual way is too obvious.',
      careful: 'It’s outside the key, so it can stick out in plain music. Listen to your melody over it.',
    },
    options: (m) => {
      const sub = make(degreeOf(m.next.root, 'b2'), '7');
      return same(sub, m.at.chord) ? [] : option('slide-in', 'Slide in', `${formatChord(sub)} slides down a semitone into ${formatChord(m.next)}.`, [sub], endWith(m, [sub]));
    },
  },
  {
    id: 'neighbour', // a semitone slide of the same shape: funk, house
    family: 'lead',
    name: 'From just above',
    needs: 'Needs a chord of at least 2 beats.',
    adventure: 2,
    why: {
      why: 'The very same chord, one semitone off, just before the real one. Your ear hears it as leaning, and not as another chord.',
      when: 'In funk, short and just before the change. It fits a house stab too.',
      careful: 'Keep it short. Held long, it’s a wrong chord.',
    },
    options: (m) => {
      const near = (degree: string) => easy(make(degreeOf(m.next.root, degree), m.next.quality.id));
      return [
        ...option('neighbour-up', 'From just above', `One beat of ${formatChord(near('b2'))}, then down into ${formatChord(m.next)}.`, [near('b2')], endWith(m, [near('b2')], 1)),
        ...option('neighbour-down', 'From just below', `One beat of ${formatChord(near('7'))}, then up into ${formatChord(m.next)}.`, [near('7')], endWith(m, [near('7')], 1)),
      ];
    },
  },
  {
    id: 'float', // V9sus, postbop, soul, house
    family: 'lead',
    name: 'Float in',
    needs: 'Needs a chord of at least 2 beats.',
    adventure: 2,
    why: {
      why: 'It has the bass of the chord that pulls, but without its sharpest note. So it leads there and floats at the same time.',
      when: 'When a real pull sounds too old-fashioned. Common in jazz from the 1960s on.',
    },
    options: (m) => {
      const sus = make(degreeOf(m.next.root, '5'), m.level === 0 ? '7sus4' : '9sus4');
      return option('float', 'Float in', `${formatChord(sus)} leads into ${formatChord(m.next)} without pushing.`, [sus], endWith(m, [sus]));
    },
  },
  {
    id: 'climb', // H7
    family: 'lead',
    name: 'Climb up',
    needs: 'Needs a chord of at least 4 beats.',
    adventure: 2,
    why: {
      why: 'Two major chords that climb in whole tones, with the next chord as the third step.',
      when: 'For something big and open. Rock, pop and film music use it a lot, jazz hardly.',
    },
    options: (m) => {
      const two = [make(degreeOf(m.next.root, 'b6'), m.level ? 'maj7' : 'maj'), make(degreeOf(m.next.root, 'b7'), m.level ? '7' : 'maj')];
      return option('climb', 'Climb up', `${names(two)}, and up into ${formatChord(m.next)}.`, two, endWith(m, two));
    },
  },
  {
    id: 'side-door', // H4
    family: 'lead',
    name: 'Side door',
    needs: 'Needs a major chord next, like C or Cmaj7.',
    adventure: 3,
    why: {
      why: 'It arrives from a whole tone below. Two notes fall by a semitone, but the sharpest pull is missing, so it’s softer and a little wistful.',
      when: 'Before a major chord that’s home, when the usual way is too strong.',
      careful: 'It needs a home you already know. Otherwise it points somewhere else.',
    },
    options: (m) => {
      if (!isMajor(m.next)) return [];
      const two = [minor(degreeOf(m.next.root, '4'), Math.max(1, m.level)), make(degreeOf(m.next.root, 'b7'), m.level < 2 ? '7' : '9')];
      return [
        ...option('side-door', 'Side door', `${names(two)}: into ${formatChord(m.next)} by a softer way.`, two, endWith(m, two)),
        ...option('side-door-one', 'Side door, short', `Only ${formatChord(two[1]!)}, then ${formatChord(m.next)}.`, [two[1]!], endWith(m, [two[1]!])),
      ];
    },
  },
  {
    id: 'stepping-stone', // H14
    family: 'lead',
    name: 'Stepping stone',
    needs: 'Needs a next chord that’s a whole tone higher or lower.',
    adventure: 2,
    why: {
      why: 'The bass fills the gap between two chords with the note in between. The chord on it is built to go on.',
      when: 'Between two chords a whole tone apart. You hear it in swing and older songs.',
      careful: 'Short: one or two beats.',
    },
    options: (m) => {
      const step = semitonesTo(m.at.chord, m.next);
      if (step !== 2 && step !== 10) return [];
      const dim = make(step === 2 ? degreeOf(m.at.chord.root, '#1') : degreeOf(m.next.root, 'b2'), 'dim7');
      return option('stepping-stone', 'Stepping stone', `${formatChord(dim)} fills the step between ${formatChord(m.at.chord)} and ${formatChord(m.next)}.`, [dim], endWith(m, [dim], 2));
    },
  },
  {
    id: 'turn', // turnarounds, H13
    family: 'lead',
    name: 'Keep it turning',
    needs: 'Needs a chord that stands still for 2 bars or more, and then starts again.',
    adventure: 2,
    why: {
      why: 'Instead of resting on one chord, it goes round and leads back to the start by itself.',
      when: 'When the last bars of a loop stand still, and the next time round starts on the same chord.',
      careful: 'It takes away a rest. If the loop is already busy, leave it.',
    },
    options: (m) => {
      if (!same(m.next, m.at.chord) || beats(m.at) < 8) return [];
      const l = Math.max(1, m.level);
      const on = (d: string) => degreeOf(m.at.chord.root, d);
      if (isMinor(m.at.chord)) {
        const round = [m.at.chord, major(on('b6'), m.level), make(on('2'), 'm7b5'), pulling(on('5'), m.level, m.next)];
        return option('turn', 'Keep it turning', 'The usual turnaround in minor: round and back to the start.', round.slice(1), split(m, round));
      }
      if (!isMajor(m.at.chord)) return [];
      const usual = [m.at.chord, minor(on('6'), l), minor(on('2'), l), pulling(on('5'), m.level, m.next)];
      const colours = [m.at.chord, make(on('b3'), 'maj7'), make(on('b6'), 'maj7'), make(on('b2'), 'maj7')];
      return [
        ...option('turn', 'Keep it turning', 'The usual turnaround: round and back to the start.', usual.slice(1), split(m, usual)),
        ...option('turn-colours', 'Turning in colours', 'Three major chords that each come as a surprise, the last one sliding home. Pianist Tadd Dameron’s way round.', colours.slice(1), split(m, colours)),
      ];
    },
  },

  // ——— Play another chord here ———
  {
    id: 'make-pull', // H2 in place
    family: 'swap',
    name: 'Make it pull',
    needs: 'Needs a next chord a fifth lower, as from Am7 to Dm7, and a chord that doesn’t pull yet.',
    adventure: 2,
    why: {
      why: 'The same root, but as a chord that pulls. Because the next chord is a fifth lower, it falls right into it.',
      when: 'When this chord only needs a push to get to the next one.',
    },
    options: (m) => {
      if (isDominant(m.at.chord) || semitonesTo(m.at.chord, m.next) !== 5) return [];
      const v = pulling(m.at.chord.root, m.level, m.next);
      return option('make-pull', 'Make it pull', `${formatChord(v)} instead of ${formatChord(m.at.chord)}, leading into ${formatChord(m.next)}.`, [v], instead(m, v));
    },
  },
  {
    id: 'slide-swap', // H1
    family: 'swap',
    name: 'Slide instead',
    needs: 'Needs a chord that leads a fifth down, like G or G7 before C.',
    adventure: 3,
    why: {
      why: 'The two notes that make this chord pull are also in the chord halfway across the octave. So that one can do the same job, with a bass that slides down a semitone.',
      when: 'When the ending is too obvious, or when you want a sinking bass line.',
      careful: 'The new chord is outside the key. Notes in your melody can change from plain to spicy, so listen to both.',
    },
    options: (m) => {
      if (!leads(m.at.chord, m.next, m.key)) return [];
      const root = degreeOf(m.next.root, 'b2');
      const plain = make(root, '7');
      const bright = make(root, '7#11');
      const soft = make(root, 'maj7');
      return [
        ...option('slide-swap', 'Slide instead', `${formatChord(plain)} slides down a semitone into ${formatChord(m.next)}.`, [plain], instead(m, plain)),
        ...option('slide-swap-11', 'Slide, brighter', `The same slide, with the old root as a bright extra note.`, [bright], instead(m, bright)),
        ...(isMajor(m.next) ? option('slide-swap-maj7', 'Slide, softer', `A soft major chord a semitone above home.`, [soft], instead(m, soft)).map((o) => ({ ...o, why: SOFT_WHY })) : []),
      ];
    },
  },
  {
    id: 'prepare', // H3 in place
    family: 'swap',
    name: 'Prepare it',
    needs: 'Needs a chord that leads a fifth down, like G7 before C, and isn’t prepared yet.',
    adventure: 2,
    why: {
      why: 'The chord that pulls gives half its time to one that prepares it. The bass then falls two steps in a row.',
      when: 'To make one chord into a small journey without making anything longer.',
    },
    options: (m) => {
      if (!leads(m.at.chord, m.next, m.key)) return [];
      const root = degreeOf(m.next.root, '2');
      const ii = isMinor(m.next) ? make(root, 'm7b5') : minor(root, Math.max(1, m.level));
      return same(ii, m.previous) ? [] : option('prepare', 'Prepare it', `${formatChord(ii)} first, then ${formatChord(m.at.chord)}.`, [ii, m.at.chord], split(m, [ii, m.at.chord]));
    },
  },
  {
    id: 'take-edge-off',
    family: 'swap',
    name: 'Take the edge off',
    needs: 'Needs a chord that leads somewhere, like G7.',
    adventure: 2,
    why: { why: 'One note of the chord moves up a step, and the sharp pull turns into floating. It still leads on.', when: 'When this chord sounds too much like “the end”.' },
    options: (m) => {
      if (!isDominant(m.at.chord) && !leads(m.at.chord, m.next, m.key)) return [];
      const sus = make(m.at.chord.root, m.at.chord.quality.id === 'maj' ? 'sus4' : m.level < 2 ? '7sus4' : '9sus4');
      return [
        ...option('take-edge-off', 'Take the edge off', `${formatChord(sus)} floats where ${formatChord(m.at.chord)} pulls.`, [sus], instead(m, sus)),
        ...option('float-then-pull', 'Float, then pull', `First ${formatChord(sus)}, then ${formatChord(m.at.chord)}.`, [sus, m.at.chord], split(m, [sus, m.at.chord])),
      ];
    },
  },
  {
    id: 'dodge', // H5
    family: 'swap',
    name: 'Dodge home',
    needs: 'Needs a chord that arrives from one that pulls, like the C in G7 C.',
    adventure: 2,
    why: {
      why: 'The chord before this one promises home. You go to a chord that shares notes with home, so it’s a surprise and still fits.',
      when: 'To keep going where a loop would stop. Let the real home come later.',
      careful: 'It only surprises if you hear the real ending too. In a loop, use it every second time: clone the pattern.',
    },
    options: (m) => {
      if (!leads(m.previous, m.at.chord, m.key)) return [];
      const on = (d: string) => degreeOf(m.at.chord.root, d);
      const to: [string, Chord][] = isMinor(m.at.chord)
        ? [['b6', major(on('b6'), m.level)], ['4', minorIn(on('4'), m.level, m.key)]]
        : [['6', minorIn(on('6'), m.level, m.key)], ['3', minorIn(on('3'), m.level, m.key)], ['b6', major(on('b6'), m.level)]];
      return to.filter(([, chord]) => !same(chord, m.next)).flatMap(([d, chord]) => option(`dodge-${d}`, 'Dodge home', `${formatChord(m.previous)} promises ${formatChord(m.at.chord)}, and you get ${formatChord(chord)}.`, [chord], instead(m, chord)));
    },
  },
  {
    id: 'relative', // H11, L and R
    family: 'swap',
    name: 'A close relative',
    needs: 'Needs a plain major or minor chord.',
    adventure: 1,
    why: {
      why: 'Two of its three main notes stay the same, so it changes the light and not the place.',
      when: 'When a chord comes back too often, or under a melody you want to keep.',
    },
    options: (m) => {
      const on = (d: string) => degreeOf(m.at.chord.root, d);
      const relatives = isMinor(m.at.chord) && !isHalfDiminished(m.at.chord) && !isDiminished(m.at.chord) ? [majorIn(on('b3'), m.level, m.key), majorIn(on('b6'), m.level, m.key)] : isMajor(m.at.chord) ? [minorIn(on('6'), m.level, m.key), minorIn(on('3'), m.level, m.key)] : [];
      const scale = m.key && new Set(scaleOf(m.key));
      const inKey = (c: Chord) => !scale || [0, isMinor(c) ? 3 : 4, 7].every((i) => scale.has(mod12(pitchClassOf(c.root) + i)));
      return relatives.flatMap((chord, i) =>
        same(chord, m.next) || same(chord, m.previous) || (inKey(m.at.chord) && !inKey(chord)) ? [] : option(`relative-${i + 1}`, 'A close relative', `${formatChord(chord)} shares most of its notes with ${formatChord(m.at.chord)}.`, [chord], instead(m, chord)),
      );
    },
  },
  {
    id: 'shade', // H6
    family: 'swap',
    name: 'Light, then shade',
    needs: 'Needs the major chord on the fourth note of a major key, like F in C.',
    adventure: 2,
    why: {
      why: 'The 3rd drops a semitone and wants to fall on, into a note of home. It sounds like a sudden shade, or a little sadness.',
      when: 'Just before home, often after the normal major one.',
      careful: 'A well-known gesture, so once is enough. The old note in your melody will rub against it.',
    },
    options: (m) => {
      const isFourth = isMajor(m.at.chord) && m.key?.mode === 'major' && fromKey(m.at.chord, m.key) === 5;
      if (!isFourth) return [];
      const dark = make(m.at.chord.root, m.level === 0 ? 'min' : 'm6');
      return [
        ...option('shade-both', 'Light, then shade', `${formatChord(m.at.chord)}, and halfway it turns into ${formatChord(dark)}.`, [m.at.chord, dark], split(m, [m.at.chord, dark])),
        ...option('shade', 'Shade', `${formatChord(dark)} instead of ${formatChord(m.at.chord)}.`, [dark], instead(m, dark)),
      ];
    },
  },
  {
    id: 'other-kind', // H11 P, H8
    family: 'swap',
    name: 'Turn it major or minor',
    needs: 'Needs a major or minor chord.',
    adventure: 3,
    why: {
      why: 'The same root, with the 3rd moved by the smallest step. A 7th usually moves along. Minor becomes major, or the other way round.',
      when: 'For one bright or dark moment. A minor loop that ends on the major chord is an old trick in classical music.',
      careful: 'The melody may have the note that just changed.',
    },
    options: (m) => {
      const c = m.at.chord;
      if (!isMinor(c) && !isMajor(c)) return [];
      if (isHalfDiminished(c) || isDiminished(c)) return [];
      const other = isMinor(c) ? major(c.root, m.level) : minor(c.root, m.level);
      return option('other-kind', isMinor(c) ? 'Turn it major' : 'Turn it minor', `${formatChord(other)} instead of ${formatChord(c)}: the 3rd moves by one semitone${c.quality.degrees.length > 3 ? ', and the colour with it' : ''}.`, [other], instead(m, other));
    },
  },
  {
    id: 'inner-line', // H15
    family: 'swap',
    name: 'A line inside',
    needs: 'Needs a minor chord of at least 4 beats.',
    adventure: 2,
    why: {
      why: 'The chord stays, and one note in it walks down by the smallest steps. You hear a small melody inside it.',
      when: 'When a minor chord stays for a bar or more and nothing happens.',
      careful: 'It’s known from many old songs, so it can sound like one.',
    },
    options: (m) => {
      if (!isMinor(m.at.chord) || isHalfDiminished(m.at.chord) || isDiminished(m.at.chord)) return [];
      const line = ['min', 'mMaj7', 'm7', 'm6'].map((q) => make(m.at.chord.root, q));
      return option('inner-line', 'A line inside', 'One note goes down step by step and the rest stays.', line, split(m, line));
    },
  },
  {
    id: 'other-light', // H10
    family: 'swap',
    name: 'Another light',
    needs: 'Needs a major chord.',
    adventure: 4,
    why: {
      why: 'A major chord a third away keeps a note or two and changes the rest. Film music uses it for wonder.',
      when: 'For a real surprise.',
      careful: 'It leaves the key completely. Give it time, and don’t do two in a row unless that’s the idea.',
    },
    options: (m) => {
      if (!isMajor(m.at.chord)) return [];
      return (['b6', 'b3'] as const).flatMap((d) => {
        const chord = major(degreeOf(m.at.chord.root, d), m.level);
        return option(`other-light-${d}`, 'Another light', `${formatChord(chord)}: a note or two stay, and the rest is new.`, [chord], instead(m, chord));
      });
    },
  },
];

/** Ways to fill empty bars so they lead to the chord after them (H24, S11). */
export function waysTo(next: Chord, from: Tick, to: Tick, level: 0 | 1 | 2): (ChordMoveOption & { why: Why })[] {
  const on = (d: string) => degreeOf(next.root, d);
  const l = Math.max(1, level);
  const ii = isMinor(next) ? make(on('2'), 'm7b5') : minor(on('2'), l);
  const v = pulling(on('5'), level, next);
  const whyOf = (id: string) => CHORD_MOVES.find((m) => m.id === id)!.why;
  const target = formatChord(next);
  const ways: [string, string, string, Chord[], Why][] = [
    ['standard', 'The usual way', `Away, tension, and into ${target}.`, [ii, v], whyOf('two-five')],
    ['warm', 'Warm and open', `Two major chords a step apart, and into ${target}.`, isMinor(next) ? [major(on('b6'), level), make(on('b7'), level ? '7' : 'maj')] : [major(on('4'), level), make(on('5'), 'maj')], isMinor(next) ? whyOf('climb') : { why: 'The second chord leads home and the first one prepares it. Without extra notes it sounds bright and simple.', when: 'For songs more than for jazz.' }],
    ['slide', 'Slide in at the end', `The last chord slides down a semitone into ${target}.`, [ii, make(on('b2'), '7')], whyOf('slide-in')],
    ['float', 'Float there', `No push at all until ${target} arrives.`, [minor(on('2'), l), make(on('5'), level === 0 ? '7sus4' : '9sus4')], whyOf('float')],
    ...(isMajor(next) ? ([['side', 'By the side door', `Softer, and a little wistful.`, [minor(on('4'), l), make(on('b7'), '7')], whyOf('side-door')]] as [string, string, string, Chord[], Why][]) : []),
    ['chain', 'A longer chain', `Four chords, each falling into the next.`, [isMinor(next) ? make(on('3'), 'm7b5') : minor(on('3'), l), make(on('6'), '7'), ii, v], whyOf('two-five')],
  ];
  return ways.flatMap(([id, name, hint, chords, why]) => {
    const m = { at: { start: from, end: to, chord: next } } as MoveContext;
    const placed = split(m, chords);
    return placed.length ? [{ id, name: `${name}: ${names(chords)}`, hint, chords: placed, why }] : [];
  });
}
