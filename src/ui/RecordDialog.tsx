/**
 * Recording a lane into the OP-XY (FR-R5, D53, Flow 9). Only offered while the output is an OP-XY.
 *
 * Opening it stops playback and solos the lane. It says what to set on the device: the track that
 * plays the lane's MIDI channel, the pattern's length in steps, and how to arm recording. Record then
 * plays exactly one pass of that lane, with clock, Start and Stop, so the OP-XY records it at the
 * app's tempo. Closing it unsolos the lane.
 */

import { useEffect, useState } from 'react';
import { setSync, useMidi } from '../audio/midi';
import { playOnce, stop, useTransport } from '../audio/transport';
import { STEPS_PER_BAR } from '../engine/model/time';
import { currentPattern } from '../engine/model/types';
import { useApp } from '../state/store';
import { closeRecord, setRecorded, useRecord } from './record';

/** What the OP-XY's tracks 1–8 have out of the box (its guide, section 4). */
const OPXY_TRACKS = ['drums', 'drums', 'a bass', 'a pluck', 'a lead', 'a soft pluck', 'strings', 'a pad'];

export function RecordDialog() {
  const laneId = useRecord((s) => s.laneId);
  const recorded = useRecord((s) => s.recorded);
  const lane = useApp((s) => s.song.lanes.find((l) => l.id === laneId));
  const once = useTransport((s) => s.once);
  const sync = useMidi((s) => s.sync);
  const [wasRecording, setWasRecording] = useState(false);

  // A pass that ended by itself, or was stopped, is done.
  if (once && !wasRecording) setWasRecording(true);
  if (!once && wasRecording) {
    setWasRecording(false);
    setRecorded(true);
  }

  useEffect(() => {
    if (!laneId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      closeRecord();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [laneId]);

  if (!laneId || !lane) return null;
  const bars = currentPattern(lane).lengthBars;
  const steps = bars * STEPS_PER_BAR;
  const track = lane.channel <= 8 ? lane.channel : null;

  return (
    <div className="dialog-backdrop">
      <div className="dialog record-dialog" role="dialog" aria-label={`Record ${lane.name} into the OP-XY`}>
        <div className="dialog-head">
          <h2>Record {lane.name} into the OP-XY</h2>
          <button className="quiet" aria-label="Close, and hear all lanes again" onClick={closeRecord}>
            ×
          </button>
        </div>
        <ol className="record-steps">
          <li>
            {track ? (
              <>
                Select <b>track {track}</b>, which plays MIDI channel {track}. Out of the box it has {OPXY_TRACKS[track - 1]}.
              </>
            ) : (
              <>
                This lane sends on MIDI channel {lane.channel}, which no OP-XY track plays out of the box. Set it to 1–8 in the lane’s ⋯ first.
              </>
            )}
          </li>
          <li>
            Set the pattern to <b>{steps} steps</b> ({bars === 1 ? '1 bar' : `${bars} bars`}), and quantise to 0 if you want the groove kept exactly.
          </li>
          <li>
            Arm recording: press <span className="key rec">●</span> record, then <span className="key">▶</span> play, together, in that order. It waits for the app.
          </li>
        </ol>
        <p className="record-note">
          Only {lane.name} plays while this is open.
          {!sync && ' Sync is off, so the OP-XY wouldn’t follow the tempo: Record turns it on.'}
        </p>
        <div className="record-actions">
          {once ? (
            <>
              <span className="record-status">Recording one pass…</span>
              <button onClick={() => stop()}>Stop</button>
            </>
          ) : (
            <>
              {recorded && <span className="record-status">Done. Play it on the OP-XY to check.</span>}
              <button
                className="record-button"
                disabled={!track}
                onClick={() => {
                  if (!sync) setSync(true);
                  setRecorded(false);
                  playOnce(lane.id);
                }}
              >
                ● {recorded ? 'Record again' : 'Record'}
              </button>
              {recorded && <button onClick={closeRecord}>Close</button>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
