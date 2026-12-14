/** More instrument families (M7, D68). Their patches are in audio/patches/leadsAndDrums.ts. */

import type { Family } from '../families';

/** Every kit has the first kit's controls: Tune, Grit, then Brightness, Decay, Drive and Room. */
const KIT_CONTROLS = ['tune', 'grit', 'brightness', 'length', 'warmth', 'space'];
const KIT_NAMES = { length: 'Decay', warmth: 'Drive', space: 'Room' };

const kit = (id: string, name: string, hint: string, defaults: Family['defaults']): Family => ({
  id, name, roles: ['drums'], hint, controls: KIT_CONTROLS, names: KIT_NAMES, defaults: { width: 0, ...defaults },
});

export const FAMILIES: Family[] = [
  {
    id: 'synthLead', name: 'Synth lead', roles: ['lead'],
    hint: 'A mono saw or square line, for Detroit and minimal riffs',
    controls: ['shape', 'vibrato', 'brightness', 'length', 'attack', 'warmth', 'space', 'echo'],
    ownControls: [
      { id: 'shape', name: 'Shape', hint: 'Buzzy saw to hollow square', rerender: true },
      { id: 'vibrato', name: 'Vibrato', hint: 'Still to wavering, coming in as the note holds', rerender: true },
    ],
    defaults: { shape: 20, vibrato: 15, length: 50, space: 20, brightness: 60 },
  },
  {
    id: 'bell', name: 'Bell', roles: ['lead', 'chords'],
    hint: 'A glassy FM bell, ringing out, for Detroit and jazzy touches',
    controls: ['metal', 'brightness', 'length', 'warmth', 'space', 'echo'],
    ownControls: [{ id: 'metal', name: 'Metal', hint: 'Soft and round to glassy and metallic', rerender: true }],
    defaults: { metal: 50, length: 60, space: 30, warmth: 5 },
  },
  {
    id: 'hoover', name: 'Hoover', roles: ['lead', 'chords'],
    hint: 'The rave hoover: detuned, chorused saws that dip into each note',
    controls: ['dive', 'brightness', 'length', 'attack', 'warmth', 'width', 'space', 'echo'],
    ownControls: [{ id: 'dive', name: 'Dive', hint: 'No dip to a deep pitch dip at the start of each note', rerender: true }],
    defaults: { dive: 45, width: 60, space: 20, brightness: 65, warmth: 20 },
  },
  kit('kit808', '808 kit', 'A boomy, long kick, a snappy snare, clean metallic hats and claps: house breaks, early house', { space: 8, warmth: 10, length: 55 }),
  kit('kit707', '707 kit', 'Lighter, thinner and crisp: early Chicago', { space: 10, warmth: 5, brightness: 65 }),
  kit('dusty', 'Dusty kit', 'As if sampled from records: soft, a bit dull and noisy. Garage, soulful and deep house', { space: 15, warmth: 25, brightness: 50 }),
  kit('funk', 'Funk kit', 'A dry, natural acoustic kit, as the famous breaks were played', { space: 12, warmth: 15 }),
  kit('minimal', 'Minimal kit', 'Few, dry, short and clicky sounds: minimal and dub techno', { space: 10, warmth: 5, length: 40 }),
  kit('hardgroove', 'Hardgroove kit', 'A pitched, driven kick, tight gritty percussion and lively congas, bongos and toms', { space: 8, warmth: 30, brightness: 65 }),
  kit('dnb', 'DnB kit', 'A tight short kick, a bright snare with a crack, crisp hats and rides: drum and bass', { space: 8, warmth: 15, brightness: 70 }),
  kit('schranz', 'Schranz kit', 'The hardest: a distorted, pounding kick, metallic noisy hats, crushed claps', { space: 6, warmth: 35, brightness: 65, grit: 10 }),
];
