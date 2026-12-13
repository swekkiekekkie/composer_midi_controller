/**
 * Which key a few chords are in, and what each chord does there: what "Why?" says about a chord
 * (FR-X1), and what the moves need to know.
 *
 * Plain words, and careful ones: a loop can be heard in more than one key, and a chord that's "away"
 * in a song can be home in a vamp.
 */

import { chordPitchClasses, formatChord, type Chord } from '../theory/chord';
import { degreeOf, readable } from '../theory/degrees';
import { scaleOf, type Key } from '../theory/key';
import { formatNote, mod12, pitchClassOf, transposeSpelled } from '../theory/pitch';

export const semitonesTo = (from: Chord, to: Chord): number => mod12(pitchClassOf(to.root) - pitchClassOf(from.root));
const has = (chord: Chord, semitones: number) => chord.quality.degrees.some((d) => mod12(d.semitones) === semitones);
/** A major 3rd with a ♭7: a chord that can pull. */
export const isDominant = (chord: Chord): boolean => has(chord, 4) && has(chord, 10);
export const isMinor = (chord: Chord): boolean => has(chord, 3) && !has(chord, 4);
export const isMajor = (chord: Chord): boolean => has(chord, 4) && !has(chord, 10) && !has(chord, 8);
export const isDiminished = (chord: Chord): boolean => has(chord, 3) && has(chord, 6) && !has(chord, 7) && !has(chord, 10);
export const isHalfDiminished = (chord: Chord): boolean => has(chord, 3) && has(chord, 6) && has(chord, 10);
export const isSus = (chord: Chord): boolean => !has(chord, 3) && !has(chord, 4) && (has(chord, 5) || has(chord, 2));

const sharing = (a: Chord, b: Chord) => {
  const other = chordPitchClasses(b);
  return [...chordPitchClasses(a)].filter((t) => other.has(t)).length;
};

/**
 * A loop of mostly dominants: a blues or a funk vamp, where they're at rest and the first is home. Or a
 * row of them falling in fifths from the start, like E7 A7 D7 G7, which points to what comes after the last.
 */
function dominantLoop(chords: { chord: Chord; ticks: number }[]): Key | null {
  const total = chords.reduce((sum, c) => sum + c.ticks, 0);
  const dominants = chords.filter((c) => isDominant(c.chord));
  if (dominants.reduce((sum, c) => sum + c.ticks, 0) <= total / 2) return null;
  const falls = chords.slice(1).every((c, i) => semitonesTo(chords[i]!.chord, c.chord) === 5);
  if (falls && chords.length > 2) return { tonic: degreeOf(chords.at(-1)!.chord.root, '4'), mode: 'major' };
  return dominants.length === chords.length ? { tonic: chords[0]!.chord.root, mode: 'major' } : null;
}

/**
 * The key these chords fit best. Null without chords. Three things count:
 *
 * - how many of their main notes (up to the 7th) are in the key, and whether its home chord is there
 * - a chord that pulls and then lands says where home is, more so with the chord that prepares it. But
 *   not when it lands on a chord that's itself on the way: in Dm7 G7 Cmaj7 A7, the Dm7 isn't home.
 * - the first chord, and less so the last, a little: a loop usually starts or ends at home
 */
export function guessKey(chords: { chord: Chord; ticks: number }[]): Key | null {
  const first = chords[0]?.chord;
  if (!first) return null;
  const blues = dominantLoop(chords);
  if (blues) return blues;
  const total = chords.reduce((sum, c) => sum + c.ticks, 0);
  const at = (i: number) => chords[(i + chords.length) % chords.length]!.chord;
  const falls = (i: number) => semitonesTo(at(i), at(i + 1)) === 5;
  // In a loop of two chords, like Am7 D7, the minor one is home. With more, it's preparing the next.
  const prepares = (i: number) => chords.length > 2 && (isMinor(at(i)) || isHalfDiminished(at(i))) && isDominant(at(i + 1)) && falls(i);
  const roots = chords.map((c) => c.chord.root);
  // Home is nearly always one of the chords. If not, it's a 4th above a dominant.
  const tonics = [...new Map([...chords.filter((c) => isDominant(c.chord)).map((c) => degreeOf(c.chord.root, '4')), ...roots].map((n) => [pitchClassOf(n), n])).values()];
  let best: { key: Key; score: number } | null = null;
  for (const tonic of tonics)
    for (const mode of ['minor', 'major'] as const) {
      const scale = new Set(scaleOf({ tonic, mode }));
      const isTonic = (c: Chord) => pitchClassOf(c.root) === pitchClassOf(tonic);
      const isHome = (c: Chord) => isTonic(c) && (mode === 'minor' ? isMinor(c) && !isDiminished(c) && !isHalfDiminished(c) : isMajor(c));
      let score = 0;
      chords.forEach(({ chord, ticks }, i) => {
        const fifth = mod12(pitchClassOf(chord.root) - pitchClassOf(tonic)) === 7;
        const main = chord.quality.degrees.filter((d) => d.number <= 7).map((d) => ({ d, pc: mod12(pitchClassOf(chord.root) + d.semitones) }));
        // The chord that leads home in minor has a major 3rd.
        const inside = main.filter(({ d, pc }) => scale.has(pc) || (mode === 'minor' && fifth && d.semitones === 4)).length;
        score += (inside / main.length) * ticks;
        if (isHome(chord) && !prepares(i)) score += ticks * 0.4;
        else if (isTonic(chord) && !prepares(i) && (isMinor(chord) || isMajor(chord) || isDominant(chord))) score -= ticks * 0.6;
        if (isDominant(chord) && fifth) {
          const lands = falls(i) && isHome(at(i + 1)) && !prepares(i + 1);
          if (lands) score += total * 0.3;
          if (chords.length > 2 && prepares(i - 1)) score += total * 0.2;
        } else if (fifth && falls(i) && isHome(at(i + 1)) && isMajor(chord)) score += total * 0.05;
      });
      if (isTonic(first) && !prepares(0)) score += total * 0.06;
      if (isHome(at(-1)) && chords.length > 2) score += total * 0.03;
      if (!best || score > best.score + 1e-9) best = { key: { tonic, mode }, score };
    }
  return best!.key;
}

