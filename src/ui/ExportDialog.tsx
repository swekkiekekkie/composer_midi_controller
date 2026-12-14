/**
 * Export to FL Studio (FR-D2, D58, D60, Flow 13): the file downloads as the dialog opens, and your
 * recording shows dragging it from the browser's downloads onto FL. That works in Firefox and Chrome;
 * a file dragged straight out of the page (Chrome's virtual file) FL refuses, so there's no such tile.
 * For drums you choose how they arrive: a channel per drum, or one kit.
 */

import { useEffect, useMemo, useState } from 'react';
import type { DrumLayout } from '../engine/export/midiFile';
import { useApp } from '../state/store';
import { closeExport, midiFor, saveMidi, useExport } from './exportMidi';

/** Your recording of downloading a pattern in Firefox and dragging it into FL Studio (D59). */
const HOW_TO = `${import.meta.env.BASE_URL}help/download-and-drag.gif`;

/** Where in FL it goes, for this kind of lane and drum layout. */
function target(drums: boolean, layout: DrumLayout): string {
  if (!drums) return 'a channel’s piano roll';
  return layout === 'rows' ? 'the channel rack, which makes a channel for each drum' : 'the piano roll of a kit such as FPC';
}

function HowTo() {
  return <img className="export-shot" src={HOW_TO} alt="Downloading the file in Firefox, then dragging it from the downloads panel onto FL Studio" />;
}

export function ExportDialog() {
  const laneId = useExport((s) => s.laneId);
  const lane = useApp((s) => s.song.lanes.find((l) => l.id === laneId));
  const [layout, setLayout] = useState<DrumLayout>('rows');
  const drums = lane?.function === 'drums';

  const name = useMemo(() => (lane ? midiFor(lane.id)?.name : undefined), [lane]);

  // The file downloads as soon as the dialog opens.
  useEffect(() => {
    if (laneId) saveMidi(laneId, 'rows');
  }, [laneId]);

  useEffect(() => {
    if (!laneId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      closeExport();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [laneId]);

  if (!lane || !name) return null;

  return (
    <div className="dialog-backdrop">
      <div className="dialog export-dialog" role="dialog" aria-label={`Export ${lane.name} to FL Studio`}>
        <div className="dialog-head">
          <h2>Export {lane.name} to FL Studio</h2>
          <button className="quiet" aria-label="Close" onClick={closeExport}>
            ×
          </button>
        </div>

        {drums && (
          <div className="export-layout">
            <div className="segmented small" role="radiogroup" aria-label="How the drums arrive">
              {(
                [
                  ['rows', 'A channel per drum'],
                  ['kit', 'One kit (FPC)'],
                ] as const
              ).map(([value, label]) => (
                <button key={value} role="radio" aria-checked={layout === value} className={layout === value ? 'active' : ''} onClick={() => setLayout(value)}>
                  {label}
                </button>
              ))}
            </div>
            <p>
              {layout === 'rows'
                ? 'Each drum as its own track, every hit on C5, so each channel plays its sample as it is.'
                : 'All drums in one track, on the usual General MIDI drum notes (kick C1, snare D1…).'}
            </p>
          </div>
        )}

        <p className="export-text">
          <b>{name}</b> is downloading. Open your browser’s downloads (the arrow at the top right), and drag the file from there onto{' '}
          {target(drums, layout)} in FL Studio.{drums && layout === 'kit' ? ' For one kit, download it again below.' : ''}
        </p>
        <HowTo />

        <div className="export-actions">
          <button onClick={() => saveMidi(lane.id, layout)}>Download again</button>
          <button className="kit-done" onClick={closeExport}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
