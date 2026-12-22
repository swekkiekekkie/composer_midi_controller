/**
 * Lane volumes on the OP-XY (lane-volume design, section 15): its track volume is CC 7 on the
 * lane's channel, so the slider moves the device's track level when the OP-XY is the output.
 * Rules, all in one place:
 *  - Only an OP-XY. CC 7 is standard MIDI, but a synth on another device may not expect a level
 *    from us, and the slider is dimmed there (LaneHeader.tsx).
 *  - Only lanes whose volume you set (mix.ts deviceLevels); resetting one sends unity (127).
 *  - On change, and at play start. Never during a record pass: the monitoring level must not end
 *    up in the recording (the transport says which).
 *  - A channel shared by several lanes gets the loudest heard one (mix.ts).
 */

import type { Song } from '../engine/model/types';
import { CC_VOLUME, deviceLevels } from '../engine/sound/mix';
import { isOpxyActive, sendControl } from './midi';

/** Everything you've set, now: at play start. */
export function sendDeviceLevels(song: Pick<Song, 'lanes'>): void {
  if (!isOpxyActive()) return;
  for (const [channel, value] of deviceLevels(song.lanes)) sendControl(channel, CC_VOLUME, value);
}

/** What changed from `before` to `after`: new levels, and unity for a channel you've put back to its default. */
export function sendDeviceChanges(before: Pick<Song, 'lanes'>, after: Pick<Song, 'lanes'>): void {
  if (!isOpxyActive()) return;
  const was = deviceLevels(before.lanes);
  const now = deviceLevels(after.lanes);
  for (const [channel, value] of now) if (was.get(channel) !== value) sendControl(channel, CC_VOLUME, value);
  for (const channel of was.keys()) if (!now.has(channel)) sendControl(channel, CC_VOLUME, 127);
}
