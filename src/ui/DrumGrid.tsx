/**
 * The step grid for drums lanes (FR-E5, 07 "focused lane: a step grid for drums").
 *
 * One row per drum sound and one cell per 16th of the loop. Click a cell to add or remove a
 * hit; Shift-click to add an accented hit or switch a hit between normal and accented. The
 * playhead shows as a moving line over the cells.
 */

import { useMemo } from 'react';
import { audition } from '../audio/audition';
import { ACCENT_VELOCITY, DRUM_ROWS, NORMAL_VELOCITY } from '../engine/lenses/drums';
import { toggleHit } from '../engine/model/notes';
import { TICKS_PER_STEP } from '../engine/model/time';
import { currentPattern, patternTicks, type Lane } from '../engine/model/types';
import { getAppStore } from '../state/store';
import { tickToX, useCycle, usePlayhead, useWidth } from './grid';
import './drums.css';

export function DrumGrid({ lane }: { lane: Lane }) {
  // Columns span the song's longest pattern; steps past this lane's pattern repeat it faintly
  // and can't be clicked.
  const cycle = useCycle();
  const loopLength = patternTicks(currentPattern(lane));
  const steps = loopLength / TICKS_PER_STEP;
  const cycleSteps = cycle / TICKS_PER_STEP;
  const [cellsRef, width] = useWidth<HTMLDivElement>();
  const playhead = usePlayhead();

  // Velocity of each on-step hit, keyed by "pitch:step". Off-step hits aren't shown for now.
  const hits = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of currentPattern(lane).notes) {
      if (n.start % TICKS_PER_STEP !== 0 || n.start >= loopLength) continue;
      map.set(`${n.pitch}:${n.start / TICKS_PER_STEP}`, n.velocity);
    }
    return map;
  }, [lane, loopLength]);

  function toggle(pitch: number, step: number, accent: boolean) {
    const store = getAppStore().getState();
    store.focusLane(lane.id);
    // Placing a hit plays it; removing one stays quiet.
    const on = hits.get(`${pitch}:${step}`);
    if (on === undefined || (accent && on < ACCENT_VELOCITY)) audition(lane, [pitch], accent ? ACCENT_VELOCITY : NORMAL_VELOCITY);
    store.changeLane(lane.id, (l) => toggleHit(l, pitch, step * TICKS_PER_STEP, TICKS_PER_STEP, accent));
  }

  return (
    <div className="drum-grid" role="grid" aria-label={`${lane.name} steps`}>
      <div className="drum-labels">
        {DRUM_ROWS.map((row) => (
          <div key={row.id} className="drum-label">
            {row.label}
          </div>
        ))}
      </div>
      <div className="drum-cells" ref={cellsRef} style={{ gridTemplateColumns: `repeat(${cycleSteps}, 1fr)` }}>
        {DRUM_ROWS.map((row) =>
          Array.from({ length: cycleSteps }, (_, step) => {
            const repeat = step >= steps;
            const velocity = hits.get(`${row.pitch}:${step % steps}`);
            const classes = ['drum-cell'];
            if (repeat) classes.push('repeat');
            if (step % 4 === 0) classes.push('beat');
            if (step % 16 === 0) classes.push('bar');
            if (Math.floor(step / 4) % 2 === 1) classes.push('alt');
            if (velocity !== undefined) classes.push(velocity >= ACCENT_VELOCITY ? 'hit accent' : 'hit');
            return (
              <button
                key={`${row.id}-${step}`}
                type="button"
                role="gridcell"
                className={classes.join(' ')}
                aria-label={repeat ? `${row.label} step ${step + 1} (repeat)` : `${row.label} step ${step + 1}`}
                aria-pressed={velocity !== undefined}
                disabled={repeat}
                onClick={(e) => toggle(row.pitch, step, e.shiftKey)}
              >
                <span className="drum-mark" />
              </button>
            );
          }),
        )}
        {playhead !== null && width > 0 && (
          <div className="drum-playhead" style={{ left: tickToX(playhead, width, cycle) }} />
        )}
      </div>
    </div>
  );
}
