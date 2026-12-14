/**
 * Each genre's own sounds (FR-SN4, D67): a few named sounds per lane role, each an instrument family
 * with settings, taken from the research's tables (docs/09-genre-research/<genre>/sounds.md). The
 * first per role is what a new lane starts with, and what *Genre's sound* puts back.
 *
 * Only the families that exist so far are used. Where the research names one that comes later (an
 * organ, a piano, a sub, brass), the nearest stands in, and `standIn` says which. Evidence as in the
 * lenses: sourced, derived, or mine.
 */

import type { Evidence } from '../lenses/types';
import type { LaneFunction } from '../model/types';
import { FAMILY_BY_ID, familiesFor, settingsOf, type FamilyId, type SoundSettings } from './families';
import { SOUNDS as DNB } from './genres/dnb';
import { SOUNDS as HARDGROOVE } from './genres/hardgroove';

export interface GenreSound {
  id: string;
  name: string;
  family: FamilyId;
  settings: SoundSettings;
  /** One plain sentence: what you'll hear. */
  hint: string;
  evidence: Evidence;
  /** The instrument the research names ("an organ"), if a nearer one stands in until it exists. */
  standIn?: string;
}

type Sounds = Partial<Record<LaneFunction, GenreSound[]>>;

/** Named sounds per lens id, as the files in genres/ give them. */
export type GenreSoundsByLens = Record<string, Sounds>;

const s = (id: string, name: string, family: FamilyId, settings: SoundSettings, hint: string, evidence: Evidence, standIn?: string): GenreSound => ({
  id,
  name,
  family,
  settings,
  hint,
  evidence,
  ...(standIn ? { standIn } : {}),
});

const ROUND_BASS = s('round-bass', 'Round bass', 'synthBass', { pluck: 35, shape: 15, brightness: 35, length: 55 }, 'A soft, round analogue bass, Juno-style.', 'sourced');

