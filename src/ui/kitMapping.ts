/**
 * Mapping drum rows to the OP-XY's kit (FR-K4, FR-K5, D54, D55): which row the kit dialog is for,
 * and, for "Map kit", the rows still to come.
 *
 * The OP-XY doesn't send its own keys as MIDI notes (only in its controller mode), so the dialog
 * shows its keyboard: a key you click plays on the OP-XY and becomes the row's note. A note that
 * does come in from the device (another device, or the OP-XY in controller mode) maps the same way.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { onDeviceNote, onOutputLost, sendNote } from '../audio/midi';
import { kitOrder, mapRow, unmapRow } from '../engine/model/kitMap';
import type { Id, Lane } from '../engine/model/types';
import type { Midi } from '../engine/theory/pitch';
import { getAppStore } from '../state/store';

interface MappingState {
  laneId: Id | null;
  /** The row the dialog is for, then the ones after it (Map kit). Empty: the dialog is closed. */
  rows: Midi[];
  /** Going through the kit, rather than one row. */
  kit: boolean;
  /** How many rows Map kit started with, for "2 of 5". */
  total: number;
}

const mappingStore = createStore<MappingState>()(() => ({ laneId: null, rows: [], kit: false, total: 0 }));

export function useMapping<T>(selector: (s: MappingState) => T): T {
  return useStore(mappingStore, selector);
}

function lane(): Lane | undefined {
  const { laneId } = mappingStore.getState();
  return getAppStore()
    .getState()
    .song.lanes.find((l) => l.id === laneId);
}

/** The row the dialog is for now plays this note of the OP-XY's kit. */
export function takeKey(note: Midi): void {
  const { laneId, rows } = mappingStore.getState();
  const row = rows[0];
  if (!laneId || row === undefined) return;
  getAppStore()
    .getState()
    .changeLane(laneId, (l) => mapRow(l, row, note));
}

/** Click a key: hear it on the OP-XY, on this lane's track, and use it for the row. */
export function clickKey(note: Midi): void {
  const target = lane();
  if (!target) return;
  const now = performance.now();
  sendNote(target.channel, note, 100, now, now + 300);
  takeKey(note);
}

/** The row has no sound on the OP-XY any more. */
export function unmapCurrent(): void {
  const { laneId, rows } = mappingStore.getState();
  const row = rows[0];
  if (!laneId || row === undefined) return;
  getAppStore()
    .getState()
    .changeLane(laneId, (l) => unmapRow(l, row));
}

/** Open the dialog for one row. */
export function mapOne(target: Lane, rowPitch: Midi): void {
  mappingStore.setState({ laneId: target.id, rows: [rowPitch], kit: false, total: 1 });
  onDeviceNote(takeKey);
}

/** Open the dialog for the rows the pattern uses, unmapped first, one after another. */
export function mapKit(target: Lane): void {
  const rows = kitOrder(target);
  mappingStore.setState({ laneId: target.id, rows, kit: true, total: rows.length });
  onDeviceNote(takeKey);
}

/** On to the next row of the kit, or close after the last. */
export function nextRow(): void {
  const [, ...rest] = mappingStore.getState().rows;
  if (rest.length) mappingStore.setState({ rows: rest });
  else stopMapping();
}

export function stopMapping(): void {
  mappingStore.setState({ laneId: null, rows: [], kit: false, total: 0 });
  onDeviceNote(null);
}

// The OP-XY unplugged: its keys can't be heard, so the keyboard closes.
onOutputLost(() => {
  if (isMapping()) stopMapping();
});

export function isMapping(): boolean {
  return mappingStore.getState().rows.length > 0;
}
