/**
 * The Lanes view (07): every lane, one under the other. The focused lane shows its full editor;
 * the others shrink to thin strips that still show their notes. Chords lanes always show their
 * chords, so you can see them while you work on the bass or a melody.
 */

import { useRef } from 'react';
import { TICKS_PER_BAR } from '../engine/model/time';
import { useApp } from '../state/store';
import { isSilent, type Lane } from '../engine/model/types';
import { AddLane } from './AddLane';
import { BarRuler } from './BarRuler';
import { ChordStrip } from './ChordStrip';
import { DrumGrid } from './DrumGrid';
import { useCycle } from './grid';
import { useFollowPlayhead } from './followPlayhead';
import { LaneHeader } from './LaneHeader';
import { LaneStrip } from './LaneStrip';
import { PianoRoll } from './PianoRoll';

function Editor({ lane }: { lane: Lane }) {
  if (lane.function === 'drums') return <DrumGrid lane={lane} />;
  return (
    <div className="editor-offset">
      {lane.function === 'chords' ? <ChordStrip lane={lane} /> : <BarRuler lane={lane} />}
      <PianoRoll lane={lane} />
    </div>
  );
}

export function LanesView() {
  const lanes = useApp((s) => s.song.lanes);
  const focusedLaneId = useApp((s) => s.focusedLaneId);
  const lensId = useApp((s) => s.song.lensId);

  // Up to 4 bars every editor fits the screen; above that, bars keep their 4-bar width and this scrolls sideways (long patterns, 6).
  const cycleBars = useCycle() / TICKS_PER_BAR;
  const long = cycleBars > 4;
  const scrollRef = useRef<HTMLDivElement>(null);
  useFollowPlayhead(scrollRef, long);

  return (
    <div ref={scrollRef} className={`lanes-scroll${long ? ' long' : ''}`}>
    <div className="lanes-view" style={{ '--cycle-bars': cycleBars } as React.CSSProperties}>
      {lanes.map((lane) => {
        const focused = lane.id === focusedLaneId;
        return (
          <div
            key={lane.id}
            className={`lane-row${focused ? ' focused' : ''}${isSilent(lane) ? ' muted' : ''}`}
            data-lane={lane.name}
          >
            <LaneHeader lane={lane} focused={focused} />
            <div className="lane-body">
              {focused ? (
                <Editor lane={lane} />
              ) : (
                <div className="editor-offset">
                  {lane.function === 'chords' && <ChordStrip lane={lane} />}
                  <LaneStrip lane={lane} />
                </div>
              )}
            </div>
          </div>
        );
      })}

      <div className="lane-row add">
        <div className="lane-header">
          <AddLane />
        </div>
        <div className="lane-body placeholder">
          {lanes.length === 0 && (lensId ? 'Add a lane to start.' : 'Pick a genre if you like, then add a lane.')}
        </div>
      </div>
    </div>
    </div>
  );
}
