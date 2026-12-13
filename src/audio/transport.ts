/**
 * Play, stop and the loop clock (FR-S1).
 *
 * A short timer runs every 25 ms and schedules everything due in the next 120 ms, using the
 * Web Audio clock for browser sounds and timestamps for MIDI. It reads the song from the
 * store on every run, so edits and previewed ideas are heard within a fraction of a second
 * while it keeps playing (J1). Nothing starts it but Play: choosing an idea while it's stopped
 * stays silent (D42). A tempo change re-anchors the clock at the current position, so the loop
 * doesn't jump.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { TICKS_PER_QUARTER } from '../engine/model/time';
import { eventsInWindow } from '../engine/playback/events';
import { getAppStore, heardSong } from '../state/store';
import { audioContext } from './context';
import { allNotesOff, isMidiActive, sendNote } from './midi';
import { playSound, type Voice } from './sounds';

const INTERVAL_MS = 25;
const LOOKAHEAD_S = 0.12;

interface TransportState {
  playing: boolean;
}

export const transportStore = createStore<TransportState>()(() => ({ playing: false }));

export function useTransport<T>(selector: (s: TransportState) => T): T {
  return useStore(transportStore, selector);
}

let timer: ReturnType<typeof setInterval> | null = null;
let anchorTime = 0; // audio clock time at anchorTick
let anchorTick = 0;
let tempo = 120;
let scheduledUntil = 0; // absolute tick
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
  const events = eventsInWindow(song, scheduledUntil, until);
  scheduledUntil = until;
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

export function play(): void {
  if (timer) return;
  const ctx = audioContext();
  tempo = getAppStore().getState().song.tempo;
  anchorTick = 0;
  anchorTime = ctx.currentTime + 0.05; // a tiny lead-in so the first beat isn't late
  scheduledUntil = 0;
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
  transportStore.setState({ playing: false });
}

export function togglePlay(): void {
  if (timer) stop();
  else play();
}

/**
 * Ticks since play was pressed, or null when stopped. Each editor takes this modulo the cycle
 * it shows, since lanes can loop at different lengths.
 */
export function playPosition(): number | null {
  if (!timer) return null;
  return Math.max(0, tickAt(audioContext().currentTime));
}
