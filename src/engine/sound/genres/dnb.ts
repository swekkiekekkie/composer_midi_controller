/**
 * Named sounds for the dnb lenses (FR-SN4, D68), merged into genreSounds.ts. From
 * docs/09-genre-research/drum-and-bass/sounds.md: what each sound is like, not how a record made it.
 *
 * Some families here (sub, reese, piano, bell, hoover, the dnb kit) come with M7. Until they exist
 * genreSounds.ts leaves them out, so each role also has one that exists now.
 */

import type { Evidence } from '../../lenses/types';
import type { FamilyId, SoundSettings } from '../families';
import type { GenreSound, GenreSoundsByLens } from '../genreSounds';

const s = (id: string, name: string, family: FamilyId, settings: SoundSettings, hint: string, evidence: Evidence, standIn?: string): GenreSound => ({
  id,
  name,
  family,
  settings,
  hint,
  evidence,
  ...(standIn ? { standIn } : {}),
});

export const SOUNDS: GenreSoundsByLens = {
  'drum-and-bass': {
    chords: [
      s('liquid-rhodes', 'Warm Rhodes', 'epiano', { bark: 25, tremolo: 30, brightness: 50, length: 65, space: 45 }, 'A soft electric piano with a gentle pulse and a long tail, as in liquid.', 'sourced'),
      s('lush-pad', 'Lush pad', 'pads', { air: 25, attack: 55, brightness: 45, width: 80, space: 55 }, 'A wide, warm pad that swells in and rings on under the drums.', 'sourced'),
      s('cold-pad', 'Cold pad', 'pads', { air: 35, attack: 65, brightness: 30, width: 70, space: 65 }, 'A darker, sparser pad for halftime and minimal.', 'derived'),
      s('soft-piano', 'Soft piano', 'piano', { hardness: 30, brightness: 55, space: 40 }, 'A soft piano for chords that come from soul and jazz records.', 'mine'),
    ],
    bass: [
      s('clean-sub', 'Clean sub', 'sub', { click: 15 }, 'A deep, almost pure tone, felt more than heard. Long notes on the roots.', 'sourced'),
      s('moving-reese', 'Reese, moving', 'reese', { detune: 55, movement: 60, brightness: 40 }, 'Two detuned saws that beat against each other, so a held note keeps moving. For rollers.', 'sourced'),
      s('tearing-reese', 'Reese, tearing', 'reese', { detune: 75, movement: 70, warmth: 60 }, 'A harsher, distorted reese that seems to tear, as in neurofunk.', 'sourced'),
      s('low-held', 'Low and held', 'synthBass', { pluck: 5, shape: 0, brightness: 15, length: 90 }, 'One low note held long, as near a sub as this bass gets.', 'derived', 'a sub'),
    ],
    lead: [
      s('soft-pluck', 'Soft pluck', 'pluck', { snap: 35, length: 45, space: 45, echo: 30 }, 'A soft, short synth note with an echo, for small phrases over liquid.', 'mine'),
      s('glass-bell', 'Glassy bell', 'bell', { metal: 40, space: 50 }, 'A clear bell over the chords.', 'mine'),
      s('hoover', 'Hoover', 'hoover', { dive: 60 }, 'The rave hoover, pitch dipping into each note, for darker jungle.', 'sourced'),
    ],
    drums: [
      s('dnb-kit', 'Drum and bass kit', 'dnb', { space: 20 }, 'A short, punchy, clean kick, a bright cracking snare with a short wash of reverb, and an airy ride.', 'sourced'),
      s('tight-909', 'Tight 909', 'kit', { tune: 58, brightness: 65, length: 40, space: 20 }, 'A punchy 909 kick with the snare tuned up and a little room, near the drum and bass sound.', 'derived'),
      s('jungle-kit', 'Gritty, pitched-up kit', 'funk', { grit: 45, tune: 62, brightness: 55 }, 'A dry natural kit, gritty and tuned up, as a sped-up break sounds. Not the break itself.', 'derived'),
    ],
  },
};
