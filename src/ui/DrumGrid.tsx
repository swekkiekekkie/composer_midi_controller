/**
 * The step grid for drums lanes (FR-E5, 07 "focused lane: a step grid for drums").
 *
 * One row per drum sound and one cell per 16th of the loop. Click a cell to add or remove a
 * hit; Shift-click to add an accented hit or switch a hit between normal and accented. The
 * playhead shows as a moving line over the cells.
 */

import { useMemo } from 'react';
import { ACCENT_VELOCITY, DRUM_ROWS } from '../engine/lenses/drums';
import { toggleHit } from '../engine/model/notes';
import { TICKS_PER_STEP, loopTicks } from '../engine/model/time';
import { currentPattern, type Lane } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { tickToX, usePlayhead, useWidth } from './grid';
import './drums.css';

export function DrumGrid({ lane }: { lane: Lane }) {
  const loopBars = useApp((s) => s.song.loopBars);
  const loopLength = loopTicks(loopBars);
  const steps = loopLength / TICKS_PER_STEP;
  const [cellsRef, width] = useWidth<HTMLDivElement>();
  const playhead = usePlayhead();

  // Velocity of each on-step hit, keyed by "pitch:step". Off-step hits aren't shown for now.
  const hits = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of currentPattern(lane).notes) {
      if (n.start % TICKS_PER_STEP !== 0) continue;
      map.set(`${n.pitch}:${n.start / TICKS_PER_STEP}`, n.velocity);
    }
    return map;
  }, [lane]);

  function toggle(pitch: number, step: number, accent: boolean) {
    const store = getAppStore().getState();
    store.focusLane(lane.id);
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
      <div className="drum-cells" ref={cellsRef} style={{ gridTemplateColumns: `repeat(${steps}, 1fr)` }}>
        {DRUM_ROWS.map((row) =>
          Array.from({ length: steps }, (_, step) => {
            const velocity = hits.get(`${row.pitch}:${step}`);
            const classes = ['drum-cell'];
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
                aria-label={`${row.label} step ${step + 1}`}
                aria-pressed={velocity !== undefined}
                onClick={(e) => toggle(row.pitch, step, e.shiftKey)}
              >
                <span className="drum-mark" />
              </button>
            );
          }),
        )}
        {playhead !== null && width > 0 && (
          <div className="drum-playhead" style={{ left: tickToX(playhead, width, loopLength) }} />
        )}
      </div>
    </div>
  );
}
