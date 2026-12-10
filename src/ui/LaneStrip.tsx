/**
 * The thin view of an unfocused lane (07: "thin strips: the other lanes, so you can see how
 * they line up"). A small drawing of the lane's notes over the loop, with bar lines and the
 * playhead. Click it to focus the lane.
 */

import { TICKS_PER_BAR } from '../engine/model/time';
import { currentPattern, patternTicks, type Lane } from '../engine/model/types';
import { laneFits } from '../engine/analysis/fit';
import { useHarmony } from '../state/harmony';
import { getAppStore, useApp } from '../state/store';
import { repeatOffsets, tickToX, useCycle, usePlayhead, useWidth } from './grid';
import './drums.css';

const HEIGHT = 28;
const PAD = 3;

export function LaneStrip({ lane }: { lane: Lane }) {
  // Drawn over the song's longest pattern; a shorter pattern's repeats are drawn faintly.
  const cycle = useCycle();
  const pattern = currentPattern(lane);
  const loopLength = patternTicks(pattern);
  const [ref, width] = useWidth<HTMLDivElement>();
  const playhead = usePlayhead();
  const notes = pattern.notes;
  const showFit = useApp((s) => s.showFit && s.showAnalysis);
  const harmony = useHarmony();
  const fits = showFit ? laneFits(lane, harmony, cycle) : new Map();

  // Melodic lanes map pitch to height over the lane's own range; drums draw one tick per hit.
  const pitches = notes.map((n) => n.pitch);
  const range = pitches.length ? { low: Math.min(...pitches), high: Math.max(...pitches) } : { low: 0, high: 1 };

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
          {Array.from({ length: cycle / TICKS_PER_BAR - 1 }, (_, i) => {
            const x = tickToX((i + 1) * TICKS_PER_BAR, width, cycle);
            return <line key={i} className="strip-bar" x1={x} x2={x} y1={0} y2={HEIGHT} />;
          })}
          {repeatOffsets(loopLength, cycle).flatMap((at) =>
            notes
              .filter((n) => n.start < loopLength)
              .map((n) => {
                const key = `${at}-${n.id}`;
                const faint = at > 0 ? { opacity: 0.35 } : undefined;
                const x = tickToX(at + n.start, width, cycle);
                if (lane.function === 'drums') {
                  return <rect key={key} className="strip-hit" style={faint} x={x} y={PAD} width={2} height={HEIGHT - 2 * PAD} />;
                }
                const w = Math.max(2, tickToX(Math.min(n.duration, loopLength - n.start), width, cycle) - 1);
                return <rect key={key} className={`strip-note${fits.has(n.id) ? ` fit-${fits.get(n.id)}` : ''}`} style={faint} x={x} y={y(n.pitch)} width={w} height={2} />;
              }),
          )}
          {playhead !== null && (
            <line
              className="strip-playhead"
              x1={tickToX(playhead, width, cycle)}
              x2={tickToX(playhead, width, cycle)}
              y1={0}
              y2={HEIGHT}
            />
          )}
        </svg>
      )}
    </div>
  );
}
