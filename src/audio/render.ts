/**
 * Rendering sounds ahead (FR-SN7, P10): each family's patch is played once into a short recording
 * with `OfflineAudioContext`, and notes then play those recordings, which costs almost nothing.
 *
 * - Tones: one recording every three semitones (a "root"); notes in between are re-pitched from
 *   the nearest root below, at most two semitones, which isn't heard as a change of sound.
 * - Drums: one recording per row.
 * - Only what a lane uses is rendered, when first needed, one at a time in the background, and kept
 *   for the session. Until a recording is ready, voice.ts plays the patch live instead.
 * - The key is the family and the settings that change how it's made (Width), so moving any other
 *   control never renders again.
 */

import { renderKey, settingsOf, type FamilyId, type SoundSettings } from '../engine/sound/families';
import { buildDrum, buildTone, gritInto, releaseOf, TONES, type ToneShape } from './sounds';

/** How long a tone recording is: long enough for a long chord, ringing out at the end. */
export const RENDER_S: Record<Exclude<FamilyId, 'kit'>, number> = { epiano: 4, stab: 3, pads: 8, pluck: 3, synthBass: 4 };
const DRUM_S = 1.2;
const SAMPLE_RATE = 44100;
/** Recordings are made at this velocity; playback scales from it. */
export const RENDER_VELOCITY = 100;

export interface Recording {
  buffer: AudioBuffer;
  /** The pitch it was recorded at. */
  root: number;
  /** Until when the note is held in the recording (it rings out after). */
  heldUntil: number;
}

const ready = new Map<string, Recording>();
const queued = new Set<string>();
let chain: Promise<unknown> = Promise.resolve();
let renderedCount = 0;

/** The root a pitch plays from: the multiple of three at or below it. */
export function rootOf(pitch: number): number {
  return pitch - (((pitch % 3) + 3) % 3);
}

/** A family's settings as what its patch takes: only the controls it has. */
export function toneShape(id: FamilyId, settings: SoundSettings | undefined): ToneShape {
  const s = settingsOf(id, settings);
  return { width: s.width, snap: s.snap, pluck: s.pluck, shape: s.shape, bark: s.bark, air: s.air, grit: s.grit };
}

/** When a tone recording stops holding the note, so it can ring out before the end. */
export function heldUntil(id: Exclude<FamilyId, 'kit'>): number {
  return RENDER_S[id] - Math.max(0.3, releaseOf(id) * 3);
}

function keyOf(id: FamilyId, settings: SoundSettings | undefined, pitch: number): string {
  return `${renderKey(id, settings)}@${id === 'kit' ? pitch : rootOf(pitch)}`;
}

async function render(id: FamilyId, settings: SoundSettings | undefined, pitch: number): Promise<Recording> {
  if (id === 'kit') {
    const ctx = new OfflineAudioContext(1, Math.ceil(DRUM_S * SAMPLE_RATE), SAMPLE_RATE);
    buildDrum(ctx, gritInto(ctx, ctx.destination, settingsOf(id, settings).grit), pitch, 0, RENDER_VELOCITY);
    return { buffer: await ctx.startRendering(), root: pitch, heldUntil: 0 };
  }
  const root = rootOf(pitch);
  const held = heldUntil(id);
  const ctx = new OfflineAudioContext(1, Math.ceil(RENDER_S[id] * SAMPLE_RATE), SAMPLE_RATE);
  buildTone(ctx, ctx.destination, TONES[id], root, 0, held, RENDER_VELOCITY, toneShape(id, settings));
  return { buffer: await ctx.startRendering(), root, heldUntil: held };
}

/**
 * The recording for a note, or null if it isn't ready yet; then it's queued, and a later note gets
 * it. Never waits.
 */
export function recordingFor(id: FamilyId, settings: SoundSettings | undefined, pitch: number): Recording | null {
  const key = keyOf(id, settings, pitch);
  const done = ready.get(key);
  if (done) return done;
  if (!queued.has(key) && typeof OfflineAudioContext !== 'undefined') {
    queued.add(key);
    chain = chain.then(() =>
      render(id, settings, pitch).then(
        (recording) => {
          ready.set(key, recording);
          renderedCount++;
        },
        () => queued.delete(key), // try again next time
      ),
    );
  }
  return null;
}

/** Render ahead everything these notes will need, so the first pass already plays recordings. */
export function prepare(id: FamilyId, settings: SoundSettings | undefined, pitches: Iterable<number>): void {
  for (const pitch of new Set(pitches)) recordingFor(id, settings, pitch);
}

/** Resolves once everything queued so far is rendered (for tests and the benchmark). */
export function whenRendered(): Promise<void> {
  return chain.then(() => undefined);
}

/** How many recordings exist, for the benchmark. */
export function renderedSoFar(): number {
  return renderedCount;
}
