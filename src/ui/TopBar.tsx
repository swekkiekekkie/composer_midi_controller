/**
 * The top bar (07): transport, view switch and view options on the left, the song's settings in the middle,
 * the sound output on the right. One slim row: what you change while listening (tempo, swing) stays
 * a live control with a short label beside it; what you set once (key, lens, output) is a quiet chip
 * that opens its list on a click.
 *
 * The view switch lives here rather than on its own row: there are only two views (F4, F14),
 * and the bar has room for the to-do counter and print button that come later.
 */

import { dismissNotice, requestMidi, selectOutput, setSync, useMidi } from '../audio/midi';
import { togglePlay, useTransport } from '../audio/transport';
import { LENSES } from '../engine/lenses/lenses';
import { parseNoteName } from '../engine/theory/pitch';
import type { Mode } from '../engine/theory/key';
import { getAppStore, useApp } from '../state/store';
import { canRedo, canUndo, nextStep } from '../state/history';
import { closeReader, openReader, useLookup } from './lookup';
import { openCredits } from './credits';
import { MoreMenu } from './MoreMenu';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { SongMenu } from './SongMenu';

/**
 * A chip that opens a list: it shows the chosen option as text, with the real list laid over it,
 * unseen, so the chip is as wide as its value and not as its longest option (Firefox).
 */
function ChipSelect({ label, title, value, onChange, children, warning = false }: { label: string; title: string; value: string; onChange: (value: string) => void; children: ReactNode; warning?: boolean }) {
  const ref = useRef<HTMLSelectElement>(null);
  const [shown, setShown] = useState('');
  useLayoutEffect(() => {
    setShown(ref.current?.selectedOptions[0]?.text ?? '');
  }, [value, children]);
  return (
    <span className={`chip chip-select${warning ? ' warning' : ''}`} title={title}>
      {warning && <span className="chip-warning" aria-hidden="true">⚠</span>}
      <span aria-hidden="true">{shown}</span>
      <span className="chip-caret" aria-hidden="true">▾</span>
      <select
        ref={ref}
        aria-label={label}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          e.target.blur(); // so Space plays again, instead of opening the list
        }}
      >
        {children}
      </select>
    </span>
  );
}

const TONICS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

function OutputChip() {
  const status = useMidi((s) => s.status);
  const outputs = useMidi((s) => s.outputs);
  const selected = useMidi((s) => s.selectedOutputId);
  const problem = useMidi((s) => s.problem);

  const note =
    problem ?? (status === 'denied' ? 'MIDI access was refused' : status === 'unsupported' ? 'No Web MIDI in this browser' : 'Where the sound goes');

  return (
    <ChipSelect
      label="Output"
      warning={!!problem}
      value={selected ?? 'browser'}
      title={note}
      onChange={(value) => {
        if (value === 'connect') void requestMidi();
        else selectOutput(value === 'browser' ? null : value);
      }}
    >
      <option value="browser">Browser sounds</option>
      {outputs.map((o) => (
        <option key={o.id} value={o.id}>
          MIDI: {o.name}
        </option>
      ))}
      {status !== 'ready' && <option value="connect">{status === 'requesting' ? 'Connecting…' : 'Connect MIDI…'}</option>}
    </ChipSelect>
  );
}

/**
 * Sync with the device (D50): only there while a MIDI output is chosen. On, the device plays at the
 * app's tempo and starts and stops with it, and the other way round.
 */
function SyncSwitch() {
  const selected = useMidi((s) => s.selectedOutputId);
  const sync = useMidi((s) => s.sync);
  const listening = useMidi((s) => s.listening);
  if (!selected) return null;
  const title = sync
    ? `Sends MIDI clock, so the device plays at this tempo, and Start and Stop with play and stop.${
        listening ? ' Start and Stop on the device start and stop the app too.' : ' Its Start and Stop can’t reach the app: no MIDI input with the same name.'
      } On the OP-XY, clock in comes from COM, then M1, the MIDI settings.`
    : 'Notes only: the device keeps its own tempo and transport.';
  return (
    <label className={`chip chip-toggle${sync ? ' on' : ''}`} title={title}>
      <input
        type="checkbox"
        aria-label="Sync"
        checked={sync}
        onChange={(e) => {
          setSync(e.target.checked);
          e.target.blur(); // so Space plays, instead of switching Sync back
        }}
      />
      Sync
    </label>
  );
}

/** A short note about the connection, under the output chip for a few seconds (S12: "says so, once"). */
function ConnectionNotice() {
  const notice = useMidi((s) => s.notice);
  if (!notice) return null;
  return (
    <button className="connection-notice" role="status" title="Close" onClick={dismissNotice}>
      {notice}
    </button>
  );
}

/** The key as one choice: "No key", or a tonic with major or minor. */
function KeyChip() {
  const key = useApp((s) => s.song.key);
  const tonic = key ? TONICS.find((t) => {
    const parsed = parseNoteName(t)?.note;
    return parsed?.letter === key.tonic.letter && parsed?.accidental === key.tonic.accidental;
  }) : undefined;
  const value = key && tonic ? `${tonic} ${key.mode}` : '';
  return (
    <ChipSelect
      label="Key"
      title="The song’s key. With none, the app reads it from the chords"
      value={value}
      onChange={(chosen) => {
        const [t, mode] = chosen.split(' ');
        const parsed = t ? parseNoteName(t) : null;
        getAppStore().getState().setKey(parsed ? { tonic: parsed.note, mode: mode as Mode } : null);
      }}
    >
      <option value="">No key</option>
      {(['major', 'minor'] as Mode[]).map((mode) => (
        <optgroup key={mode} label={mode === 'major' ? 'Major' : 'Minor'}>
          {TONICS.map((t) => (
            <option key={t} value={`${t} ${mode}`}>
              {t} {mode}
            </option>
          ))}
        </optgroup>
      ))}
    </ChipSelect>
  );
}

