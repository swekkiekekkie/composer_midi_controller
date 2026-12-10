/**
 * What to play in a window of time. Pure, so the timing logic is tested without audio.
 *
 * The transport asks for events in [from, to), in absolute ticks since play was pressed. Each
 * lane loops at its own pattern's length, so a 1-bar drum loop repeats four times under a
 * 4-bar chord pattern. A window can cover the end of one pass and the start of the next.
 */

import { TICKS_PER_STEP, type Tick } from '../model/time';
import { currentPattern, patternTicks, type Id, type Song, type Swing } from '../model/types';

export interface NoteEvent {
  laneId: Id;
  pitch: number;
  velocity: number;
  /** Absolute tick, after swing. May be fractional. */
  tick: number;
  duration: Tick;
}

/**
 * Swing delays the offbeat of each pair (two 16ths, or two 8ths). At full swing the offbeat
 * lands at 75% of the pair instead of 50%. Only notes exactly on the offbeat move, so
 * hand-placed timing is left alone.
 */
export function swingOffset(start: Tick, swing: Swing): number {
  if (swing.amount <= 0) return 0;
  const pair = swing.grid === 16 ? 2 * TICKS_PER_STEP : 4 * TICKS_PER_STEP;
  if (start % pair !== pair / 2) return 0;
  return swing.amount * 0.25 * pair;
}

export function eventsInWindow(song: Song, from: number, to: number): NoteEvent[] {
  const events: NoteEvent[] = [];

  for (const lane of song.lanes) {
    if (lane.muted) continue;
    const pattern = currentPattern(lane);
    const length = patternTicks(pattern);
    const notes = pattern.notes;
    // Window edges are fractional ticks, so take every pass the window touches and let the
    // range check below decide. (Rounding `to - 1` here once skipped the first step of a pass
    // whenever a window ended less than a tick after the loop end.)
    const firstPass = Math.floor(from / length);
    const lastPass = Math.floor(to / length);
    for (let pass = firstPass; pass <= lastPass; pass++) {
      for (const note of notes) {
        if (note.start >= length) continue; // beyond a shortened pattern: kept, but silent
        const tick = pass * length + note.start;
        if (tick < from || tick >= to) continue;
        events.push({
          laneId: lane.id,
          pitch: note.pitch,
          velocity: note.velocity,
          tick: tick + swingOffset(note.start, song.swing),
          // A note never rings past the loop end, so it can't overlap its own next pass.
          duration: Math.max(1, Math.min(note.duration, length - note.start)),
        });
      }
    }
  }
  return events.sort((a, b) => a.tick - b.tick);
}
