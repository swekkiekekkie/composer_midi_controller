/**
 * Web MIDI to and from the OP-XY (FR-S2, FR-S6, FR-S7).
 *
 * Access is only requested when you ask for it (D21), because Firefox shows a permission
 * prompt. The chosen output is remembered for the session. When an output is chosen, lanes
 * play through MIDI instead of the browser sounds, so nothing is doubled (F11).
 *
 * Sync (D50): while an output is chosen and sync is on, the app sends MIDI clock, so the device
 * plays at the app's tempo, and Start and Stop with play and stop. Start and Stop that come back
 * from the device with the same name start and stop the app. Sync is on unless you switch it off,
 * and the choice is remembered in the browser.
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { transportOf, type TransportMessage } from '../engine/playback/clock';

export type MidiStatus = 'not-requested' | 'requesting' | 'unsupported' | 'denied' | 'ready';

export interface MidiOutputInfo {
  id: string;
  name: string;
}

interface MidiState {
  status: MidiStatus;
  outputs: MidiOutputInfo[];
  /** Null means play through the browser sounds. */
  selectedOutputId: string | null;
  /** Send clock, Start and Stop, and follow Start and Stop from the device. */
  sync: boolean;
  /** Whether the device we listen to for Start and Stop was found. */
  listening: boolean;
  /** Why the chosen output doesn't take what we send, if it doesn't. Shown on the output chip. */
  problem: string | null;
  /** A short note about the connection ("OP-XY unplugged: …"), shown for a few seconds. */
  notice: string | null;
}

const SYNC_KEY = 'composer.midiSync';

function storedSync(): boolean {
  try {
    return globalThis.localStorage?.getItem(SYNC_KEY) !== 'off';
  } catch {
    return true;
  }
}

export const midiStore = createStore<MidiState>()(() => ({
  status: 'not-requested',
  outputs: [],
  selectedOutputId: null,
  sync: storedSync(),
  listening: false,
  problem: null,
  notice: null,
}));

let noticeTimer: ReturnType<typeof setTimeout> | null = null;

/** Say something about the connection for a few seconds, once. */
function notify(notice: string): void {
  midiStore.setState({ notice });
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => midiStore.setState({ notice: null }), 8000);
}

export function dismissNotice(): void {
  midiStore.setState({ notice: null });
}

/**
 * The output you chose last, by name, remembered in the browser: so the app can connect to it again
 * after a reload, and take it back when it's plugged in again. An empty name: you chose the
 * browser sounds. Nothing stored: you never connected.
 */
const OUTPUT_KEY = 'composer.midiOutput';

function storedOutput(): string | null {
  try {
    return globalThis.localStorage?.getItem(OUTPUT_KEY) ?? null;
  } catch {
    return null;
  }
}

function storeOutput(name: string): void {
  try {
    globalThis.localStorage?.setItem(OUTPUT_KEY, name);
  } catch {
    // Not remembered, but it works for this session.
  }
}

type LostListener = () => void;
const lostListeners = new Set<LostListener>();

/** Who wants to know when the chosen device goes away: dialogs that need it close. */
export function onOutputLost(listener: LostListener): void {
  lostListeners.add(listener);
}

const BUSY =
  'The browser can’t send to this MIDI device. Another program or browser tab (a MIDI monitor, say) may be using it: close that, then choose the device again.';

function report(problem: string | null): void {
  if (midiStore.getState().problem !== problem) midiStore.setState({ problem });
}

/** Send, and if the device won't take it, say so instead of going quiet. */
function trySend(out: MIDIOutput, data: number[], at?: number): void {
  try {
    if (at === undefined) out.send(data);
    else out.send(data, at);
  } catch {
    report(BUSY);
  }
}

/**
 * Open the chosen output now rather than on the first note, so a device that's busy or gone is
 * found out at once (on Windows a MIDI port usually can't be shared between programs).
 */
function openSelected(): void {
  const out = selectedOutput();
  report(null);
  if (!out?.open) return;
  out.open().then(
    () => {
      if (selectedOutput() === out) report(null);
    },
    () => {
      if (selectedOutput() === out) report(BUSY);
    },
  );
}

