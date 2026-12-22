/** Creating songs and lanes. */

import { hitsOf, tile } from '../generators/rhythm';
import { DRUM_ROWS, NORMAL_VELOCITY, velocityOf } from '../lenses/drums';
import { getLens, type Lens } from '../lenses/lenses';
import { startingSound } from '../sound/genreSounds';
import { newId } from './ids';
import { TICKS_PER_BAR, TICKS_PER_STEP, STEPS_PER_BAR, type LoopBars } from './time';
import { songCycleTicks, type Lane, type LaneFunction, type Note, type Song } from './types';

export function createSong(name = 'Untitled'): Song {
  const sceneId = newId('sc');
  return {
    version: 5,
    name,
    tempo: 120,
    swing: { amount: 0, grid: 16 },
    key: null,
    lensId: null,
    lanes: [],
    scenes: [{ id: sceneId, name: 'Scene 1', cells: {} }],
    currentSceneId: sceneId,
    arrangement: [],
    playMode: 'scene',
  };
}

const FUNCTION_NAMES: Record<LaneFunction, string> = {
  chords: 'Chords',
  bass: 'Bass',
  lead: 'Lead',
  drums: 'Drums',
};

export function functionName(fn: LaneFunction): string {
  return FUNCTION_NAMES[fn];
}

/** "Chords", then "Chords 2", "Chords 3"… */
function uniqueName(song: Song, fn: LaneFunction): string {
  const base = FUNCTION_NAMES[fn];
  const taken = new Set(song.lanes.map((l) => l.name));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base} ${n}`)) n++;
  return `${base} ${n}`;
}

/**
 * The OP-XY's tracks, as it comes out of the box (its guide, section 4): MIDI channels 1–8 play
 * tracks 1–8, with drums on 1 and 2, bass on 3, a pluck on 4, a lead on 5, a soft pluck on 6,
 * strings on 7 and a pad on 8. A new lane takes the first free one for its function, so it plays
 * the right sound on the device without setting anything. Drums go to 2 first, because the OP-XY
 * often sends channel 1 to whichever track is selected.
 */
export const OPXY_CHANNELS: Record<LaneFunction, number[]> = {
  drums: [2, 1],
  bass: [3],
  chords: [4, 8, 6, 7],
  lead: [5, 6, 7],
};

function freeChannel(song: Song, fn: LaneFunction): number {
  const used = new Set(song.lanes.map((l) => l.channel));
  for (const c of [...OPXY_CHANNELS[fn], ...Array.from({ length: 16 }, (_, i) => i + 1)]) if (!used.has(c)) return c;
  return 1;
}

/** The lens's first groove, repeated over the loop. */
export function lensDrumNotes(lens: Lens, loopBars: LoopBars): Note[] {
  const groove = lens.grooves[0];
  if (!groove) return [];
  const total = loopBars * STEPS_PER_BAR;
  return DRUM_ROWS.flatMap((row) => {
    const bars = groove.rows[row.id];
    if (!bars) return [];
    const { hits, phrase } = hitsOf(bars);
    return tile(hits, phrase, total).map((h) => ({
      id: newId('n'),
      pitch: row.pitch,
      start: h.step * TICKS_PER_STEP,
      duration: TICKS_PER_STEP,
      velocity: velocityOf(h, NORMAL_VELOCITY),
    }));
  });
}

/** A new lane's length: the longest pattern already in the song, but at most 4 bars (D76). */
function defaultLength(song: Song): LoopBars {
  return Math.min(songCycleTicks(song) / TICKS_PER_BAR, 4);
}

export function createLane(song: Song, fn: LaneFunction, lengthBars: LoopBars = defaultLength(song)): Lane {
  const lens = getLens(song.lensId);
  const patternId = newId('p');
  return {
    id: newId('l'),
    name: uniqueName(song, fn),
    function: fn,
    ...startingSound(song.lensId, fn), // the genre's first sound for this role (D67)
    channel: freeChannel(song, fn),
    muted: false,
    patterns: [
      {
        id: patternId,
        name: '1',
        lengthBars,
        notes: fn === 'drums' ? lensDrumNotes(lens, lengthBars) : [],
        chordSpans: [],
      },
    ],
    currentPatternId: patternId,
  };
}
