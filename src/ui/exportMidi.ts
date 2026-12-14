/**
 * Getting a pattern out as a MIDI file (FR-D2, FR-D3, D58): downloading it, whether this browser can
 * drag a file straight out of the page, and which lane the "Export to FL Studio" dialog is for.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { midiFileName, patternMidi, type DrumLayout } from '../engine/export/midiFile';
import type { Id } from '../engine/model/types';
import { getAppStore } from '../state/store';

/**
 * Chrome and Edge can drag a file out of a page into another program (a "virtual file", made when
 * you let go). Firefox can't.
 */
export function canDragFiles(): boolean {
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
  if (brands) return brands.some((b) => /Chromium|Google Chrome|Microsoft Edge/.test(b.brand));
  return /Chrome\/|Edg\//.test(navigator.userAgent) && !/Firefox\//.test(navigator.userAgent);
}

/** The file for a lane's current pattern: its bytes and its name. */
export function midiFor(laneId: Id, drums: DrumLayout = 'rows'): { bytes: Uint8Array; name: string } | null {
  const { song } = getAppStore().getState();
  const lane = song.lanes.find((l) => l.id === laneId);
  if (!lane) return null;
  return { bytes: patternMidi(song, lane, drums), name: midiFileName(song, lane) };
}

export function midiBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes as BlobPart], { type: 'audio/midi' });
}

/** Save a lane's pattern as a MIDI file: a download, in every browser. */
export function saveMidi(laneId: Id, drums: DrumLayout = 'rows'): string | null {
  const file = midiFor(laneId, drums);
  if (!file) return null;
  const url = URL.createObjectURL(midiBlob(file.bytes));
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return file.name;
}

const exportStore = createStore<{ laneId: Id | null }>()(() => ({ laneId: null }));

export function useExport<T>(selector: (s: { laneId: Id | null }) => T): T {
  return useStore(exportStore, selector);
}

export function openExport(laneId: Id): void {
  exportStore.setState({ laneId });
}

export function closeExport(): void {
  exportStore.setState({ laneId: null });
}