export function useMidi<T>(selector: (state: MidiState) => T): T {
  return useStore(midiStore, selector);
}

let access: MIDIAccess | null = null;

/** A port that's plugged in. Firefox keeps an unplugged one in the list, marked disconnected. */
const connected = (port: MIDIPort) => port.state !== 'disconnected';

/**
 * The list of outputs changed: something was plugged in or out. If the chosen device went away,
 * play through the browser sounds and say so once. If the device you chose last comes back, take
 * it again.
 */
function refreshOutputs(): void {
  if (!access) return;
  const outputs = [...access.outputs.values()].filter(connected).map((o) => ({ id: o.id, name: o.name ?? 'MIDI output' }));
  const { selectedOutputId, outputs: before } = midiStore.getState();
  const gone = selectedOutputId !== null && !outputs.some((o) => o.id === selectedOutputId);
  midiStore.setState({ outputs, selectedOutputId: gone ? null : selectedOutputId });
  if (gone) {
    const name = before.find((o) => o.id === selectedOutputId)?.name ?? 'The MIDI device';
    report(null);
    notify(`${name} is gone: playing through the browser sounds.`);
    for (const listener of lostListeners) listener();
  }
  const wanted = storedOutput();
  const back = !midiStore.getState().selectedOutputId && wanted ? outputs.find((o) => o.name === wanted) : undefined;
  if (back && !before.some((o) => o.id === back.id)) {
    selectOutput(back.id, { remember: false });
    notify(`${back.name} is back.`);
  }
  listenToDevice();
}

type TransportListener = (message: TransportMessage) => void;
let transportListener: TransportListener | null = null;

type NoteListener = (pitch: number) => void;
let noteListener: NoteListener | null = null;

/** Who hears keys pressed on the device: mapping a drum row waits for one (D54). */
export function onDeviceNote(listener: NoteListener | null): void {
  noteListener = listener;
}

/** Who hears Start and Stop from the device (the transport). One listener is enough. */
export function onDeviceTransport(listener: TransportListener | null): void {
  transportListener = listener;
}

/**
 * Listen to the input with the same name as the chosen output, the device's other half: Start,
 * Continue and Stop while sync is on, and keys pressed, for mapping drums.
 */
function listenToDevice(): void {
  if (!access) return;
  const out = selectedOutput();
  let found = false;
  for (const input of access.inputs.values()) {
    const ours = out !== null && input.name === out.name;
    found ||= ours;
    input.onmidimessage = ours
      ? (e: MIDIMessageEvent) => {
          if (!e.data) return;
          const [status = 0, pitch = 0, velocity = 0] = e.data;
          if ((status & 0xf0) === 0x90 && velocity > 0) noteListener?.(pitch);
          if (!midiStore.getState().sync) return;
          const message = transportOf(e.data);
          if (message) transportListener?.(message);
        }
      : null;
  }
  if (midiStore.getState().listening !== found) midiStore.setState({ listening: found });
}

export async function requestMidi(): Promise<void> {
  if (!('requestMIDIAccess' in navigator)) {
    midiStore.setState({ status: 'unsupported' });
    return;
  }
  midiStore.setState({ status: 'requesting' });
  try {
    access = await navigator.requestMIDIAccess({ sysex: false });
    access.onstatechange = refreshOutputs;
    midiStore.setState({ status: 'ready' });
    refreshOutputs();
    // The device you chose last, else an OP-XY, if nothing is chosen yet.
    const { outputs, selectedOutputId } = midiStore.getState();
    const wanted = storedOutput();
    const pick = outputs.find((o) => o.name === wanted) ?? outputs.find((o) => isOpxyName(o.name));
    if (pick && !selectedOutputId) selectOutput(pick.id);
  } catch {
    midiStore.setState({ status: 'denied' });
  }
}

/**
 * Choose where the sound goes. The device you leave gets all notes off and, with sync, Stop, so
 * nothing hangs on it if you switch while playing.
 */
