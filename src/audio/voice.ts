/**
 * Playing one note of a lane in the browser (FR-SN6, FR-SN7, P10): the family's recording, re-pitched
 * and shaped by Attack and Length, into the lane's chain (buses.ts). While the recording is still
 * being made, the patch plays live instead, so a note is never lost.
 */

import { settingsOf } from '../engine/sound/families';
import { volumeOf } from '../engine/sound/mix';
import type { Lane } from '../engine/model/types';
import { laneInput } from './buses';
import type { AudioRig } from './rig';
import { RENDER_VELOCITY, recordingFor } from './render';
import { patchOf } from './patches';
import type { Voice } from './sounds';

/** Attack 0–100 as seconds: 0 is the patch's own, 100 a slow swell of 1.5 s. */
export function attackOf(attack: number): number {
  return (attack / 100) ** 2 * 1.5;
}

/** Length 0–100 as a factor on how long notes ring after they end: 50 is as made. */
export function releaseFactor(length: number): number {
  return 2 ** ((length - 50) / 25);
}

/** Below 50, notes also fade while held: the time constant in seconds, or null at 50 and up. */
export function fadeOf(length: number): number | null {
  return length >= 50 ? null : 0.06 * 25 ** (length / 50);
}

type PlayableLane = Pick<Lane, 'id' | 'sound' | 'soundSettings' | 'volume'>;

export function playLaneNote(rig: AudioRig, lane: PlayableLane, pitch: number, time: number, duration: number, velocity: number): Voice {
  const ctx = rig.ctx;
  const settings = settingsOf(lane.sound, lane.soundSettings);
  const dest = laneInput(rig, lane.id, lane.sound, lane.soundSettings, volumeOf(lane));
  const patch = patchOf(lane.sound);
  const drum = !!patch.drum;

  // The note's own envelope: Attack, the fade below Length 50, and the release scaled by Length.
  const env = ctx.createGain();
  const recording = recordingFor(lane.sound, lane.soundSettings, pitch, velocity);
  // Scaled from the velocity it was made at (a drum's whole range from one recording).
  const gain = Math.min(1.3, velocity / (drum ? 127 : (recording?.velocity ?? RENDER_VELOCITY)));
  const attack = attackOf(settings.attack ?? 0);
  env.gain.setValueAtTime(attack > 0.005 ? 0 : gain, time);
  if (attack > 0.005) env.gain.linearRampToValueAtTime(gain, time + Math.min(attack, Math.max(duration, 0.02)));
  const fade = fadeOf(settings.length ?? 50);
  if (fade !== null) env.gain.setTargetAtTime(0, time + Math.min(attack, duration), fade);
  const release = patch.release * releaseFactor(settings.length ?? 50);
  const end = time + duration;
  if (!drum) env.gain.setTargetAtTime(0, end, Math.max(0.01, release / 4));
  env.connect(dest);

  if (!recording) {
    // A render has no wall clock to clean up by and must not sound different from what it was prepared as:
    // everything it plays is made first (render.ts prepareAll).
    if (!rig.realtime) throw new Error(`No recording ready for ${lane.sound} at pitch ${pitch}: prepare the sounds before rendering`);
    // Not ready yet: the patch, live, through the same envelope and chain.
    const live = patch.build(ctx, env, pitch, time, duration, RENDER_VELOCITY, settings); // the envelope scales by velocity
    setTimeout(() => env.disconnect(), (end - ctx.currentTime + release * 2 + 2) * 1000);
    return live;
  }

  const source = ctx.createBufferSource();
  source.buffer = recording.buffer;
  // Re-pitched from its root; a kit's Tune moves every drum up or down, an octave each way at most.
  const tune = drum && settings.tune !== undefined ? 2 ** ((settings.tune - 50) / 50) : 1;
  source.playbackRate.value = 2 ** ((pitch - recording.root) / 12) * tune;
  const rate = source.playbackRate.value;
  if (!drum && duration * rate > recording.heldUntil - 0.05) {
    // Longer than the recording holds the note: loop a stretch of the held part, a whole number of
    // waves long at the root, so the seam doesn't click.
    const period = 1 / (440 * 2 ** ((recording.root - 69) / 12));
    const loopEnd = recording.heldUntil - 0.05;
    const span = Math.max(period, Math.round(Math.min(1.5, loopEnd / 2) / period) * period);
    source.loop = true;
    source.loopStart = loopEnd - span;
    source.loopEnd = loopEnd;
  }
  source.connect(env);
  source.start(time);
  const stopAt = drum ? time + recording.buffer.duration / rate : end + release * 3 + 0.05;
  source.stop(stopAt);
  source.onended = () => env.disconnect();

  return {
    stop: (when = ctx.currentTime) => {
      env.gain.cancelScheduledValues(when);
      env.gain.setTargetAtTime(0, when, 0.01);
      try {
        source.stop(when + 0.05);
      } catch {
        // already stopped
      }
    },
  };
}
