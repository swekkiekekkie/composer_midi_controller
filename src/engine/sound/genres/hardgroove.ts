/**
 * Named sounds for the hardgroove lenses (FR-SN4, D68), merged into genreSounds.ts. What each is
 * meant to sound like is in docs/09-genre-research/hardgroove/sounds.md.
 *
 * Some families are still being built (the hardgroove and schranz kits, sub, acid, brass, synth lead,
 * bell). Until they exist they're left out, and the next sound in the list is what a lane starts with.
 *
 * Schranz is almost all sound: overdrive on everything, heavy compression, a low tail after every
 * kick, and usually nothing on top. So its sounds push Warmth (drive) and Grit high, keep notes
 * short, and give the kit a little Space for the tail.
 */

import type { GenreSoundsByLens, GenreSound } from '../genreSounds';
import type { Evidence } from '../../lenses/types';
import type { FamilyId, SoundSettings } from '../families';

const s = (id: string, name: string, family: FamilyId, settings: SoundSettings, hint: string, evidence: Evidence): GenreSound => ({ id, name, family, settings, hint, evidence });

export const SOUNDS: GenreSoundsByLens = {
  hardgroove: {
    drums: [
      s('hardgroove-kit', 'Hardgroove kit', 'hardgroove', { tune: 56, length: 55, warmth: 45, grit: 40, brightness: 60, space: 5 }, 'A tough kick with some length and a pitch you can hear, loose bright hats, and percussion with crunch, as if sampled and pushed.', 'sourced'),
      s('tuned-909', '909, tuned up and pushed', 'kit', { tune: 56, length: 55, warmth: 45, grit: 30, brightness: 60, space: 5 }, 'A 909 with the kick tuned up a little, some drive and a little crunch: close to the hardgroove kick.', 'derived'),
      s('plain-909', '909 as it comes', 'kit', { space: 5 }, 'A plain 909, as on The Bells before the desk was pushed into the red.', 'sourced'),
    ],
    bass: [
      s('rubbery', 'Rubbery bass', 'synthBass', { pluck: 55, shape: 30, brightness: 50, length: 35, warmth: 35 }, 'A short, bouncy bass in the midrange that sits with the kick and percussion.', 'sourced'),
      s('acid-line', 'Acid line', 'acid', { resonance: 65, accent: 55, length: 30 }, 'A squelchy acid line, as some revival tracks have.', 'sourced'),
      s('low-sub', 'Low sub', 'sub', { click: 25, length: 45 }, 'A plain low note under the kick, when the percussion should do the talking.', 'mine'),
    ],
    chords: [
      s('rave-stab', 'Gritty rave stab', 'stab', { snap: 65, grit: 40, brightness: 60, length: 30, space: 10 }, 'A short chord stab with crunch, as if sampled from an old rave record.', 'derived'),
      s('jazzy-keys', 'Jazzy electric piano', 'epiano', { bark: 40, tremolo: 20, brightness: 55, length: 55, space: 30 }, 'An electric piano for a 9th or 13th, as in Ben Sims’s jazzier tracks.', 'sourced'),
      s('slow-pad', 'Dull pad', 'pads', { attack: 50, brightness: 35, length: 75, space: 40 }, 'A held pad with its top filtered off, for a chord that slowly moves.', 'sourced'),
      s('jazz-brass', 'Jazz brass hit', 'brass', { blare: 55, length: 25 }, 'A short brass hit, as the sampled jazz brass in hardgroove.', 'sourced'),
    ],
    lead: [
      s('riff', 'Short riff', 'pluck', { snap: 55, length: 30, echo: 15 }, 'A short synth note where a chopped vocal or sample would sit.', 'derived'),
      s('distorted-loop', 'Distorted lead', 'synthLead', { shape: 40, warmth: 65, brightness: 60, length: 45 }, 'A driven synth line for a distorted melodic loop.', 'sourced'),
      s('two-bells', 'Bells', 'bell', { metal: 45, length: 40, space: 25 }, 'A bell-like synth, as the two bell layers on The Bells.', 'sourced'),
    ],
  },
  schranz: {
    drums: [
      s('schranz-kit', 'Schranz kit', 'schranz', { warmth: 90, grit: 75, length: 45, tune: 48, brightness: 55, space: 25 }, 'Everything overdriven and dirty: a short, compressed kick with a low tail, and crunchy, distorted hats, rides and percussion.', 'sourced'),
      s('overdriven-909', '909 into the red', 'kit', { warmth: 90, grit: 70, length: 45, tune: 46, brightness: 55, space: 20 }, 'A 909 pushed hard into drive and grit, the kick a little lower, with some room for its tail.', 'derived'),
      s('pushed-hardgroove', 'Hardgroove kit, pushed', 'hardgroove', { warmth: 75, grit: 60, length: 45, tune: 52, brightness: 55, space: 15 }, 'The hardgroove kit with more drive: the bridge between the two.', 'derived'),
    ],
    bass: [
      s('kick-tail', 'Kick tail', 'sub', { click: 10, length: 30, warmth: 60, brightness: 25 }, 'A short, low, driven boom between the kicks, standing in for the rumbling tail each kick has.', 'derived'),
      s('distorted-saw', 'Distorted saw', 'synthBass', { shape: 0, pluck: 50, warmth: 85, brightness: 30, length: 30 }, 'A saw bass, overdriven, with its top cut: one note on every beat or between them.', 'sourced'),
      s('acid-schranz', 'Acid, distorted', 'acid', { resonance: 70, accent: 60, warmth: 75, length: 30 }, 'An acid line pushed into distortion, as in today’s acid schranz.', 'sourced'),
    ],
    chords: [
      s('crushed-stab', 'Crushed stab', 'stab', { snap: 80, grit: 85, brightness: 45, length: 20, space: 15 }, 'If there’s a chord at all: one short, crushed hit, more noise than chord.', 'derived'),
      s('breakdown-pad', 'Breakdown pad', 'pads', { attack: 45, brightness: 60, width: 75, length: 80, space: 50 }, 'A wide, bright pad for the revival’s big breakdowns.', 'sourced'),
    ],
    lead: [
      s('noise-hit', 'Machine noise hit', 'stab', { snap: 70, grit: 95, brightness: 70, length: 15, space: 10 }, 'A short, crushed hit, close to the machine noises in classic schranz.', 'derived'),
      s('screech', 'Screech lead', 'synthLead', { shape: 0, warmth: 85, brightness: 85, vibrato: 20 }, 'A loud, bright, distorted lead, for the revival’s screech synths.', 'sourced'),
    ],
  },
};
