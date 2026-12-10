/**
 * The thin view of an unfocused lane (07: "thin strips: the other lanes, so you can see how
 * they line up"). A small drawing of the lane's notes over the loop, with bar lines and the
 * playhead. Click it to focus the lane.
 */

import { useMemo } from 'react';
import { TICKS_PER_BAR, loopTicks } from '../engine/model/time';
import { currentPattern, type Lane } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { tickToX, usePlayhead, useWidth } from './grid';
import './drums.css';

const HEIGHT = 28;
const PAD = 3;

export function LaneStrip({ lane }: { lane: Lane }) {
  const loopBars = useApp((s) => s.song.loopBars);
  const loopLength = loopTicks(loopBars);
  const [ref, width] = useWidth<HTMLDivElement>();
  const playhead = usePlayhead();
  const notes = currentPattern(lane).notes;

  // Melodic lanes map pitch to height over the lane's own range; drums draw one tick per hit.
  const range = useMemo(() => {
    if (notes.length === 0) return { low: 0, high: 1 };
    const pitches = notes.map((n) => n.pitch);
    return { low: Math.min(...pitches), high: Math.max(...pitches) };
  }, [notes]);

  const y = (pitch: number) => {
    const span = Math.max(1, range.high - range.low);
    return HEIGHT - PAD - ((pitch - range.low) / span) * (HEIGHT - 2 * PAD) - 1;
  };

  return (
    <div
      ref={ref}
      className="lane-strip"
      role="button"
      tabIndex={0}
      aria-label={`Focus ${lane.name}`}
      onClick={() => getAppStore().getState().focusLane(lane.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation(); // don't also reach the global Space = play shortcut
          getAppStore().getState().focusLane(lane.id);
        }
      }}
    >
      {width > 0 && (
        <svg width={width} height={HEIGHT} aria-hidden="true">
          {Array.from({ length: loopBars - 1 }, (_, i) => {
            const x = tickToX((i + 1) * TICKS_PER_BAR, width, loopLength);
            return <line key={i} className="strip-bar" x1={x} x2={x} y1={0} y2={HEIGHT} />;
          })}
          {notes
            .filter((n) => n.start < loopLength)
            .map((n) => {
              const x = tickToX(n.start, width, loopLength);
              if (lane.function === 'drums') {
                return <rect key={n.id} className="strip-hit" x={x} y={PAD} width={2} height={HEIGHT - 2 * PAD} />;
              }
              const w = Math.max(2, tickToX(Math.min(n.duration, loopLength - n.start), width, loopLength) - 1);
              return <rect key={n.id} className="strip-note" x={x} y={y(n.pitch)} width={w} height={2} />;
            })}
          {playhead !== null && (
            <line
              className="strip-playhead"
              x1={tickToX(playhead, width, loopLength)}
              x2={tickToX(playhead, width, loopLength)}
              y1={0}
              y2={HEIGHT}
            />
          )}
        </svg>
      )}
    </div>
  );
}
