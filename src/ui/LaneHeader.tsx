/**
 * A lane's header (07). Shows the name, and the function only when the name doesn't already
 * say it (a new lane is named after its function, so "Chords · chords" would be noise).
 * Double-click the name to rename the lane.
 *
 * The mute button is always visible, so any lane can be silenced without focusing it.
 *
 * When focused, it also shows Ideas (for what's selected in the lane, or all of it), the pattern
 * lane's patterns with Clone (D10), the
 * length (1, 2 or 4 bars, per pattern and undoable; a longer length leaves the new bars empty,
 * while ×2 repeats what's there), and undo and redo for this pattern only (F17). What you rarely
 * change, the preview sound, MIDI channel, an empty pattern, and removing a pattern or the lane, is behind ⋯.
 */

import { useState } from 'react';
import { functionName } from '../engine/model/song';
import { doublePattern, setPatternLength } from '../engine/model/notes';
import { SOUNDS_FOR } from '../engine/model/registers';
import { LOOP_BAR_OPTIONS } from '../engine/model/time';
import { currentPattern, type Lane, type SoundId } from '../engine/model/types';
import { canRedo, canUndo } from '../state/history';
import { getAppStore, useApp } from '../state/store';
import { useTransport } from '../audio/transport';
import { isOpxyName, useOutputName } from '../audio/midi';
import { openRecord } from './record';
import { mapKit, skipRow, stopMapping, useMapping } from './kitMapping';
import { DRUM_ROW_BY_PITCH } from '../engine/lenses/drums';
import { unmappedUsed } from '../engine/model/kitMap';

/** Map kit for a drums lane with an OP-XY (FR-K5, D54), and which row is waiting for a key. */
function KitControls({ lane }: { lane: Lane }) {
  const waiting = useMapping((s) => (s.laneId === lane.id ? s.rows[0] : undefined));
  const kit = useMapping((s) => s.laneId === lane.id && s.kit);
  const missing = unmappedUsed(lane).length;
  if (waiting !== undefined) {
    return (
      <div className="kit-status" role="status">
        <span>
          Press a key on the OP-XY for <b>{DRUM_ROW_BY_PITCH.get(waiting)?.label}</b>
        </span>
        <div className="kit-buttons">
          {kit && <button onClick={skipRow}>Skip</button>}
          <button onClick={stopMapping}>Stop</button>
        </div>
      </div>
    );
  }
  return (
    <div className="mini-field">
      <span>Kit</span>
      <button
        className={missing ? 'kit-map attention' : 'kit-map'}
        aria-label={`Map ${lane.name} to the OP-XY's kit`}
        title={missing ? `${missing} of the rows this pattern plays have no sound on the OP-XY yet. Map them one key at a time.` : 'Map the rows to sounds of the OP-XY’s kit again, one key at a time'}
        onClick={() => mapKit(lane)}
      >
        Map kit{missing ? ` (${missing})` : ''}
      </button>
    </div>
  );
}
import { scenesPlaying } from '../engine/model/scenes';
import { MoreMenu } from './MoreMenu';
import { PatternPicker } from './PatternPicker';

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
  const song = useApp((s) => s.song);
  const midi = useOutputName() !== null;
  const actions = getAppStore().getState();
  const pattern = currentPattern(lane);
  return (
    <MoreMenu label={`More for ${lane.name}`} title={midi ? 'Sound, MIDI channel, patterns, remove' : 'Sound, patterns, remove'}>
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
          {midi && (
          <label className="mini-field">
            <span>Ch</span>
            <select
              aria-label={`${lane.name} MIDI channel`}
              value={lane.channel}
              onChange={(e) => {
                const channel = Number(e.target.value);
                // Drums moved onto a channel another drums lane has mapped: same OP-XY track, same kit (FR-K7).
                const kit = song.lanes.find((o) => o.id !== lane.id && o.function === 'drums' && o.channel === channel && o.kitMap && Object.keys(o.kitMap).length)?.kitMap;
                const unmapped = !lane.kitMap || Object.keys(lane.kitMap).length === 0;
                actions.changeLane(lane.id, (l) => ({ ...l, channel, ...(lane.function === 'drums' && unmapped && kit ? { kitMap: { ...kit } } : {}) }));
              }}
            >
              {Array.from({ length: 16 }, (_, i) => i + 1).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          )}
          <label className="mini-field">
            <span>Pattern name</span>
            <input
              key={pattern.id}
              className="pattern-name-input"
              aria-label={`${lane.name} pattern name`}
              defaultValue={pattern.name}
              maxLength={12}
              onBlur={(e) => actions.renamePattern(lane.id, pattern.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
            />
          </label>
          <button
            className="menu-item"
            onClick={() => {
              actions.newPattern(lane.id);
              close();
            }}
          >
            New empty pattern
          </button>
          <button
            className="menu-item danger"
            disabled={lane.patterns.length === 1}
            onClick={() => {
              const used = scenesPlaying(song, lane, pattern.id).filter((name) => name !== song.scenes.find((s) => s.id === song.currentSceneId)?.name);
              if (window.confirm(`Remove pattern ${pattern.name} of ${lane.name}? This can't be undone.${used.length ? ` ${lane.name} rests in ${used.join(', ')} then.` : ''}`)) actions.deletePattern(lane.id, pattern.id);
              close();
            }}
          >
            Remove pattern {pattern.name}
          </button>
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
  const waiting = useTransport((s) => s.waiting.includes(lane.id) || s.leaving !== null);
  const opxy = isOpxyName(useOutputName() ?? undefined);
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
        {focused && opxy && (
          <button
            className="lane-record"
            aria-label={`Record ${lane.name} into the OP-XY`}
            title="Record this pattern into the OP-XY: one pass, this lane alone, at the app's tempo"
            onClick={() => openRecord(lane.id)}
          >
            ●
          </button>
        )}
        {focused && <LaneMenu lane={lane} />}
        {!focused && (lane.patterns.length > 1 || lane.resting) && <span className="lane-pattern" title={lane.resting ? 'Rests in this scene' : `Plays pattern ${currentPattern(lane).name}`}>{lane.resting ? 'rests' : currentPattern(lane).name}</span>}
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
          <div className="lane-patterns">
            <div className="mini-field">
              <span>Patterns</span>
              <button className="lane-clone" aria-label={`Clone pattern ${currentPattern(lane).name} of ${lane.name}`} title="Copy this pattern and go on with the copy. The original stays as it is." onClick={() => actions.cloneLanePattern(lane.id)}>
                Clone
              </button>
            </div>
            {(lane.patterns.length > 1 || lane.resting) && (
              <PatternPicker
                lane={lane}
                playing={lane.resting ? null : lane.currentPatternId}
                waiting={waiting}
                label={`${lane.name} patterns`}
                rest={false}
                onPick={(id) => actions.choosePattern(lane.id, id)}
              />
            )}
          </div>
          {opxy && lane.function === 'drums' && <KitControls lane={lane} />}
          {lane.resting && <p className="lane-rests">Rests in this scene, so you don’t hear it. Pick a pattern to play it.</p>}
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
              title="Undo in this pattern (Ctrl+Z)"
              disabled={!canUndo(history, lane)}
              onClick={() => actions.undoLane(lane.id)}
            >
              ↶ Undo
            </button>
            <button
              aria-label={`Redo in ${lane.name}`}
              title="Redo in this pattern (Ctrl+Shift+Z)"
              disabled={!canRedo(history, lane)}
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
