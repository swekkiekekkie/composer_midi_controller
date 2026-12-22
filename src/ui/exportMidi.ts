/**
 * Getting a pattern out as a MIDI file (FR-D2, FR-D3, D58): building and downloading it. The
 * "Export to FL Studio…" menu entry opens the Export dialog on this format (exportHub.ts).
 */

import { midiFileName, patternMidi, type DrumLayout } from '../engine/export/midiFile';
import type { Id } from '../engine/model/types';
import { getAppStore } from '../state/store';
import { downloadBlob } from './download';
import { openMidiExport } from './exportHub';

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
  downloadBlob(midiBlob(file.bytes), file.name);
  return file.name;
}

/** "Export to FL Studio…": opens the Export dialog on the MIDI file of this lane (exportHub.ts). */
export const openExport = openMidiExport;
