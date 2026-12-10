/**
 * The piano roll for chords, bass and lead lanes (FR-E3, FR-E4).
 *
 * Mouse:
 * - Click a note to select it; Shift-click adds or removes it. Double-click selects the whole
 *   stab, every note starting at the same moment (D22).
 * - Drag a selected note to move the selection in time and pitch, or its right edge to resize.
 * - Drag on empty space to draw a selection rectangle (Shift adds to the selection). A click
 *   without dragging adds a one-step note.
 * - Right-click a note to delete it. Keep the right button down and sweep to delete several.
 *
 * The roll covers the whole piano range, so no note is ever out of reach. It opens on the
 * notes, or on the lane function's home register when there are none (engine/model/registers).
 *
 * While dragging, the change is only previewed locally; one store change is made on release,
 * so a drag is a single undo step. Other lanes' onsets show faintly above the roll (P2).
 * The mouse position is reported to the clipboard, so Ctrl+V pastes where you point.
 */

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { audition } from '../audio/audition';
import { addNote, deleteNotes, moveNotes, resizeNotes, stabGroup } from '../engine/model/notes';
import { TICKS_PER_BEAT, TICKS_PER_BAR, TICKS_PER_STEP, type Tick } from '../engine/model/time';
import { FULL_RANGE, registerCentre } from '../engine/model/registers';
import { currentPattern, patternTicks, type Id, type Lane, type Note } from '../engine/model/types';
import { laneFits } from '../engine/analysis/fit';
import { setPasteTarget } from '../state/clipboard';
import { useHarmony } from '../state/harmony';
import { getAppStore, useApp } from '../state/store';
import { repeatOffsets, tickToX, useCycle, usePlayhead, useWidth, xToStep } from './grid';
import './editors.css';

const ROW_HEIGHT = 10;
const VIEW_HEIGHT = 240;
const RESIZE_GRIP = 6;
/** How far the mouse must move before a press on empty space counts as a drag. */
const DRAG_THRESHOLD = 4;
const BLACK_KEYS = new Set([1, 3, 6, 8, 10]);

type Drag =
  /** Pressed on empty space; becomes a marquee if the mouse moves, a new note if not. */
  | { kind: 'pending'; x: number; y: number; additive: boolean }
  | { kind: 'marquee'; x0: number; y0: number; x1: number; y1: number; additive: boolean }
  | { kind: 'move'; ids: Id[]; originX: number; originY: number; dTicks: Tick; dPitch: number }
  | { kind: 'resize'; ids: Id[]; originX: number; dTicks: Tick }
  | { kind: 'erase'; ids: Id[] };

