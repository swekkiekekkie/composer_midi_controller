/** Which lane is being recorded into the OP-XY (FR-R5), shared by the lane header and the dialog. */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { midiStore, onOutputLost, setSync } from '../audio/midi';
import { playOnce, setSolo, stop, transportStore } from '../audio/transport';
import type { Id } from '../engine/model/types';

interface RecordState {
  laneId: Id | null;
  /** A pass has been played since the dialog opened. */
  recorded: boolean;
}

const recordStore = createStore<RecordState>()(() => ({ laneId: null, recorded: false }));

export function useRecord<T>(selector: (s: RecordState) => T): T {
  return useStore(recordStore, selector);
}

/** Open the dialog for a lane: playback stops, and only that lane is heard. */
export function openRecord(laneId: Id): void {
  stop();
  setSolo(laneId);
  recordStore.setState({ laneId, recorded: false });
}

export function closeRecord(): void {
  stop();
  setSolo(null);
  recordStore.setState({ laneId: null, recorded: false });
}

// The OP-XY unplugged: there's nothing to record into.
onOutputLost(() => {
  if (recordStore.getState().laneId) closeRecord();
});

export function setRecorded(recorded: boolean): void {
  recordStore.setState({ recorded });
}

export function isRecordOpen(): boolean {
  return recordStore.getState().laneId !== null;
}

/**
 * Record one pass of the open lane, or stop the pass that's playing. The dialog's button and Space
 * both do this while the dialog is open, so nothing can loop the lane into an armed OP-XY.
 */
export function recordOrStop(): void {
  const { laneId } = recordStore.getState();
  if (!laneId) return;
  if (transportStore.getState().playing) {
    stop();
    return;
  }
  if (!midiStore.getState().sync) setSync(true);
  recordStore.setState({ recorded: false });
  playOnce(laneId);
}
