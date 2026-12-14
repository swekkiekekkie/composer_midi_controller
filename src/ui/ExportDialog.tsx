/**
 * Export to FL Studio (FR-D2, D58, Flow 13). In Chrome and Edge: a tile you drag straight onto FL,
 * which becomes a MIDI file where you let go. In other browsers (Firefox), which can't drag a file
 * out of a page: the file downloads as the dialog opens, and a screenshot shows where to drag it
 * from. For drums you choose how they arrive: a channel per drum, or one kit.
 */

import { useEffect, useMemo, useState, type DragEvent } from 'react';
import type { DrumLayout } from '../engine/export/midiFile';
import { useApp } from '../state/store';
import { canDragFiles, closeExport, midiFor, saveMidi, useExport } from './exportMidi';

/** Your recording of downloading a pattern in Firefox and dragging it into FL Studio (D59). */
const HOW_TO = `${import.meta.env.BASE_URL}help/download-and-drag.gif`;

/** The file written out in the address itself, so Chrome has nothing to fetch when it's dropped. */
function dataUrl(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return `data:audio/midi;base64,${btoa(binary)}`;
}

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
  const drag = canDragFiles();
  const drums = lane?.function === 'drums';

  // Made again whenever the lane changes (lane is a new object then), or the layout.
  const file = useMemo(() => (lane ? midiFor(lane.id, layout) : null), [lane, layout]);
  const url = useMemo(() => (file ? dataUrl(file.bytes) : null), [file]);

  // Without dragging, the file downloads as soon as the dialog opens.
  useEffect(() => {
    if (laneId && !drag) saveMidi(laneId, 'rows');
  }, [laneId, drag]);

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

  if (!lane || !file || !url) return null;

  const onDragStart = (e: DragEvent) => {
    // Chrome and Edge turn this into a file where it's dropped: type, name, and where to read it from.
    e.dataTransfer.setData('DownloadURL', `audio/midi:${file.name}:${url}`);
    e.dataTransfer.effectAllowed = 'copy';
  };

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

        {drag ? (
          <>
            <div className="export-drag" draggable onDragStart={onDragStart} aria-label={`Drag ${file.name} to FL Studio`} role="img">
              <span className="export-grip" aria-hidden="true">
                ⠿
              </span>
              <span className="export-file">{file.name}</span>
            </div>
            <p className="export-text">Drag this onto {target(drums, layout)} in FL Studio. It lands there as a MIDI file.</p>
          </>
        ) : (
          <>
            <p className="export-text">
              <b>{file.name}</b> is downloading. Open Firefox’s downloads panel (the arrow at the top right), and drag the file from there onto{' '}
              {target(drums, layout)} in FL Studio.
            </p>
            <HowTo />
          </>
        )}

        <div className="export-actions">
          <button onClick={() => saveMidi(lane.id, layout)}>{drag ? 'Save as MIDI file instead' : 'Download again'}</button>
          <button className="kit-done" onClick={closeExport}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