export function PianoRoll({ lane }: { lane: Lane }) {
  const song = useApp((s) => s.song);
  const selection = useApp((s) => s.selection);
  const playhead = usePlayhead();
  const [boxRef, width] = useWidth<HTMLDivElement>();
  const scrollRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);

  const { low, high } = FULL_RANGE;
  const height = (high - low + 1) * ROW_HEIGHT;
  // The roll spans the song's longest pattern so it lines up with the other lanes; this lane's
  // own pattern may be shorter, and is edited only within its own length (loopLength).
  const cycle = useCycle();
  const pattern = currentPattern(lane);
  const loopLength = patternTicks(pattern);
  const stepWidth = width / (cycle / TICKS_PER_STEP);
  const selectedIds = new Set(selection?.kind === 'notes' && selection.laneId === lane.id ? selection.noteIds : []);
  // Note colours by fit with the harmony (FR-A6), and notes marked as clashes after an edit
  // through the analysed chords lane (FR-A5).
  const showFit = useApp((s) => s.showFit && s.showAnalysis);
  const rhythmSource = useApp((s) => s.rhythmSources[lane.id]);
  // The other lanes' hits and locks belong to the rhythm tools: shown only while they're open.
  const tools = useApp((s) => s.toolsOpen[lane.id] ?? false);
  const harmony = useHarmony();
  const fits = showFit ? laneFits(lane, harmony, cycle) : new Map();
  const pending = useApp((s) => s.pendingClashes);
  const markedIds = new Set(pending?.clashes.filter((c) => c.laneId === lane.id).flatMap((c) => c.noteIds) ?? []);

  const yOf = (pitch: number) => (high - pitch) * ROW_HEIGHT;
  const xOf = (tick: Tick) => tickToX(tick, width, cycle);
  /** The step under x, kept inside this lane's pattern. */
  const stepAt = (x: number) => Math.min(loopLength / TICKS_PER_STEP - 1, xToStep(x, width, cycle));
  const pitchAt = (y: number) => Math.min(high, Math.max(low, high - Math.floor(y / ROW_HEIGHT)));

  // Start scrolled to the notes, or to the function's home register.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const pitches = currentPattern(lane).notes.map((n) => n.pitch);
    const centre = pitches.length ? pitches.reduce((a, b) => a + b, 0) / pitches.length : registerCentre(lane.function);
    el.scrollTop = Math.max(0, yOf(centre) - VIEW_HEIGHT / 2);
    // Only when a different lane is shown, or once the roll is first drawn (it isn't until its
    // width is known, and scrolling an empty box does nothing).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lane.id, width > 0]);

  // When notes appear outside the visible part (say, a chord was just entered), bring them into
  // view. Only reacts to the lowest and highest pitch changing, so it doesn't fight scrolling.
  const pitches = pattern.notes.map((n) => n.pitch);
  const lowest = pitches.length ? Math.min(...pitches) : null;
  const highest = pitches.length ? Math.max(...pitches) : null;
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || lowest === null || highest === null) return;
    const top = yOf(highest);
    const bottom = yOf(lowest) + ROW_HEIGHT;
    if (top >= el.scrollTop && bottom <= el.scrollTop + VIEW_HEIGHT) return;
    el.scrollTop = Math.max(0, (top + bottom) / 2 - VIEW_HEIGHT / 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lowest, highest]);

  function pointer(e: { clientX: number; clientY: number }) {
    const rect = svgRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function update(next: Drag | null) {
    dragRef.current = next;
    setDrag(next);
  }

  /** Notes whose rectangles overlap the marquee. */
  function notesInBox(d: Extract<Drag, { kind: 'marquee' }>): Id[] {
    const left = Math.min(d.x0, d.x1);
    const right = Math.max(d.x0, d.x1);
    const top = Math.min(d.y0, d.y1);
    const bottom = Math.max(d.y0, d.y1);
    return currentPattern(lane)
      .notes.filter((n) => {
        const nx = xOf(n.start);
        const ny = yOf(n.pitch);
        return nx < right && nx + xOf(n.duration) > left && ny < bottom && ny + ROW_HEIGHT > top;
      })
      .map((n) => n.id);
  }

  // Window listeners while dragging, so the drag continues outside the roll.
  useEffect(() => {
    if (!drag) return;
    const onMove = (e: MouseEvent) => {
      const current = dragRef.current;
      if (!current) return;
      const { x, y } = pointer(e);
      if (current.kind === 'pending') {
        if (Math.hypot(x - current.x, y - current.y) >= DRAG_THRESHOLD) {
          update({ kind: 'marquee', x0: current.x, y0: current.y, x1: x, y1: y, additive: current.additive });
        }
      } else if (current.kind === 'marquee') {
        update({ ...current, x1: x, y1: y });
      } else if (current.kind === 'move') {
        const dPitch = -Math.round((y - current.originY) / ROW_HEIGHT);
        // Dragging notes to another pitch plays them at the new pitch.
        if (dPitch !== current.dPitch) {
          const moved = currentPattern(lane).notes.filter((n) => current.ids.includes(n.id));
          audition(lane, moved.map((n) => n.pitch + dPitch));
        }
        update({ ...current, dTicks: Math.round((x - current.originX) / stepWidth) * TICKS_PER_STEP, dPitch });
      } else if (current.kind === 'resize') {
        update({ ...current, dTicks: Math.round((x - current.originX) / stepWidth) * TICKS_PER_STEP });
      }
    };
    const onUp = () => {
      const current = dragRef.current;
      update(null);
      if (current) commit(current);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    // Re-bind only when a drag starts or ends; the latest drag is read from the ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag !== null, width, loopLength]);

  function commit(d: Drag) {
    const store = getAppStore().getState();
    if (d.kind === 'pending') {
      // A click on empty space: add a one-step note there, and play it.
      audition(lane, [pitchAt(d.y)]);
      let created: Id | null = null;
      store.changeLane(lane.id, (l) => {
        const result = addNote(l, {
          pitch: pitchAt(d.y),
          start: stepAt(d.x) * TICKS_PER_STEP,
          duration: TICKS_PER_STEP,
          velocity: 96,
        });
        created = result.id;
        return result.lane;
      });
      if (created) store.select({ kind: 'notes', laneId: lane.id, noteIds: [created] });
    } else if (d.kind === 'marquee') {
      const inside = notesInBox(d);
      const current = store.selection;
      const base = d.additive && current?.kind === 'notes' && current.laneId === lane.id ? current.noteIds : [];
      const ids = [...new Set([...base, ...inside])];
      store.select(ids.length ? { kind: 'notes', laneId: lane.id, noteIds: ids } : null);
    } else if (d.kind === 'move') {
      if (d.dTicks !== 0 || d.dPitch !== 0) {
        store.changeLane(lane.id, (l) => moveNotes(l, d.ids, d.dTicks, d.dPitch, loopLength));
      }
    } else if (d.kind === 'resize') {
      if (d.dTicks !== 0) store.changeLane(lane.id, (l) => resizeNotes(l, d.ids, d.dTicks, TICKS_PER_STEP));
    } else if (d.ids.length) {
      store.changeLane(lane.id, (l) => deleteNotes(l, d.ids));
      const current = store.selection;
      if (current?.kind === 'notes') {
        const left = current.noteIds.filter((id) => !d.ids.includes(id));
        store.select(left.length ? { ...current, noteIds: left } : null);
      }
    }
  }

  function onBackgroundDown(e: ReactMouseEvent) {
    const store = getAppStore().getState();
    store.focusLane(lane.id);
    if (e.button === 2) {
      update({ kind: 'erase', ids: [] });
      return;
    }
    if (e.button !== 0) return;
    if (!e.shiftKey) store.select(null);
    const { x, y } = pointer(e);
    update({ kind: 'pending', x, y, additive: e.shiftKey });
  }

  function onNoteDown(e: ReactMouseEvent, note: Note) {
    e.stopPropagation();
    const store = getAppStore().getState();
    store.focusLane(lane.id);

    if (e.button === 2) {
      update({ kind: 'erase', ids: [note.id] });
      return;
    }
    if (e.button !== 0) return;
    audition(lane, [note.pitch], note.velocity); // clicking a note plays it
    const { x, y } = pointer(e);

    const current = store.selection;
    const already = current?.kind === 'notes' && current.laneId === lane.id ? current.noteIds : [];
    let ids: Id[];
    if (e.shiftKey) {
      ids = already.includes(note.id) ? already.filter((id) => id !== note.id) : [...already, note.id];
    } else if (already.includes(note.id)) {
      ids = already; // keep a multi-selection, so it can be dragged as a whole
    } else {
      ids = [note.id];
    }
    store.select(ids.length ? { kind: 'notes', laneId: lane.id, noteIds: ids } : null);
    if (!ids.includes(note.id)) return;

    const right = xOf(note.start + note.duration);
    if (right - x <= RESIZE_GRIP) update({ kind: 'resize', ids, originX: x, dTicks: 0 });
    else update({ kind: 'move', ids, originX: x, originY: y, dTicks: 0, dPitch: 0 });
  }

  function onNoteDoubleClick(note: Note) {
    getAppStore().getState().select({ kind: 'notes', laneId: lane.id, noteIds: stabGroup(lane, note.id) });
  }

  function onNoteEnter(note: Note) {
    const current = dragRef.current;
    if (current?.kind === 'erase' && !current.ids.includes(note.id)) update({ ...current, ids: [...current.ids, note.id] });
  }

  // The notes as they'd look with the current drag applied.
  const dragIds = new Set(drag && (drag.kind === 'move' || drag.kind === 'resize') ? drag.ids : []);
  const erasing = new Set(drag?.kind === 'erase' ? drag.ids : []);
  // Notes past the pattern's end (after shortening it) are kept but silent, so not shown.
  const shown = pattern.notes
    .filter((n) => n.start < loopLength && !erasing.has(n.id))
    .map((n) => {
      if (!drag || !dragIds.has(n.id)) return n;
      if (drag.kind === 'move') {
        return {
          ...n,
          start: Math.min(loopLength - 1, Math.max(0, n.start + drag.dTicks)),
          pitch: Math.min(127, Math.max(0, n.pitch + drag.dPitch)),
        };
      }
      if (drag.kind === 'resize') return { ...n, duration: Math.max(TICKS_PER_STEP, n.duration + drag.dTicks) };
      return n;
    });
  const marqueeIds = new Set(drag?.kind === 'marquee' ? notesInBox(drag) : []);

  // Onsets of the other lanes, faintly, for context (FR-T4). The lane this one builds against
  // shows stronger.
  const otherOnsets = new Set<Tick>();
  const referenceOnsets = new Set<Tick>();
  for (const other of song.lanes) {
    if (other.id === lane.id || other.muted) continue;
    const otherPattern = currentPattern(other);
    const otherLength = patternTicks(otherPattern);
    const isReference = rhythmSource?.kind === 'against' && rhythmSource.laneId === other.id;
    for (const at of repeatOffsets(otherLength, cycle))
      for (const n of otherPattern.notes) {
        if (n.start >= otherLength) continue;
        otherOnsets.add(at + n.start);
        if (isReference) referenceOnsets.add(at + n.start);
      }
  }

  const rows = [];
  for (let pitch = high; pitch >= low; pitch--) {
    const black = BLACK_KEYS.has(pitch % 12);
    rows.push(
      <g key={pitch}>
        {black && <rect className="roll-black-row" x={0} y={yOf(pitch)} width={width} height={ROW_HEIGHT} />}
        {pitch % 12 === 0 && (
          <>
            <line className="roll-octave-line" x1={0} x2={width} y1={yOf(pitch) + ROW_HEIGHT} y2={yOf(pitch) + ROW_HEIGHT} />
            <text className="roll-label" x={3} y={yOf(pitch) + ROW_HEIGHT - 1.5}>
              C{Math.floor(pitch / 12) - 1}
            </text>
          </>
        )}
      </g>,
    );
  }

  const columns = [];
  for (let tick = 0; tick <= cycle; tick += TICKS_PER_STEP) {
    const className = tick % TICKS_PER_BAR === 0 ? 'roll-bar-line' : tick % TICKS_PER_BEAT === 0 ? 'roll-beat-line' : 'roll-step-line';
    columns.push(<line key={tick} className={className} x1={xOf(tick)} x2={xOf(tick)} y1={0} y2={height} />);
  }

  return (
    <div className="piano-roll" ref={boxRef}>
      {tools && (
        <svg className="roll-context" width={width} height={8} aria-hidden="true">
          {[...otherOnsets].map((tick) => (
            <rect
              key={tick}
              className={referenceOnsets.has(tick) ? 'ref' : ''}
              x={xOf(tick)}
              y={0}
              width={Math.max(2, stepWidth * 0.4)}
              height={8}
            />
          ))}
        </svg>
      )}
      <div className="roll-scroll" ref={scrollRef} style={{ height: VIEW_HEIGHT }}>
        {width > 0 && (
          <svg
            ref={svgRef}
            className="roll-svg"
            width={width}
            height={height}
            onMouseDown={onBackgroundDown}
            onMouseMove={(e) => {
              const { x } = pointer(e);
              setPasteTarget({ laneId: lane.id, tick: stepAt(x) * TICKS_PER_STEP });
            }}
            onMouseLeave={() => setPasteTarget(null)}
            onContextMenu={(e) => e.preventDefault()}
            role="grid"
            aria-label={`${lane.name} piano roll`}
          >
            {rows}
            {columns}
            {loopLength < cycle && (
              <>
                <rect className="beyond-pattern" x={xOf(loopLength)} y={0} width={xOf(cycle - loopLength)} height={height} />
                <line className="pattern-end" x1={xOf(loopLength)} x2={xOf(loopLength)} y1={0} y2={height} />
                {repeatOffsets(loopLength, cycle)
                  .slice(1)
                  .flatMap((at) =>
                    pattern.notes
                      .filter((n) => n.start < loopLength)
                      .map((n) => (
                        <rect
                          key={`${at}-${n.id}`}
                          className="roll-note repeat"
                          x={xOf(at + n.start) + 0.5}
                          y={yOf(n.pitch) + 0.5}
                          width={Math.max(3, xOf(Math.min(n.duration, loopLength - n.start)) - 1)}
                          height={ROW_HEIGHT - 1}
                          rx={2}
                        />
                      )),
                  )}
              </>
            )}
            {pattern.chordSpans.map((span) => (
              <g key={span.id}>
                <line className="roll-span-line" x1={xOf(span.start)} x2={xOf(span.start)} y1={0} y2={height} />
                <line className="roll-span-line" x1={xOf(span.end)} x2={xOf(span.end)} y1={0} y2={height} />
              </g>
            ))}
            {shown.map((n) => {
              // Drawn cut at the pattern's end, the way it plays.
              const w = Math.max(3, xOf(Math.min(n.duration, loopLength - n.start)) - 1);
              const selected = selectedIds.has(n.id) || marqueeIds.has(n.id);
              return (
                <rect
                  key={n.id}
                  className={[
                    'roll-note',
                    fits.has(n.id) ? `fit-${fits.get(n.id)}` : '',
                    markedIds.has(n.id) ? 'marked' : '',
                    tools && n.locked ? 'locked' : '',
                    selected ? 'selected' : '',
                  ].join(' ')}
                  data-note-id={n.id}
                  data-start={n.start}
                  data-pitch={n.pitch}
                  x={xOf(n.start) + 0.5}
                  y={yOf(n.pitch) + 0.5}
                  width={w}
                  height={ROW_HEIGHT - 1}
                  rx={2}
                  style={{ cursor: 'grab' }}
                  onMouseDown={(e) => onNoteDown(e, n)}
                  onMouseEnter={() => onNoteEnter(n)}
                  onDoubleClick={() => onNoteDoubleClick(n)}
                />
              );
            })}
            {drag?.kind === 'marquee' && (
              <rect
                className="roll-marquee"
                x={Math.min(drag.x0, drag.x1)}
                y={Math.min(drag.y0, drag.y1)}
                width={Math.abs(drag.x1 - drag.x0)}
                height={Math.abs(drag.y1 - drag.y0)}
              />
            )}
            {playhead !== null && <line className="roll-playhead" x1={xOf(playhead)} x2={xOf(playhead)} y1={0} y2={height} />}
          </svg>
        )}
      </div>
    </div>
  );
}
