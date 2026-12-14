/** More instrument families (M7, D68): keys and chord instruments. Their patches are in audio/patches/keys.ts. */

import type { Family } from '../families';

export const FAMILIES: Family[] = [
  {
    id: 'organ', name: 'Organ', roles: ['chords', 'lead', 'bass'],
    hint: 'A drawbar organ: a steady tone while held, with a key click',
    controls: ['drawbars', 'click', 'brightness', 'length', 'warmth', 'space', 'echo'],
    ownControls: [
      { id: 'drawbars', name: 'Drawbars', hint: 'Soft pipe to bright and full', rerender: true },
      { id: 'click', name: 'Click', hint: 'None to a sharp key click', rerender: true },
    ],
    defaults: { drawbars: 55, click: 45, warmth: 20, space: 20 },
  },
  {
    id: 'piano', name: 'Piano', roles: ['chords', 'lead'],
    hint: 'A bright, hard 90s house piano that rings and fades',
    controls: ['hardness', 'brightness', 'length', 'warmth', 'space', 'echo'],
    ownControls: [{ id: 'hardness', name: 'Hardness', hint: 'Soft and mellow to hard and bright', rerender: true }],
    defaults: { hardness: 65, brightness: 65, warmth: 10, space: 20 },
  },
  {
    id: 'brass', name: 'Brass stab', roles: ['chords', 'lead'],
    hint: 'A short, brassy synth horn that swells open, then closes',
    controls: ['blare', 'brightness', 'length', 'attack', 'width', 'space', 'echo'],
    ownControls: [{ id: 'blare', name: 'Blare', hint: 'Soft and round to loud and brassy', rerender: true }],
    defaults: { blare: 55, length: 40, width: 40, space: 20 },
  },
];
