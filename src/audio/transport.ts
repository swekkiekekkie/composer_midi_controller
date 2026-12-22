/**
 * Play, stop and the loop clock (FR-S1), and MIDI sync (FR-S6, FR-S7, D50).
 *
 * A short timer runs every 25 ms and schedules everything due in the next 120 ms: timestamps for
 * MIDI, and the Web Audio clock for browser sounds. It reads the song from the store on every run,
 * so edits and previewed ideas are heard within a fraction of a second while it keeps playing (J1).
 * Nothing starts it but Play, or Start from the device: choosing an idea while it's stopped stays
 * silent (D42). Another pattern or scene comes in at the end of the loop (switching.ts). A tempo
 * change re-anchors the clock at the current position, so the loop doesn't jump.
 *
 * Time runs on performance.now(), the clock Web MIDI timestamps use, so MIDI notes and clock pulses
 * are exact, and a Start from the device works even before the browser has allowed audio. Browser
 * sounds are scheduled on the audio clock through a smoothed offset between the two.
 *
 * With sync on, MIDI clock goes out all the time, also while stopped, so the device shows the
 * app's tempo before you press play. Play sends Start just before a pulse and the loop begins on
 * that pulse, on the grid of pulses already sent. Stop sends Stop. Start and Stop from the device
 * start and stop the app without being sent back.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { TICKS_PER_QUARTER } from '../engine/model/time';
import { isolateLaneIn } from '../engine/model/arrangement';
import { currentPattern, patternTicks, type Id, type Song } from '../engine/model/types';
import { eventsInWindow } from '../engine/playback/events';
import { pulseMs, pulsesInWindow, nextOnGrid, CLOCK, START, STOP, type TransportMessage } from '../engine/playback/clock';
import { partsOf, startSounding, waitingLanes, type Sounding } from '../engine/playback/switching';
import { getAppStore, heardSong } from '../state/store';
import { audioContext } from './context';
import { sendDeviceLevels } from './deviceMix';
import { allNotesOff, isMidiActive, isOpxyActive, isSyncActive, onDeviceTransport, sendNote, sendRealtime } from './midi';
import { deviceNote } from '../engine/model/kitMap';
import { type Voice } from './sounds';
import { playLaneNote } from './voice';
import { setEchoTempo } from './buses';
import { prepare } from './render';

const INTERVAL_MS = 25;
const LOOKAHEAD_S = 0.12;
/**
 * In a tab you can't see, Firefox runs timers as little as once a second, so the app schedules
 * further ahead there; edits and previews come in later, but you aren't looking anyway.
 */
const HIDDEN_LOOKAHEAD_S = 1.5;
/** Behind by more than this (the computer slept, say): skip what was missed rather than play it all at once. */
const STALL_S = 0.5;

const lookahead = () => (typeof document !== 'undefined' && document.hidden ? HIDDEN_LOOKAHEAD_S : LOOKAHEAD_S);

interface TransportState {
  playing: boolean;
  /** Only this lane is heard: while recording it into the OP-XY (FR-R5). Not saved, not undone. */
  solo: Id | null;
  /** Playing one pass to record, which stops by itself at the end. */
  once: boolean;
  /** Lanes whose other pattern comes in at the end of the loop. */
  waiting: Id[];
  /** The scene you hear, while the one you chose is waiting for the loop to end. */
  leaving: Id | null;
}

export const transportStore = createStore<TransportState>()(() => ({ playing: false, solo: null, once: false, waiting: [], leaving: null }));

/** Hear only this lane, or all of them again. */
export function setSolo(laneId: Id | null): void {
  transportStore.setState({ solo: laneId });
}

/**
 * A part of the song as heard with a lane soloed: every other lane muted. Applied to each part after
 * `partsOf`, because a part's mutes come from the sounding scene's cells and would undo it before.
 */
function soloed(song: Song): Song {
  const solo = transportStore.getState().solo;
  return solo ? isolateLaneIn(song, solo) : song;
}

/** While playing one pass: where it ends, and whether Stop is already on its way. */
let once: { end: number; stopping: boolean } | null = null;

export function useTransport<T>(selector: (s: TransportState) => T): T {
  return useStore(transportStore, selector);
}

let timer: ReturnType<typeof setInterval> | null = null;
let anchorTime = 0; // seconds on the performance clock at anchorTick
let anchorTick = 0;
let tempo = 120;
let scheduledUntil = 0; // absolute tick
let sounding: Sounding | null = null;
/** Where loops count from, and since when: the sound is scheduled a little ahead of the playhead. */
let origins: { since: number; origin: number }[] = [];
const voices = new Set<Voice>();

const secondsPerTick = (bpm: number) => 60 / (bpm * TICKS_PER_QUARTER);

/** Seconds on the performance clock, the one Web MIDI timestamps use. */
const now = () => performance.now() / 1000;

/** Performance clock minus audio clock, in seconds, smoothed so browser sounds don't jitter. */
let audioOffset: number | null = null;

