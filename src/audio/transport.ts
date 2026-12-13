/**
 * Play, stop and the loop clock (FR-S1).
 *
 * A short timer runs every 25 ms and schedules everything due in the next 120 ms, using the
 * Web Audio clock for browser sounds and timestamps for MIDI. It reads the song from the
 * store on every run, so edits and previewed ideas are heard within a fraction of a second
 * while it keeps playing (J1). Nothing starts it but Play: choosing an idea while it's stopped
 * stays silent (D42). Another pattern or scene comes in at the end of the loop (switching.ts). A tempo change re-anchors the clock at the current position, so the loop
 * doesn't jump.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { TICKS_PER_QUARTER } from '../engine/model/time';
import type { Id, Song } from '../engine/model/types';
import { eventsInWindow } from '../engine/playback/events';
import { partsOf, startSounding, waitingLanes, type Sounding } from '../engine/playback/switching';
import { getAppStore, heardSong } from '../state/store';
import { audioContext } from './context';
import { allNotesOff, isMidiActive, sendNote } from './midi';
import { playSound, type Voice } from './sounds';

const INTERVAL_MS = 25;
const LOOKAHEAD_S = 0.12;

interface TransportState {
  playing: boolean;
  /** Lanes whose other pattern comes in at the end of the loop. */
  waiting: Id[];
  /** The scene you hear, while the one you chose is waiting for the loop to end. */
  leaving: Id | null;
}

export const transportStore = createStore<TransportState>()(() => ({ playing: false, waiting: [], leaving: null }));

export function useTransport<T>(selector: (s: TransportState) => T): T {
  return useStore(transportStore, selector);
}

let timer: ReturnType<typeof setInterval> | null = null;
let anchorTime = 0; // audio clock time at anchorTick
let anchorTick = 0;
let tempo = 120;
let scheduledUntil = 0; // absolute tick
let sounding: Sounding | null = null;
/** Where loops count from, and since when: the sound is scheduled a little ahead of the playhead. */
let origins: { since: number; origin: number }[] = [];
const voices = new Set<Voice>();

const secondsPerTick = (bpm: number) => 60 / (bpm * TICKS_PER_QUARTER);

function tickAt(time: number): number {
  return anchorTick + (time - anchorTime) / secondsPerTick(tempo);
}

function timeAt(tick: number): number {
  return anchorTime + (tick - anchorTick) * secondsPerTick(tempo);
}

function run(): void {
  const ctx = audioContext();
  const song = heardSong(getAppStore().getState()); // with the previewed idea, if any

  if (song.tempo !== tempo) {
    // Keep the current position and continue at the new speed.
    anchorTick = tickAt(ctx.currentTime);
    anchorTime = ctx.currentTime;
    tempo = song.tempo;
  }

  const until = tickAt(ctx.currentTime + LOOKAHEAD_S);
  if (until <= scheduledUntil) return;
  const { parts, sounding: next } = partsOf(song, sounding ?? startSounding(song), scheduledUntil, until);
  sounding = next;
  scheduledUntil = until;
  if (next.origin !== origins.at(-1)?.origin) origins = [...origins.slice(-1), { since: next.origin, origin: next.origin }];
  tellWaiting(song);
  const events = parts.flatMap((p) => eventsInWindow(p.song, p.from - p.origin, p.to - p.origin).map((e) => ({ ...e, tick: e.tick + p.origin })));
  if (events.length === 0) return;

  const midi = isMidiActive();
  // Offset from the audio clock to the performance clock, for MIDI timestamps.
  const perfOffsetMs = performance.now() - ctx.currentTime * 1000;
  const lanes = new Map(song.lanes.map((l) => [l.id, l]));

  for (const event of events) {
    const lane = lanes.get(event.laneId);
    if (!lane) continue;
    const start = Math.max(ctx.currentTime, timeAt(event.tick));
    const duration = event.duration * secondsPerTick(tempo);
    if (midi) {
      sendNote(lane.channel, event.pitch, event.velocity, start * 1000 + perfOffsetMs, (start + duration) * 1000 + perfOffsetMs - 1);
    } else {
      const voice = playSound(lane.sound, event.pitch, start, duration, event.velocity);
      voices.add(voice);
      setTimeout(() => voices.delete(voice), (start - ctx.currentTime + duration + 2) * 1000);
    }
  }
}

/** Tell the screen what's waiting, only when it changes. */
function tellWaiting(song: Song): void {
  const waiting = sounding ? waitingLanes(song, sounding) : [];
  const leaving = sounding && sounding.sceneId !== song.currentSceneId ? sounding.sceneId : null;
  const before = transportStore.getState();
  if (before.leaving !== leaving || before.waiting.join() !== waiting.join()) transportStore.setState({ waiting, leaving });
}

export function play(): void {
  if (timer) return;
  const ctx = audioContext();
  tempo = getAppStore().getState().song.tempo;
  anchorTick = 0;
  anchorTime = ctx.currentTime + 0.05; // a tiny lead-in so the first beat isn't late
  scheduledUntil = 0;
  sounding = startSounding(heardSong(getAppStore().getState()));
  origins = [{ since: 0, origin: 0 }];
  timer = setInterval(run, INTERVAL_MS);
  run();
  transportStore.setState({ playing: true });
}

export function stop(): void {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
  const now = audioContext().currentTime;
  for (const voice of voices) voice.stop(now);
  voices.clear();
  allNotesOff(getAppStore().getState().song.lanes.map((l) => l.channel));
  sounding = null;
  transportStore.setState({ playing: false, waiting: [], leaving: null });
}

export function togglePlay(): void {
  if (timer) stop();
  else play();
}

/**
 * Ticks since the sounding scene began, or null when stopped. Each editor takes this modulo the cycle
 * it shows, since lanes can loop at different lengths.
 */
export function playPosition(): number | null {
  if (!timer) return null;
  const tick = Math.max(0, tickAt(audioContext().currentTime));
  return tick - (origins.filter((o) => o.since <= tick).at(-1)?.origin ?? 0);
}
