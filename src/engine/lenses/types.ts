/**
 * What a lens is made of (P6). Everything is data: named patterns per role, so the Ideas panel can
 * offer them by name and a subgenre can take some of them from another genre (D41, compose.ts).
 *
 * A lens never changes existing notes (P6). It orders and names what's offered, and shapes what's
 * created from now on.
 */

import type { LaneFunction, SoundId } from '../model/types';
import type { Mode } from '../theory/key';
import type { Midi } from '../theory/pitch';

/** How chords are voiced (P5): how many notes, whether the root is left to the bass, and where. */
export interface Texture {
  noteCount: number;
  rootless: boolean;
  /** Range for the chord's upper notes. */
  low: Midi;
  high: Midi;
}

/** One bar of 16ths as a step string (generators/rhythm.ts). Empty means a bar with no hits. */
export type Steps = string;

/**
 * Where a pattern comes from (A1):
 *
 * - **sourced:** a source in docs/09 gives this pattern, or describes it exactly.
 * - **derived:** put together from what sources describe.
 * - **mine:** common practice as far as I know, with no source found.
 */
export type Evidence = 'sourced' | 'derived' | 'mine';

interface Named {
  id: string;
  /** Short, as shown in the list. */
  name: string;
  /** One plain sentence: what you'll hear. */
  hint: string;
  evidence: Evidence;
  /** A record a source transcribed this from, so you can check it by ear. */
  heard?: string;
  /** The genre a subgenre took it from, filled in by compose.ts. */
  from?: string;
}

/** A rhythm for one role: stabs, a bass line, or one drum row. One, two or four bars. */
export interface NamedRhythm extends Named {
  bars: Steps[];
  /** The heading it's listed under in the Ideas panel. */
  family: string;
}

/** A whole drum groove: bars per row id (drums.ts). A row left out is silent. */
export interface NamedGroove extends Named {
  rows: Record<string, Steps[]>;
  /** The heading it's listed under. Plain "Grooves" if left out. */
  family?: string;
  /** The swing measured on the record, as the app's own amount for 16ths. Offered, never set by itself. */
  swing?: number;
}

/** A change at the end of the phrase: what each listed row plays in its last `steps` steps. */
export interface Fill extends Named {
  steps: number;
  rows: Record<string, Steps>;
}

/** A chord by scale degree ("1", "b3", "4") above the tonic, a quality id, and how many beats. */
export type VampChord = [degree: string, qualityId: string, beats: number];

/** Chords to start from, in any key. */
export interface Vamp extends Named {
  mode: Mode;
  chords: VampChord[];
  /** One chord shape moved around, as if sampled: every voice moves the same way. */
  parallel?: true;
}

/** How a genre usually moves. Shown when you ask, never set by itself. */
export interface Feel {
  text: string;
  /** What you can set with one click. Swing is the app's own amount, 0–1: 0.4 is 60% on an MPC. */
  presets: { name: string; tempo: number; swing: number; grid: 8 | 16 }[];
}

/** Everything a lens can offer, by role. A subgenre picks from these. */
export interface Roles {
  grooves: NamedGroove[];
  /** Alternatives for single drum rows, by row id. */
  rows: Record<string, NamedRhythm[]>;
  /** Small ones first, the biggest last. */
  fills: Fill[];
  chords: NamedRhythm[];
  bass: NamedRhythm[];
  vamps: Vamp[];
}

export interface Lens extends Roles {
  id: string;
  name: string;
  /** The heading in the lens menu. */
  group: string;
  /** What it is, in a sentence or two. */
  about: string;
  texture: Texture;
  sounds: Record<LaneFunction, SoundId>;
  /** Longest stab, in steps, when a rhythm is built against another lane or spread (R3, R10). */
  stabSteps: number;
  /** Drum rows that define the genre (F6): "More like this" never changes them. */
  anchors: string[];
  /** Extra percussion rows the genre uses (toms, congas, cowbell…), shown in its drum grid (D68). */
  drumRows?: string[];
  feel: Feel | null;
}

export const NO_ROLES: Roles = { grooves: [], rows: {}, fills: [], chords: [], bass: [], vamps: [] };
