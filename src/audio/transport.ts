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
 * Play does one of two things, by the tab you are on (`view` in the store, D81): on the Scene tab loop the edited scene, on the Song tab play the arrangement, a
 * block after another. A song that doesn't loop ends like a recorded pass does: Stop goes out just
 * before the pulse after its last tick, and the app stops a moment later. Nothing is sent at a block
 * boundary: the clock runs on.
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
import { isolateLaneIn, usedPatterns } from '../engine/model/arrangement';
import { currentPattern, patternTicks, type Id, type Song } from '../engine/model/types';
import { eventsInWindow } from '../engine/playback/events';
import { pulseMs, pulsesInWindow, nextOnGrid, CLOCK, START, STOP, type TransportMessage } from '../engine/playback/clock';
import { partsOf, startSong, startSounding, waitingLanes, type PlayMode, type Sounding } from '../engine/playback/switching';
import { getAppStore, heardSong } from '../state/store';
import { liveContext, liveRig, setLiveEchoTempo } from './rig';
import { sendDeviceLevels } from './deviceMix';
import { allNotesOff, isMidiActive, isOpxyActive, isSyncActive, onDeviceTransport, sendNote, sendRealtime } from './midi';
import { deviceNote } from '../engine/model/kitMap';
import { type Voice } from './sounds';
import { scheduleEvents } from './schedule';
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
  /** Only this lane is heard: while recording it into the OP-XY (FR-R5), or from an S in the mixer or a lane header. Not saved, not undone. */
  solo: Id | null;
  /** Lanes muted from the mixer for listening, over the whole song. Not saved, not undone, and not the scenes' own mute cells. */
  listenMuted: Id[];
  /** Playing one pass to record, which stops by itself at the end. */
  once: boolean;
  /** Lanes whose other pattern comes in at the end of the loop. */
  waiting: Id[];
  /** Scene mode: the scene you hear, while the one you chose is waiting for the loop to end. */
  leaving: Id | null;
  /** The scene you hear, in either mode. */
  soundingSceneId: Id | null;
  /** Song mode: the block that sounds, and which pass of it (from 1). */
  sectionId: Id | null;
  pass: number;
  /** Song mode: start again from the top at the end. Remembered in this browser, not part of the song. */
  loop: boolean;
  /** The edited scene follows the block that sounds (song mode). Remembered in this browser. */
  follow: boolean;
  /** Song mode: the block to jump to when the current one ends. */
  cue: Id | null;
  /** Song mode: the block Play starts from, or null for the top. */
  from: Id | null;
}

const LOOP_KEY = 'composer.transport.loop';
const FOLLOW_KEY = 'composer.transport.follow';

function saved(key: string): boolean {
  try {
    return globalThis.localStorage?.getItem(key) === '1';
  } catch {
    return false;
  }
}

export const transportStore = createStore<TransportState>()(() => ({
  playing: false,
  solo: null,
  listenMuted: [],
  once: false,
  waiting: [],
  leaving: null,
  soundingSceneId: null,
  sectionId: null,
  pass: 1,
  loop: saved(LOOP_KEY),
  follow: saved(FOLLOW_KEY),
  cue: null,
  from: null,
}));

/** Whether the edited scene follows the block that sounds. */
export function setFollow(follow: boolean): void {
  try {
    globalThis.localStorage?.setItem(FOLLOW_KEY, follow ? '1' : '0');
  } catch {
    // Not remembered; it still switches for this session.
  }
  transportStore.setState({ follow });
}

/** Whether a song that reaches its end starts again. */
export function setLoop(loop: boolean): void {
  try {
    globalThis.localStorage?.setItem(LOOP_KEY, loop ? '1' : '0');
  } catch {
    // Not remembered; it still switches for this session.
  }
  transportStore.setState({ loop });
}

/**
 * Pick a block of the song: while playing, jump to it when the current block ends (it blinks until then;
 * the same block again takes the cue back); while stopped, Play starts from it.
 */
export function cueSection(sectionId: Id | null): void {
  if (!timer) {
    transportStore.setState({ from: sectionId });
    return;
  }
  const { cue } = transportStore.getState();
  transportStore.setState({ cue: cue === sectionId ? null : sectionId });
}

/** Where Play starts in song mode (the block you picked), without touching what is playing. */
export function setPlayFrom(sectionId: Id | null): void {
  transportStore.setState({ from: sectionId });
}

