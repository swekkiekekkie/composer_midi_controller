/**
 * Rendering sounds ahead (FR-SN7, P10): each family's patch is played once into a short recording
 * with `OfflineAudioContext`, and notes then play those recordings, which costs almost nothing.
 *
 * - Tones: one recording every three semitones (a "root"); notes in between are re-pitched from
 *   the nearest root below, at most two semitones, which isn't heard as a change of sound.
 * - Drums: one recording per row.
 * - Only what a lane uses is rendered, when first needed, one at a time in the background, and kept
 *   for the session. Until a recording is ready, voice.ts plays the patch live instead.
 * - The key is the family and the settings that change how it's made, so moving any other control
 *   never renders again.
 */

import { family, renderKey, settingsOf, type FamilyId, type SoundSettings } from '../engine/sound/families';
import { resolveScene } from '../engine/model/arrangement';
import { patternTicks, type Lane, type Section, type Song } from '../engine/model/types';
import { patchOf } from './patches';

const SAMPLE_RATE = 44100;
/** Recordings are made at this velocity; playback scales from it. */
export const RENDER_VELOCITY = 100;
/** Families with Accent get a second recording for notes this loud or louder, made at ACCENT_VELOCITY. */
export const ACCENTED_FROM = 110;
const ACCENT_VELOCITY = 120;

export interface Recording {
  buffer: AudioBuffer;
  /** The pitch it was recorded at. */
  root: number;
  /** Until when the note is held in the recording (it rings out after). */
  heldUntil: number;
  /** The velocity it was made at; playback scales from it. */
  velocity: number;
}

/** Whether a note of this family at this velocity plays the accented recording. */
function accented(id: FamilyId, velocity: number): boolean {
  return velocity >= ACCENTED_FROM && family(id).controls.includes('accent');
}

const ready = new Map<string, Recording>();
const queued = new Set<string>();
/** The recordings being made or waiting their turn, so something can wait for one (prepareAll). */
const pending = new Map<string, Promise<Recording>>();
let chain: Promise<unknown> = Promise.resolve();
let renderedCount = 0;

/** The root a pitch plays from: the multiple of three at or below it. */
export function rootOf(pitch: number): number {
  return pitch - (((pitch % 3) + 3) % 3);
}

/** When a tone recording stops holding the note, so it can ring out before the end. */
export function heldUntil(id: FamilyId): number {
  const patch = patchOf(id);
  return patch.renderSeconds - Math.max(0.3, patch.release * 3);
}

function keyOf(id: FamilyId, settings: SoundSettings | undefined, pitch: number, velocity: number): string {
  return `${renderKey(id, settings)}@${patchOf(id).drum ? pitch : rootOf(pitch)}${accented(id, velocity) ? '!' : ''}`;
}

async function render(id: FamilyId, settings: SoundSettings | undefined, pitch: number, velocity: number): Promise<Recording> {
  const patch = patchOf(id);
  const all = settingsOf(id, settings);
  const at = accented(id, velocity) ? ACCENT_VELOCITY : RENDER_VELOCITY;
  const ctx = new OfflineAudioContext(1, Math.ceil(patch.renderSeconds * SAMPLE_RATE), SAMPLE_RATE);
  if (patch.drum) {
    patch.build(ctx, ctx.destination, pitch, 0, 0.1, at, all);
    return { buffer: await ctx.startRendering(), root: pitch, heldUntil: 0, velocity: at };
  }
  const root = rootOf(pitch);
  const held = heldUntil(id);
  patch.build(ctx, ctx.destination, root, 0, held, at, all);
  return { buffer: await ctx.startRendering(), root, heldUntil: held, velocity: at };
}

