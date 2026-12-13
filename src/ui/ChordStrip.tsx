/**
 * The chord strip above a chords lane's piano roll: one row of beat cells with the chord spans
 * drawn as labelled blocks (P2).
 *
 * Drag across beats to select a span, then type a chord in the action bar (Flow 2). Clicking an
 * existing chord selects exactly its span.
 *
 * Where a chord sounds like something else because of the other lanes, the block says so in small
 * print (engine/analysis/marks.ts), and where you typed nothing, the chord the lanes add up to
 * shows faintly in italics. The action bar says why. A previewed idea's chords show as outlines.
 */

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { stripMarks } from '../engine/analysis/marks';
import { fromChordRef } from '../engine/model/chords';
import { TICKS_PER_BAR, TICKS_PER_BEAT, type Tick } from '../engine/model/time';
import { currentPattern, patternTicks, type ChordSpan, type Lane } from '../engine/model/types';
import { formatChord } from '../engine/theory/chord';
import { useHarmony } from '../state/harmony';
import { getAppStore, useApp } from '../state/store';
import { repeatOffsets, tickToX, useCycle, useWidth } from './grid';
import './editors.css';

const HEIGHT = 28;

interface BeatDrag {
  anchor: number; // beat index where the drag started
  /** Set when the drag started on an existing chord: its span, until the pointer leaves it. */
  span?: ChordSpan;
}