export function selectOutput(id: string | null, options: { remember?: boolean } = {}): void {
  const previous = selectedOutput();
  midiStore.setState({ selectedOutputId: id });
  const next = selectedOutput();
  if (previous && previous !== next) {
    for (let ch = 0; ch < 16; ch++) trySend(previous, [0xb0 | ch, 123, 0]);
    if (midiStore.getState().sync) trySend(previous, [0xfc]);
  }
  if (options.remember !== false) storeOutput(next?.name ?? '');
  listenToDevice();
  openSelected();
}

/**
 * On start: connect to MIDI again if you did last time and the browser still allows it without
 * asking (D21: no prompt you didn't ask for).
 */
export async function reconnectMidi(): Promise<void> {
  if (!storedOutput() || !('requestMIDIAccess' in navigator)) return;
  try {
    const permission = await navigator.permissions.query({ name: 'midi' as PermissionName });
    if (permission.state === 'granted') await requestMidi();
  } catch {
    // The browser can't say; wait for you to connect.
  }
}

export function setSync(on: boolean): void {
  midiStore.setState({ sync: on });
  try {
    globalThis.localStorage?.setItem(SYNC_KEY, on ? 'on' : 'off');
  } catch {
    // Not remembered, but it still works for this session.
  }
}

/** Whether this output is an OP-XY, by its name. Recording into it is only offered then (D53). */
export function isOpxyName(name: string | undefined): boolean {
  return !!name && /op-?xy/i.test(name);
}

/** The chosen output's name, or null for browser sounds. */
export function useOutputName(): string | null {
  return useMidi((s) => s.outputs.find((o) => o.id === s.selectedOutputId)?.name ?? null);
}

/** Whether the chosen output is an OP-XY: then drums go through the lane's kit map (D54). */
export function isOpxyActive(): boolean {
  return isOpxyName(selectedOutput()?.name ?? undefined);
}

/** Whether clock, Start and Stop go out now. */
export function isSyncActive(): boolean {
  return midiStore.getState().sync && selectedOutput() !== null;
}

/** A one-byte real-time message (clock, Start, Stop), at a time in the performance.now() clock or now. */
export function sendRealtime(byte: number, atMs?: number): void {
  const out = selectedOutput();
  if (!out) return;
  trySend(out, [byte], atMs);
}

function selectedOutput(): MIDIOutput | null {
  const id = midiStore.getState().selectedOutputId;
  const out = (id && access?.outputs.get(id)) || null;
  return out && connected(out) ? out : null;
}

export function isMidiActive(): boolean {
  return selectedOutput() !== null;
}

/** Send a note with on and off timestamps in the performance.now() clock. */
export function sendNote(channel: number, pitch: number, velocity: number, onMs: number, offMs: number): void {
  const out = selectedOutput();
  if (!out) return;
  const ch = (channel - 1) & 0x0f;
  trySend(out, [0x90 | ch, pitch & 0x7f, Math.max(1, Math.min(127, velocity))], onMs);
  trySend(out, [0x80 | ch, pitch & 0x7f, 0], offMs);
}

/** A controller change (CC 7 is a track's volume), right now or at a time in the performance.now() clock. */
export function sendControl(channel: number, controller: number, value: number, atMs?: number): void {
  const out = selectedOutput();
  if (!out) return;
  const ch = (channel - 1) & 0x0f;
  trySend(out, [0xb0 | ch, controller & 0x7f, Math.max(0, Math.min(127, Math.round(value)))], atMs);
}

/** All notes off on the given channels, right now. Used on stop, so nothing hangs. */
export function allNotesOff(channels: Iterable<number>): void {
  const out = selectedOutput();
  if (!out) return;
  // Drop anything scheduled but not yet sent. Part of the spec, but not in every browser or type file.
  try {
    (out as MIDIOutput & { clear?: () => void }).clear?.();
  } catch {
    // Nothing scheduled to drop, or a port that's gone: the notes-off below still go out if they can.
  }
  for (const channel of new Set(channels)) {
    const ch = (channel - 1) & 0x0f;
    trySend(out, [0xb0 | ch, 123, 0]); // all notes off
  }
}


// This module holds playback state that the screen subscribes to. Swapping it in place while the
// dev server runs would leave two copies (Space playing one, the buttons watching the other), so a
// change to it reloads the page instead.
import.meta.hot?.accept(() => location.reload());
