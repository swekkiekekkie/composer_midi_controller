/**
 * Which key a few chords are in, and what each chord does there: what "Why?" says about a chord
 * (FR-X1), and what the moves need to know.
 *
 * Plain words, and careful ones: a loop can be heard in more than one key, and a chord that's "away"
 * in a song can be home in a vamp.
 */

import { chordPitchClasses, formatChord, type Chord } from '../theory/chord';
import { degreeOf } from '../theory/degrees';
import { scaleOf, type Key } from '../theory/key';
import { formatNote, mod12, pitchClassOf } from '../theory/pitch';

export const semitonesTo = (from: Chord, to: Chord): number => mod12(pitchClassOf(to.root) - pitchClassOf(from.root));
const has = (chord: Chord, semitones: number) => chord.quality.degrees.some((d) => mod12(d.semitones) === semitones);
/** A major 3rd with a ♭7: a chord that can pull. */
export const isDominant = (chord: Chord): boolean => has(chord, 4) && has(chord, 10);
export const isMinor = (chord: Chord): boolean => has(chord, 3) && !has(chord, 4);
export const isMajor = (chord: Chord): boolean => has(chord, 4) && !has(chord, 10) && !has(chord, 8);
export const isDiminished = (chord: Chord): boolean => has(chord, 3) && has(chord, 6) && !has(chord, 7) && !has(chord, 10);
export const isHalfDiminished = (chord: Chord): boolean => has(chord, 3) && has(chord, 6) && has(chord, 10);
export const isSus = (chord: Chord): boolean => !has(chord, 3) && !has(chord, 4) && (has(chord, 5) || has(chord, 2));

/**
 * The key these chords fit best, the first one counting extra because a loop usually starts at home.
 * Null without chords. Ties go to the minor key of the first chord if that's minor.
 */
export function guessKey(chords: { chord: Chord; ticks: number }[]): Key | null {
  const first = chords[0]?.chord;
  if (!first) return null;
  let best: { key: Key; score: number } | null = null;
  const roots = [...new Map(chords.map((c) => [pitchClassOf(c.chord.root), c.chord.root])).values()];
  // Home is nearly always one of the chords. If not, it's a 4th above a dominant.
  const tonics = [...roots, ...chords.filter((c) => isDominant(c.chord)).map((c) => degreeOf(c.chord.root, '4'))];
  for (const tonic of tonics)
    for (const mode of ['minor', 'major'] as const) {
      const key: Key = { tonic, mode };
      const scale = new Set(scaleOf(key));
      let score = 0;
      for (const { chord, ticks } of chords) {
        const tones = [...chordPitchClasses(chord)];
        const inside = tones.filter((t) => scale.has(t) || (mode === 'minor' && isDominant(chord) && mod12(pitchClassOf(chord.root) - pitchClassOf(tonic)) === 7)).length;
        score += (inside / tones.length) * ticks;
        if (pitchClassOf(chord.root) === pitchClassOf(tonic)) score += (mode === 'minor' ? isMinor(chord) : isMajor(chord)) ? ticks * 0.4 : -ticks * 0.6;
      }
      const total = chords.reduce((sum, c) => sum + c.ticks, 0);
      if (pitchClassOf(first.root) === pitchClassOf(tonic)) score += total * 0.15;
      // A dominant that goes home says where home is.
      chords.forEach(({ chord }, i) => {
        const next = chords[(i + 1) % chords.length]!.chord;
        if (isDominant(chord) && semitonesTo(chord, next) === 5 && pitchClassOf(next.root) === pitchClassOf(tonic)) score += total * 0.15;
      });
      if (!best || score > best.score + 1e-9) best = { key, score };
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

  if (isDominant(chord) && step === 5) {
    if (goesHome && fromHome === 7) return { short: `${name} is tension that goes home: it leads to ${to}.`, more: `Two notes in it pull. One falls a semitone into ${to}, and the bass drops a fifth. This is the strongest way home there is.` };
    return { short: `${name} borrows the pull of a chord that leads home, to lead into ${to}.`, more: `For a moment it treats ${to} as home. Musicians call it a secondary dominant. ${home ? `It usually has a note from outside ${keyName(key)}, and that’s what makes it stand out.` : ''}`.trim() };
  }
  if (isDominant(chord) && step === 11) return { short: `${name} slides into ${to}: the bass goes down by the smallest step there is.`, more: `It shares its two most important notes with ${formatChord({ root: degreeOf(next!.root, '5'), quality: chord.quality })}, the chord that usually leads to ${to}, so it can do the same job. Musicians call it a tritone substitution.` };
  if (isDominant(chord) && step === 2 && next && isMajor(next)) return { short: `${name} comes home from the side: a softer way to ${to}.`, more: 'Two notes fall by a semitone, as with the usual way home, but the sharpest pull is missing. Jazz players call it the backdoor.' };
  if (isDiminished(chord) && next && (step === 1 || step === 11)) return { short: `${name} is a stepping stone to ${to}.`, more: `The bass moves in semitones through it. On its own it hangs in the air, so it’s short.` };
  if (fromHome === 0) {
    const same = key!.mode === 'minor' ? isMinor(chord) : isMajor(chord) || isDominant(chord);
    if (same) return { short: `${name} is home, if you hear this in ${keyName(key!)}.`, more: 'The music feels at rest here because it keeps coming back to it, and not because of what’s in the chord.' };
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
      if (fromHome === 5) return { short: `${name} is a step away from home, and not tense yet.`, more: `In ${keyName(key)} it’s the chord on the fourth note. ${key.mode === 'minor' ? 'Back and forth with home is the most common start in house.' : ''}`.trim() };
      return { short: `${name} belongs to ${keyName(key)} and shares notes with the chords around it.`, more: `It’s a change of colour more than a step away. ${to ? `Listen to which notes stay when it goes to ${to}.` : ''}`.trim() };
    }
    return { short: `${name} comes from outside ${keyName(key)}.`, more: 'That makes it stand out. If it sounds good, it is good: many great loops have one chord like this.' };
  }
  return { short: `${name} stands on its own here.` };
}