function measureAudioOffset(ctx: AudioContext): void {
  const stamp = ctx.getOutputTimestamp?.();
  const measured =
    stamp?.performanceTime !== undefined && stamp.contextTime !== undefined && stamp.performanceTime > 0
      ? stamp.performanceTime / 1000 - stamp.contextTime
      : now() - ctx.currentTime;
  audioOffset = audioOffset === null || Math.abs(measured - audioOffset) > 0.05 ? measured : audioOffset + (measured - audioOffset) * 0.05;
}

// ---- MIDI clock -------------------------------------------------------------------------

const IDLE_LOOKAHEAD_MS = 30;
/** The last pulse handed to the MIDI output, in performance ms. Null when no clock is going out. */
let lastPulseMs: number | null = null;
/** When we last sent Start or Stop, so the device echoing it back isn't taken as a request. */
let sentTransportMs = -Infinity;

/** While stopped: keep the pulses going at the song's tempo. */
function idleClock(): void {
  if (timer) return;
  if (!isSyncActive()) {
    lastPulseMs = null;
    return;
  }
  let bpm: number;
  try {
    bpm = getAppStore().getState().song.tempo;
  } catch {
    return; // the app isn't up yet
  }
  const interval = pulseMs(bpm);
  const nowMs = performance.now();
  let next = lastPulseMs === null || lastPulseMs < nowMs - interval * 4 ? nowMs + 5 : lastPulseMs + interval;
  while (next < nowMs + IDLE_LOOKAHEAD_MS) {
    sendRealtime(CLOCK, next);
    lastPulseMs = next;
    next += interval;
  }
}

setInterval(idleClock, INTERVAL_MS);

/** Start and Stop from the device. */
function fromDevice(message: TransportMessage): void {
  if (performance.now() - sentTransportMs < 300) return; // our own, coming back
  // While a lane is soloed for recording, only Record plays it, once: a Start from the device
  // (arming it, say) mustn't loop the lane into it.
  if (message === 'start' && !timer && !transportStore.getState().solo) play({ fromDevice: true });
  if (message === 'stop' && timer) stop({ fromDevice: true });
}

onDeviceTransport(fromDevice);

function tickAt(time: number): number {
  return anchorTick + (time - anchorTime) / secondsPerTick(tempo);
}

function timeAt(tick: number): number {
  return anchorTime + (tick - anchorTick) * secondsPerTick(tempo);
}

function run(): void {
  const song = heardSong(getAppStore().getState()); // with the previewed idea, if any
  const t = now();

  if (song.tempo !== tempo) {
    setEchoTempo(song.tempo);
    // Keep the current position and continue at the new speed.
    anchorTick = tickAt(t);
    anchorTime = t;
    tempo = song.tempo;
  }

  if (scheduledUntil < tickAt(t - STALL_S)) scheduledUntil = tickAt(t); // missed: carry on from now, quietly
  const ahead = tickAt(t + lookahead());
  const until = once ? Math.min(ahead, once.end) : ahead;
  if (once && !once.stopping && until >= once.end) endOnce(once);
  if (until <= scheduledUntil) return;
  if (isSyncActive()) {
    for (const tick of pulsesInWindow(scheduledUntil, until)) {
      const ms = timeAt(tick) * 1000;
      if (lastPulseMs !== null && ms <= lastPulseMs + 0.5) continue; // already sent while stopped
      sendRealtime(CLOCK, Math.max(ms, performance.now()));
      lastPulseMs = ms;
    }
  } else lastPulseMs = null;
  const { parts: heardParts, sounding: next } = partsOf(song, sounding ?? startSounding(song), scheduledUntil, until);
  const parts = heardParts.map((p) => ({ ...p, song: soloed(p.song) }));
  sounding = next;
  scheduledUntil = until;
  if (next.origin !== origins.at(-1)?.origin) origins = [...origins.slice(-1), { since: next.origin, origin: next.origin }];
  tellWaiting(song);
  const events = parts.flatMap((p) => eventsInWindow(p.song, p.from - p.origin, p.to - p.origin).map((e) => ({ ...e, tick: e.tick + p.origin })));
  if (events.length === 0) return;

  const midi = isMidiActive();
  const opxy = midi && isOpxyActive();
  const ctx = midi ? null : audioContext();
  if (ctx) measureAudioOffset(ctx);
  const lanes = new Map(song.lanes.map((l) => [l.id, l]));

  for (const event of events) {
    const lane = lanes.get(event.laneId);
    if (!lane) continue;
    const duration = event.duration * secondsPerTick(tempo);
    if (!ctx) {
      const note = deviceNote(lane, event.pitch, opxy); // drums on an OP-XY: its kit's note, or nothing
      if (note === null) continue;
      const start = Math.max(now(), timeAt(event.tick));
      sendNote(lane.channel, note, event.velocity, start * 1000, (start + duration) * 1000 - 1);
    } else {
      const start = Math.max(ctx.currentTime, timeAt(event.tick) - (audioOffset ?? 0));
      const voice = playLaneNote(lane, event.pitch, start, duration, event.velocity);
      voices.add(voice);
      setTimeout(() => voices.delete(voice), (start - ctx.currentTime + duration + 2) * 1000);
    }
  }
}

