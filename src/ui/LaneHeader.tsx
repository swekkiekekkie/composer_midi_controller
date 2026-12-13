/**
 * A lane's header (07). Shows the name, and the function only when the name doesn't already
 * say it (a new lane is named after its function, so "Chords · chords" would be noise).
 * Double-click the name to rename the lane.
 *
 * The mute button is always visible, so any lane can be silenced without focusing it.
 *
 * When focused, it also shows Ideas (for what's selected in the lane, or all of it), the pattern
 * length (1, 2 or 4 bars, per pattern and undoable; a longer length leaves the new bars empty,
 * while ×2 repeats what's there), and undo and redo for this lane only (F17). What you rarely
 * change, the preview sound, MIDI channel and removing the lane, is behind ⋯.
 */

import { useState } from 'react';
import { functionName } from '../engine/model/song';
import { doublePattern, setPatternLength } from '../engine/model/notes';
import { SOUNDS_FOR } from '../engine/model/registers';
import { LOOP_BAR_OPTIONS } from '../engine/model/time';
import { currentPattern, type Lane, type SoundId } from '../engine/model/types';
import { canRedo, canUndo } from '../state/history';
import { getAppStore, useApp } from '../state/store';
import { MoreMenu } from './MoreMenu';

/** True when the name is just the function's default name, like "Chords" or "Chords 2". */
function nameSaysFunction(lane: Lane): boolean {
  const base = functionName(lane.function).toLowerCase();
  return new RegExp(`^${base}( \\d+)?$`).test(lane.name.trim().toLowerCase());
}

function LaneName({ lane }: { lane: Lane }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(lane.name);

  if (!editing) {
    return (
      <span
        className="lane-name"
        title="Double-click to rename"
        onDoubleClick={() => {
          setText(lane.name);
          setEditing(true);
        }}
      >
        {lane.name}
      </span>
    );
  }

  const finish = (save: boolean) => {
    const name = text.trim();
    if (save && name && name !== lane.name) {
      getAppStore()
        .getState()
        .changeLane(lane.id, (l) => ({ ...l, name }));
    }
    setEditing(false);
  };

  return (
    <input
      className="lane-name-input"
      aria-label="Lane name"
      autoFocus
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') finish(true);
        if (e.key === 'Escape') finish(false);
        e.stopPropagation(); // keep Space and Delete away from the global shortcuts
      }}
    />
  );
}

/** What you rarely change about a lane. */
function LaneMenu({ lane }: { lane: Lane }) {
  const actions = getAppStore().getState();
  return (
    <MoreMenu label={`More for ${lane.name}`} title="Sound, MIDI channel, remove">
      {(close) => (
        <>
          <label className="mini-field">
            <span>Sound</span>
            <select
              aria-label={`${lane.name} sound`}
              value={lane.sound}
              onChange={(e) => actions.changeLane(lane.id, (l) => ({ ...l, sound: e.target.value as SoundId }))}
            >
              {/* Sounds that suit this lane's function, plus its current one if it was set earlier. */}
              {[...new Set([...SOUNDS_FOR[lane.function], lane.sound])].map((s) => (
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
          <button
            className="lane-remove"
            aria-label={`Remove ${lane.name}`}
            onClick={() => {
              if (window.confirm(`Remove ${lane.name}? This can't be undone.`)) actions.removeLane(lane.id);
              close();
            }}
          >
            Remove lane
          </button>
        </>
      )}
    </MoreMenu>
  );
}

export function LaneHeader({ lane, focused }: { lane: Lane; focused: boolean }) {
  const history = useApp((s) => s.history);
  const ideasOpen = useApp((s) => s.ideas?.laneId === lane.id);
  const actions = getAppStore().getState();

  return (
    <div
      className={`lane-header${focused ? ' focused' : ''}${lane.muted ? ' muted' : ''}`}
      onMouseDown={() => !focused && actions.focusLane(lane.id)}
    >
      <div className="lane-title">
        <LaneName lane={lane} />
        {!nameSaysFunction(lane) && <span className="lane-function">{functionName(lane.function).toLowerCase()}</span>}
        <button
          className={`lane-mute${lane.muted ? ' on' : ''}`}
          aria-label={`Mute ${lane.name}`}
          aria-pressed={lane.muted}
          title={lane.muted ? 'Unmute' : 'Mute'}
          onMouseDown={(e) => e.stopPropagation()} // muting shouldn't move the focus
          onClick={() => actions.setLaneMuted(lane.id, !lane.muted)}
        >
          M
        </button>
        {focused && <LaneMenu lane={lane} />}
      </div>
      {focused && (
        <div className="lane-controls">
          <button
            className={`lane-ideas${ideasOpen ? ' on' : ''}`}
            aria-pressed={ideasOpen}
            aria-label={`Ideas for ${lane.name}`}
            title="Named options for this lane, or for what you selected in it (I)"
            onClick={() => (ideasOpen ? actions.closeIdeas() : actions.openIdeas(lane.id))}
          >
            Ideas
          </button>
          <div className="mini-field">
            <span>Bars</span>
            <div className="segmented small" role="radiogroup" aria-label={`${lane.name} pattern length`}>
              {LOOP_BAR_OPTIONS.map((bars) => {
                const on = currentPattern(lane).lengthBars === bars;
                return (
                  <button
                    key={bars}
                    role="radio"
                    aria-checked={on}
                    className={on ? 'active' : ''}
                    onClick={() => actions.changeLane(lane.id, (l) => setPatternLength(l, bars))}
                  >
                    {bars}
                  </button>
                );
              })}
            </div>
            <button
              className="lane-double"
              aria-label={`Double ${lane.name} pattern`}
              title="Make the pattern twice as long, repeating what's in it"
              disabled={currentPattern(lane).lengthBars === 4}
              onClick={() => actions.changeLane(lane.id, doublePattern)}
            >
              ×2
            </button>
          </div>
          <div className="lane-buttons">
            <button
              aria-label={`Undo in ${lane.name}`}
              title="Undo in this lane (Ctrl+Z)"
              disabled={!canUndo(history, lane.id)}
              onClick={() => actions.undoLane(lane.id)}
            >
              ↶ Undo
            </button>
            <button
              aria-label={`Redo in ${lane.name}`}
              title="Redo in this lane (Ctrl+Shift+Z)"
              disabled={!canRedo(history, lane.id)}
              onClick={() => actions.redoLane(lane.id)}
            >
              ↷ Redo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
