/**
 * The genre lenses (P6), in the order the menu shows them. House and breaks are built from
 * research (house.ts, breaks.ts, docs/09); the others are first versions (others.ts).
 */

import { BREAKBEAT, HOUSE_BREAKS } from './breaks';
import { DEEP_HOUSE, GARAGE_HOUSE, HOUSE, JAZZY_HOUSE, SOULFUL_HOUSE } from './house';
import { JAZZ_MODERN, JAZZ_OLD, NO_LENS, TECHNO } from './others';
import { DNB_LENSES } from './dnb';
import { HARDGROOVE_LENSES } from './hardgroove';
import type { Lens } from './types';

export { DEFAULT_TEXTURE } from './others';
export type { Lens, Texture } from './types';

export const LENSES: Lens[] = [HOUSE, DEEP_HOUSE, GARAGE_HOUSE, SOULFUL_HOUSE, JAZZY_HOUSE, HOUSE_BREAKS, BREAKBEAT, TECHNO, ...HARDGROOVE_LENSES, ...DNB_LENSES, JAZZ_OLD, JAZZ_MODERN];

export function getLens(id: string | null): Lens {
  return LENSES.find((l) => l.id === id) ?? NO_LENS;
}
