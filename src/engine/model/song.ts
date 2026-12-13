/** Creating songs and lanes. */

import { hitsOf, tile } from '../generators/rhythm';
import { DRUM_ROWS, NORMAL_VELOCITY, velocityOf } from '../lenses/drums';
import { getLens, type Lens } from '../lenses/lenses';
import { newId } from './ids';
import { TICKS_PER_BAR, TICKS_PER_STEP, STEPS_PER_BAR, type LoopBars } from './time';
import { songCycleTicks, type Lane, type LaneFunction, type Note, type Song } from './types';

export function createSong(name = 'Untitled'): Song {
  const sceneId = newId('sc');
  return {
    version: 4,
    name,
    tempo: 120,
    swing: { amount: 0, grid: 16 },
    key: null,
    lensId: null,
    lanes: [],
    scenes: [{ id: sceneId, name: 'Scene 1', patterns: {} }],
    currentSceneId: sceneId,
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

function freeChannel(song: Song): number {
  const used = new Set(song.lanes.map((l) => l.channel));
  for (let c = 1; c <= 16; c++) if (!used.has(c)) return c;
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

/** A new lane's length: the longest pattern already in the song, or 4 bars. */
function defaultLength(song: Song): LoopBars {
  return (songCycleTicks(song) / TICKS_PER_BAR) as LoopBars;
}

export function createLane(song: Song, fn: LaneFunction, lengthBars: LoopBars = defaultLength(song)): Lane {
  const lens = getLens(song.lensId);
  const patternId = newId('p');
  return {
    id: newId('l'),
    name: uniqueName(song, fn),
    function: fn,
    sound: lens.sounds[fn],
    channel: freeChannel(song),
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
    resting: false,
  };
}
