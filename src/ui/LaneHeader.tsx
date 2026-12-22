/**
 * A lane's header (07). Shows the name, and the function only when the name doesn't already
 * say it (a new lane is named after its function, so "Chords · chords" would be noise).
 * Double-click the name to rename the lane.
 *
 * Three rows for every lane, focused or not (reconciliation O2, D77):
 *   1. name, function, M (mute in this scene: that is what a rest is), S (solo, only while you listen),
 *      and when focused ● record and ⋯
 *   2. the volume slider
 *   3. the pattern buttons [1][2][+]: which pattern the lane plays in the edited scene, and a new empty one
 * When focused, it also shows Clone (D10), its sound (P10), and the length (per pattern and undoable; a
 * longer length leaves the new bars empty, while ×2 repeats what's there). What you rarely change, the
 * MIDI channel, pattern name, and removing a pattern or the lane, is behind ⋯. A short note line
 * (`.lane-note`) below is for things to say about the lane.
 */

import { useState } from 'react';
import { functionName } from '../engine/model/song';
import { doublePattern, hiddenPastEnd, setPatternLength } from '../engine/model/notes';
import { LOOP_BAR_OPTIONS, MAX_PATTERN_BARS, STEPS_PER_BAR } from '../engine/model/time';
import { currentPattern, type Lane } from '../engine/model/types';
import { family } from '../engine/sound/families';
import { genreSounds, isSound } from '../engine/sound/genreSounds';
import { getAppStore, useApp } from '../state/store';
import { setSolo, useTransport } from '../audio/transport';
import { isOpxyName, useOutputName } from '../audio/midi';
import { FADER_TOP, dbLabel, volumeOf } from '../engine/sound/mix';
import { openRecord, recordBlockReason } from './record';
import { OPXY_MAX_PATTERN_STEPS } from '../engine/device/opxy';
import { openLaneAudioExport } from './exportHub';
import { openExport, saveMidi } from './exportMidi';
import { mapKit } from './kitMapping';
import { unmappedUsed } from '../engine/model/kitMap';

