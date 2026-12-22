/**
 * The song model (P2, P4, D15).
 *
 * Notes are the only truth. A chord span is a marker saying which chord a stretch of a lane
 * is based on; the notes themselves are what plays (P2). Every lane owns its notes, and no
 * lane ever changes another (D9).
 *
 * All model objects are plain JSON-safe data, so they can be saved and compared directly.
 */

import type { Mode } from '../theory/key';
import type { FamilyId } from '../sound/families';
import type { Midi, SpelledNote } from '../theory/pitch';
import { loopTicks, type LoopBars, type Tick } from './time';

export type Id = string;

/** What a lane is for (D15). The name "function" isn't final. */
export type LaneFunction = 'chords' | 'bass' | 'lead' | 'drums';

export const LANE_FUNCTIONS: LaneFunction[] = ['chords', 'bass', 'lead', 'drums'];

/** A lane's browser sound: an instrument family (P10, sound/families.ts). */
export type SoundId = FamilyId;

export interface Note {
  id: Id;
  pitch: Midi;
  start: Tick;
  duration: Tick;
  /** 1–127. */
  velocity: number;
}

/** A chord as stored: JSON-safe, with the quality referenced by id. */
export interface ChordRef {
  root: SpelledNote;
  qualityId: string;
  bass?: SpelledNote;
}

export interface ChordSpan {
  id: Id;
  start: Tick;
  end: Tick;
  chord: ChordRef;
}

/**
 * "That's not it" (FR-A9): you rejected the reading `instead` over these ticks of a chords
 * pattern, in favour of `chord`. It applies only while the app would still read `instead`.
 */
export interface ReadingOverride {
  start: Tick;
  end: Tick;
  instead: string;
  chord: ChordRef;
}

export interface Pattern {
  id: Id;
  /** Short: "1", "2", or what you call it. */
  name: string;
  /** Each pattern loops at its own length, as on the OP-XY. */
  lengthBars: LoopBars;
  notes: Note[];
  /** Only used by chords lanes for now. */
  chordSpans: ChordSpan[];
  /** Readings you corrected, in chords lanes (FR-A9). */
  readingOverrides?: ReadingOverride[];
}

export interface Lane {
  id: Id;
  name: string;
  function: LaneFunction;
  sound: SoundId;
  /** How the sound is shaped: control id to 0–100. Missing controls take the family's default (P10). */
  soundSettings?: Record<string, number>;
  /** MIDI channel, 1–16. */
  channel: number;
  /**
   * Silent in playback. Muting is per scene (it is the scene's cell); this is the projection of the
   * edited scene's cell, kept in step by scenes.ts. Not an edit, so it isn't part of undo.
   */
  muted: boolean;
  /**
   * Fader position 0-100 (100 = unity, 0 = silent; engine/sound/mix.ts). Missing means the lane's
   * default level, which follows its instrument. A listening level, not an edit, so not part of undo.
   */
  volume?: number;
  /** At least one (D10). */
  patterns: Pattern[];
  /** The one you see: the projection of the edited scene's cell, kept in step by scenes.ts. */
  currentPatternId: Id;
  /** Drums only: which OP-XY note each row plays (kitMap.ts, D54). Row pitch to device note. */
  kitMap?: Record<string, Midi>;
}

/** What one lane does in one scene: which pattern, and whether it is muted there (D77). */
export interface SceneCell {
  patternId: Id;
  muted: boolean;
}

/** Which pattern each lane plays, and whether it is muted, together (FR-P2). See scenes.ts. */
export interface Scene {
  id: Id;
  name: string;
  /** One cell per lane. A missing cell reads as the lane's first pattern, muted. */
  cells: Record<Id, SceneCell>;
}

/** One block of the song: a scene, played `repeats` whole cycles (arrangement.ts). */
export interface Section {
  id: Id;
  sceneId: Id;
  /** 1 to MAX_REPEATS. */
  repeats: number;
}

/** What Play does: loop the edited scene, or play the arrangement. */
export type PlayModeSetting = 'scene' | 'song';

export interface SongKey {
  tonic: SpelledNote;
  mode: Mode;
}

export interface Swing {
  /** 0 = straight, 1 = heaviest swing (the offbeat at 75% of the pair). */
  amount: number;
  /** Which offbeats swing: 8ths or 16ths. */
  grid: 8 | 16;
}

export interface Song {
  version: 5;
  /** Shown in the song menu and used as the file name when saving to a file. */
  name: string;
  tempo: number;
  swing: Swing;
  /** Null until set. Reading it from the music comes with analysis (M2). */
  key: SongKey | null;
  /** One lens for the whole song for now (FR-L7). Null means no lens. */
  lensId: string | null;
  lanes: Lane[];
  /** At least one. */
  scenes: Scene[];
  /** The scene being edited. Its cells are projected onto the lanes (scenes.ts). */
  currentSceneId: Id;
  /** The song: scenes in a row. May be empty. */
  arrangement: Section[];
  playMode: PlayModeSetting;
}

/** Whether you don't hear a lane in the edited scene: it is muted there. */
export const isSilent = (lane: Lane): boolean => lane.muted;

/** How long a pattern is, in ticks. */
export function patternTicks(pattern: Pattern): Tick {
  return loopTicks(pattern.lengthBars);
}

/**
 * The cycle every editor shows: the longest current pattern, so all lanes line up. Shorter
 * patterns repeat inside it; a length that doesn't divide it evenly (3 bars in 4) leaves a
 * partial last repeat, which is cut at the cycle end. This is the *display* cycle: it counts muted lanes, so lanes
 * keep lining up while you edit. What a pass lasts is `sceneCycleTicks` (arrangement.ts), which doesn't.
 */
export function songCycleTicks(song: Song): Tick {
  if (song.lanes.length === 0) return loopTicks(4);
  return Math.max(...song.lanes.map((l) => patternTicks(currentPattern(l))));
}

export function currentPattern(lane: Lane): Pattern {
  const pattern = lane.patterns.find((p) => p.id === lane.currentPatternId);
  if (!pattern) throw new Error(`Lane ${lane.id} has no pattern ${lane.currentPatternId}`);
  return pattern;
}
