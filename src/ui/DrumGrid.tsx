/**
 * The step grid for drums lanes (FR-E5, 07 "focused lane: a step grid for drums").
 *
 * One row per drum sound and one cell per 16th of the loop. Click a cell to add or remove a
 * hit; Shift-click to add an accented hit, or to change how loud a hit is (accented, quiet,
 * normal). Click a row's name to select the row, for Ideas that leave the others alone, and
 * Shift-click to select more. The playhead shows as a moving line over the cells.
 *
 * A previewed idea shows as outlines where it adds a hit, and fades the hits it would remove.
 */

import { useMemo, useState, type MouseEvent } from 'react';
import { audition } from '../audio/audition';
import { ACCENT_VELOCITY, DRUM_ROWS, hitLevel, NORMAL_VELOCITY } from '../engine/lenses/drums';
import { getLens } from '../engine/lenses/lenses';
import { nextLevel, toggleHit } from '../engine/model/notes';
import { rangeAt, sameRanges } from '../engine/model/ranges';
import { TICKS_PER_STEP } from '../engine/model/time';
import { currentPattern, patternTicks, type Lane, type Note } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { BarRuler } from './BarRuler';
import { tickToX, useCycle, usePlayhead, useWidth } from './grid';
import { usePreviewed } from './previewed';
import { isOpxyName, useOutputName } from '../audio/midi';
import { mappedNote, noteName, unmapRow } from '../engine/model/kitMap';
import { mapOne, useMapping } from './kitMapping';
import { beatsIn } from './selectBeats';
import './drums.css';

/** Hits on a step, keyed by "pitch:step". Off-step hits aren't shown for now. */
function hitMap(notes: Note[], length: number): Map<string, Note> {
  const map = new Map<string, Note>();
  for (const n of notes) if (n.start % TICKS_PER_STEP === 0 && n.start < length) map.set(`${n.pitch}:${n.start / TICKS_PER_STEP}`, n);
  return map;
}