/** Map kit for a drums lane with an OP-XY (FR-K5, D54): the kit dialog, one row after another. */
function KitControls({ lane }: { lane: Lane }) {
  const missing = unmappedUsed(lane).length;
  return (
    <div className="mini-field">
      <span>Kit</span>
      <button
        className={missing ? 'kit-map attention' : 'kit-map'}
        aria-label={`Map ${lane.name} to the OP-XY's kit`}
        title={missing ? `${missing} of the rows this pattern plays have no sound on the OP-XY yet. Pick a key for each.` : 'Pick the OP-XY’s keys for the rows this pattern plays again'}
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

/** The lane's sound, as a chip that opens the Sound panel (Flow 15). */
function SoundChip({ lane }: { lane: Lane }) {
  const open = useApp((s) => s.soundPanel === lane.id);
  const lensId = useApp((s) => s.song.lensId);
  const actions = getAppStore().getState();
  // The genre sound's name when the lane sounds just like one, else the instrument's.
  const name = genreSounds(lensId, lane.function).find((g) => isSound(g, lane.sound, lane.soundSettings))?.name ?? family(lane.sound).name;
  return (
    <div className="mini-field">
      <span>Sound</span>
      <button
        className={`sound-chip${open ? ' on' : ''}`}
        aria-label={`Sound for ${lane.name}: ${name}`}
        aria-expanded={open}
        title="Choose and shape the instrument this lane plays in the browser"
        onClick={() => (open ? actions.closeSound() : actions.openSound(lane.id))}
      >
        {name} ▾
      </button>
    </div>
  );
}

/** What you rarely change about a lane. */
function LaneMenu({ lane }: { lane: Lane }) {
  const song = useApp((s) => s.song);
  const midi = useOutputName() !== null;
  const actions = getAppStore().getState();
  const pattern = currentPattern(lane);
  return (
    <MoreMenu label={`More for ${lane.name}`} title={midi ? 'MIDI channel, pattern name, export, remove' : 'Pattern name, export, remove'}>
      {(close) => (
        <>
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
            title="This pattern as a MIDI file, for any DAW"
            onClick={() => {
              saveMidi(lane.id);
              close();
            }}
          >
            Save as MIDI file
          </button>
          <button
            className="menu-item"
            title="Get this pattern into FL Studio"
            onClick={() => {
              openExport(lane.id);
              close();
            }}
          >
            Export to FL Studio…
          </button>
          <button
            className="menu-item"
            title="This lane, or the whole scene or song, as a sound file"
            onClick={() => {
              openLaneAudioExport(lane.id);
              close();
            }}
          >
            Export audio…
          </button>
          <button
            className="menu-item danger"
            disabled={lane.patterns.length === 1}
            onClick={() => {
              const used = scenesPlaying(song, lane, pattern.id).filter((name) => name !== song.scenes.find((s) => s.id === song.currentSceneId)?.name);
              if (window.confirm(`Remove pattern ${pattern.name} of ${lane.name}? This can't be undone.${used.length ? ` ${lane.name} is muted in ${used.join(', ')} then.` : ''}`)) actions.deletePattern(lane.id, pattern.id);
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

/**
 * The lane's volume, always visible so "turn that one down" never needs focus. Double-click,
 * Alt-click or Backspace/Delete puts it back to the lane's default. With a MIDI device as the
 * output it only moves the browser's sounds, which the tooltip says; an OP-XY gets it as the
 * track's volume (audio/deviceMix.ts).
 */
function LaneVolume({ lane, focused, browserOnly, opxy }: { lane: Lane; focused: boolean; browserOnly: boolean; opxy: boolean }) {
  const [dragging, setDragging] = useState(false);
  const actions = getAppStore().getState();
  const volume = volumeOf(lane);
  const reset = () => actions.setLaneVolume(lane.id, undefined);
  return (
    <div className={`lane-volume${browserOnly ? ' dimmed' : ''}`}>
      <input
        type="range"
        min={0}
        max={FADER_TOP}
        step={1}
        value={volume}
        aria-label={`Volume for ${lane.name}`}
        aria-valuetext={dbLabel(volume)}
        title={
          browserOnly
            ? 'Browser sounds only. Set the level on the device. Double-click to reset.'
            : opxy
              ? 'Volume: sets this track’s level on the OP-XY once you move it. Never while recording. Double-click to reset.'
              : 'Volume. Double-click to reset.'
        }
        onMouseDown={(e) => {
          e.stopPropagation(); // moving the fader shouldn't move the focus
          setDragging(true);
        }}
        onMouseUp={() => setDragging(false)}
        onBlur={() => setDragging(false)}
        onChange={(e) => actions.setLaneVolume(lane.id, Number(e.target.value))}
        onClick={(e) => e.altKey && reset()}
        onDoubleClick={reset}
        onKeyDown={(e) => {
          if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            e.stopPropagation(); // not the global Delete
            reset();
          }
        }}
      />
      {(focused || dragging) && <span className="lane-volume-db">{dbLabel(volume)}</span>}
    </div>
  );
}

/** The pattern's length: chips for 1 2 4 8 16, a stepper for the exact bars, and ×2 (D76). */
function LengthControl({ lane, opxy }: { lane: Lane; opxy: boolean }) {
  const dot = (n: number) =>
    opxy && n * STEPS_PER_BAR > OPXY_MAX_PATTERN_STEPS ? (
      <span className="opxy-dot" aria-hidden="true" title="Longer than the OP-XY can record (4 bars)" />
    ) : null;
  const actions = getAppStore().getState();
  const bars = currentPattern(lane).lengthBars;
  const set = (n: number) => actions.changeLane(lane.id, (l) => setPatternLength(l, n));
  const atCap = bars >= MAX_PATTERN_BARS;
  const cut = bars * 2 > MAX_PATTERN_BARS;
  return (
    <div className="mini-field lane-length">
      <span>Bars</span>
      <div className="segmented small" role="radiogroup" aria-label={`${lane.name} pattern length`}>
        {LOOP_BAR_OPTIONS.map((n) => {
          const on = bars === n;
          return (
            <button key={n} role="radio" aria-checked={on} className={on ? 'active' : ''} onClick={() => set(n)}>
              {n}
              {dot(n)}
            </button>
          );
        })}
      </div>
      <div className="length-stepper" role="group" aria-label="Pattern length in bars">
        <button aria-label="One bar shorter" disabled={bars <= 1} onClick={() => set(bars - 1)}>
          −
        </button>
        <span className="length-value">{bars}</span>
        {dot(bars)}
        <button aria-label="One bar longer" disabled={atCap} onClick={() => set(bars + 1)}>
          +
        </button>
      </div>
      <button
        className="lane-double"
        aria-label={`Double ${lane.name} pattern`}
        title={atCap ? `Already ${MAX_PATTERN_BARS} bars, the longest a pattern can be` : cut ? `Make the pattern twice as long, repeating what's in it. It would pass ${MAX_PATTERN_BARS} bars, so the copy is cut off at ${MAX_PATTERN_BARS}.` : "Make the pattern twice as long, repeating what's in it"}
        disabled={atCap}
        onClick={() => actions.changeLane(lane.id, doublePattern)}
      >
        ×2
      </button>
    </div>
  );
}

/** After shrinking: what the pattern still keeps past its end. No dialog; undo covers it (D21, D61). */
function HiddenNote({ lane }: { lane: Lane }) {
  const { notes, spans, bars } = hiddenPastEnd(lane);
  if (notes + spans === 0) return null;
  const n = notes > 0 ? notes : spans;
  const noun = notes > 0 ? (n === 1 ? 'note' : 'notes') : n === 1 ? 'chord' : 'chords';
  return (
    <p className="lane-note" aria-live="polite">
      {n} {noun} after bar {bars} {n === 1 ? 'is' : 'are'} hidden. Make the pattern longer to get {n === 1 ? 'it' : 'them'} back.
    </p>
  );
}

export function LaneHeader({ lane, focused }: { lane: Lane; focused: boolean }) {
  const waiting = useTransport((s) => s.waiting.includes(lane.id) || s.leaving !== null);
  const soloed = useTransport((s) => s.solo === lane.id);
  const sceneName = useApp((s) => s.song.scenes.find((x) => x.id === s.song.currentSceneId)?.name ?? '');
  const outputName = useOutputName();
  const opxy = isOpxyName(outputName ?? undefined);
  const midiOut = outputName !== null;
  const actions = getAppStore().getState();
  const [recordAsked, setRecordAsked] = useState(false);
  const recordProblem = opxy ? recordBlockReason(lane) : null;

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
          title={lane.muted ? `Unmute in ${sceneName}` : `Mute in ${sceneName}`}
          onMouseDown={(e) => e.stopPropagation()} // muting shouldn't move the focus
          onClick={() => actions.setLaneMuted(lane.id, !lane.muted)}
        >
          M
        </button>
        <button
          className={`lane-solo${soloed ? ' on' : ''}`}
          aria-label={`Solo ${lane.name}`}
          aria-pressed={soloed}
          title={soloed ? 'Hear all the lanes again' : 'Hear only this lane while you listen. Not saved, and not part of the scene.'}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => setSolo(soloed ? null : lane.id)}
        >
          S
        </button>
        {focused && opxy && (
          <button
            className={`lane-record${recordProblem ? ' dimmed' : ''}`}
            aria-label={`Record ${lane.name} into the OP-XY`}
            aria-disabled={recordProblem ? true : undefined}
            title={recordProblem ?? "Record this pattern into the OP-XY: one pass, this lane alone, at the app's tempo"}
            onClick={() => (recordProblem ? setRecordAsked(true) : openRecord(lane.id))}
          >
            ●
          </button>
        )}
        {focused && <LaneMenu lane={lane} />}
      </div>
      <LaneVolume lane={lane} focused={focused} browserOnly={midiOut && !opxy} opxy={opxy} />
      <div className="lane-patterns">
        <PatternPicker
          lane={lane}
          playing={lane.currentPatternId}
          waiting={waiting}
          label={`${lane.name} patterns`}
          compact={!focused}
          onPick={(id) => actions.choosePattern(lane.id, id)}
        />
        <button
          className="pattern pattern-add"
          aria-label={`New empty pattern for ${lane.name}`}
          title="A new, empty pattern, as long as this one"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => actions.newPattern(lane.id)}
        >
          +
        </button>
      </div>
      {focused && (
        <div className="lane-controls">
          <div className="mini-field">
            <span>Patterns</span>
            <button className="lane-clone" aria-label={`Clone pattern ${currentPattern(lane).name} of ${lane.name}`} title="Copy this pattern and go on with the copy. The original stays as it is." onClick={() => actions.cloneLanePattern(lane.id)}>
              Clone
            </button>
          </div>
          <SoundChip lane={lane} />
          {opxy && lane.function === 'drums' && <KitControls lane={lane} />}
          <LengthControl lane={lane} opxy={opxy} />
          <HiddenNote lane={lane} />
          {recordAsked && recordProblem && (
            <p className="lane-note" aria-live="polite">
              {recordProblem} Playing the whole song live to the OP-XY works at any length.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
