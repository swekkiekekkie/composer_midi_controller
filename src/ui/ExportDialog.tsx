/**
 * The one Export dialog (owner, Turn 49): a song, a scene or one lane of a scene as a sound file (MP3 by default, or WAV),
 * or a lane's pattern as a MIDI file for FL Studio. Opens from the song menu and from a lane's menu
 * (exportHub.ts). Everything stops while it is open.
 *
 * The sound file is rendered with the app's own sounds (audio/exportRender.ts), whatever device is
 * connected. A lane stem skips the master's compressor and limiter, so its level is comparable to the
 * mix; the peak is measured and a clip is flagged. The MP3 is encoded in a worker (audio/mp3/) with a
 * percentage; if its code can't load, a WAV is saved instead and it says so. Rendering can't show progress (Firefox can't pause
 * an offline render), so it says so, and Escape or Cancel simply drops the result.
 *
 * The MIDI format is the old "Export to FL Studio" dialog: the file downloads as it opens from the lane
 * menu, and your recording shows dragging it from the browser's downloads onto FL (D58, D60). For drums
 * you choose a channel per drum or one kit.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { encodeMp3, mp3Blob, Mp3Unavailable } from '../audio/mp3/encodeMp3';
import { ExportCancelled, LONG_EXPORT_SECONDS, MAX_EXPORT_SECONDS, planFor, renderExport, type Rendered } from '../audio/exportRender';
import { encodeWav } from '../engine/export/wav';
import type { ExportScope } from '../engine/export/arrangement';
import { exportFileName } from '../engine/export/names';
import { toDb } from '../engine/export/measure';
import type { DrumLayout } from '../engine/export/midiFile';
import { getAppStore, useApp } from '../state/store';
import { downloadBlob } from './download';
import { closeHub, FORMATS, KBPS_CHOICES, setHub, useHub, type Format } from './exportHub';
import { midiFor, saveMidi } from './exportMidi';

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

const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const megabytes = (bytes: number): string => (bytes < 1e5 ? `${Math.max(1, Math.round(bytes / 1e3))} kB` : `${(bytes / 1e6).toFixed(1)} MB`);

type Status = { kind: 'idle' } | { kind: 'working'; text: string } | { kind: 'done'; name: string; peak: number; clipped: boolean; note?: string } | { kind: 'error'; text: string };

export function ExportDialog() {
  const open = useHub((s) => s.open);
  if (!open) return null;
  return <Hub />;
}

function Hub() {
  const { format, scope: scopeKind, laneId, loops, kbps, autoMidi } = useHub((s) => s);
  const song = useApp((s) => s.song);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [layout, setLayout] = useState<DrumLayout>('rows');
  const [saved, setSaved] = useState(autoMidi);
  const abort = useRef<AbortController | null>(null);

  const working = status.kind === 'working';
  const lane = song.lanes.find((l) => l.id === laneId) ?? song.lanes[0];
  const scene = song.scenes.find((s) => s.id === song.currentSceneId) ?? song.scenes[0]!;
  const hasBlocks = song.arrangement.length > 0;
  const audio = format !== 'midi';

  const scope: ExportScope | null = useMemo(() => {
    if (scopeKind === 'song' && hasBlocks) return { kind: 'song' };
    if (scopeKind === 'lane' && lane) return { kind: 'lane', sceneId: scene.id, laneId: lane.id, loops };
    return { kind: 'scene', sceneId: scene.id, loops };
  }, [scopeKind, hasBlocks, lane, scene.id, loops]);
  const plan = useMemo(() => (audio && scope ? planFor(song, scope) : null), [audio, scope, song]);
  const total = plan ? plan.bodySeconds + plan.tailSeconds : 0;
  const fileName = scope ? exportFileName(song, scope, format) : '';
  const bytes = format === 'mp3' ? Math.round((total * kbps * 1000) / 8) : wavBytes(total);
  const tooLong = total > MAX_EXPORT_SECONDS;

  // The MIDI file downloads as the dialog opens from the lane menu.
  useEffect(() => {
    if (autoMidi && laneId) saveMidi(laneId, 'rows');
  }, [autoMidi, laneId]);

  const close = () => {
    abort.current?.abort();
    closeHub();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      close();
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      abort.current?.abort(); // closed in any way: nothing keeps rendering for a dialog that is gone
    };
  }, []);

  const start = async () => {
    if (!scope) return;
    const control = new AbortController();
    abort.current = control;
    setStatus({ kind: 'working', text: 'Preparing sounds…' });
    try {
      const rendered = await renderExport(
        getAppStore().getState().song,
        scope,
        (phase, done, count) => setStatus({ kind: 'working', text: phase === 'preparing' ? `Preparing sounds ${done}/${count}` : 'Rendering…' }),
        control.signal,
      );
      const file = await encode(rendered, control.signal);
      if (control.signal.aborted) return;
      downloadBlob(file.blob, file.name);
      setStatus({ kind: 'done', name: file.name, peak: rendered.peak, clipped: rendered.clipped, note: file.note });
    } catch (e) {
      if (e instanceof ExportCancelled || control.signal.aborted) return;
      setStatus({ kind: 'error', text: e instanceof Error ? e.message : 'The export failed.' });
    }
  };

  /** The file for a render: an MP3 (encoded in a worker, with progress), or a WAV, which is also what a failed MP3 falls back to. */
  const encode = async (rendered: Rendered, signal: AbortSignal): Promise<{ blob: Blob; name: string; note?: string }> => {
    const wav = async (note?: string) => {
      setStatus({ kind: 'working', text: 'Writing the file…' });
      await new Promise((r) => setTimeout(r)); // let the text show before the (quick) copy
      return { blob: new Blob([encodeWav(rendered.channels, rendered.rate, { bits: 16 }) as BlobPart], { type: 'audio/wav' }), name: fileName.replace(/\.mp3$/, '.wav'), note };
    };
    if (format !== 'mp3') return wav();
    setStatus({ kind: 'working', text: 'Encoding MP3 0%' });
    try {
      const [left, right] = rendered.channels as [Float32Array, Float32Array];
      const pieces = await encodeMp3(left, right ?? left, rendered.rate, kbps, (f) => setStatus({ kind: 'working', text: `Encoding MP3 ${Math.round(f * 100)}%` }), signal);
      return { blob: mp3Blob(pieces), name: fileName };
    } catch (e) {
      if (e instanceof Mp3Unavailable) return wav('The MP3 encoder could not load, so this is a WAV.');
      throw e;
    }
  };

  const pick = (patch: Parameters<typeof setHub>[0]) => {
    setStatus({ kind: 'idle' });
    setHub(patch);
  };

  const midi = lane ? midiFor(lane.id) : null;
  const drums = lane?.function === 'drums';

  const laneSelect = (
    <select aria-label="Lane" value={lane?.id ?? ''} disabled={working} onChange={(e) => pick({ laneId: e.target.value, scope: 'lane' })}>
      {song.lanes.map((l) => (
        <option key={l.id} value={l.id}>
          {l.name}
        </option>
      ))}
    </select>
  );

  return (
    <div className="dialog-backdrop">
      <div className="dialog export-dialog" role="dialog" aria-label="Export">
        <div className="dialog-head">
          <h2>Export</h2>
          <button className="quiet" aria-label="Close" onClick={close}>
            ×
          </button>
        </div>

        <div className="export-row">
          <span className="export-label">Format</span>
          <div className="segmented small" role="radiogroup" aria-label="Format">
            {FORMATS.map((f) => (
              <button key={f.id} role="radio" aria-checked={format === f.id} className={format === f.id ? 'active' : ''} disabled={working} onClick={() => pick({ format: f.id as Format, scope: f.id === 'midi' ? 'lane' : scopeKind })}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {audio && (
          <>
            <div className="export-row export-scopes" role="radiogroup" aria-label="What to export">
              <span className="export-label">What</span>
              <div className="export-scope-list">
                <label>
                  <input type="radio" name="scope" checked={scope?.kind === 'song'} disabled={working || !hasBlocks} onChange={() => pick({ scope: 'song' })} />
                  Whole song
                  <span className="export-note">{hasBlocks ? `${song.arrangement.length} blocks` : 'no blocks in the song strip yet'}</span>
                </label>
                <label>
                  <input type="radio" name="scope" checked={scope?.kind === 'scene'} disabled={working} onChange={() => pick({ scope: 'scene' })} />
                  This scene
                  <span className="export-note">“{scene.name}”</span>
                </label>
                <label>
                  <input type="radio" name="scope" checked={scope?.kind === 'lane'} disabled={working || song.lanes.length === 0} onChange={() => pick({ scope: 'lane', laneId: lane?.id ?? null })} />
                  One lane in this scene
                  {laneSelect}
                </label>
              </div>
            </div>
            {format === 'mp3' && (
              <div className="export-row">
                <span className="export-label">Quality</span>
                <select aria-label="Quality" value={kbps} disabled={working} onChange={(e) => pick({ kbps: Number(e.target.value) })}>
                  {KBPS_CHOICES.map((k) => (
                    <option key={k} value={k}>
                      {k} kbps
                    </option>
                  ))}
                </select>
                <span className="export-note">WAV is lossless, and what FL Studio takes without re-encoding.</span>
              </div>
            )}
            {scope && scope.kind !== 'song' && (
              <div className="export-row">
                <span className="export-label">Loops</span>
                <input className="export-loops" type="number" aria-label="Loops" min={1} max={64} value={loops} disabled={working} onChange={(e) => pick({ loops: Math.min(64, Math.max(1, Math.round(Number(e.target.value)) || 1)) })} />
                <span className="export-note">times through the scene</span>
              </div>
            )}

            <div className="export-facts">
              <div>
                Length {clock(plan!.bodySeconds)}
                {plan!.tailSeconds > 0 ? ` + up to ${plan!.tailSeconds.toFixed(1)} s tail (reverb, echo)` : ''}
                <span className="export-size">About {megabytes(bytes)}</span>
              </div>
              <div>
                File <b>{fileName}</b>
              </div>
              {scope?.kind === 'lane' && <div className="export-note">A lane skips the master compressor and limiter, so its level matches the mix.</div>}
              {total > LONG_EXPORT_SECONDS && !tooLong && <div className="export-note">This is long: it will take a while and use a lot of memory.</div>}
              {tooLong && <div className="export-warning">Too long to export in one go (15 minutes at most).</div>}
              <div className="export-note">Rendered with the app’s own sounds, not your connected device.</div>
            </div>

            <div className="export-status" role="status" aria-live="polite">
              {status.kind === 'working' && status.text}
              {status.kind === 'done' && (
                <>
                  Saved <b>{status.name}</b>. Peak {toDb(status.peak).toFixed(1)} dBFS.
                  {status.clipped && <span className="export-warning"> It clips: turn something down.</span>}
                  {status.note && <span className="export-warning"> {status.note}</span>}
                </>
              )}
              {status.kind === 'error' && <span className="export-warning">{status.text}</span>}
            </div>
          </>
        )}

        {!audio && (
          <>
            <div className="export-row">
              <span className="export-label">Lane</span>
              {laneSelect}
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
            {midi && lane ? (
              <>
                <p className="export-text">
                  {saved ? (
                    <>
                      <b>{midi.name}</b> is downloading. Open your browser’s downloads (the arrow at the top right), and drag the file from there onto {target(drums, layout)} in FL Studio.
                      {drums && layout === 'kit' ? ' For one kit, download it again below.' : ''}
                    </>
                  ) : (
                    <>
                      <b>{midi.name}</b>: this lane’s pattern as a MIDI file. Download it, then drag it from your browser’s downloads onto {target(drums, layout)} in FL Studio.
                    </>
                  )}
                </p>
                <HowTo />
              </>
            ) : (
              <p className="export-text">Add a lane to export its pattern.</p>
            )}
          </>
        )}

        <div className="export-actions">
          {audio ? (
            <>
              <button onClick={close}>{working ? 'Cancel' : 'Close'}</button>
              <button className="kit-done" disabled={working || tooLong || !scope || song.lanes.length === 0} onClick={start}>
                Export
              </button>
            </>
          ) : (
            <>
              <button
                disabled={!lane}
                onClick={() => {
                  if (lane) saveMidi(lane.id, layout);
                  setSaved(true);
                }}
              >
                {saved ? 'Download again' : 'Download'}
              </button>
              <button className="kit-done" onClick={close}>
                Done
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** WAV size of `seconds` of 16-bit stereo, the most the file can be (it is trimmed after the render). */
function wavBytes(seconds: number): number {
  return Math.round(seconds * 44100) * 4 + 44;
}
