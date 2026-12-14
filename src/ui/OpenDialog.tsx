/**
 * The Open list (FR-H6, Flow 11): every song in the library, most recently edited first, with
 * its name, when it was last edited, its genre and how many lanes it has. Click a song to open
 * it, or × to delete it (after a confirm; deleting can't be undone).
 */

import { useEffect, useState } from 'react';
import { stop } from '../audio/transport';
import { getLens } from '../engine/lenses/lenses';
import type { SongEntry } from '../state/library';
import { getLibrary } from '../state/persist';
import { deleteSong, openSong } from '../state/songs';
import { useApp } from '../state/store';

function edited(at: number): string {
  const minutes = Math.round((Date.now() - at) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const date = new Date(at);
  const today = new Date().toDateString() === date.toDateString();
  return today ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : date.toLocaleDateString();
}

function summary(entry: SongEntry): string {
  const lens = entry.lensId ? getLens(entry.lensId).name : 'no genre';
  const lanes = entry.laneCount === 1 ? '1 lane' : `${entry.laneCount} lanes`;
  return `${lens} · ${lanes}`;
}

export function OpenDialog({ onClose }: { onClose: () => void }) {
  const openId = useApp((s) => s.songId);
  // Re-read after a delete; the open song's entry also refreshes as it autosaves.
  const [version, setVersion] = useState(0);
  const entries = getLibrary().list();
  void version;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-label="Open song">
        <div className="dialog-head">
          <h2>Open song</h2>
          <button className="quiet" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        {entries.length === 0 && <p className="dialog-empty">No songs yet.</p>}
        <ul className="song-list">
          {entries.map((entry) => (
            <li key={entry.id} className={entry.id === openId ? 'open' : ''}>
              <button
                className="song-row"
                aria-label={`Open ${entry.name}`}
                onClick={() => {
                  stop();
                  if (openSong(entry.id)) onClose();
                  else window.alert(`"${entry.name}" can't be read. It's kept as it is.`);
                }}
              >
                <span className="song-row-name">
                  {entry.name}
                  {entry.id === openId && <span className="song-row-open">open</span>}
                </span>
                <span className="song-row-meta">
                  {summary(entry)} · {edited(entry.updatedAt)}
                </span>
              </button>
              <button
                className="song-delete quiet"
                aria-label={`Delete ${entry.name}`}
                title="Delete this song"
                onClick={() => {
                  if (!window.confirm(`Delete "${entry.name}"? This can't be undone.`)) return;
                  stop();
                  deleteSong(entry.id);
                  setVersion((v) => v + 1);
                }}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
