/**
 * Where each lane's sound goes (FR-SN2, FR-SN7, P10): a short chain per lane for the controls that are
 * heard at once, and one reverb and one delay shared by all lanes.
 *
 *   note → lane input → filter (Brightness) → drive (Warmth) → tremolo level → fader (Volume) → lane out → master
 *                                                         ↘ reverb send (Space) → reverb → master
 *                                                         ↘ delay send (Echo)  → delay  → master
 *
 * The chains are made when a lane first plays, and follow its settings from then on.
 */

import { settingsOf, type FamilyId, type SoundSettings } from '../engine/sound/families';
import type { Id } from '../engine/model/types';
import { gainOf } from '../engine/sound/mix';
import { audioContext, masterOutput } from './context';

interface LaneBus {
  input: GainNode;
  filter: BiquadFilterNode;
  shelf: BiquadFilterNode;
  drive: WaveShaperNode;
  /** The lane's volume (mix.ts). Before `out`, so the reverb and echo sends follow it. */
  fader: GainNode;
  out: GainNode;
  reverbSend: GainNode;
  delaySend: GainNode;
  /** Tremolo: a slow wave moving the lane's level (only on families that have it). */
  tremoloDepth: GainNode;
  /** What the sound controls were last set to, so unchanged settings cost nothing. */
  key: string;
  /** The fader position it was last set to. */
  volume: number | null;
}

interface Shared {
  reverb: ConvolverNode;
  delay: DelayNode;
  feedback: GainNode;
}

const buses = new Map<Id, LaneBus>();
let shared: Shared | null = null;
let tempo = 120;

/** A reverb tail made from noise fading out: two seconds or so, a little darker as it goes. */
function impulse(ctx: BaseAudioContext, seconds = 2.2): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const white = Math.random() * 2 - 1;
      last = last + (white - last) * (0.9 - 0.7 * t); // darker towards the end
      data[i] = last * (1 - t) ** 3;
    }
  }
  return buffer;
}

function sharedEffects(): Shared {
  if (shared) return shared;
  const ctx = audioContext();
  const reverb = ctx.createConvolver();
  reverb.buffer = impulse(ctx);
  const reverbOut = ctx.createGain();
  reverbOut.gain.value = 0.6;
  reverb.connect(reverbOut).connect(masterOutput());

  const delay = ctx.createDelay(2);
  const feedback = ctx.createGain();
  feedback.gain.value = 0.35;
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 3500;
  delay.connect(tone).connect(feedback).connect(delay);
  const delayOut = ctx.createGain();
  delayOut.gain.value = 0.7;
  tone.connect(delayOut).connect(masterOutput());
  shared = { reverb, delay, feedback };
  setEchoTempo(tempo);
  return shared;
}

/** The echo is a dotted 8th, so it follows the tempo. */
export function setEchoTempo(bpm: number): void {
  tempo = bpm;
  if (!shared) return;
  const seconds = (60 / bpm) * 0.75;
  shared.delay.delayTime.setTargetAtTime(Math.min(1.9, seconds), audioContext().currentTime, 0.05);
}

/** Brightness 0–100 as a cut-off: 60 and up leaves the sound as made, below closes it down. */
export function cutoffOf(brightness: number): number {
  return brightness >= 60 ? 20000 : 250 * (20000 / 250) ** (brightness / 60);
}

/** Warmth 0–100 as a soft clipping curve: 0 is clean. */
function driveCurve(warmth: number): Float32Array<ArrayBuffer> {
  const k = 1 + (warmth / 100) * 8;
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(k * x) / Math.tanh(k);
  }
  return curve;
}

/** Moves the fader, smoothed like every other control so a drag has no zipper noise. */
function applyVolume(bus: LaneBus, volume: number): void {
  if (bus.volume === volume) return;
  bus.fader.gain.setTargetAtTime(gainOf(volume), audioContext().currentTime, 0.03);
  bus.volume = volume;
}

/**
 * Moves a lane's fader now, even when no note is being played (mixSync.ts). Does nothing for a lane
 * that has no chain yet: laneInput sets the volume when it makes one.
 */
export function setBusVolume(laneId: Id, volume: number): void {
  const bus = buses.get(laneId);
  if (bus) applyVolume(bus, volume);
}

function apply(bus: LaneBus, settings: SoundSettings): void {
  const key = `${settings.brightness}|${settings.warmth}|${settings.space}|${settings.echo}|${settings.tremolo ?? 0}`;
  if (bus.key === key) return;
  const at = audioContext().currentTime;
  const brightness = settings.brightness ?? 60;
  bus.filter.frequency.setTargetAtTime(cutoffOf(brightness), at, 0.03);
  bus.shelf.gain.setTargetAtTime(brightness > 60 ? ((brightness - 60) / 40) * 6 : 0, at, 0.03);
  const warmth = settings.warmth ?? 0;
  if (!bus.key || bus.key.split('|')[1] !== String(warmth)) bus.drive.curve = driveCurve(warmth);
  bus.out.gain.setTargetAtTime(1 / (1 + (warmth / 100) * 0.6), at, 0.03); // driven sounds louder; even it out
  bus.reverbSend.gain.setTargetAtTime(((settings.space ?? 0) / 100) ** 1.5 * 0.9, at, 0.03);
  bus.delaySend.gain.setTargetAtTime(((settings.echo ?? 0) / 100) * 0.6, at, 0.03);
  bus.tremoloDepth.gain.setTargetAtTime(((settings.tremolo ?? 0) / 100) * 0.45, at, 0.03);
  bus.key = key;
}

/** The input a lane's notes go into, set to its settings. */
export function laneInput(laneId: Id, sound: FamilyId, settings: SoundSettings | undefined, volume: number): AudioNode {
  const all = settingsOf(sound, settings);
  let bus = buses.get(laneId);
  if (!bus) {
    const ctx = audioContext();
    const fx = sharedEffects();
    const input = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.5;
    const shelf = ctx.createBiquadFilter();
    shelf.type = 'highshelf';
    shelf.frequency.value = 3000;
    const drive = ctx.createWaveShaper();
    drive.oversample = '2x';
    const fader = ctx.createGain();
    fader.gain.value = gainOf(volume); // no ramp from 1 on a lane's first note
    const out = ctx.createGain();
    const reverbSend = ctx.createGain();
    const delaySend = ctx.createGain();
    // The level the tremolo moves: 1, plus a slow sine scaled by the depth.
    const level = ctx.createGain();
    const tremolo = ctx.createOscillator();
    tremolo.frequency.value = 4.5;
    const tremoloDepth = ctx.createGain();
    tremoloDepth.gain.value = 0;
    tremolo.connect(tremoloDepth).connect(level.gain);
    tremolo.start();
    input.connect(filter).connect(shelf).connect(drive).connect(level).connect(fader).connect(out).connect(masterOutput());
    out.connect(reverbSend).connect(fx.reverb);
    out.connect(delaySend).connect(fx.delay);
    bus = { input, filter, shelf, drive, fader, out, reverbSend, delaySend, tremoloDepth, key: '', volume };
    buses.set(laneId, bus);
  }
  apply(bus, all);
  applyVolume(bus, volume);
  return bus.input;
}
