/** More instrument families (M7, D68): the basses. Their patches are in audio/patches/basses.ts. */

import type { Family } from '../families';

export const FAMILIES: Family[] = [
  {
    id: 'sub', name: 'Sub', roles: ['bass'],
    hint: 'A near-sine wave, felt more than heard, steady and clean',
    controls: ['click', 'length', 'warmth'],
    ownControls: [{ id: 'click', name: 'Click', hint: 'None to a little attack, so it\'s heard on small speakers', rerender: true }],
    defaults: { click: 15, length: 55, warmth: 0 },
  },
  {
    id: 'organBass', name: 'Organ bass', roles: ['bass'],
    hint: 'The M1 organ bass of garage house: hollow and punchy, with a short percussive start',
    controls: ['body', 'brightness', 'length', 'warmth'],
    ownControls: [{ id: 'body', name: 'Body', hint: 'Thin and hollow to full and round', rerender: true }],
    defaults: { body: 55, length: 40, warmth: 10 },
  },
  {
    id: 'fmBass', name: 'FM bass', roles: ['bass'],
    hint: 'The DX100-type bass of early Detroit: a clean attack with a metallic edge',
    controls: ['metal', 'brightness', 'length', 'warmth'],
    ownControls: [{ id: 'metal', name: 'Metal', hint: 'Round to bright and metallic', rerender: true }],
    defaults: { metal: 45, length: 45, warmth: 0 },
  },
  {
    id: 'acid', name: 'Acid', roles: ['bass', 'lead'],
    hint: 'A 303-style squelchy bass: a saw through a resonant filter. No slides yet, since notes are recorded ahead',
    controls: ['resonance', 'accent', 'brightness', 'length', 'warmth'],
    ownControls: [
      { id: 'resonance', name: 'Resonance', hint: 'Smooth to squelchy', rerender: true },
      { id: 'accent', name: 'Accent', hint: 'Even to hard-hitting loud notes (velocity 110 and up)', rerender: true },
    ],
    defaults: { resonance: 65, accent: 50, length: 45, warmth: 25 },
  },
  {
    id: 'reese', name: 'Reese', roles: ['bass'],
    hint: 'Two detuned saws beating against each other over a clean sub: dark and moving',
    controls: ['detune', 'movement', 'brightness', 'length', 'warmth'],
    ownControls: [
      { id: 'detune', name: 'Detune', hint: 'Tight to wide and beating', rerender: true },
      { id: 'movement', name: 'Movement', hint: 'Still to a slow filter sweep', rerender: true },
    ],
    defaults: { detune: 55, movement: 40, brightness: 50, length: 55, warmth: 20 },
  },
];