/** Put a recording in the queue (one at a time, in order); resolves with it when it is made, rejects if it can't be. */
function enqueue(id: FamilyId, settings: SoundSettings | undefined, pitch: number, velocity: number): Promise<Recording> {
  const key = keyOf(id, settings, pitch, velocity);
  const done = ready.get(key);
  if (done) return Promise.resolve(done);
  const waiting = pending.get(key);
  if (waiting) return waiting;
  queued.add(key);
  const job = chain.then(() => render(id, settings, pitch, velocity));
  const made = job.then(
    (recording) => {
      ready.set(key, recording);
      renderedCount++;
      pending.delete(key);
      return recording;
    },
    (error) => {
      queued.delete(key); // try again next time
      pending.delete(key);
      throw error;
    },
  );
  pending.set(key, made);
  chain = made.catch(() => undefined);
  return made;
}

/**
 * The recording for a note, or null if it isn't ready yet; then it's queued, and a later note gets
 * it. Never waits.
 */
export function recordingFor(id: FamilyId, settings: SoundSettings | undefined, pitch: number, velocity = RENDER_VELOCITY): Recording | null {
  const key = keyOf(id, settings, pitch, velocity);
  const done = ready.get(key);
  if (done) return done;
  if (!queued.has(key) && typeof OfflineAudioContext !== 'undefined') enqueue(id, settings, pitch, velocity).catch(() => undefined);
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

// ---- Everything a song needs, ahead of time (exports) -------------------------------------

/** One recording a song plays: what to ask `recordingFor` for, and the key it is kept under. */
export interface SampleKey {
  key: string;
  family: FamilyId;
  settings: SoundSettings | undefined;
  /** The pitch it is recorded at: a tone's root, a drum's row. */
  pitch: number;
  accented: boolean;
}

/** Whether a velocity plays the accented recording of a family: the same rule the player uses. */
export const isAccented = accented;

/** The recordings the notes of these lanes need, once each, in the order first met. */
export function samplesForNotes(uses: Iterable<{ lane: Pick<Lane, 'sound' | 'soundSettings'>; pitch: number; velocity: number }>): SampleKey[] {
  const found = new Map<string, SampleKey>();
  for (const { lane, pitch, velocity } of uses) {
    const key = keyOf(lane.sound, lane.soundSettings, pitch, velocity);
    if (found.has(key)) continue;
    const drum = !!patchOf(lane.sound).drum;
    found.set(key, { key, family: lane.sound, settings: lane.soundSettings, pitch: drum ? pitch : rootOf(pitch), accented: accented(lane.sound, velocity) });
  }
  return [...found.values()];
}

/**
 * Every recording a song plays: one entry per distinct sound, shared by lanes with the same family and
 * settings. `sections` say which scenes count (`exportSections`); notes of lanes muted in a scene only
 * count with `includeMuted`, which an FL Studio export wants (a muted clip still has its channel).
 * One function for the audio render and the FL export, so they can't disagree about what a lane uses.
 */
export function samplesNeeded(song: Song, sections: readonly Section[], options: { includeMuted?: boolean } = {}): SampleKey[] {
  const uses: { lane: Lane; pitch: number; velocity: number }[] = [];
  for (const section of sections) {
    const scene = song.scenes.find((s) => s.id === section.sceneId);
    if (!scene) continue;
    for (const { lane, pattern, muted } of resolveScene(song, scene)) {
      if (muted && !options.includeMuted) continue;
      for (const note of pattern.notes) if (note.start < patternTicks(pattern)) uses.push({ lane, pitch: note.pitch, velocity: note.velocity });
    }
  }
  return samplesForNotes(uses);
}

/**
 * Make every one of these recordings and wait for them, so a render never has to play a patch live.
 * Returns them by key (the same keys as `samplesNeeded`), for whatever wants the audio itself: an FL
 * Studio export writes them out. `onProgress` hears how many are done.
 */
export async function prepareAll(samples: readonly SampleKey[], onProgress?: (done: number, total: number) => void): Promise<Map<string, Recording>> {
  const recordings = new Map<string, Recording>();
  onProgress?.(0, samples.length);
  for (const sample of samples) {
    recordings.set(sample.key, await enqueue(sample.family, sample.settings, sample.pitch, sample.accented ? ACCENT_VELOCITY : RENDER_VELOCITY));
    onProgress?.(recordings.size, samples.length);
  }
  return recordings;
}