export function ChordStrip({ lane }: { lane: Lane }) {
  const selection = useApp((s) => s.selection);
  const [boxRef, width] = useWidth<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<BeatDrag | null>(null);
  const [dragging, setDragging] = useState(false);

  // Spans the song's longest pattern; spans can only be selected within this lane's own pattern.
  const cycle = useCycle();
  const loopLength = patternTicks(currentPattern(lane));
  const beats = loopLength / TICKS_PER_BEAT;
  const cycleBeats = cycle / TICKS_PER_BEAT;
  const xOf = (tick: Tick) => tickToX(tick, width, cycle);

  function beatAt(clientX: number): number {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = clientX - rect.left;
    return Math.min(beats - 1, Math.max(0, Math.floor((x / Math.max(1, width)) * cycleBeats)));
  }

  function selectBeats(a: number, b: number) {
    const from = Math.min(a, b);
    const to = Math.max(a, b) + 1;
    getAppStore().getState().select({ kind: 'span', laneId: lane.id, start: from * TICKS_PER_BEAT, end: to * TICKS_PER_BEAT });
  }

  function selectSpan(span: ChordSpan) {
    getAppStore().getState().select({ kind: 'span', laneId: lane.id, start: span.start, end: span.end });
  }

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const beat = beatAt(e.clientX);
      const tick = beat * TICKS_PER_BEAT;
      if (drag.span && tick >= drag.span.start && tick < drag.span.end) {
        selectSpan(drag.span);
        return;
      }
      // Left the chord the drag started on: switch to selecting beats.
      drag.span = undefined;
      selectBeats(drag.anchor, beat);
    };
    const onUp = () => {
      dragRef.current = null;
      setDragging(false);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging, width, beats]);

  function onDown(e: ReactMouseEvent, span?: ChordSpan) {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault(); // the browser would take the focus away from the chord field again
    const store = getAppStore().getState();
    store.focusLane(lane.id);
    const anchor = beatAt(e.clientX);
    if (span) selectSpan(span);
    else selectBeats(anchor, anchor);
    dragRef.current = { anchor, span };
    setDragging(true);
  }

  const song = useApp((s) => s.song);
  const harmony = useHarmony();
  const preview = useApp((s) => (s.preview?.laneId === lane.id ? s.preview.idea.lane : null));
  const ghost = preview !== null && currentPattern(preview).chordSpans !== currentPattern(lane).chordSpans;
  const spans = currentPattern(preview ?? lane).chordSpans;
  // While an idea previews, what the old notes sounded like doesn't matter.
  const marks = preview ? [] : stripMarks(song, lane, harmony);
  const selected = selection?.kind === 'span' && selection.laneId === lane.id ? selection : null;

  const cells = [];
  for (let beat = 0; beat < cycleBeats; beat++) {
    const tick = beat * TICKS_PER_BEAT;
    const classes = ['strip-cell'];
    if (tick % TICKS_PER_BAR === 0) classes.push('bar-start');
    if (tick >= loopLength) classes.push('beyond');
    cells.push(
      <rect
        key={beat}
        className={classes.join(' ')}
        x={xOf(tick)}
        y={0}
        width={xOf(TICKS_PER_BEAT)}
        height={HEIGHT}
      />,
    );
  }

  return (
    <div className="chord-strip" data-strip={lane.name} ref={boxRef}>
      {width > 0 && (
        <svg
          ref={svgRef}
          width={width}
          height={HEIGHT}
          onMouseDown={(e) => onDown(e)}
          role="group"
          aria-label={`${lane.name} chords`}
        >
          {cells}
          {marks
            .filter((m) => m.kind === 'implied' && xOf(m.end - m.start) > 24)
            .map((m) => (
              <text key={`implied-${m.start}`} className={`strip-implied${m.start >= loopLength ? ' repeat' : ''}`} x={xOf(m.start) + 6} y={HEIGHT / 2 + 4}>
                {formatChord(m.chord)}
              </text>
            ))}
          {selected && (
            <rect className="strip-selection" x={xOf(selected.start)} y={1} width={xOf(selected.end - selected.start)} height={HEIGHT - 2} />
          )}
          {repeatOffsets(loopLength, cycle)
            .slice(1)
            .flatMap((at) =>
              spans
                .filter((span) => span.start < loopLength)
                .map((span) => {
                  const w = xOf(Math.min(span.end, loopLength) - span.start);
                  return (
                    <g key={`${at}-${span.id}`} className="strip-span repeat">
                      <rect x={xOf(at + span.start) + 1} y={3} width={Math.max(2, w - 2)} height={HEIGHT - 6} rx={3} />
                      {w > 18 && (
                        <text x={xOf(at + span.start) + 6} y={HEIGHT / 2 + 4}>
                          {formatChord(fromChordRef(span.chord))}
                        </text>
                      )}
                    </g>
                  );
                }),
            )}
          {spans.filter((span) => span.start < loopLength).map((span) => {
            const x = xOf(span.start);
            const w = xOf(Math.min(span.end, loopLength) - span.start);
            const label = formatChord(fromChordRef(span.chord));
            return (
              <g key={span.id} className={`strip-span${ghost ? ' ghost' : ''}`} onMouseDown={(e) => onDown(e, span)}>
                <rect x={x + 1} y={3} width={Math.max(2, w - 2)} height={HEIGHT - 6} rx={3} />
                {w > 18 && (
                  <text x={x + 6} y={HEIGHT / 2 + 4}>
                    {label}
                  </text>
                )}
              </g>
            );
          })}
          {marks
            .filter((m) => m.kind === 'differs')
            .map((m) => {
              const right = xOf(m.end) - 6;
              const label = `sounds like ${formatChord(m.chord)}`;
              const typedWidth = formatChord(m.typed!).length * 8 + 14;
              const room = xOf(m.end - m.start) - typedWidth;
              return (
                <g key={`mark-${m.start}`} className={`strip-mark${m.start >= loopLength ? ' repeat' : ''}`} aria-label={label}>
                  <title>{m.why}</title>
                  {room > label.length * 6 ? (
                    <text x={right} y={HEIGHT / 2 + 4} textAnchor="end">
                      {label}
                    </text>
                  ) : room > formatChord(m.chord).length * 6 + 14 ? (
                    <text x={right} y={HEIGHT / 2 + 4} textAnchor="end">
                      → {formatChord(m.chord)}
                    </text>
                  ) : (
                    <circle cx={right} cy={8} r={3} />
                  )}
                </g>
              );
            })}
        </svg>
      )}
    </div>
  );
}
