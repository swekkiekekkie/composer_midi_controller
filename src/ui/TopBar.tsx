/**
 * The top bar (07): transport, view switch and view options on the left, the song's settings in the middle,
 * the sound output on the right. Each setting is a labelled field, separated from its
 * neighbours, so they read as distinct controls.
 *
 * The view switch lives here rather than on its own row: there are only two views (F4, F14),
 * and the bar has room for the to-do counter and print button that come later.
 */

import { requestMidi, selectOutput, setSync, useMidi } from '../audio/midi';
import { togglePlay, useTransport } from '../audio/transport';
import { LENSES } from '../engine/lenses/lenses';
import { parseNoteName } from '../engine/theory/pitch';
import type { Mode } from '../engine/theory/key';
import { getAppStore, useApp } from '../state/store';
import { closeReader, openReader, useLookup } from './lookup';
import { MoreMenu } from './MoreMenu';
import { SongMenu } from './SongMenu';
import type { ReactNode } from 'react';

const TONICS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="field-control">{children}</span>
    </label>
  );
}

function OutputField() {
  const status = useMidi((s) => s.status);
  const outputs = useMidi((s) => s.outputs);
  const selected = useMidi((s) => s.selectedOutputId);

  const note =
    status === 'denied' ? 'MIDI access was refused' : status === 'unsupported' ? 'No Web MIDI in this browser' : undefined;

  return (
    <div className="field">
      <span className="field-label output-label">
        Output
        <SyncSwitch />
      </span>
      <span className="field-control">
      <select
        aria-label="Output"
        className="output-select"
        value={selected ?? 'browser'}
        title={note}
        onChange={(e) => {
          const value = e.target.value;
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
      </select>
      </span>
    </div>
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
    <span className="sync-switch" title={title}>
      <input type="checkbox" id="sync-switch" aria-label="Sync" checked={sync} onChange={(e) => setSync(e.target.checked)} />
      <label htmlFor="sync-switch">Sync</label>
    </span>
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
        <div className="segmented" role="tablist" aria-label="View">
          <button role="tab" aria-selected={view === 'lanes'} className={view === 'lanes' ? 'active' : ''} onClick={() => actions.setView('lanes')}>
            Lanes
          </button>
          <button role="tab" aria-selected={view === 'scenes'} className={view === 'scenes' ? 'active' : ''} title="Which patterns play together" onClick={() => actions.setView('scenes')}>
            Scenes
          </button>
        </div>
        <ViewMenu />
        <button className="more-button" aria-label="Words and genres" title="What the words mean, and what makes a genre" aria-expanded={reading} onClick={() => (reading ? closeReader() : openReader('genres'))}>
          ?
        </button>
      </div>

      <div className="settings">
        <Field label="Tempo">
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
          <span className="unit">BPM</span>
        </Field>
        <Field label="Swing">
          <input
            aria-label="Swing amount"
            type="range"
            min={0}
            max={100}
            value={Math.round(song.swing.amount * 100)}
            onChange={(e) => actions.setSwing({ ...song.swing, amount: Number(e.target.value) / 100 })}
          />
          <span className="unit value">{Math.round(song.swing.amount * 100)}%</span>
          <select
            aria-label="Swing grid"
            value={song.swing.grid}
            onChange={(e) => actions.setSwing({ ...song.swing, grid: Number(e.target.value) as 8 | 16 })}
          >
            <option value={16}>16ths</option>
            <option value={8}>8ths</option>
          </select>
        </Field>
        <Field label="Key">
          <select
            aria-label="Key tonic"
            value={song.key ? TONICS.find((t) => parseNoteName(t)?.note.letter === song.key!.tonic.letter && parseNoteName(t)?.note.accidental === song.key!.tonic.accidental) ?? '' : ''}
            onChange={(e) => {
              const parsed = parseNoteName(e.target.value);
              actions.setKey(parsed ? { tonic: parsed.note, mode: song.key?.mode ?? 'major' } : null);
            }}
          >
            <option value="">–</option>
            {TONICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            aria-label="Key mode"
            value={song.key?.mode ?? 'major'}
            disabled={!song.key}
            onChange={(e) => song.key && actions.setKey({ ...song.key, mode: e.target.value as Mode })}
          >
            <option value="major">major</option>
            <option value="minor">minor</option>
          </select>
        </Field>
        <Field label="Lens">
          <select
            aria-label="Lens"
            className="lens-select"
            value={song.lensId ?? ''}
            onChange={(e) => actions.setLens(e.target.value || null)}
          >
            <option value="">None</option>
            {[...new Set(LENSES.map((l) => l.group))].map((group) => (
              <optgroup key={group} label={group}>
                {LENSES.filter((l) => l.group === group).map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
      </div>

      <div className="bar-group">
        <OutputField />
      </div>
    </header>
  );
}