const GENRES: Record<string, Sounds> = {
  house: {
    chords: [
      s('house-stab', 'Short house stab', 'stab', { snap: 65, length: 30, brightness: 70 }, 'A short, bright chord stab, as the organ and piano stabs of Chicago house.', 'derived', 'an organ or a piano'),
      s('bright-keys', 'Bright keys', 'epiano', { bark: 70, brightness: 75, length: 35, space: 15 }, 'Hard, bright keys, close to the 90s house piano.', 'derived', 'a piano'),
    ],
    bass: [s('short-bass', 'Short analogue bass', 'synthBass', { pluck: 60, length: 35, brightness: 50 }, 'A short, plucked analogue bass under the kick.', 'derived')],
    lead: [s('arp', 'Arpeggio', 'pluck', { snap: 60, length: 30 }, 'A short synth note for riffs and arpeggios, as in Your Love.', 'sourced')],
    drums: [s('dry-909', 'Dry machine', 'kit', { space: 0, length: 50 }, 'A drum machine, dry, as 808, 707 and 909 were used.', 'sourced')],
  },
  'deep-house': {
    chords: [
      s('warm-rhodes', 'Warm Rhodes', 'epiano', { bark: 30, tremolo: 15, brightness: 50, length: 60, space: 40 }, 'A soft electric piano, about a second of ring, in a room.', 'sourced'),
      s('soft-pad', 'Soft pad', 'pads', { attack: 50, brightness: 40, width: 70, space: 45, air: 25 }, 'A warm, detuned pad with chorus, under or instead of the keys.', 'mine'),
      s('mellow-stab', 'Mellow stab', 'stab', { snap: 30, brightness: 45, length: 45, space: 35 }, 'A rounded chord stab, as a resampled Rhodes or synth chord.', 'sourced'),
    ],
    bass: [ROUND_BASS, s('low-held', 'Low and held', 'synthBass', { pluck: 10, shape: 0, brightness: 20, length: 80 }, 'One low note held long, almost a sub.', 'sourced', 'a sub')],
    lead: [s('rhodes-line', 'Rhodes line', 'epiano', { bark: 35, length: 50, space: 35 }, 'A sparse electric piano line.', 'mine')],
    drums: [s('soft-kit', 'Soft kit', 'kit', { brightness: 45, length: 45, space: 15 }, 'A drum machine with softer hats.', 'sourced')],
  },
  'garage-house': {
    chords: [
      s('keys-echo', 'Keys with echo', 'epiano', { bark: 50, length: 40, echo: 45, space: 20 }, 'An electric piano with an echo on the off-beat, as in Checkmate.', 'sourced'),
      s('organ-stab', 'Organ-like stab', 'stab', { snap: 55, width: 20, length: 35, brightness: 60 }, 'A short, narrow stab in place of the M1 organ.', 'derived', 'an organ'),
    ],
    bass: [s('organ-bass', 'Deep square bass', 'synthBass', { shape: 70, pluck: 30, length: 60, brightness: 40 }, 'A hollow, held bass in place of the M1 organ bass.', 'mine', 'an organ bass')],
    lead: [s('bright-keys', 'Bright keys', 'epiano', { bark: 65, brightness: 70, length: 40 }, 'Bright keys for a riff.', 'mine', 'an organ or a piano')],
    drums: [s('gritty-kit', 'Gritty kit', 'kit', { grit: 45, warmth: 40, brightness: 55, space: 10 }, 'Sampled drums, gritty and swung, as Masters at Work had them.', 'sourced')],
  },
  'soulful-house': {
    chords: [
      s('strings', 'Strings', 'pads', { air: 30, attack: 40, brightness: 55, space: 45 }, 'Held strings, swelling in.', 'sourced'),
      s('gospel-keys', 'Gospel keys', 'epiano', { bark: 45, length: 55, space: 30 }, 'Full chords on keys, gospel-style.', 'mine', 'a piano'),
    ],
    bass: [ROUND_BASS],
    lead: [s('bright-keys', 'Bright keys', 'epiano', { bark: 60, brightness: 70, length: 45 }, 'A bright line, in place of a horn or sax.', 'mine', 'brass')],
    drums: [s('dusty-kit', 'Dusty kit', 'kit', { grit: 30, brightness: 50, space: 18, warmth: 30 }, 'A 70s-style sampled kit with some grit.', 'sourced')],
  },
  'jazzy-house': {
    chords: [
      s('tremolo-rhodes', 'Rhodes with tremolo', 'epiano', { tremolo: 45, bark: 35, brightness: 55, space: 35 }, 'An electric piano with a pulsing tremolo, for 9ths and 13ths.', 'derived'),
      s('soft-pad', 'Soft pad', 'pads', { attack: 50, brightness: 40, space: 45 }, 'A soft pad under the piano.', 'mine'),
    ],
    bass: [ROUND_BASS],
    lead: [s('rhodes-solo', 'Rhodes solo', 'epiano', { bark: 45, length: 45, space: 30 }, 'An electric piano solo line.', 'mine')],
    drums: [s('house-kit', 'House kit', 'kit', { space: 12 }, 'A house kit; a soft ride fits.', 'derived')],
  },
  'house-breaks': {
    chords: [s('dark-pad', 'Soft dark pad', 'pads', { brightness: 35, attack: 55, length: 75, space: 50, air: 20 }, 'A soft, held pad with its top filtered off, as in Glue.', 'sourced')],
    bass: [s('long-sub', 'Long sub', 'synthBass', { pluck: 10, shape: 0, brightness: 15, length: 85, warmth: 10 }, 'Long, low notes, almost a sub, as a long 808 kick would be.', 'sourced', 'a sub')],
    lead: [s('gated-lead', 'Held lead', 'pluck', { snap: 30, length: 65, space: 35 }, 'A held synth line.', 'sourced', 'a synth lead')],
    drums: [s('deep-kit', 'Deep kit', 'kit', { tune: 42, length: 60, space: 12 }, 'Kicks tuned down and long, closer to an 808.', 'derived')],
  },
  breakbeat: {
    chords: [s('organ-stab', 'Short organ-like stab', 'stab', { snap: 60, width: 20, length: 30, brightness: 60 }, 'A short stab, as the organ on Amen, Brother.', 'derived', 'an organ')],
    bass: [s('short-round', 'Short round bass', 'synthBass', { pluck: 45, length: 35, brightness: 45 }, 'Short, round bass notes, like an electric bass.', 'mine')],
    lead: [s('riff', 'Riff', 'pluck', { snap: 55, length: 35 }, 'A short synth riff.', 'mine')],
    drums: [s('dry-natural', 'Dry, natural kit', 'kit', { space: 5, brightness: 55, warmth: 25 }, 'A dry kit, as the famous breaks were played (the records themselves are sampled).', 'sourced')],
  },
  techno: {
    chords: [
      s('minor-stab', 'Short minor stab', 'stab', { snap: 75, length: 25, brightness: 60 }, 'A short stab with a filter that closes fast, no sustain.', 'sourced'),
      s('dub-chord', 'Dub chord', 'stab', { snap: 40, brightness: 40, length: 35, echo: 55, space: 40 }, 'A short, filtered chord with a long echo, Basic Channel-style.', 'sourced'),
    ],
    bass: [
      s('sub', 'Sub on one note', 'synthBass', { pluck: 15, shape: 0, brightness: 20, length: 60 }, 'A deep sub, often one note.', 'sourced', 'a sub'),
      s('rolling', 'Rolling bass', 'synthBass', { pluck: 70, length: 25, warmth: 40, brightness: 50 }, 'A short, driven saw bass that rolls between the kicks.', 'sourced'),
    ],
    lead: [s('analogue-line', 'Analogue line', 'pluck', { snap: 40, length: 55, space: 35 }, 'A simple analogue synth line with reverb, as on No UFOs.', 'sourced', 'a synth lead')],
    drums: [
      s('909', '909, little processing', 'kit', { space: 5 }, 'A 909 kit as it comes.', 'sourced'),
      s('driving', 'Driving kit', 'kit', { warmth: 50, tune: 45, length: 55 }, 'A harder, driven kit with a lower kick.', 'derived'),
    ],
  },
  'jazz-old': {
    chords: [s('epiano', 'Electric piano', 'epiano', { bark: 30, space: 25 }, 'An electric piano, until there is a real one.', 'mine', 'a piano')],
    bass: [s('round', 'Round bass', 'synthBass', { pluck: 30, brightness: 35 }, 'A round bass, until there is an upright.', 'mine', 'an upright bass')],
    lead: [s('epiano', 'Electric piano', 'epiano', { bark: 40 }, 'An electric piano line.', 'mine')],
    drums: [s('soft', 'Soft kit', 'kit', { brightness: 45, length: 40, space: 15 }, 'A soft kit, until there are brushes.', 'mine', 'brushes')],
  },
};
GENRES['jazz-modern'] = GENRES['jazz-old']!;
Object.assign(GENRES, HARDGROOVE, DNB);

/**
 * The sounds a genre offers a lane, its own first. A genre without its own has one: the lane's
 * family as it comes.
 */
export function genreSounds(lensId: string | null, fn: LaneFunction): GenreSound[] {
  // A sound of a family that doesn't exist (yet) is left out.
  const own = ((lensId && GENRES[lensId]?.[fn]) || []).filter((g) => FAMILY_BY_ID.has(g.family));
  if (own.length) return own;
  const family = familiesFor(fn)[0]!;
  return [s(family.id, family.name, family.id, {}, family.hint, 'mine')];
}

/** What a new lane starts with in this genre. */
export function startingSound(lensId: string | null, fn: LaneFunction): { sound: FamilyId; soundSettings?: SoundSettings } {
  const first = genreSounds(lensId, fn)[0]!;
  return Object.keys(first.settings).length ? { sound: first.family, soundSettings: first.settings } : { sound: first.family };
}

/** Whether a lane sounds exactly like this genre sound. */
export function isSound(sound: GenreSound, family: FamilyId, settings: SoundSettings | undefined): boolean {
  if (sound.family !== family) return false;
  const a = settingsOf(family, sound.settings);
  const b = settingsOf(family, settings);
  return Object.keys(a).every((k) => a[k] === b[k]);
}
