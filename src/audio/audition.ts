/**
 * Hearing notes as you place them: a short preview of one or more pitches on a lane's sound,
 * through the same output as playback (the browser sounds, or the lane's MIDI channel when a
 * MIDI output is chosen). Works whether or not the loop is playing, and also in muted lanes,
 * since you're editing that lane and want to hear what you put in.
 */

import type { Lane } from '../engine/model/types';
import { liveRig } from './rig';
import { isMidiActive, isOpxyActive, sendNote } from './midi';
import { deviceNote } from '../engine/model/kitMap';
import { playLaneNote } from './voice';

/** How long a preview sounds, in seconds. Short, so quick edits don't pile up. */
const PREVIEW_S = 0.35;

export function audition(lane: Pick<Lane, 'id' | 'sound' | 'soundSettings' | 'volume' | 'channel' | 'function' | 'kitMap'>, pitches: number[], velocity = 96): void {
  if (pitches.length === 0) return;
  if (isMidiActive()) {
    const now = performance.now();
    const opxy = isOpxyActive();
    for (const pitch of pitches) {
      const note = deviceNote(lane, pitch, opxy);
      if (note !== null) sendNote(lane.channel, note, velocity, now, now + PREVIEW_S * 1000);
    }
    return;
  }
  const rig = liveRig();
  const at = rig.ctx.currentTime + 0.005;
  for (const pitch of pitches) playLaneNote(rig, lane, pitch, at, PREVIEW_S, velocity);
}
