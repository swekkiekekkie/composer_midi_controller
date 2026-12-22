/**
 * Where each lane's sound goes (FR-SN2, FR-SN7, P10): a short chain per lane for the controls that are
 * heard at once, and one reverb and one delay shared by all lanes.
 *
 *   note → lane input → filter (Brightness) → drive (Warmth) → tremolo level → fader (Volume) → lane out → master
 *                                                         ↘ reverb send (Space) → reverb → master
 *                                                         ↘ delay send (Echo)  → delay  → master
 *
 * The chains are made when a lane first plays, and follow its settings from then on. They hang off an
 * AudioRig (rig.ts), so the live output and an offline render are built by this same code.
 */

import { settingsOf, type FamilyId, type SoundSettings } from '../engine/sound/families';
import type { Id } from '../engine/model/types';
import { gainOf } from '../engine/sound/mix';
import type { AudioRig, LaneBus, SharedEffects } from './rig';

/** How long the reverb's tail is, in seconds (an export needs it to know how long to keep rendering). */
export const IMPULSE_SECONDS = 2.2;
/** The echo's repeats feed back at this level. */
export const ECHO_FEEDBACK = 0.35;

/** A reverb tail made from noise fading out: two seconds or so, a little darker as it goes. */
function impulse(rig: AudioRig, seconds = IMPULSE_SECONDS): AudioBuffer {
  const ctx = rig.ctx;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const white = rig.rng() * 2 - 1;
      last = last + (white - last) * (0.9 - 0.7 * t); // darker towards the end
      data[i] = last * (1 - t) ** 3;
    }
  }
  return buffer;
}

function sharedEffects(rig: AudioRig): SharedEffects {
  if (rig.fx) return rig.fx;
  const ctx = rig.ctx;
  const reverb = ctx.createConvolver();
  reverb.buffer = impulse(rig);
  const reverbOut = ctx.createGain();
  reverbOut.gain.value = 0.6;
  reverb.connect(reverbOut).connect(rig.master.input);

  const delay = ctx.createDelay(2);
  const feedback = ctx.createGain();
  feedback.gain.value = ECHO_FEEDBACK;
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 3500;
  delay.connect(tone).connect(feedback).connect(delay);
  const delayOut = ctx.createGain();
  delayOut.gain.value = 0.7;
  tone.connect(delayOut).connect(rig.master.input);
  rig.fx = { reverb, delay, feedback };
  setEchoTempo(rig, rig.tempo);
  return rig.fx;
}

/** The echo is a dotted 8th, so it follows the tempo. */
export function setEchoTempo(rig: AudioRig, bpm: number): void {
  rig.tempo = bpm;
  if (!rig.fx) return;
  setParam(rig, rig.fx.delay.delayTime, echoSeconds(bpm), 0.05);
}

/** The echo's time: a dotted 8th, at most 1.9 s. */
export function echoSeconds(bpm: number): number {
  return Math.min(1.9, (60 / bpm) * 0.75);
}

/**
 * Move a parameter: smoothly live, so a drag has no zipper noise; outright in a render, where the
 * context has no "now" before it starts and nothing changes mid-render anyway.
 */
function setParam(rig: AudioRig, param: AudioParam, value: number, smoothing: number): void {
  if (rig.realtime) param.setTargetAtTime(value, rig.ctx.currentTime, smoothing);
  else param.value = value;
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
function applyVolume(rig: AudioRig, bus: LaneBus, volume: number): void {
  if (bus.volume === volume) return;
  setParam(rig, bus.fader.gain, gainOf(volume), 0.03);
  bus.volume = volume;
}

/**
 * Moves a lane's fader now, even when no note is being played (mixSync.ts). Does nothing for a lane
 * that has no chain yet: laneInput sets the volume when it makes one.
 */
export function setBusVolume(rig: AudioRig, laneId: Id, volume: number): void {
  const bus = rig.buses.get(laneId);
  if (bus) applyVolume(rig, bus, volume);
}

function apply(rig: AudioRig, bus: LaneBus, settings: SoundSettings): void {
  const key = `${settings.brightness}|${settings.warmth}|${settings.space}|${settings.echo}|${settings.tremolo ?? 0}`;
  if (bus.key === key) return;
  const brightness = settings.brightness ?? 60;
  setParam(rig, bus.filter.frequency, cutoffOf(brightness), 0.03);
  setParam(rig, bus.shelf.gain, brightness > 60 ? ((brightness - 60) / 40) * 6 : 0, 0.03);
  const warmth = settings.warmth ?? 0;
  if (!bus.key || bus.key.split('|')[1] !== String(warmth)) bus.drive.curve = driveCurve(warmth);
  setParam(rig, bus.out.gain, 1 / (1 + (warmth / 100) * 0.6), 0.03); // driven sounds louder; even it out
  setParam(rig, bus.reverbSend.gain, ((settings.space ?? 0) / 100) ** 1.5 * 0.9, 0.03);
  setParam(rig, bus.delaySend.gain, ((settings.echo ?? 0) / 100) * 0.6, 0.03);
  setParam(rig, bus.tremoloDepth.gain, ((settings.tremolo ?? 0) / 100) * 0.45, 0.03);
  bus.key = key;
}

/** The input a lane's notes go into, set to its settings. */
export function laneInput(rig: AudioRig, laneId: Id, sound: FamilyId, settings: SoundSettings | undefined, volume: number): AudioNode {
  const all = settingsOf(sound, settings);
  let bus = rig.buses.get(laneId);
  if (!bus) {
    const ctx = rig.ctx;
    const fx = sharedEffects(rig);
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
    input.connect(filter).connect(shelf).connect(drive).connect(level).connect(fader).connect(out).connect(rig.master.input);
    out.connect(reverbSend).connect(fx.reverb);
    out.connect(delaySend).connect(fx.delay);
    bus = { input, filter, shelf, drive, fader, out, reverbSend, delaySend, tremoloDepth, key: '', volume };
    rig.buses.set(laneId, bus);
  }
  apply(rig, bus, all);
  applyVolume(rig, bus, volume);
  return bus.input;
}