/**
 * The pass is scheduled up to its end: Stop goes out just before the pulse that would begin the
 * next pass, so the device records exactly one, and the app stops once that moment has passed.
 */
function endOnce(pass: { end: number; stopping: boolean }): void {
  pass.stopping = true;
  const endMs = timeAt(pass.end) * 1000;
  if (isSyncActive()) {
    sendRealtime(STOP, endMs - 1);
    sentTransportMs = endMs;
  }
  setTimeout(() => {
    if (once !== pass) return;
    once = null;
    stop({ fromDevice: true }); // Stop is already out
    transportStore.setState({ once: false });
  }, Math.max(0, endMs - performance.now()) + 80);
}

/**
 * Record a lane's pattern into the OP-XY (FR-R5): from the top, Start, one pass of that lane alone,
 * and Stop at its end. The lane is soloed while it plays.
 */
export function playOnce(laneId: Id): void {
  const lane = getAppStore().getState().song.lanes.find((l) => l.id === laneId);
  if (!lane) return;
  if (timer) stop();
  setSolo(laneId);
  once = { end: patternTicks(currentPattern(lane)), stopping: false };
  transportStore.setState({ once: true });
  play();
}

/** Tell the screen what's waiting, only when it changes. */
function tellWaiting(song: Song): void {
  const waiting = sounding ? waitingLanes(song, sounding) : [];
  const leaving = sounding && sounding.sceneId !== song.currentSceneId ? sounding.sceneId : null;
  const before = transportStore.getState();
  if (before.leaving !== leaving || before.waiting.join() !== waiting.join()) transportStore.setState({ waiting, leaving });
}

/**
 * Play from the top. With sync on, the loop begins on a pulse of the clock already going out, and
 * Start goes out just before it, unless the device sent Start itself: then the device begins on
 * the next pulse it gets, so that's where the loop begins too.
 */
export function play(options: { fromDevice?: boolean } = {}): void {
  if (timer) return;
  if (!isMidiActive()) measureAudioOffset(audioContext()); // created here, by your click
  tempo = getAppStore().getState().song.tempo;
  setEchoTempo(tempo);
  if (!isMidiActive()) {
    // Render ahead what the lanes play, so the loop plays recordings as soon as they're ready.
    for (const lane of getAppStore().getState().song.lanes) prepare(lane.sound, lane.soundSettings, currentPattern(lane).notes.map((n) => n.pitch));
  }
  if (!once) sendDeviceLevels(getAppStore().getState().song); // the levels you set, but never into a recording
  anchorTick = 0;
  const nowMs = performance.now();
  let startMs = nowMs + (options.fromDevice ? 5 : 50); // a tiny lead-in so the first beat isn't late
  if (isSyncActive()) {
    const interval = pulseMs(tempo);
    if (lastPulseMs !== null && options.fromDevice && lastPulseMs > nowMs) {
      // Pulses already on their way: the device counts its first step on the first of those.
      // Those pulses stay as they are, on the same grid; run() sends only the ones after them.
      startMs = lastPulseMs - Math.floor((lastPulseMs - nowMs) / interval) * interval;
    } else if (lastPulseMs !== null) {
      startMs = nextOnGrid(lastPulseMs, interval, startMs);
    }
    if (!options.fromDevice) {
      sendRealtime(START, startMs - 1);
      sentTransportMs = nowMs;
    }
  }
  anchorTime = startMs / 1000;
  scheduledUntil = 0;
  sounding = startSounding(heardSong(getAppStore().getState()));
  origins = [{ since: 0, origin: 0 }];
  timer = setInterval(run, INTERVAL_MS);
  run();
  transportStore.setState({ playing: true });
}

export function stop(options: { fromDevice?: boolean } = {}): void {
  if (!timer) return;
  if (once) {
    once = null; // stopped by hand during the pass
    transportStore.setState({ once: false });
  }
  clearInterval(timer);
  timer = null;
  if (voices.size > 0) {
    const at = audioContext().currentTime;
    for (const voice of voices) voice.stop(at);
  }
  voices.clear();
  allNotesOff(getAppStore().getState().song.lanes.map((l) => l.channel)); // also drops pulses not yet sent
  lastPulseMs = null;
  if (isSyncActive() && !options.fromDevice) {
    sendRealtime(STOP);
    sentTransportMs = performance.now();
  }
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
  const tick = Math.max(0, tickAt(now()));
  return tick - (origins.filter((o) => o.since <= tick).at(-1)?.origin ?? 0);
}


// This module holds playback state that the screen subscribes to. Swapping it in place while the
// dev server runs would leave two copies (Space playing one, the buttons watching the other), so a
// change to it reloads the page instead.
import.meta.hot?.accept(() => location.reload());
