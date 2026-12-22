/**
 * The thin ruler above a bass, lead or drum editor: drag across it to select beats, for the Ideas
 * panel or to clear them. With Shift, beats are added to the selection or taken out of it. Chords lanes have the chord strip for this.
 */

import { useEffect, useRef, useState } from 'react';
import { TICKS_PER_BAR, TICKS_PER_BEAT } from '../engine/model/time';
import { currentPattern, patternTicks, type Lane } from '../engine/model/types';
import { useApp } from '../state/store';
import { tickToX, useCycle, useWidth } from './grid';
import { beatsIn, selectRange, startSelecting, type BeatSelecting } from './selectBeats';

export function BarRuler({ lane }: { lane: Lane }) {
  const selection = useApp((s) => s.selection);
  const cycle = useCycle();
  const [ref, width] = useWidth<HTMLDivElement>();
  const anchor = useRef(0);
  const selecting = useRef<BeatSelecting>({ before: [], mode: 'replace' });
  const [dragging, setDragging] = useState(false);
  const length = patternTicks(currentPattern(lane));
  const selected = beatsIn(selection, lane.id);

  const beatAt = (clientX: number) => {
    const x = clientX - ref.current!.getBoundingClientRect().left;
    return Math.min(length / TICKS_PER_BEAT - 1, Math.max(0, Math.floor((x / Math.max(1, width)) * (cycle / TICKS_PER_BEAT))));
  };
  const beats = (a: number, b: number) => ({ start: Math.min(a, b) * TICKS_PER_BEAT, end: (Math.max(a, b) + 1) * TICKS_PER_BEAT });
  const select = (a: number, b: number) => selectRange(lane.id, selecting.current, beats(a, b));

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => select(anchor.current, beatAt(e.clientX));
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    // Re-bind only when a drag starts or ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging, width, cycle, length]);

  return (
    <div
      className="bar-ruler"
      ref={ref}
      role="group"
      aria-label={`Select beats in ${lane.name}`}
      title="Drag to select beats. Shift adds more, or takes them out again."
      onMouseDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        anchor.current = beatAt(e.clientX);
        selecting.current = startSelecting(lane.id, beats(anchor.current, anchor.current), e);
        select(anchor.current, anchor.current);
        setDragging(true);
      }}
    >
      {width > 0 &&
        Array.from({ length: cycle / TICKS_PER_BEAT }, (_, beat) => {
          const tick = beat * TICKS_PER_BEAT;
          const bar = tick % TICKS_PER_BAR === 0;
          return (
            <div key={beat} className={`ruler-beat${bar ? ' bar' : ''}${bar && (tick / TICKS_PER_BAR) % 4 === 0 ? ' four' : ''}${tick >= length ? ' beyond' : ''}`} style={{ left: tickToX(tick, width, cycle), width: tickToX(TICKS_PER_BEAT, width, cycle) }}>
              {bar && tick / TICKS_PER_BAR + 1}
            </div>
          );
        })}
      {width > 0 && selected?.ranges.map((r) => <div key={r.start} className="ruler-selection" style={{ left: tickToX(r.start, width, cycle), width: tickToX(r.end - r.start, width, cycle) }} />)}
    </div>
  );
}