/** What Play does now: the Song tab plays the song (when it has blocks), the Scene tab loops the edited scene. Recording a lane always loops the edited scene. */
function playModeOf(song: Song): PlayMode {
  const { once, loop, cue } = transportStore.getState();
  return getAppStore().getState().view === 'song' && song.arrangement.length > 0 && !once ? { kind: 'song', loop, cue } : { kind: 'scene' };
}

/** Hear only this lane, or all of them again. */
export function setSolo(laneId: Id | null): void {
  transportStore.setState({ solo: laneId });
}

/** Mute a lane (or hear it again) from the mixer, while you listen. */
export function setListenMuted(laneId: Id, muted: boolean): void {
  const { listenMuted } = transportStore.getState();
  if (listenMuted.includes(laneId) === muted) return;
  transportStore.setState({ listenMuted: muted ? [...listenMuted, laneId] : listenMuted.filter((id) => id !== laneId) });
}

/** Back to hearing every lane as the scenes say: no mixer mute, no solo. */
export function clearListening(): void {
  transportStore.setState({ listenMuted: [], solo: null });
}

/**
 * A part of the song as heard through the mixer: lanes muted there are muted, and with a lane soloed every
 * other lane is muted (solo wins over a mute of its own lane). Applied to each part after `partsOf`, because
 * a part's mutes come from the sounding scene's cells and would undo it before.
 */
function listened(song: Song): Song {
  const { solo, listenMuted } = transportStore.getState();
  const muted = listenMuted.length ? { ...song, lanes: song.lanes.map((l) => (listenMuted.includes(l.id) && !l.muted ? { ...l, muted: true } : l)) } : song;
  return solo ? isolateLaneIn(muted, solo) : muted;
}

/**
 * Where playing ends by itself, and whether Stop is already on its way: after the one pass of a
 * recording, or at the end of a song that doesn't loop.
 */
let finishing: { end: number; stopping: boolean } | null = null;

export function useTransport<T>(selector: (s: TransportState) => T): T {
  return useStore(transportStore, selector);
}

