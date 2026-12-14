/** Which lane is being recorded into the OP-XY (FR-R5), shared by the lane header and the dialog. */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { setSolo, stop } from '../audio/transport';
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

export function setRecorded(recorded: boolean): void {
  recordStore.setState({ recorded });
}