/** Undo and redo for the whole song (D61): the last edit anywhere, wherever it was. */
function UndoButtons() {
  const history = useApp((s) => s.history);
  const song = useApp((s) => s.song);
  const actions = getAppStore().getState();
  const back = nextStep(history, song, 'undo');
  const forward = nextStep(history, song, 'redo');
  return (
    <div className="undo-buttons">
      <button aria-label="Undo" title={back ? `Undo, in ${back} (Ctrl+Z)` : 'Nothing to undo'} disabled={!canUndo(history)} onClick={actions.undo}>
        ↶
      </button>
      <button aria-label="Redo" title={forward ? `Redo, in ${forward} (Ctrl+Shift+Z)` : 'Nothing to redo'} disabled={!canRedo(history)} onClick={actions.redo}>
        ↷
      </button>
    </div>
  );
}

/** How you like to look at things. Note colours explain themselves here, and nowhere else. */
function ViewMenu() {
  const on = useApp((s) => s.noteColours);
  return (
    <MoreMenu label="View options" title="View options">
      {() => (
        <div className="view-menu">
          <label>
            <input type="checkbox" checked={on} onChange={(e) => getAppStore().getState().setNoteColours(e.target.checked)} />
            Note colours
          </label>
          <p>Colours each note by how it fits the chord sounding under it:</p>
          <ul className={on ? '' : 'off'}>
            <li>
              <i className="swatch tone" /> in the chord
            </li>
            <li>
              <i className="swatch colour" /> not in it, but sits well on it
            </li>
            <li>
              <i className="swatch clash" /> rubs against it, which can be what you want, especially when it’s short
            </li>
          </ul>
          <p>Select one note to read what it is to its chord.</p>
          <button className="quiet" onClick={openCredits}>
            Credits and licences
          </button>
        </div>
      )}
    </MoreMenu>
  );
}

export function TopBar() {
  const playing = useTransport((s) => s.playing);
  const song = useApp((s) => s.song);
  const view = useApp((s) => s.view);
  const reading = useLookup((s) => s.reader !== null);
  const actions = getAppStore().getState();

  return (
    <header className="top-bar">
      <div className="bar-group">
        <button
          className={`play-button${playing ? ' playing' : ''}`}
          aria-label={playing ? 'Stop' : 'Play'}
          title="Play or stop (Space)"
          onClick={togglePlay}
        >
          {playing ? '■' : '▶'}
        </button>
        <SongMenu />
        <UndoButtons />
        <div className="segmented" role="tablist" aria-label="Screen">
          <button role="tab" aria-selected={view === 'scene'} className={view === 'scene' ? 'active' : ''} title="Edit one scene, and hear it on a loop" onClick={() => actions.setView('scene')}>
            Scene
          </button>
          <button role="tab" aria-selected={view === 'song'} className={view === 'song' ? 'active' : ''} title="Edit the song, and hear all of it" onClick={() => actions.setView('song')}>
            Song
          </button>
        </div>
        <ViewMenu />
        <button className="more-button" aria-label="Words and genres" title="What the words mean, and what makes a genre" aria-expanded={reading} onClick={() => (reading ? closeReader() : openReader('genres'))}>
          ?
        </button>
      </div>

      <div className="settings">
        <label className="setting" title="Tempo in beats per minute">
          <input
            aria-label="Tempo"
            type="number"
            min={30}
            max={300}
            value={song.tempo}
            onChange={(e) => {
              const value = Number(e.target.value);
              if (Number.isFinite(value) && value > 0) actions.setTempo(value);
            }}
          />
          <span className="setting-label">BPM</span>
        </label>
        <span className="setting-divider" />
        <div className="setting">
          <span className="setting-label">Swing</span>
          <input
            aria-label="Swing amount"
            type="range"
            min={0}
            max={100}
            value={Math.round(song.swing.amount * 100)}
            onChange={(e) => actions.setSwing({ ...song.swing, amount: Number(e.target.value) / 100 })}
          />
          <span className="setting-value">{Math.round(song.swing.amount * 100)}%</span>
          <div className="segmented small" role="group" aria-label="Swing grid" title="Which notes swing: the 8ths or the 16ths between them">
            {([8, 16] as const).map((grid) => (
              <button key={grid} aria-pressed={song.swing.grid === grid} className={song.swing.grid === grid ? 'active' : ''} onClick={() => actions.setSwing({ ...song.swing, grid })}>
                {grid}ths
              </button>
            ))}
          </div>
        </div>
        <span className="setting-divider" />
        <KeyChip />
        <ChipSelect label="Genre" title="The genre: which ideas and sounds come first" value={song.lensId ?? ''} onChange={(value) => actions.setLens(value || null)}>
          <option value="">No genre</option>
          {[...new Set(LENSES.map((l) => l.group))].map((group) => (
            <optgroup key={group} label={group}>
              {LENSES.filter((l) => l.group === group).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </optgroup>
          ))}
        </ChipSelect>
      </div>

      <div className="bar-group output-group">
        <SyncSwitch />
        <OutputChip />
        <ConnectionNotice />
      </div>
    </header>
  );
}
