/**
 * The level of a lane: one pure place that turns the fader position into a gain, shared by the live
 * lane buses, the offline renders and the exports (lane-volume design, section 15).
 *
 * The fader position is 0-100. The top is unity (0 dB), with no boost; the bottom of the taper is
 * -40 dB, linear in dB, and 0 is silent. The position is what is saved, so the taper can change
 * without touching saves.
 */

import type { Lane } from '../model/types';
import { defaultVolumeOf } from './volumeDefaults';

/** The quietest audible position's level, in dB; below it the taper falls to silence only at 0. */
export const FADER_FLOOR_DB = -40;
/** The fader position of unity gain. */
export const FADER_TOP = 100;

export function clampVolume(pos: number): number {
  return Number.isFinite(pos) ? Math.min(FADER_TOP, Math.max(0, pos)) : 0;
}

/** The level in dB for a fader position: 0 dB at the top, -40 dB at 0 (which is silent, see gainOf). */
export function dbOf(pos: number): number {
  return (FADER_FLOOR_DB * (FADER_TOP - clampVolume(pos))) / FADER_TOP;
}

/** The linear gain for a fader position. 0 is silent; 100 is 1. */
export function gainOf(pos: number): number {
  const p = clampVolume(pos);
  return p <= 0 ? 0 : 10 ** (dbOf(p) / 20);
}

/** "-inf", "-12.0 dB", "0.0 dB": the readout and the slider's spoken value. */
export function dbLabel(pos: number): string {
  const p = clampVolume(pos);
  return p <= 0 ? '-inf dB' : `${dbOf(p).toFixed(1)} dB`;
}

/** The fader position a lane plays at: what you set, or the lane's default when you haven't. */
export function volumeOf(lane: Pick<Lane, 'volume' | 'sound'>): number {
  return lane.volume === undefined ? defaultVolumeOf(lane) : clampVolume(lane.volume);
}

/** The MIDI controller for a channel's volume (the OP-XY's track volume, CC 7). */
export const CC_VOLUME = 7;

/** A fader position as a controller value: the gain across 0-127, so the top is 127 (unity). Any audible position is at least 1. */
export function ccValueOf(pos: number): number {
  const p = clampVolume(pos);
  return p <= 0 ? 0 : Math.max(1, Math.round(127 * gainOf(p)));
}

/**
 * What to send to a device, per MIDI channel: only for lanes whose volume you set. A lane left at
 * its default isn't sent anything, because the defaults balance the browser's synths (volumeDefaults.ts)
 * and the device's own sounds have their own levels, which you set on it.
 *
 * Lanes can share a channel (a kit's rows, kitMap.ts). A channel has one level, so the loudest
 * lane that is heard in the current scene wins; if none is heard, the loudest of them.
 */
export function deviceLevels(lanes: readonly Pick<Lane, 'channel' | 'volume' | 'muted' | 'resting'>[]): Map<number, number> {
  const levels = new Map<number, number>();
  const heard = new Map<number, boolean>();
  for (const lane of lanes) {
    if (lane.volume === undefined) continue;
    const audible = !(lane.muted || lane.resting);
    const value = ccValueOf(lane.volume);
    const before = levels.get(lane.channel);
    const beforeHeard = heard.get(lane.channel) ?? false;
    if (before === undefined || (audible && !beforeHeard) || (audible === beforeHeard && value > before)) {
      levels.set(lane.channel, value);
      heard.set(lane.channel, audible);
    }
  }
  return levels;
}
