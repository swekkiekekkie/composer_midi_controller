/** Ideas: named options for what you've selected, grouped into families (the redesign, R2, R3). */

import type { Why } from '../moves/why';
import type { Range } from '../model/ranges';
import type { Tick } from '../model/time';
import type { Id, Lane, Note } from '../model/types';
import type { Midi } from '../theory/pitch';

/** What you selected. Nothing outside it changes. */
export interface Scope {
  /** One stretch, or several separate ones. Never empty. */
  ranges: Range[];
  /** Only these drum rows. */
  rows?: Midi[];
  /** Only these notes; the others in the same stretch stay. */
  noteIds?: Id[];
}

export interface Idea {
  id: string;
  name: string;
  /** One plain sentence. */
  hint: string;
  /** The family it's listed in. */
  family?: { id: string; name: string; section?: string };
  /** The whole lane as it would be. Keeping the idea puts this in place. */
  lane: Lane;
  /** It changes nothing in what you selected: the lane is already like this there. */
  current: boolean;
  /** The genre a subgenre borrowed it from. */
  from?: string;
  /** A record it was transcribed from, to check by ear. */
  heard?: string;
  /** The swing that belongs to it, to try if you like (the app's amount, 16ths). */
  swing?: number;
  /** The lane this idea is built against, whose hits show faintly while it previews. */
  against?: { laneId: Id; onsets: Tick[] };
  /** Why it works, when to use it and how it goes wrong, for who asks (FR-X1). */
  why?: Why;
  /** Why it can't be used right now. */
  unavailable?: string;
  /** How many variations "More like this" can add below it. */
  more: number;
  /** A variation of another idea, listed below it. */
  variation?: boolean;
}

export interface IdeaFamily {
  id: string;
  name: string;
  ideas: Idea[];
  /** The half of the panel it's in. */
  section?: string;
}

/** How many variations are open per idea id, so what you found stays in the list. */
export type OpenVariations = Record<string, number>;

/** Two sets of notes that would sound the same. */
export function sameNotes(a: Note[], b: Note[]): boolean {
  const key = (notes: Note[]) =>
    notes
      .map((n) => `${n.pitch}:${n.start}:${n.duration}:${n.velocity}`)
      .sort()
      .join('|');
  return a.length === b.length && key(a) === key(b);
}
