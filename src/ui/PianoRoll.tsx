/**
 * The piano roll for chords, bass and lead lanes (FR-E3, FR-E4).
 *
 * Click empty space to add a note and drag right to lengthen it. Drag a note to move the
 * selection in time and pitch, or grab its right edge to resize. In a chords lane a drag moves
 * the whole stab (every note starting at the same moment), unless Alt is held (D22).
 *
 * While dragging, the change is only previewed locally; one store change is made on release,
 * so a drag is a single undo step. Other lanes' onsets show faintly above the roll (P2).
 */

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { addNote, moveNotes, resizeNotes, stabGroup } from '../engine/model/notes';
import { TICKS_PER_BEAT, TICKS_PER_BAR, TICKS_PER_STEP, loopTicks, type Tick } from '../engine/model/time';
import { currentPattern, type Id, type Lane, type LaneFunction, type Note } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { tickToX, usePlayhead, useWidth, xToStep } from './grid';
import './editors.css';

const ROW_HEIGHT = 10;
const VIEW_HEIGHT = 240;
const RESIZE_GRIP = 6;
const BLACK_KEYS = new Set([1, 3, 6, 8, 10]);

const RANGES: Record<Exclude<LaneFunction, 'drums'>, [number, number]> = {
  chords: [48, 84],
  bass: [28, 60],
  lead: [55, 91],
};

type Drag =
  | { kind: 'create'; pitch: number; startStep: number; endStep: number }
  | { kind: 'move'; ids: Id[]; originX: number; originY: number; dTicks: Tick; dPitch: number }
  | { kind: 'resize'; ids: Id[]; originX: number; dTicks: Tick };

