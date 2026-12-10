/**
 * The step grid for drums lanes (FR-E5, 07 "focused lane: a step grid for drums").
 *
 * One row per drum sound and one cell per 16th of the loop. Click a cell to add or remove a
 * hit; Shift-click to add an accented hit or switch a hit between normal and accented; Alt-click
 * to lock a hit for re-rolls. Each row's padlock locks the whole row, hits and rests (S4).
 * Above the cells, the other lanes' hits show faintly (FR-T4). The playhead shows as a moving
 * line over the cells.
 */

import { useMemo } from 'react';
import { audition } from '../audio/audition';
import { ACCENT_VELOCITY, DRUM_ROWS, NORMAL_VELOCITY } from '../engine/lenses/drums';
import { toggleHit, toggleLock, toggleRowLock } from '../engine/model/notes';
import { TICKS_PER_STEP } from '../engine/model/time';
import { currentPattern, patternTicks, type Lane, type Note } from '../engine/model/types';
import { useApp } from '../state/store';
import { otherOnsetSteps } from './otherHits';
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

  // Each on-step hit, keyed by "pitch:step". Off-step hits aren't shown for now.
  const hits = useMemo(() => {
    const map = new Map<string, Note>();
    for (const n of currentPattern(lane).notes) {
      if (n.start % TICKS_PER_STEP !== 0 || n.start >= loopLength) continue;
      map.set(`${n.pitch}:${n.start / TICKS_PER_STEP}`, n);
    }
    return map;
  }, [lane, loopLength]);
  const lockedRows = new Set(currentPattern(lane).lockedRows ?? []);
  // Locks and the other lanes' hits belong to the rhythm tools, and show only while they're open.
  const tools = useApp((s) => s.toolsOpen[lane.id] ?? false);

  function toggle(pitch: number, step: number, accent: boolean) {
    const store = getAppStore().getState();
    store.focusLane(lane.id);
    // Placing a hit plays it; removing one stays quiet.
    const on = hits.get(`${pitch}:${step}`)?.velocity;
    if (on === undefined || (accent && on < ACCENT_VELOCITY)) audition(lane, [pitch], accent ? ACCENT_VELOCITY : NORMAL_VELOCITY);
    store.changeLane(lane.id, (l) => toggleHit(l, pitch, step * TICKS_PER_STEP, TICKS_PER_STEP, accent));
  }

  function lockHit(pitch: number, step: number) {
    const hit = hits.get(`${pitch}:${step}`);
    if (hit) getAppStore().getState().changeLane(lane.id, (l) => toggleLock(l, [hit.id]));
  }

  return (
    <div className={`drum-grid${tools ? ' with-tools' : ''}`} role="grid" aria-label={`${lane.name} steps`}>
      <div className="drum-labels">
        {tools && (
          <div className="drum-label context-label" title="The other lanes' hits">
            others
          </div>
        )}
        {DRUM_ROWS.map((row) => {
          const locked = lockedRows.has(row.pitch);
          return (
            <div key={row.id} className={`drum-label${locked ? ' locked' : ''}`}>
              <span>{row.label}</span>
              {tools && (
                <button
                  className={`row-lock${locked ? ' on' : ''}`}
                  aria-label={`Lock ${row.label} row`}
                  aria-pressed={locked}
                  title={locked ? 'Unlock: re-rolls may change this row' : 'Lock: re-rolls keep this row as it is'}
                  onClick={() => getAppStore().getState().changeLane(lane.id, (l) => toggleRowLock(l, row.pitch))}
                >
                  {locked ? '🔒' : '🔓'}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className="drum-cells" ref={cellsRef} style={{ gridTemplateColumns: `repeat(${cycleSteps}, 1fr)` }}>
        {tools && <OtherHits lane={lane} cycleSteps={cycleSteps} />}
        {DRUM_ROWS.map((row) =>
          Array.from({ length: cycleSteps }, (_, step) => {
            const repeat = step >= steps;
            const hit = hits.get(`${row.pitch}:${step % steps}`);
            const velocity = hit?.velocity;
            const classes = ['drum-cell'];
            if (tools && hit?.locked) classes.push('locked');
            if (tools && lockedRows.has(row.pitch)) classes.push('row-locked');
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
                aria-label={repeat ? `${row.label} step ${step + 1} (repeat)` : `${row.label} step ${step + 1}${hit?.locked ? ' (locked)' : ''}`}
                aria-pressed={velocity !== undefined}
                disabled={repeat}
                onClick={(e) => (e.altKey && tools ? lockHit(row.pitch, step) : toggle(row.pitch, step, e.shiftKey))}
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

/**
 * The other lanes' hits, faintly, one mark per step (FR-T4, P2 option C). The lane this one
 * builds against, if any, shows a little stronger.
 */
function OtherHits({ lane, cycleSteps }: { lane: Lane; cycleSteps: number }) {
  const song = useApp((s) => s.song);
  const source = useApp((s) => s.rhythmSources[lane.id]);
  const { all, reference } = otherOnsetSteps(song, lane.id, source?.kind === 'against' ? source.laneId : null);
  return (
    <>
      {Array.from({ length: cycleSteps }, (_, step) => (
        <div
          key={`ctx-${step}`}
          className={`drum-context${reference.has(step) ? ' ref' : all.has(step) ? ' on' : ''}`}
          data-step={step}
        />
      ))}
    </>
  );
}