let timer: ReturnType<typeof setInterval> | null = null;
let anchorTime = 0; // seconds on the performance clock at anchorTick
let anchorTick = 0;
let tempo = 120;
let scheduledUntil = 0; // absolute tick
let sounding: Sounding | null = null;
/** Where each pass began, and since when: the sound is scheduled a little ahead of the playhead. */
interface Mark {
  since: number;
  /** Where the pass began. */
  origin: number;
  sceneId: Id;
  sectionId: Id | null;
  sectionOrigin: number;
  pass: number;
  cycle: number;
}
let origins: Mark[] = [];
const markOf = (since: number, s: Sounding): Mark => ({ since, origin: s.passStart, sceneId: s.sceneId, sectionId: s.section?.id ?? null, sectionOrigin: s.origin, pass: s.pass, cycle: s.cycle });
const voices = new Set<Voice>();
/** The arrangement and scenes the sounds were last prepared for, so a change while playing prepares again. */
let preparedFor: { arrangement: unknown; scenes: unknown } = { arrangement: null, scenes: null };
const ctxMidi = () => isMidiActive();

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
    setLiveEchoTempo(song.tempo);
    // Keep the current position and continue at the new speed.
    anchorTick = tickAt(t);
    anchorTime = t;
    tempo = song.tempo;
  }

  if (scheduledUntil < tickAt(t - STALL_S)) scheduledUntil = tickAt(t); // missed: carry on from now, quietly
  const ahead = tickAt(t + lookahead());
  if (!ctxMidi() && (song.arrangement !== preparedFor.arrangement || song.scenes !== preparedFor.scenes)) {
    preparedFor = { arrangement: song.arrangement, scenes: song.scenes };
    prepareSong(song); // blocks or cells changed: render what they now use
  }
  const mode = playModeOf(song);
  // What sounds in the window. The pass (its cycle, frozen when it began) is worked out before solo is
  // applied, so soloing a lane never shortens it.
  const before = sounding ?? (mode.kind === 'song' ? startSong(song, startIndex(song)) : startSounding(song));
  const { parts: heardParts, sounding: next, cueTaken } = partsOf(song, before, scheduledUntil, Math.min(ahead, finishing?.end ?? Infinity), mode);
  sounding = next;
  if (cueTaken || (mode.kind === 'scene' && transportStore.getState().cue)) transportStore.setState({ cue: null });
  if (next.ended !== undefined && !finishing) finishing = { end: next.ended, stopping: false }; // a song that doesn't loop reached its end
  const until = Math.min(ahead, finishing?.end ?? Infinity);
  if (finishing && !finishing.stopping && until >= finishing.end) endFinish(finishing);
  if (until <= scheduledUntil) return;
  if (isSyncActive()) {
    for (const tick of pulsesInWindow(scheduledUntil, until)) {
      const ms = timeAt(tick) * 1000;
      if (lastPulseMs !== null && ms <= lastPulseMs + 0.5) continue; // already sent while stopped
      sendRealtime(CLOCK, Math.max(ms, performance.now()));
      lastPulseMs = ms;
    }
  } else lastPulseMs = null;
  const parts = heardParts.map((p) => ({ ...p, song: listened(p.song) }));
  scheduledUntil = until;
  for (const p of parts) if (p.origin !== origins.at(-1)?.origin) origins = [...origins.slice(-3), { since: p.from, origin: p.origin, sceneId: p.sceneId, sectionId: p.sectionId, sectionOrigin: p.sectionOrigin, pass: p.pass, cycle: p.cycle }];
  tellState(song, mode);
  const events = parts.flatMap((p) => eventsInWindow(p.song, p.from - p.origin, p.to - p.origin, p.cycle).map((e) => ({ ...e, tick: e.tick + p.origin })));
  if (events.length === 0) return;

  const midi = isMidiActive();
  const opxy = midi && isOpxyActive();
  const rig = midi ? null : liveRig();
  const ctx = rig ? (rig.ctx as AudioContext) : null;
  if (ctx) measureAudioOffset(ctx);
  const lanes = new Map(song.lanes.map((l) => [l.id, l]));

  if (rig && ctx) {
    scheduleEvents(
      rig,
      events,
      lanes,
      (tick) => Math.max(ctx.currentTime, timeAt(tick) - (audioOffset ?? 0)),
      secondsPerTick(tempo),
      (voice, start, duration) => {
        voices.add(voice);
        setTimeout(() => voices.delete(voice), (start - ctx.currentTime + duration + 2) * 1000);
      },
    );
    return;
  }
  for (const event of events) {
    const lane = lanes.get(event.laneId);
    if (!lane) continue;
    const duration = event.duration * secondsPerTick(tempo);
    const note = deviceNote(lane, event.pitch, opxy); // drums on an OP-XY: its kit's note, or nothing
    if (note === null) continue;
    const start = Math.max(now(), timeAt(event.tick));
    sendNote(lane.channel, note, event.velocity, start * 1000, (start + duration) * 1000 - 1);
  }
}

/**
 * Playing is scheduled up to its end: Stop goes out just before the pulse that would begin what comes
 * next, so the device records exactly one pass, and the app stops once that moment has passed.
 */
function endFinish(pass: { end: number; stopping: boolean }): void {
  pass.stopping = true;
  const endMs = timeAt(pass.end) * 1000;
  if (isSyncActive()) {
    sendRealtime(STOP, endMs - 1);
    sentTransportMs = endMs;
  }
  setTimeout(() => {
    if (finishing !== pass) return;
    finishing = null;
    stop({ fromDevice: true }); // Stop is already out
    transportStore.setState({ once: false });
  }, Math.max(0, endMs - performance.now()) + 80);
}

/**
 * Record a lane's pattern into the OP-XY (FR-R5): from the top, Start, one pass of that lane alone,
 * and Stop at its end. The lane is soloed while it plays, and heard even when it is muted in the scene.
 * Always the edited scene, whatever Play does.
 */
export function playOnce(laneId: Id): void {
  const lane = getAppStore().getState().song.lanes.find((l) => l.id === laneId);
  if (!lane) return;
  if (timer) stop();
  setSolo(laneId);
  finishing = { end: patternTicks(currentPattern(lane)), stopping: false };
  transportStore.setState({ once: true });
  play();
}

