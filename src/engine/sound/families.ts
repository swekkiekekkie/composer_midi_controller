/**
 * Instrument families (P10, D64): what a lane's sound is. A family is an instrument (electric piano,
 * sub bass…), not a genre; a genre only picks one to start from. Every family has the same shared
 * controls and, from later batches on, one or two of its own. Plain data, so the engine, the panel and
 * the tests share it.
 *
 * M7 batch 1 has today's six sounds as families. The others in P10 come in the next batches.
 */

import type { LaneFunction } from '../model/types';

export type FamilyId = 'epiano' | 'stab' | 'pads' | 'pluck' | 'synthBass' | 'kit';

/** Settings by control id, each 0–100. */
export type SoundSettings = Record<string, number>;

export interface Control {
  id: string;
  name: string;
  /** What you hear, low to high. */
  hint: string;
  /** Changing it means the sound is made again (in the background); otherwise it's heard at once. */
  rerender?: true;
}

export interface Family {
  id: FamilyId;
  name: string;
  /** The lane roles it suits, first where it's most at home. */
  roles: LaneFunction[];
  /** One line: what it sounds like. */
  hint: string;
  /** Its own controls, after the shared ones. */
  own: Control[];
  /** Where each control starts, where it differs from 50. */
  defaults: SoundSettings;
}

/** The controls every family has (P10). */
export const SHARED_CONTROLS: Control[] = [
  { id: 'brightness', name: 'Brightness', hint: 'Dull to bright' },
  { id: 'length', name: 'Length', hint: 'Short stab to long ring' },
  { id: 'attack', name: 'Attack', hint: 'Hits to swells in' },
  { id: 'warmth', name: 'Warmth', hint: 'Clean to driven and thick' },
  { id: 'width', name: 'Width', hint: 'Narrow to wide and detuned', rerender: true },
  { id: 'space', name: 'Space', hint: 'Dry to in a room or hall' },
  { id: 'echo', name: 'Echo', hint: 'None to echoes on the beat' },
];

/** Where the shared controls start, for every family unless it says otherwise. */
const SHARED_DEFAULTS: SoundSettings = { brightness: 60, length: 50, attack: 0, warmth: 15, width: 50, space: 15, echo: 0 };

export const FAMILIES: Family[] = [
  { id: 'epiano', name: 'Electric piano', roles: ['chords', 'lead', 'bass'], hint: 'A soft tine with a little bite, ringing for about a second', own: [], defaults: { space: 25 } },
  { id: 'stab', name: 'Synth stab', roles: ['chords', 'lead'], hint: 'Detuned saws with a filter that closes fast: short, punchy chords', own: [], defaults: { length: 35, brightness: 65 } },
  { id: 'pads', name: 'Strings and pads', roles: ['chords', 'lead'], hint: 'Warm and detuned, swelling in and held', own: [], defaults: { attack: 45, length: 70, space: 35, width: 65 } },
  { id: 'pluck', name: 'Pluck', roles: ['lead', 'chords', 'bass'], hint: 'A short, bright synth note for riffs and arpeggios', own: [], defaults: { length: 35, brightness: 70 } },
  { id: 'synthBass', name: 'Synth bass', roles: ['bass'], hint: 'A round analogue bass with a short pluck', own: [], defaults: { space: 0, width: 30, brightness: 45 } },
  { id: 'kit', name: 'Drum kit', roles: ['drums'], hint: 'A synthesized 909-style kit', own: [], defaults: { space: 8, width: 0 } },
];

export const FAMILY_BY_ID = new Map(FAMILIES.map((f) => [f.id, f]));

export function family(id: FamilyId): Family {
  return FAMILY_BY_ID.get(id) ?? FAMILIES[0]!;
}

/** The families a lane of this function offers, those most at home there first. */
export function familiesFor(fn: LaneFunction): Family[] {
  return FAMILIES.filter((f) => f.roles.includes(fn)).sort((a, b) => a.roles.indexOf(fn) - b.roles.indexOf(fn));
}

/** Every control of a family: the shared ones, then its own. */
export function controlsOf(id: FamilyId): Control[] {
  return [...SHARED_CONTROLS, ...family(id).own];
}

/** A family's settings, filled in from its defaults and kept within 0–100. */
export function settingsOf(id: FamilyId, settings: SoundSettings | undefined): SoundSettings {
  const filled: SoundSettings = {};
  const defaults = { ...SHARED_DEFAULTS, ...family(id).defaults };
  for (const control of controlsOf(id)) {
    const value = settings?.[control.id] ?? defaults[control.id] ?? 50;
    filled[control.id] = Math.max(0, Math.min(100, Math.round(value)));
  }
  return filled;
}

/** The settings that change how a sound is made, not how it's played: the key for rendering it ahead. */
export function renderKey(id: FamilyId, settings: SoundSettings | undefined): string {
  const all = settingsOf(id, settings);
  return [id, ...controlsOf(id).filter((c) => c.rerender).map((c) => `${c.id}=${all[c.id]}`)].join('|');
}

/** Sounds from before M7, as families (FR-SN8). */
export const LEGACY_SOUNDS: Record<string, FamilyId> = { keys: 'epiano', stab: 'stab', pad: 'pads', pluck: 'pluck', bass: 'synthBass', kit: 'kit' };

export function isFamilyId(value: unknown): value is FamilyId {
  return typeof value === 'string' && FAMILY_BY_ID.has(value as FamilyId);
}
