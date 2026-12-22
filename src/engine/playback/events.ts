/**
 * What to play in a window of time. Pure, so the timing logic is tested without audio.
 *
 * The transport asks for events in [from, to), in absolute ticks since play was pressed. Each
 * lane loops at its own pattern's length, so a 1-bar drum loop repeats four times under a
 * 4-bar chord pattern. A window can cover the end of one pass and the start of the next.
 */

import { TICKS_PER_STEP, type Tick } from '../model/time';
import { currentPattern, isSilent, patternTicks, type Id, type Song, type Swing } from '../model/types';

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
 * hand-placed timing is left alone. The end of a note moves the same way, so a note before a swung one
 * is held until it, and the swung one is shorter and stops in time for the next.
 */
export function swingOffset(start: Tick, swing: Swing): number {
  if (swing.amount <= 0) return 0;
  const pair = swing.grid === 16 ? 2 * TICKS_PER_STEP : 4 * TICKS_PER_STEP;
  if (start % pair !== pair / 2) return 0;
  return swing.amount * 0.25 * pair;
}

/**
 * The notes to play in [from, to), in ticks since the pass began. `cycle` is how long the pass lasts: the
 * caller works it out once, from the scene as you hear it (arrangement.ts `sceneCycleTicks`), and keeps it
 * for the whole pass. It is an argument because the song handed in here may be a stem or a solo, whose
 * lanes are muted, and a muted lane mustn't shorten the pass (reconciliation C1).
 *
 * Every lane loops at its own pattern length inside the cycle, from the cycle's start, and is cut at its
 * end: a 1-bar drum loop repeats four times in a 4-bar cycle, and a 3-bar lane in a 4-bar cycle plays its
 * first bar again at bar 4, then everything restarts. When every length divides the cycle, that is just
 * each lane looping at its own length. A window can cover the end of one cycle and the start of the next.
 */
export function eventsInWindow(song: Song, from: number, to: number, cycle: Tick): NoteEvent[] {
  const events: NoteEvent[] = [];

  for (const lane of song.lanes) {
    if (isSilent(lane)) continue;
    const pattern = currentPattern(lane);
    const length = patternTicks(pattern);
    const notes = pattern.notes;
    // Window edges are fractional ticks, so take every pass the window touches and let the
    // range check below decide. (Rounding `to - 1` here once skipped the first step of a pass
    // whenever a window ended less than a tick after the loop end.)
    const firstCycle = Math.floor(from / cycle);
    const lastCycle = Math.floor(to / cycle);
    for (let c = firstCycle; c <= lastCycle; c++) {
      const cycleEnd = (c + 1) * cycle;
      for (let offset = 0; offset < cycle; offset += length) {
        const base = c * cycle + offset;
        if (base + length <= from || base >= to) continue;
        for (const note of notes) {
          if (note.start >= length) continue; // beyond a shortened pattern: kept, but silent
          const tick = base + note.start;
          if (tick >= cycleEnd || tick < from || tick >= to) continue;
          // A note never rings past its loop end, so it can't overlap its own next pass, nor past the cycle end.
          const start = note.start + swingOffset(note.start, song.swing);
          const end = Math.min(note.start + note.duration, length, cycle - offset);
          events.push({
            laneId: lane.id,
            pitch: note.pitch,
            velocity: note.velocity,
            tick: base + start,
            duration: Math.max(1, end + swingOffset(end, song.swing) - start),
          });
        }
      }
    }
  }
  return events.sort((a, b) => a.tick - b.tick);
}