/** Tell the screen what's waiting and what sounds, only when it changes. */
function tellState(song: Song, mode: PlayMode): void {
  const waiting = sounding ? waitingLanes(song, sounding, mode) : [];
  const leaving = sounding && mode.kind === 'scene' && sounding.sceneId !== song.currentSceneId ? sounding.sceneId : null;
  const soundingSceneId = sounding?.sceneId ?? null;
  const sectionId = sounding?.section?.id ?? null;
  const pass = sounding?.pass ?? 1;
  const before = transportStore.getState();
  if (before.leaving !== leaving || before.waiting.join() !== waiting.join() || before.soundingSceneId !== soundingSceneId || before.sectionId !== sectionId || before.pass !== pass) {
    transportStore.setState({ waiting, leaving, soundingSceneId, sectionId, pass });
  }
}

/** Where Play starts in song mode: the chosen block, else the top. */
function startIndex(song: Song): number {
  const from = transportStore.getState().from;
  return Math.max(0, song.arrangement.findIndex((s) => s.id === from));
}

/**
 * Play from the top. With sync on, the loop begins on a pulse of the clock already going out, and
 * Start goes out just before it, unless the device sent Start itself: then the device begins on
 * the next pulse it gets, so that's where the loop begins too.
 */
export function play(options: { fromDevice?: boolean } = {}): void {
  if (timer) return;
  if (!isMidiActive()) measureAudioOffset(liveContext()); // created here, by your click
  tempo = getAppStore().getState().song.tempo;
  setLiveEchoTempo(tempo);
  if (!isMidiActive()) {
    const song = getAppStore().getState().song;
    preparedFor = { arrangement: song.arrangement, scenes: song.scenes };
    prepareSong(song);
  }
  if (!finishing) sendDeviceLevels(getAppStore().getState().song); // the levels you set, but never into a recording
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
  const first = heardSong(getAppStore().getState());
  sounding = playModeOf(first).kind === 'song' ? startSong(first, startIndex(first)) : startSounding(first);
  origins = [markOf(0, sounding)];
  transportStore.setState({ cue: null });
  timer = setInterval(run, INTERVAL_MS);
  run();
  transportStore.setState({ playing: true });
}

export function stop(options: { fromDevice?: boolean } = {}): void {
  if (!timer) return;
  if (finishing) {
    finishing = null; // stopped by hand during the pass, or the song
    transportStore.setState({ once: false });
  }
  clearInterval(timer);
  timer = null;
  if (voices.size > 0) {
    const at = liveContext().currentTime;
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
  transportStore.setState({ playing: false, waiting: [], leaving: null, soundingSceneId: null, sectionId: null, pass: 1, cue: null });
}

export function togglePlay(): void {
  if (timer) stop();
  else play();
}

const markAt = (tick: number): Mark | undefined => origins.filter((o) => o.since <= tick).at(-1);

/**
 * Ticks since the sounding pass began, or null when stopped. Each editor takes this modulo the cycle
 * it shows, since lanes can loop at different lengths. Only meaningful in the editor of the sounding
 * scene (grid.ts hides the playhead elsewhere).
 */
export function playPosition(): number | null {
  if (!timer) return null;
  const tick = Math.max(0, tickAt(now()));
  return tick - (markAt(tick)?.origin ?? 0);
}

/** Where the song is, for the Song screen's moving fill: the block, how far into it, and which pass. Null when stopped. */
export function sectionPosition(): { sectionId: Id | null; sceneId: Id; pass: number; /** Ticks since the block began. */ within: number; /** One pass of it. */ cycle: number } | null {
  if (!timer) return null;
  const tick = Math.max(0, tickAt(now()));
  const mark = markAt(tick);
  return mark ? { sectionId: mark.sectionId, sceneId: mark.sceneId, pass: mark.pass, within: tick - mark.sectionOrigin, cycle: mark.cycle } : null;
}

/**
 * Render ahead what the song plays, so it plays recordings as soon as they're ready: the lanes' current
 * patterns, and in song mode every pattern any block uses.
 */
export function prepareSong(song: Song): void {
  for (const lane of song.lanes) prepare(lane.sound, lane.soundSettings, currentPattern(lane).notes.map((n) => n.pitch));
  if (song.arrangement.length > 0) for (const { lane, pattern } of usedPatterns(song)) prepare(lane.sound, lane.soundSettings, pattern.notes.map((n) => n.pitch));
}

// This module holds playback state that the screen subscribes to. Swapping it in place while the
// dev server runs would leave two copies (Space playing one, the buttons watching the other), so a
// change to it reloads the page instead.
import.meta.hot?.accept(() => location.reload());
