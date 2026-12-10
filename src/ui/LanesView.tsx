/**
 * The Lanes view (07): the analysed chords lane on top, then every lane. The focused lane
 * shows its full editor; the others shrink to thin strips that still show their notes.
 */

import { useApp } from '../state/store';
import type { Lane } from '../engine/model/types';
import { AddLane } from './AddLane';
import { ChordStrip } from './ChordStrip';
import { DrumGrid } from './DrumGrid';
import { LaneHeader } from './LaneHeader';
import { LaneStrip } from './LaneStrip';
import { PianoRoll } from './PianoRoll';

function Editor({ lane }: { lane: Lane }) {
  if (lane.function === 'drums') return <DrumGrid lane={lane} />;
  return (
    <div className="editor-offset">
      {lane.function === 'chords' && <ChordStrip lane={lane} />}
      <PianoRoll lane={lane} />
    </div>
  );
}

export function LanesView() {
  const lanes = useApp((s) => s.song.lanes);
  const focusedLaneId = useApp((s) => s.focusedLaneId);
  const lensId = useApp((s) => s.song.lensId);

  return (
    <div className="lanes-view">
      <div className="lane-row analysed">
        <div className="lane-header">
          <div className="lane-title">
            <span className="lane-name">Analysed chords</span>
          </div>
        </div>
        <div className="lane-body placeholder">Analysis comes in M2</div>
      </div>

      {lanes.map((lane) => {
        const focused = lane.id === focusedLaneId;
        return (
          <div
            key={lane.id}
            className={`lane-row${focused ? ' focused' : ''}${lane.muted ? ' muted' : ''}`}
            data-lane={lane.name}
          >
            <LaneHeader lane={lane} focused={focused} />
            <div className="lane-body">
              {focused ? (
                <Editor lane={lane} />
              ) : (
                <div className="editor-offset">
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
          {lanes.length === 0 && (lensId ? 'Add a lane to start.' : 'Pick a lens if you like, then add a lane.')}
        </div>
      </div>
    </div>
  );
}
