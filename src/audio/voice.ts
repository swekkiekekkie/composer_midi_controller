/**
 * Playing one note of a lane in the browser (FR-SN6, FR-SN7, P10): the family's recording, re-pitched
 * and shaped by Attack and Length, into the lane's chain (buses.ts). While the recording is still
 * being made, the patch plays live instead, so a note is never lost.
 */

import { settingsOf } from '../engine/sound/families';
import type { Lane } from '../engine/model/types';
import { laneInput } from './buses';
import { audioContext } from './context';
import { RENDER_VELOCITY, recordingFor, toneShape } from './render';
import { buildDrum, buildTone, gritInto, releaseOf, TONES, type Voice } from './sounds';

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

type PlayableLane = Pick<Lane, 'id' | 'sound' | 'soundSettings'>;

export function playLaneNote(lane: PlayableLane, pitch: number, time: number, duration: number, velocity: number): Voice {
  const ctx = audioContext();
  const settings = settingsOf(lane.sound, lane.soundSettings);
  const dest = laneInput(lane.id, lane.sound, lane.soundSettings);

  // The note's own envelope: Attack, the fade below Length 50, and the release scaled by Length.
  const env = ctx.createGain();
  const gain = Math.min(1.3, velocity / (lane.sound === 'kit' ? 127 : RENDER_VELOCITY));
  const attack = attackOf(settings.attack ?? 0);
  env.gain.setValueAtTime(attack > 0.005 ? 0 : gain, time);
  if (attack > 0.005) env.gain.linearRampToValueAtTime(gain, time + Math.min(attack, Math.max(duration, 0.02)));
  const fade = fadeOf(settings.length ?? 50);
  if (fade !== null) env.gain.setTargetAtTime(0, time + Math.min(attack, duration), fade);
  const release = releaseOf(lane.sound) * releaseFactor(settings.length ?? 50);
  const end = time + duration;
  if (lane.sound !== 'kit') env.gain.setTargetAtTime(0, end, Math.max(0.01, release / 4));
  env.connect(dest);

  const recording = recordingFor(lane.sound, lane.soundSettings, pitch);
  if (!recording) {
    // Not ready yet: the patch, live, through the same envelope and chain.
    const live =
      lane.sound === 'kit'
        ? buildDrum(ctx, gritInto(ctx, env, settings.grit), pitch, time, RENDER_VELOCITY) // the envelope already scales by velocity
        : buildTone(ctx, env, TONES[lane.sound], pitch, time, duration, RENDER_VELOCITY, toneShape(lane.sound, lane.soundSettings));
    setTimeout(() => env.disconnect(), (end - ctx.currentTime + release * 2 + 2) * 1000);
    return live;
  }

  const source = ctx.createBufferSource();
  source.buffer = recording.buffer;
  // Re-pitched from its root; a kit's Tune moves every drum up or down, an octave each way at most.
  const tune = lane.sound === 'kit' ? 2 ** (((settings.tune ?? 50) - 50) / 50) : 1;
  source.playbackRate.value = 2 ** ((pitch - recording.root) / 12) * tune;
  const rate = source.playbackRate.value;
  if (lane.sound !== 'kit' && duration * rate > recording.heldUntil - 0.05) {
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
  const stopAt = lane.sound === 'kit' ? time + recording.buffer.duration / rate : end + release * 3 + 0.05;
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
