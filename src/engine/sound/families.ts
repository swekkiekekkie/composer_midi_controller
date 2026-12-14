/**
 * Instrument families (P10, D64, D67): what a lane's sound is. A family is an instrument (electric
 * piano, synth bass…), not a genre; a genre offers named sounds made from them (genreSounds.ts).
 * Each family has its own controls first, then only the shared ones that make sense for it, some
 * under a name that suits it (a kit's Length is its Decay). Plain data, so the engine, the panel and
 * the tests share it.
 *
 * M7 has today's six sounds as families so far. The others in P10 come in the next batches.
 */

import type { LaneFunction } from '../model/types';
import { FAMILIES as BASSES } from './catalog/basses';
import { FAMILIES as KEYS } from './catalog/keys';
import { FAMILIES as LEADS_AND_DRUMS } from './catalog/leadsAndDrums';

/** A family's id: 'epiano', 'organ', 'kit808'… The families are listed below and in catalog/. */
export type FamilyId = string;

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

/** Every control any family has. The shared ones, then each family's own. */
const CONTROLS: Record<string, Control> = {
  brightness: { id: 'brightness', name: 'Brightness', hint: 'Dull to bright' },
  length: { id: 'length', name: 'Length', hint: 'Short stab to long ring' },
  attack: { id: 'attack', name: 'Attack', hint: 'Hits to swells in' },
  warmth: { id: 'warmth', name: 'Warmth', hint: 'Clean to driven and thick' },
  width: { id: 'width', name: 'Width', hint: 'Narrow to wide and detuned', rerender: true },
  space: { id: 'space', name: 'Space', hint: 'Dry to in a room or hall' },
  echo: { id: 'echo', name: 'Echo', hint: 'None to echoes on the beat (a dotted 8th)' },
  bark: { id: 'bark', name: 'Bark', hint: 'Soft and round to a bright bite on every note', rerender: true },
  tremolo: { id: 'tremolo', name: 'Tremolo', hint: 'Still to pulsing, as on a vintage electric piano' },
  snap: { id: 'snap', name: 'Snap', hint: 'Slow, soft filter to a fast, deep one that closes at once', rerender: true },
  grit: { id: 'grit', name: 'Grit', hint: 'Clean to crunchy, like an old sampler', rerender: true },
  air: { id: 'air', name: 'Air', hint: 'Smooth to breathy on top', rerender: true },
  pluck: { id: 'pluck', name: 'Pluck', hint: 'Round and soft to a plucked, bright start', rerender: true },
  shape: { id: 'shape', name: 'Shape', hint: 'Buzzy saw to hollow square', rerender: true },
  tune: { id: 'tune', name: 'Tune', hint: 'Down an octave to up one; 50 is as made' },
};

/** The controls every family could share, in the order they're shown after a family's own. */
export const SHARED_IDS = ['brightness', 'length', 'attack', 'warmth', 'width', 'space', 'echo'] as const;

export interface Family {
  id: FamilyId;
  name: string;
  /** The lane roles it suits, first where it's most at home. */
  roles: LaneFunction[];
  /** One line: what it sounds like. */
  hint: string;
  /** Its controls, in order: its own first, then the shared ones that make sense for it. */
  controls: string[];
  /** Controls only this family has, defined here rather than in the shared list. */
  ownControls?: Control[];
  /** Other names for shared controls on this family. */
  names?: Record<string, string>;
  /** Where each control starts, where it differs from the shared defaults. */
  defaults: SoundSettings;
}

/** Where controls start, for every family unless it says otherwise. */
const DEFAULTS: SoundSettings = {
  brightness: 60, length: 50, attack: 0, warmth: 15, width: 50, space: 15, echo: 0,
  bark: 40, tremolo: 0, snap: 50, grit: 0, air: 20, pluck: 50, shape: 25, tune: 50,
};

const CORE: Family[] = [
  {
    id: 'epiano', name: 'Electric piano', roles: ['chords', 'lead', 'bass'],
    hint: 'A soft tine with a little bite, ringing for about a second',
    controls: ['bark', 'tremolo', 'brightness', 'length', 'warmth', 'space', 'echo'],
    defaults: { space: 25 },
  },
  {
    id: 'stab', name: 'Synth stab', roles: ['chords', 'lead'],
    hint: 'Detuned saws with a filter that closes fast: short, punchy chords',
    controls: ['snap', 'grit', 'brightness', 'length', 'width', 'space', 'echo'],
    defaults: { length: 35, brightness: 65 },
  },
  {
    id: 'pads', name: 'Strings and pads', roles: ['chords', 'lead'],
    hint: 'Warm and detuned, swelling in and held',
    controls: ['air', 'attack', 'brightness', 'length', 'width', 'space', 'echo'],
    names: { width: 'Ensemble' },
    defaults: { attack: 45, length: 70, space: 35, width: 65 },
  },
  {
    id: 'pluck', name: 'Pluck', roles: ['lead', 'chords', 'bass'],
    hint: 'A short, bright synth note for riffs and arpeggios',
    controls: ['snap', 'brightness', 'length', 'width', 'space', 'echo'],
    defaults: { length: 35, brightness: 70 },
  },
  {
    id: 'synthBass', name: 'Synth bass', roles: ['bass'],
    hint: 'A round analogue bass with a short pluck',
    controls: ['pluck', 'shape', 'brightness', 'length', 'warmth'],
    defaults: { space: 0, width: 30, brightness: 45 },
  },
  {
    id: 'kit', name: 'Drum kit', roles: ['drums'],
    hint: 'A synthesized 909-style kit',
    controls: ['tune', 'grit', 'brightness', 'length', 'warmth', 'space'],
    names: { length: 'Decay', warmth: 'Drive', space: 'Room' },
    defaults: { space: 8, width: 0 },
  },
];

/** Every family: the first six, then those in catalog/ (D68). */
export const FAMILIES: Family[] = [...CORE, ...KEYS, ...BASSES, ...LEADS_AND_DRUMS];

export const FAMILY_BY_ID = new Map(FAMILIES.map((f) => [f.id, f]));

export function family(id: FamilyId): Family {
  return FAMILY_BY_ID.get(id) ?? FAMILIES[0]!;
}

/** The families a lane of this function offers, those most at home there first. */
export function familiesFor(fn: LaneFunction): Family[] {
  return FAMILIES.filter((f) => f.roles.includes(fn)).sort((a, b) => a.roles.indexOf(fn) - b.roles.indexOf(fn));
}

/** A family's controls, in order, under the names they have on it. */
export function controlsOf(id: FamilyId): Control[] {
  const f = family(id);
  return f.controls.map((c) => {
    const control = f.ownControls?.find((o) => o.id === c) ?? CONTROLS[c] ?? { id: c, name: c, hint: '' };
    return { ...control, name: f.names?.[c] ?? control.name };
  });
}

/** A family's settings, filled in from its defaults and kept within 0–100. Only its own controls. */
export function settingsOf(id: FamilyId, settings: SoundSettings | undefined): SoundSettings {
  const filled: SoundSettings = {};
  const defaults = { ...DEFAULTS, ...family(id).defaults };
  for (const control of family(id).controls) {
    const value = settings?.[control] ?? defaults[control] ?? 50;
    filled[control] = Math.max(0, Math.min(100, Math.round(value)));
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