export const keyName = (key: Key): string => `${formatNote(key.tonic)} ${key.mode}`;

export interface Role {
  /** One sentence. */
  short: string;
  /** A little more, for who asks. */
  more?: string;
}

/** What a chord does between the one before it and the one after it. */
export function roleOf(chord: Chord, next: Chord | undefined, previous: Chord | undefined, key: Key | null): Role {
  const name = formatChord(chord);
  const to = next && formatChord(next);
  const step = next ? semitonesTo(chord, next) : null;
  const fromHome = key ? mod12(pitchClassOf(chord.root) - pitchClassOf(key.tonic)) : null;
  const home = key && formatNote(key.tonic) + (key.mode === 'minor' ? 'm' : '');
  const goesHome = next && key && pitchClassOf(next.root) === pitchClassOf(key.tonic);

  if (next && previous && pitchClassOf(previous.root) === pitchClassOf(chord.root) && pitchClassOf(next.root) === pitchClassOf(chord.root) && previous.quality.id === chord.quality.id && next.quality.id === chord.quality.id)
    return { short: `${name} all the time. Nothing has to move: the rhythm and the sound do the work.`, more: 'In house, techno and funk one chord can last a whole track. It’s home because it stays.' };

  const outsideKey = !!key && [...chordPitchClasses(chord)].some((t) => !scaleOf(key).includes(t));
  const undecided = !has(chord, 3) && !has(chord, 4);

  // In a blues or a funk vamp these chords don't pull, they're at rest.
  if (key?.mode === 'major' && fromHome === 0 && isDominant(chord)) return { short: `${name} is home, with a bluesy edge.`, more: 'A chord like this usually wants to go somewhere. In blues and funk it doesn’t: you keep coming back to it, so it’s home.' };
  if (isDominant(chord) && step === 5 && !(isDominant(next!) && fromHome === 5)) {
    if (goesHome && fromHome === 7) return { short: `${name} is tension that goes home: it leads to ${to}.`, more: isMinor(next!) ? 'Two notes in it pull. One of them is a semitone below home and wants to go up, and the bass drops a fifth. This is the strongest way home there is.' : `Two notes in it pull. One goes up a semitone to home, the other falls a semitone, and the bass drops a fifth. This is the strongest way home there is.` };
    return { short: `${name} borrows the pull of a chord that leads home, to lead into ${to}.`, more: `For a moment it treats ${to} as home. Musicians call it a secondary dominant. ${outsideKey ? `It has a note from outside ${keyName(key!)}, and that’s what makes it stand out.` : ''}`.trim() };
  }
  if (isDominant(chord) && step === 11) return { short: `${name} slides into ${to}: the bass goes down by the smallest step there is.`, more: `It shares its two most important notes with ${formatChord({ root: degreeOf(next!.root, '5'), quality: chord.quality })}, the chord that usually leads to ${to}, so it can do the same job. Musicians call it a tritone substitution.` };
  if (isDominant(chord) && step === 2 && next && isMajor(next) && goesHome) return { short: `${name} comes home from the side: a softer way to ${to}.`, more: 'Two notes fall by a semitone, as with the usual way home, but the sharpest pull is missing. Jazz players call it the backdoor.' };
  if (isDiminished(chord) && next && (step === 1 || step === 11)) {
    const before = previous && semitonesTo(previous, chord);
    if (before === step) return { short: `${name} is a stepping stone to ${to}.`, more: 'The bass moves in semitones through it. On its own it hangs in the air, so it’s short.' };
    return { short: `${name} leans on ${to}: its lowest note is a semitone ${step === 1 ? 'below, and wants to go up' : 'above, and wants to go down'}.`, more: 'On its own it hangs in the air, so it’s usually short.' };
  }
  // The chord on the fifth note, as a plain major one. In minor it borrows the note below home.
  if (key && fromHome === 7 && (chord.quality.id === 'maj' || (key.mode === 'minor' && isDominant(chord)))) {
    const borrowed = key.mode === 'minor' ? `One of its notes, ${formatNote(readable(transposeSpelled(chord.root, 2, 4)))}, is a semitone below home and wants to go up to it. In minor it’s usual to borrow that note.` : 'One of its notes is a semitone below home and wants to go up to it.';
    if (goesHome) return { short: `${name} leads home to ${to}.`, more: `${borrowed} The bass drops a fifth.` };
    return { short: `${name} promises ${home}, and goes somewhere else.`, more: borrowed };
  }
  if (undecided && fromHome === 0) return { short: `${name} is home, without saying whether it’s happy or sad.`, more: 'It has no 3rd, and that’s the note that decides. A melody or another lane can still do it.' };
  if (fromHome === 0) {
    const same = key!.mode === 'minor' ? isMinor(chord) : isMajor(chord) || isDominant(chord);
    if (same) return { short: `${name} is home, if you hear this in ${keyName(key!)}.`, more: 'The music feels at rest here because it keeps coming back to it, and not because of what’s in the chord.' };
    if (isDiminished(chord) || isHalfDiminished(chord) || has(chord, 8)) return { short: `${name} starts on the home note, but it isn’t at rest.`, more: 'One of its notes has moved by a semitone, and it wants to move on.' };
    return { short: `${name} starts on the home note, but as the other kind of chord.`, more: key!.mode === 'minor' ? 'Home is minor here, so a major chord on it sounds like light coming in.' : 'Home is major here, so this one sounds like a cloud in front of it.' };
  }
  if (next && step === 5 && (isMinor(chord) || isHalfDiminished(chord)) && isDominant(next)) return { short: `${name} prepares ${to}: away from home, and on the way to the tension.`, more: 'The bass drops a fifth to the next chord. With the chord after it this is the start of a two–five–one, the most used move in jazz.' };
  if (next && previous && previous.quality.id === chord.quality.id && chord.quality.id !== 'maj' && pitchClassOf(previous.root) !== pitchClassOf(chord.root)) {
    const scale = key && new Set(scaleOf(key));
    if (scale && [...chordPitchClasses(chord)].some((t) => !scale.has(t)))
      return { short: `${name} is the same kind of chord as ${formatChord(previous)}, at another height.`, more: `Some of its notes are outside ${keyName(key!)}. When one shape is moved around, that’s how it sounds, and not a mistake.` };
  }
  if (key) {
    const scale = new Set(scaleOf(key));
    const outside = [...chordPitchClasses(chord)].some((t) => !scale.has(t));
    if (key.mode === 'major' && fromHome === 5 && isMinor(chord)) return { short: `${name} is the minor version of a chord that’s usually major here: a sudden shade.`, more: `In ${keyName(key)} you’d expect ${formatNote(chord.root)}. One of its notes is a semitone lower, and it wants to fall further, to a note of ${home}.` };
    if (!outside) {
      if (fromHome === 7) return { short: `${name} is as far from home as it gets in ${keyName(key)}, so going back feels good.` };
      if (fromHome === 5 && !undecided) return { short: `${name} is a step away from home, and not tense yet.`, more: `In ${keyName(key)} it’s the chord on the fourth note. ${key.mode === 'minor' ? 'Back and forth with home is the most common start in house.' : ''}`.trim() };
      const shares = previous ? sharing(chord, previous) : 0;
      if (previous && shares >= 2) return { short: `${name} belongs to ${keyName(key)} and shares ${shares} notes with ${formatChord(previous)}.`, more: `It’s a change of colour more than a step away. ${to ? `Listen to which notes stay when it goes to ${to}.` : ''}`.trim() };
      if (previous && shares === 0) return { short: `${name} belongs to ${keyName(key)}, but shares no notes with ${formatChord(previous)}.`, more: 'All of it moves, so you clearly hear the change.' };
      return { short: `${name} belongs to ${keyName(key)}.`, more: `${previous ? `One note stays from ${formatChord(previous)}, and the rest moves. ` : ''}It’s away from home, and not tense.` };
    }
    return { short: `${name} comes from outside ${keyName(key)}.`, more: 'That makes it stand out. If it sounds good, it is good: many great loops have one chord like this.' };
  }
  return { short: `${name} stands on its own here.` };
}
