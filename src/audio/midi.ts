/**
 * Web MIDI output to the OP-XY (FR-S2).
 *
 * Access is only requested when you ask for it (D21), because Firefox shows a permission
 * prompt. The chosen output is remembered for the session. When an output is chosen, lanes
 * play through MIDI instead of the browser sounds, so nothing is doubled (F11).
 */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';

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
}

export const midiStore = createStore<MidiState>()(() => ({
  status: 'not-requested',
  outputs: [],
  selectedOutputId: null,
}));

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
    const opxy = midiStore.getState().outputs.find((o) => /op-?xy/i.test(o.name));
    if (opxy && !midiStore.getState().selectedOutputId) midiStore.setState({ selectedOutputId: opxy.id });
  } catch {
    midiStore.setState({ status: 'denied' });
  }
}

export function selectOutput(id: string | null): void {
  midiStore.setState({ selectedOutputId: id });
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
  out.send([0x90 | ch, pitch & 0x7f, Math.max(1, Math.min(127, velocity))], onMs);
  out.send([0x80 | ch, pitch & 0x7f, 0], offMs);
}

/** All notes off on the given channels, right now. Used on stop, so nothing hangs. */
export function allNotesOff(channels: Iterable<number>): void {
  const out = selectedOutput();
  if (!out) return;
  // Drop anything scheduled but not yet sent. Part of the spec, but not in every browser or type file.
  (out as MIDIOutput & { clear?: () => void }).clear?.();
  for (const channel of new Set(channels)) {
    const ch = (channel - 1) & 0x0f;
    out.send([0xb0 | ch, 123, 0]); // all notes off
  }
}
