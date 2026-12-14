/**
 * The Lanes view (07): every lane, one under the other. The focused lane shows its full editor;
 * the others shrink to thin strips that still show their notes. Chords lanes always show their
 * chords, so you can see them while you work on the bass or a melody.
 */

import { useApp } from '../state/store';
import { isSilent, type Lane } from '../engine/model/types';
import { AddLane } from './AddLane';
import { BarRuler } from './BarRuler';
import { ChordStrip } from './ChordStrip';
import { DrumGrid } from './DrumGrid';
import { LaneHeader } from './LaneHeader';
import { LaneStrip } from './LaneStrip';
import { PianoRoll } from './PianoRoll';
import { SceneSwitch } from './ScenesView';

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

  return (
    <div className="lanes-view">
      <SceneSwitch />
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
  );
}
