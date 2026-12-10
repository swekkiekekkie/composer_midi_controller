/**
 * A lane's header (07): name, function, preview sound, MIDI channel, undo and redo for this
 * lane only (F17), and removing the lane. Clicking it focuses the lane.
 */

import { functionName } from '../engine/model/song';
import { SOUNDS, type Lane, type SoundId } from '../engine/model/types';
import { canRedo, canUndo } from '../state/history';
import { getAppStore, useApp } from '../state/store';

export function LaneHeader({ lane, focused }: { lane: Lane; focused: boolean }) {
  const history = useApp((s) => s.history);
  const actions = getAppStore().getState();

  return (
    <div
      className={`lane-header${focused ? ' focused' : ''}`}
      onMouseDown={() => !focused && actions.focusLane(lane.id)}
    >
      <div className="lane-title">
        <span className="lane-name">{lane.name}</span>
        <span className="lane-function">{functionName(lane.function).toLowerCase()}</span>
      </div>
      {focused && (
        <div className="lane-controls">
          <label className="mini-field">
            <span>Sound</span>
            <select
              aria-label={`${lane.name} sound`}
              value={lane.sound}
              onChange={(e) => actions.changeLane(lane.id, (l) => ({ ...l, sound: e.target.value as SoundId }))}
            >
              {SOUNDS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="mini-field">
            <span>Ch</span>
            <select
              aria-label={`${lane.name} MIDI channel`}
              value={lane.channel}
              onChange={(e) => actions.changeLane(lane.id, (l) => ({ ...l, channel: Number(e.target.value) }))}
            >
              {Array.from({ length: 16 }, (_, i) => i + 1).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <div className="lane-buttons">
            <button
              aria-label={`Undo in ${lane.name}`}
              title="Undo in this lane (Ctrl+Z)"
              disabled={!canUndo(history, lane.id)}
              onClick={() => actions.undoLane(lane.id)}
            >
              ↶
            </button>
            <button
              aria-label={`Redo in ${lane.name}`}
              title="Redo in this lane (Ctrl+Shift+Z)"
              disabled={!canRedo(history, lane.id)}
              onClick={() => actions.redoLane(lane.id)}
            >
              ↷
            </button>
            <button
              aria-label={`Remove ${lane.name}`}
              title="Remove lane"
              onClick={() => {
                if (window.confirm(`Remove ${lane.name}? This can't be undone.`)) actions.removeLane(lane.id);
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
