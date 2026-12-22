/**
 * The song's name and menu, at the left of the top bar (FR-H6, Flow 11).
 *
 * Click the name to rename the song. The ▾ button opens the menu: New song, Open…, Duplicate,
 * Save to file…, Load from file…, Export… (sound file or MIDI, exportHub.ts). A warning shows next to the name when the last automatic
 * save failed (storage unavailable or full), with a hint to save to a file instead.
 *
 * Every switch to another song stops playback first.
 */

import { useEffect, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { stop } from '../audio/transport';
import { useSaveOk } from '../state/persist';
import { duplicateSong, loadFromFile, newSong, saveToFile } from '../state/songs';
import { getAppStore, useApp } from '../state/store';
import { openSongExport } from './exportHub';
import { OpenDialog } from './OpenDialog';
import { showSongList, songListStore } from './songList';

const FILE_INPUT_ID = 'song-file-input';

function SongName() {
  const name = useApp((s) => s.song.name);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(name);

  if (!editing) {
    return (
      <button
        className="song-name"
        title="Rename the song"
        onClick={() => {
          setText(name);
          setEditing(true);
        }}
      >
        {name}
      </button>
    );
  }
  const finish = (save: boolean) => {
    if (save) getAppStore().getState().renameSong(text);
    setEditing(false);
  };
  return (
    <input
      className="song-name-input"
      aria-label="Song name"
      autoFocus
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') finish(true);
        if (e.key === 'Escape') finish(false);
      }}
    />
  );
}

export function SongMenu() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listOpen = useStore(songListStore, (s) => s.open);
  const saveOk = useSaveOk();
  const boxRef = useRef<HTMLDivElement>(null);

  // Close the menu on a click elsewhere or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const item = (label: string, hint: string | null, action: () => void) => (
    <button
      role="menuitem"
      onClick={() => {
        setOpen(false);
        action();
      }}
    >
      <span>{label}</span>
      {hint && <span className="menu-hint">{hint}</span>}
    </button>
  );

  return (
    <div className="song-menu" ref={boxRef}>
      <SongName />
      {!saveOk && (
        <span className="save-warning" role="status" title="The browser won't store this song. Save it to a file to keep it.">
          Not saved
        </span>
      )}
      <button className="song-menu-button" aria-label="Song menu" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        ▾
      </button>
      {open && (
        <div className="menu" role="menu" aria-label="Song">
          {item('New song', null, () => {
            stop();
            newSong();
          })}
          {item('Open…', 'Ctrl+O', () => showSongList(true))}
          {item('Duplicate', null, () => {
            stop();
            duplicateSong();
          })}
          <div className="menu-separator" />
          {item('Save to file…', 'Ctrl+S', saveToFile)}
          {item('Load from file…', null, () => document.getElementById(FILE_INPUT_ID)?.click())}
          {item('Export…', null, openSongExport)}
        </div>
      )}
      <input
        id={FILE_INPUT_ID}
        type="file"
        accept=".json,application/json"
        aria-label="Song file"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          stop();
          setError(await loadFromFile(file));
        }}
      />
      {error && (
        <div className="menu-error" role="alert">
          {error}
          <button className="quiet" aria-label="Dismiss" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}
      {listOpen && <OpenDialog onClose={() => showSongList(false)} />}
    </div>
  );
}