export function PianoRoll({ lane }: { lane: Lane }) {
  const song = useApp((s) => s.song);
  const selection = useApp((s) => s.selection);
  const playhead = usePlayhead();
  const [boxRef, width] = useWidth<HTMLDivElement>();
  const scrollRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);

  const [low, high] = RANGES[lane.function === 'drums' ? 'lead' : lane.function];
  const height = (high - low + 1) * ROW_HEIGHT;
  const loopLength = loopTicks(song.loopBars);
  const steps = loopLength / TICKS_PER_STEP;
  const stepWidth = width / steps;
  const pattern = currentPattern(lane);
  const selectedIds = new Set(selection?.kind === 'notes' && selection.laneId === lane.id ? selection.noteIds : []);

  const yOf = (pitch: number) => (high - pitch) * ROW_HEIGHT;
  const xOf = (tick: Tick) => tickToX(tick, width, loopLength);

  // Start scrolled to the notes, or to the middle of the range.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const pitches = currentPattern(lane).notes.map((n) => n.pitch);
    const centre = pitches.length ? pitches.reduce((a, b) => a + b, 0) / pitches.length : (low + high) / 2;
    el.scrollTop = Math.max(0, yOf(centre) - VIEW_HEIGHT / 2);
    // Only on mount, and when the lane's range changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lane.id, low, high]);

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

  // Window listeners while dragging, so the drag continues outside the roll.
  useEffect(() => {
    if (!drag) return;
    const onMove = (e: MouseEvent) => {
      const current = dragRef.current;
      if (!current) return;
      const { x, y } = pointer(e);
      if (current.kind === 'create') {
        update({ ...current, endStep: Math.max(current.startStep, xToStep(x, width, loopLength)) });
      } else if (current.kind === 'move') {
        update({
          ...current,
          dTicks: Math.round((x - current.originX) / stepWidth) * TICKS_PER_STEP,
          dPitch: -Math.round((y - current.originY) / ROW_HEIGHT),
        });
      } else {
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
    if (d.kind === 'create') {
      let created: Id | null = null;
      store.changeLane(lane.id, (l) => {
        const result = addNote(l, {
          pitch: d.pitch,
          start: d.startStep * TICKS_PER_STEP,
          duration: (d.endStep - d.startStep + 1) * TICKS_PER_STEP,
          velocity: 96,
        });
        created = result.id;
        return result.lane;
      });
      if (created) store.select({ kind: 'notes', laneId: lane.id, noteIds: [created] });
    } else if (d.kind === 'move') {
      if (d.dTicks !== 0 || d.dPitch !== 0) {
        store.changeLane(lane.id, (l) => moveNotes(l, d.ids, d.dTicks, d.dPitch, loopLength));
      }
    } else if (d.dTicks !== 0) {
      store.changeLane(lane.id, (l) => resizeNotes(l, d.ids, d.dTicks, TICKS_PER_STEP));
    }
  }

  function onBackgroundDown(e: ReactMouseEvent) {
    if (e.button !== 0) return;
    const store = getAppStore().getState();
    store.focusLane(lane.id);
    store.select(null);
    const { x, y } = pointer(e);
    const pitch = Math.min(high, Math.max(low, high - Math.floor(y / ROW_HEIGHT)));
    const step = xToStep(x, width, loopLength);
    update({ kind: 'create', pitch, startStep: step, endStep: step });
  }

  function onNoteDown(e: ReactMouseEvent, note: Note) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const store = getAppStore().getState();
    store.focusLane(lane.id);
    const { x, y } = pointer(e);

    // Which notes this click selects.
    let ids: Id[];
    const current = getAppStore().getState().selection;
    const already = current?.kind === 'notes' && current.laneId === lane.id ? current.noteIds : [];
    if (e.shiftKey) {
      ids = already.includes(note.id) ? already.filter((id) => id !== note.id) : [...already, note.id];
    } else if (already.includes(note.id)) {
      ids = already;
    } else {
      ids = [note.id];
    }
    // In a chords lane, a note stands for its whole stab unless Alt is held.
    if (lane.function === 'chords' && !e.altKey) {
      const expanded = new Set(ids);
      for (const id of ids) for (const member of stabGroup(lane, id)) expanded.add(member);
      ids = [...expanded];
    }
    store.select({ kind: 'notes', laneId: lane.id, noteIds: ids });
    if (ids.length === 0) return;

    const right = xOf(note.start + note.duration);
    if (right - x <= RESIZE_GRIP) update({ kind: 'resize', ids, originX: x, dTicks: 0 });
    else update({ kind: 'move', ids, originX: x, originY: y, dTicks: 0, dPitch: 0 });
  }

  // The notes as they'd look with the current drag applied.
  const dragIds = new Set(drag && drag.kind !== 'create' ? drag.ids : []);
  const shown = pattern.notes.map((n) => {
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

  // Onsets of the other lanes, for context.
  const otherOnsets = new Set<Tick>();
  for (const other of song.lanes) {
    if (other.id === lane.id) continue;
    for (const n of currentPattern(other).notes) if (n.start < loopLength) otherOnsets.add(n.start);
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
  for (let tick = 0; tick <= loopLength; tick += TICKS_PER_STEP) {
    const className = tick % TICKS_PER_BAR === 0 ? 'roll-bar-line' : tick % TICKS_PER_BEAT === 0 ? 'roll-beat-line' : 'roll-step-line';
    columns.push(<line key={tick} className={className} x1={xOf(tick)} x2={xOf(tick)} y1={0} y2={height} />);
  }

  return (
    <div className="piano-roll" ref={boxRef}>
      <svg className="roll-context" width={width} height={6} aria-hidden="true">
        {[...otherOnsets].map((tick) => (
          <rect key={tick} x={xOf(tick)} y={0} width={Math.max(1, stepWidth * 0.3)} height={6} />
        ))}
      </svg>
      <div className="roll-scroll" ref={scrollRef} style={{ height: VIEW_HEIGHT }}>
        {width > 0 && (
          <svg
            ref={svgRef}
            className="roll-svg"
            width={width}
            height={height}
            onMouseDown={onBackgroundDown}
            role="grid"
            aria-label={`${lane.name} piano roll`}
          >
            {rows}
            {columns}
            {pattern.chordSpans.map((span) => (
              <g key={span.id}>
                <line className="roll-span-line" x1={xOf(span.start)} x2={xOf(span.start)} y1={0} y2={height} />
                <line className="roll-span-line" x1={xOf(span.end)} x2={xOf(span.end)} y1={0} y2={height} />
              </g>
            ))}
            {shown.map((n) => {
              const w = Math.max(3, xOf(n.duration) - 1);
              return (
                <rect
                  key={n.id}
                  className={selectedIds.has(n.id) ? 'roll-note selected' : 'roll-note'}
                  data-note-id={n.id}
                  x={xOf(n.start) + 0.5}
                  y={yOf(n.pitch) + 0.5}
                  width={w}
                  height={ROW_HEIGHT - 1}
                  rx={2}
                  style={{ cursor: 'grab' }}
                  onMouseDown={(e) => onNoteDown(e, n)}
                />
              );
            })}
            {drag?.kind === 'create' && (
              <rect
                className="roll-note preview"
                x={xOf(drag.startStep * TICKS_PER_STEP) + 0.5}
                y={yOf(drag.pitch) + 0.5}
                width={(drag.endStep - drag.startStep + 1) * stepWidth - 1}
                height={ROW_HEIGHT - 1}
                rx={2}
              />
            )}
            {playhead !== null && <line className="roll-playhead" x1={xOf(playhead)} x2={xOf(playhead)} y1={0} y2={height} />}
          </svg>
        )}
      </div>
    </div>
  );
}
