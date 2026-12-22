/**
 * The facts about the sound chain that decide how long a file runs past its last note: the reverb's
 * length and the echo's feedback (buses.ts), and how long a note keeps ringing (voice.ts). The sums are
 * the engine's `tailSeconds`; this only fills in what lives on the audio side.
 */

import { settingsOf } from '../engine/sound/families';
import type { TailModel } from '../engine/export/arrangement';
import { ECHO_FEEDBACK, IMPULSE_SECONDS, echoSeconds } from './buses';
import { patchOf } from './patches';
import { releaseFactor } from './voice';

export const tailModel: TailModel = {
  reverbSeconds: IMPULSE_SECONDS,
  echoFeedback: ECHO_FEEDBACK,
  echoSeconds,
  ringOf: (lane) => {
    const patch = patchOf(lane.sound);
    const settings = settingsOf(lane.sound, lane.soundSettings);
    // A drum plays its whole recording, slower when Tune is down (voice.ts); a tone rings for three release times.
    if (patch.drum) return patch.renderSeconds / 2 ** (((settings.tune ?? 50) - 50) / 50);
    return patch.release * releaseFactor(settings.length ?? 50) * 3 + 0.05;
  },
};
