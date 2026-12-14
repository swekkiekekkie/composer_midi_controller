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
}));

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

function refreshOutputs(): void {
  if (!access) return;
  const outputs = [...access.outputs.values()].map((o) => ({ id: o.id, name: o.name ?? 'MIDI output' }));
  const { selectedOutputId } = midiStore.getState();
  midiStore.setState({
    outputs,
    // If the chosen device was unplugged, fall back to the browser sounds.
    selectedOutputId: outputs.some((o) => o.id === selectedOutputId) ? selectedOutputId : null,
  });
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
    // Pick the OP-XY automatically if it's there and nothing is chosen yet.
    const opxy = midiStore.getState().outputs.find((o) => isOpxyName(o.name));
    if (opxy && !midiStore.getState().selectedOutputId) selectOutput(opxy.id);
  } catch {
    midiStore.setState({ status: 'denied' });
  }
}

export function selectOutput(id: string | null): void {
  midiStore.setState({ selectedOutputId: id });
  listenToDevice();
  openSelected();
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
  return (id && access?.outputs.get(id)) || null;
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
