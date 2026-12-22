/**
 * Keeps the lanes' faders (buses.ts) at their volumes while the song changes: a bus is otherwise
 * only touched when a note plays, so on a quiet passage a drag would wait for the next note. One
 * place, so the slider, the keyboard, a lane's default changing with its instrument, and loading
 * another song all reach the audio the same way. The same changes go to an OP-XY's track
 * volume (deviceMix.ts).
 */

import type { StoreApi } from 'zustand/vanilla';
import { volumeOf } from '../engine/sound/mix';
import type { AppState } from '../state/store';
import { setBusVolume } from './buses';
import { existingLiveRig } from './rig';
import { sendDeviceChanges } from './deviceMix';
import { transportStore } from './transport';

export function startMixSync(store: StoreApi<AppState>): () => void {
  return store.subscribe((state, prev) => {
    if (state.song.lanes === prev.song.lanes) return;
    const rig = existingLiveRig(); // a fader moving never starts the audio
    if (rig) for (const lane of state.song.lanes) setBusVolume(rig, lane.id, volumeOf(lane));
    if (!transportStore.getState().once) sendDeviceChanges(prev.song, state.song); // never into a recording
  });
}