export function DrumGrid({ lane }: { lane: Lane }) {
  // Columns span the song's longest pattern; steps past this lane's pattern repeat it faintly
  // and can't be clicked.
  const cycle = useCycle();
  const loopLength = patternTicks(currentPattern(lane));
  const steps = loopLength / TICKS_PER_STEP;
  const cycleSteps = cycle / TICKS_PER_STEP;
  const [cellsRef, width] = useWidth<HTMLDivElement>();
  const playhead = usePlayhead();

  const hits = useMemo(() => hitMap(currentPattern(lane).notes, loopLength), [lane, loopLength]);
  const previewed = usePreviewed(lane);
  const added = previewed && hitMap(previewed.added, loopLength);
  const selection = useApp((s) => s.selection);
  const selected = beatsIn(selection, lane.id);
  const opxy = isOpxyName(useOutputName() ?? undefined);
  // The basic kit, plus extra percussion the genre uses, the pattern plays, a preview adds, or you asked for.
  const lensRows = getLens(useApp((s) => s.song.lensId)).drumRows ?? [];
  const [allRows, setAllRows] = useState(false);
  const used = new Set([...currentPattern(lane).notes, ...(previewed?.added ?? [])].map((n) => n.pitch));
  const rows = DRUM_ROWS.filter((r) => !r.extra || allRows || lensRows.includes(r.id) || used.has(r.pitch));
  const hidden = DRUM_ROWS.length - rows.length;
  const waiting = useMapping((s) => (s.laneId === lane.id ? s.rows[0] : undefined));

  /** Select a row over the selected beats, or the whole pattern. Again: let go of it. */
  function selectRow(e: MouseEvent, pitch: number) {
    const store = getAppStore().getState();
    const rows = selected?.rows ?? [];
    const others = rows.filter((p) => p !== pitch);
    const next = e.shiftKey ? (rows.includes(pitch) ? others : [...rows, pitch]) : rows.length === 1 && rows[0] === pitch ? [] : [pitch];
    const all = [{ start: 0, end: loopLength }];
    const whole = !selected || sameRanges(selected.ranges, all);
    if (next.length === 0 && whole) store.select(null);
    else store.select({ kind: 'span', laneId: lane.id, ranges: selected?.ranges ?? all, ...(next.length ? { rows: next } : {}) });
  }

  function toggle(pitch: number, step: number, level: boolean) {
    const store = getAppStore().getState();
    store.focusLane(lane.id);
    // Placing a hit or changing how loud it is plays it; removing one stays quiet.
    const on = hits.get(`${pitch}:${step}`)?.velocity;
    if (on === undefined) audition(lane, [pitch], level ? ACCENT_VELOCITY : NORMAL_VELOCITY);
    else if (level) audition(lane, [pitch], nextLevel(on));
    store.changeLane(lane.id, (l) => toggleHit(l, pitch, step * TICKS_PER_STEP, TICKS_PER_STEP, level));
  }

  const inSelection = (pitch: number, step: number) => {
    return !!selected && !!rangeAt(selected.ranges, step * TICKS_PER_STEP) && (!selected.rows || selected.rows.includes(pitch));
  };

  return (
    <div className="drum-grid" role="grid" aria-label={`${lane.name} steps`}>
      <div className="drum-labels">
        <div className="ruler-gap" />
        {rows.map((row) => {
          const on = selected?.rows?.includes(row.pitch) ?? false;
          const label = (
            <button key={row.id} type="button" className={`drum-label${on ? ' on' : ''}`} aria-pressed={on} aria-label={`Select ${row.label} row`} title="Select this row (Shift for more than one)" onClick={(e) => selectRow(e, row.pitch)}>
              {row.label}
            </button>
          );
          if (!opxy) return label;
          // With an OP-XY: whether the row has a sound of its kit (D54). ⊘ none, ◉ mapped, ◌ waiting for a key.
          const note = mappedNote(lane, row.pitch);
          const state = waiting === row.pitch ? 'waiting' : note === undefined ? 'unmapped' : 'mapped';
          const title =
            state === 'waiting'
              ? `Picking a key on the OP-XY for ${row.label}`
              : state === 'unmapped'
                ? `${row.label} isn’t mapped, so the OP-XY doesn’t play it. Click to pick its key.`
                : `${row.label} plays ${noteName(note!)} on the OP-XY. Click to pick another key, right-click to unmap.`;
          return (
            <div key={row.id} className="drum-label-row">
              <button
                type="button"
                className={`kit-icon ${state}`}
                aria-label={`Map ${row.label} to the OP-XY`}
                data-state={state}
                title={title}
                onClick={() => mapOne(lane, row.pitch)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (note !== undefined) getAppStore().getState().changeLane(lane.id, (l) => unmapRow(l, row.pitch));
                }}
              >
                {state === 'waiting' ? '◌' : state === 'unmapped' ? '⊘' : '◉'}
              </button>
              {label}
            </div>
          );
        })}
        {(hidden > 0 || allRows) && (
          <button type="button" className="drum-more" title="Toms, congas, bongos, cowbell, crash" onClick={() => setAllRows(!allRows)}>
            {allRows ? 'Fewer rows' : `+ ${hidden} more`}
          </button>
        )}
      </div>
      <div>
        <BarRuler lane={lane} />
        <div className="drum-cells" ref={cellsRef} style={{ gridTemplateColumns: `repeat(${cycleSteps}, 1fr)` }}>
          {rows.map((row) =>
            Array.from({ length: cycleSteps }, (_, step) => {
              const repeat = step >= steps;
              const at = `${row.pitch}:${step % steps}`;
              const hit = hits.get(at);
              const ghost = added?.get(at);
              const shown = ghost ?? hit;
              const classes = ['drum-cell'];
              if (repeat) classes.push('repeat');
              if (step % 4 === 0) classes.push('beat');
              if (step % 16 === 0) classes.push('bar');
              if (Math.floor(step / 4) % 2 === 1) classes.push('alt');
              if (inSelection(row.pitch, step)) classes.push('selected');
              if (shown) classes.push('hit', hitLevel(shown.velocity));
              if (ghost) classes.push('adding');
              else if (hit && previewed?.removed.has(hit.id)) classes.push('removing');
              return (
                <button
                  key={`${row.id}-${step}`}
                  type="button"
                  role="gridcell"
                  className={classes.join(' ')}
                  aria-label={`${row.label} step ${step + 1}${repeat ? ' (repeat)' : ''}`}
                  aria-pressed={hit !== undefined}
                  disabled={repeat}
                  onClick={(e) => toggle(row.pitch, step, e.shiftKey)}
                >
                  <span className="drum-mark" />
                </button>
              );
            }),
          )}
          {playhead !== null && width > 0 && <div className="drum-playhead" style={{ left: tickToX(playhead, width, cycle) }} />}
        </div>
      </div>
    </div>
  );
}
