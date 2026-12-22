/**
 * Turning the notes of a window into sounds: the one loop that live playback and an export share. The
 * notes come from `eventsInWindow` (swing, mutes and loop lengths are already in them); this only maps
 * their ticks to audio-clock seconds and hands each to a lane's sound.
 *
 * Live maps a tick to the performance clock minus the measured offset, never earlier than now. An
 * export maps it to `tick * secondsPerTick` plus a lead.
 */

import type { Id, Lane } from '../engine/model/types';
import type { NoteEvent } from '../engine/playback/events';
import type { Voice } from './sounds';
import type { AudioRig } from './rig';
import { playLaneNote } from './voice';

type SoundOf = Pick<Lane, 'id' | 'sound' | 'soundSettings' | 'volume'>;

export type NotePlayer = (rig: AudioRig, lane: SoundOf, pitch: number, time: number, duration: number, velocity: number) => Voice;

/**
 * Play each event on its lane, in order. Events of lanes that no longer exist are skipped. `onNote` hears
 * each voice with its start and duration (seconds on the audio clock), so live can remember it to stop it.
 */
export function scheduleEvents(
  rig: AudioRig,
  events: readonly NoteEvent[],
  lanes: ReadonlyMap<Id, SoundOf>,
  toAudioTime: (tick: number) => number,
  secondsPerTick: number,
  onNote?: (voice: Voice, start: number, duration: number) => void,
  play: NotePlayer = playLaneNote,
): void {
  for (const event of events) {
    const lane = lanes.get(event.laneId);
    if (!lane) continue;
    const duration = event.duration * secondsPerTick;
    const start = toAudioTime(event.tick);
    const voice = play(rig, lane, event.pitch, start, duration, event.velocity);
    onNote?.(voice, start, duration);
  }
}
