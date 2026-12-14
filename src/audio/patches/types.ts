/**
 * What an instrument family's sound is, for the engine (P10, D68): a patch that builds one note in any
 * audio context, so it can be rendered ahead into recordings (render.ts) or played live while those
 * aren't ready (voice.ts). One patch per family id, registered in patches/index.ts.
 */

import type { SoundSettings } from '../../engine/sound/families';
import type { Voice } from '../sounds';

export interface Patch {
  /**
   * Build one note in `ctx`, into `dest`, starting at `time` (seconds) and held for `duration`.
   * `velocity` is 1–127. `settings` are the family's settings, filled in (settingsOf): every control
   * that changes how the sound is made (marked `rerender` on the family) must be read here. Live
   * controls (Brightness, Length, Attack, Warmth, Space, Echo, Tremolo, Tune) are applied by the
   * engine afterwards and must not be.
   */
  build(ctx: BaseAudioContext, dest: AudioNode, pitch: number, time: number, duration: number, velocity: number, settings: SoundSettings): Voice;
  /** How long a note rings after it ends, as made, in seconds. Length scales it. */
  release: number;
  /** How long a recording is: tones hold the note, then ring out before the end; drums the whole hit. */
  renderSeconds: number;
  /** A drum: one recording per pitch, played whole, whatever the note's length. */
  drum?: true;
}
