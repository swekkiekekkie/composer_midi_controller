/** Every family's patch, by family id (D68). */

import { CORE_PATCHES } from './core';
import { PATCHES as BASSES } from './basses';
import { PATCHES as KEYS } from './keys';
import { PATCHES as LEADS_AND_DRUMS } from './leadsAndDrums';
import type { Patch } from './types';

export type { Patch } from './types';

const ALL: Record<string, Patch> = { ...CORE_PATCHES, ...KEYS, ...BASSES, ...LEADS_AND_DRUMS };

/** The patch for a family, or the electric piano's if a family has none yet. */
export function patchOf(id: string): Patch {
  return ALL[id] ?? CORE_PATCHES.epiano!;
}

export function hasPatch(id: string): boolean {
  return id in ALL;
}
