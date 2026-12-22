/**
 * Where a lane's fader starts (lane-volume design, section 15): the position that makes its
 * instrument family as loud as the others, so a new lane is balanced without touching anything. Used
 * when the lane has no volume of its own, so changing a lane's instrument changes its default until
 * the slider is moved.
 *
 * The numbers are measured, not guessed: e2e/levels.spec.ts plays one phrase per family through its
 * patch and reports its weighted RMS (audio/measure.ts). The target is the quietest family (the
 * pluck, at -24.7 dBFS), because the top of the fader is unity and cannot boost; every louder
 * family is turned down to match it: position = 100 + 2.5 * (target - rms), since the taper is
 * 2.5 positions per dB (mix.ts). e2e/levels-guard.spec.ts re-measures and fails when a patch changes
 * enough that this table is out of date (then run levels.spec.ts and update it).
 *
 * Not adjusted per genre: a genre's named sound is a family with settings, and the settings move the
 * level by a dB or two at most, which the lane's own slider is for.
 */

import type { Lane } from '../model/types';
import type { FamilyId } from './families';

export const FAMILY_VOLUME: Record<FamilyId, number> = {
  epiano: 72,
  stab: 91,
  pads: 79,
  pluck: 100,
  synthBass: 89,
  kit: 80,
  organ: 62,
  piano: 78,
  brass: 65,
  sub: 64,
  organBass: 78,
  fmBass: 67,
  acid: 68,
  reese: 73,
  synthLead: 87,
  bell: 75,
  hoover: 93,
  kit808: 55,
  kit707: 84,
  dusty: 79,
  funk: 83,
  minimal: 86,
  hardgroove: 65,
  dnb: 72,
  schranz: 61,
};

/** The fader position a lane plays at while you haven't set its volume. A family with no entry starts at the top. */
export function defaultVolumeOf(lane: Pick<Lane, 'sound'>): number {
  return FAMILY_VOLUME[lane.sound] ?? 100;
}
