/**
 * Credits and licences: what the app is built on that asks to be named. For now that is the MP3
 * encoder, which is LGPL-3.0 (docs/credits-and-licences.md): its name, where its source is, the licence
 * text, and how to swap it. Opened from the ⋯ view options in the top bar.
 */

import { useEffect } from 'react';
import { useStore } from 'zustand';
import { closeCredits, creditsStore } from './credits';

const LICENCE = `${import.meta.env.BASE_URL}licenses/LGPL-3.0.txt`;

export function CreditsDialog() {
  const open = useStore(creditsStore, (s) => s.open);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      closeCredits();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);
  if (!open) return null;
  return (
    <div className="dialog-backdrop">
      <div className="dialog export-dialog" role="dialog" aria-label="Credits and licences">
        <div className="dialog-head">
          <h2>Credits and licences</h2>
          <button className="quiet" aria-label="Close" onClick={closeCredits}>
            ×
          </button>
        </div>
        <p className="export-text">
          MP3 files are made with <b>LAME</b>, through <b>@breezystack/lamejs</b> (a JavaScript port of LAME, version 1.2.7), which is free software under the{' '}
          <a href={LICENCE} target="_blank" rel="noreferrer">
            GNU Lesser General Public License, version 3
          </a>
          .
        </p>
        <p className="export-text">
          Its source:{' '}
          <a href="https://github.com/shijinyu/lamejs" target="_blank" rel="noreferrer">
            github.com/shijinyu/lamejs
          </a>{' '}
          (the port) and{' '}
          <a href="https://lame.sourceforge.io/" target="_blank" rel="noreferrer">
            lame.sourceforge.io
          </a>{' '}
          (LAME). It is loaded as a file of its own, separate from the app, so it can be replaced by another build of the library. The source of this app is at{' '}
          <a href="https://github.com/swekkiekekkie/composer_midi_controller" target="_blank" rel="noreferrer">
            github.com/swekkiekekkie/composer_midi_controller
          </a>
          .
        </p>
        <div className="export-actions">
          <button className="kit-done" onClick={closeCredits}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
