/**
 * The one Export dialog's state (ExportDialog.tsx): whether it is open and what it is set to. It opens
 * from the song menu (the whole song, or the scene when there are no blocks yet) and from a lane's
 * menu (that lane, in this scene). The audio format you last used is remembered in this browser.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { stop } from '../audio/transport';
import type { Id } from '../engine/model/types';
import { getAppStore } from '../state/store';

export type Format = 'mp3' | 'wav' | 'midi';
export type ScopeKind = 'song' | 'scene' | 'lane';
export type AudioFormat = Exclude<Format, 'midi'>;

/** The formats in the order the dialog lists them. A future "FL Studio project" would be one more. */
export const FORMATS: { id: Format; label: string }[] = [
  { id: 'mp3', label: 'MP3' },
  { id: 'wav', label: 'WAV' },
  { id: 'midi', label: 'MIDI file' },
];

export interface HubState {
  open: boolean;
  format: Format;
  scope: ScopeKind;
  laneId: Id | null;
  loops: number;
  /** MP3 quality, kilobits per second. */
  kbps: number;
  /** Scene and lane scopes: fold the tail onto the start so the file loops (WAV only). */
  loopReady: boolean;
  /** Bring the peak to -1 dBFS. */
  normalize: boolean;
  /** The MIDI file downloads as the dialog opens (the lane menu's "Export to FL Studio…"). */
  autoMidi: boolean;
}

const FORMAT_KEY = 'composer.export.format';

export function savedAudioFormat(): AudioFormat {
  try {
    const v = globalThis.localStorage?.getItem(FORMAT_KEY);
    return v === 'wav' || v === 'mp3' ? v : 'mp3';
  } catch {
    return 'mp3';
  }
}

const KBPS_KEY = 'composer.export.kbps';
export const KBPS_CHOICES = [128, 192, 256, 320];

export function savedKbps(): number {
  try {
    const v = Number(globalThis.localStorage?.getItem(KBPS_KEY));
    return KBPS_CHOICES.includes(v) ? v : 192;
  } catch {
    return 192;
  }
}

const rememberFormat = (format: Format) => {
  if (format === 'midi') return;
  try {
    globalThis.localStorage?.setItem(FORMAT_KEY, format);
  } catch {
    // Not remembered; it still works.
  }
};

export const hubStore = createStore<HubState>()(() => ({ open: false, format: 'mp3', scope: 'scene', laneId: null, loops: 1, kbps: 192, loopReady: false, normalize: false, autoMidi: false }));

export function useHub<T>(selector: (s: HubState) => T): T {
  return useStore(hubStore, selector);
}

function begin(state: Partial<HubState>): void {
  stop(); // Everything stops while exporting, as when switching songs.
  hubStore.setState({ open: true, loops: 1, kbps: savedKbps(), loopReady: false, normalize: false, autoMidi: false, laneId: null, ...state });
}

/** From the song menu: the whole song when it has blocks, else the scene being edited. */
export function openSongExport(): void {
  const { song } = getAppStore().getState();
  begin({ format: savedAudioFormat(), scope: song.arrangement.length > 0 ? 'song' : 'scene', laneId: song.lanes[0]?.id ?? null });
}

/** From a lane's menu: that lane, in the scene being edited. */
export function openLaneAudioExport(laneId: Id): void {
  begin({ format: savedAudioFormat(), scope: 'lane', laneId });
}

/** From a lane's menu, "Export to FL Studio…": the lane's pattern as a MIDI file, downloaded at once. */
export function openMidiExport(laneId: Id): void {
  begin({ format: 'midi', scope: 'lane', laneId, autoMidi: true });
}

export function setHub(patch: Partial<HubState>): void {
  if (patch.format) rememberFormat(patch.format);
  if (patch.kbps) {
    try {
      globalThis.localStorage?.setItem(KBPS_KEY, String(patch.kbps));
    } catch {
      // Not remembered; it still works.
    }
  }
  hubStore.setState(patch);
}

export function closeHub(): void {
  hubStore.setState({ open: false, autoMidi: false });
}
