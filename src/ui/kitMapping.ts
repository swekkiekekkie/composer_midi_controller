/**
 * Mapping drum rows to the OP-XY's kit (FR-K4, FR-K5, D54): which row is waiting for a key, and,
 * for "Map kit", the rows still to come. The next key pressed on the OP-XY maps the waiting row.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { onDeviceNote } from '../audio/midi';
import { kitOrder, mapRow } from '../engine/model/kitMap';
import type { Id, Lane } from '../engine/model/types';
import type { Midi } from '../engine/theory/pitch';
import { getAppStore } from '../state/store';

interface MappingState {
  laneId: Id | null;
  /** The row waiting for a key, then the ones after it (Map kit). Empty: nothing waits. */
  rows: Midi[];
  /** Going through the kit, rather than one row. */
  kit: boolean;
}

const mappingStore = createStore<MappingState>()(() => ({ laneId: null, rows: [], kit: false }));

export function useMapping<T>(selector: (s: MappingState) => T): T {
  return useStore(mappingStore, selector);
}

function listen(on: boolean): void {
  onDeviceNote(on ? mapped : null);
}

/** A key on the device: the waiting row plays it from now on, and the next row waits. */
function mapped(note: Midi): void {
  const { laneId, rows } = mappingStore.getState();
  const [row, ...rest] = rows;
  if (!laneId || row === undefined) return;
  getAppStore()
    .getState()
    .changeLane(laneId, (l) => mapRow(l, row, note));
  if (rest.length) mappingStore.setState({ rows: rest });
  else stopMapping();
}

/** Wait for a key for one row. Asking again for the same row stops waiting. */
export function mapOne(lane: Lane, rowPitch: Midi): void {
  const { laneId, rows, kit } = mappingStore.getState();
  if (laneId === lane.id && !kit && rows[0] === rowPitch) return stopMapping();
  mappingStore.setState({ laneId: lane.id, rows: [rowPitch], kit: false });
  listen(true);
}

/** Go through the rows the pattern uses, unmapped first, one key each. */
export function mapKit(lane: Lane): void {
  mappingStore.setState({ laneId: lane.id, rows: kitOrder(lane), kit: true });
  listen(true);
}

/** Leave the waiting row as it is and go on to the next. */
export function skipRow(): void {
  const [, ...rest] = mappingStore.getState().rows;
  if (rest.length) mappingStore.setState({ rows: rest });
  else stopMapping();
}

export function stopMapping(): void {
  mappingStore.setState({ laneId: null, rows: [], kit: false });
  listen(false);
}

export function isMapping(): boolean {
  return mappingStore.getState().rows.length > 0;
}
