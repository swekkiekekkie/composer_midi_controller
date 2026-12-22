import { afterEach, describe, expect, it, vi } from 'vitest';
import { addSection, exportSections } from '../engine/model/arrangement';
import { addLaneTo, copyScene, selectScene, setCell } from '../engine/model/scenes';
import { createLane, createSong } from '../engine/model/song';
import type { Lane, Song } from '../engine/model/types';
import { timelineFor, exportEvents, tailSeconds } from '../engine/export/arrangement';
import { tailModel } from './exportTail';
import { ACCENTED_FROM, prepareAll, rootOf, samplesForNotes, samplesNeeded } from './render';

const note = (id: string, pitch: number, velocity = 90) => ({ id, pitch, start: 0, duration: 24, velocity });
function laneWith(song: Song, fn: 'bass' | 'chords' | 'drums', sound: string, pitches: [number, number?][], settings?: Record<string, number>): Lane {
  const base = createLane(song, fn, 1);
  const notes = pitches.map(([p, v], i) => ({ ...note(`n${i}`, p, v), start: i * 24 }));
  const patterns = [{ ...base.patterns[0]!, notes }];
  return { ...base, sound, soundSettings: settings, patterns, currentPatternId: patterns[0]!.id };
}

describe('samplesNeeded', () => {
  it('a tone needs one recording per root (three semitones), dropped to the root', () => {
    let song = createSong();
    song = addLaneTo(song, laneWith(song, 'bass', 'synthBass', [[36], [37], [38], [39], [40]]));
    const keys = samplesNeeded(song, exportSections(song));
    expect(keys.map((k) => k.pitch)).toEqual([36, 39]);
    expect(keys.map((k) => k.pitch)).toEqual([rootOf(36), rootOf(40)]);
    expect(keys.every((k) => k.family === 'synthBass' && !k.accented)).toBe(true);
  });

  it('a drum row is its own recording; accents only for families that have Accent, from velocity 110', () => {
    let song = createSong();
    song = addLaneTo(song, laneWith(song, 'drums', 'kit', [[36], [38], [36, 127]]));
    song = addLaneTo(song, laneWith(song, 'bass', 'acid', [[36], [36, ACCENTED_FROM - 1], [36, ACCENTED_FROM]]));
    const keys = samplesNeeded(song, exportSections(song));
    expect(keys.filter((k) => k.family === 'kit').map((k) => k.pitch)).toEqual([36, 38]); // no accent recording for a kit
    expect(keys.filter((k) => k.family === 'acid').map((k) => k.accented)).toEqual([false, true]);
  });

  it('lanes with the same family and settings share a recording; another setting that changes the sound splits it', () => {
    let song = createSong();
    song = addLaneTo(song, laneWith(song, 'bass', 'synthBass', [[36]]));
    song = addLaneTo(song, laneWith(song, 'bass', 'synthBass', [[36]]));
    song = addLaneTo(song, laneWith(song, 'bass', 'synthBass', [[36]], { pluck: 90 })); // pluck is made in
    song = addLaneTo(song, laneWith(song, 'bass', 'synthBass', [[36]], { brightness: 10 })); // brightness is applied live
    expect(new Set(samplesNeeded(song, exportSections(song)).map((k) => k.key)).size).toBe(2);
  });

  it('only what the scenes in the sections play; muted lanes only when asked; notes beyond the pattern end are silent', () => {
    let song = createSong();
    song = addLaneTo(song, laneWith(song, 'bass', 'synthBass', [[36]]));
    song = addLaneTo(song, laneWith(song, 'bass', 'pluck', [[48]]));
    song = copyScene(song, song.currentSceneId);
    song = setCell(song, song.currentSceneId, song.lanes[1]!.id, { muted: true });
    const [a, b] = song.scenes;
    const only = (sceneId: string) => [{ id: 's', sceneId, repeats: 1 }];
    expect(samplesNeeded(song, only(a!.id)).map((k) => k.family)).toEqual(['synthBass', 'pluck']);
    expect(samplesNeeded(song, only(b!.id)).map((k) => k.family)).toEqual(['synthBass']);
    expect(samplesNeeded(song, only(b!.id), { includeMuted: true }).map((k) => k.family)).toEqual(['synthBass', 'pluck']);
    expect(samplesNeeded(song, only('missing'))).toEqual([]);
    // A note past a shortened pattern's end never sounds, so it is not needed.
    const far = laneWith(song, 'bass', 'acid', [[36]]);
    far.patterns[0]!.notes.push({ ...note('far', 60), start: 99 * 480 });
    expect(samplesForNotes([{ lane: far, pitch: 36, velocity: 90 }]).map((k) => k.pitch)).toEqual([36]);
  });

  it('needs exactly what an export plays: every sound of its events is in the list', () => {
    let song = createSong();
    song = addLaneTo(song, laneWith(song, 'bass', 'synthBass', [[36], [41], [50]]));
    song = addLaneTo(song, laneWith(song, 'drums', 'kit', [[36], [42]]));
    song = addSection(song, song.currentSceneId, 0, 2);
    const keys = new Set(samplesNeeded(song, exportSections(song)).map((k) => k.key));
    const events = exportEvents(timelineFor(song, { kind: 'song' }));
    const played = samplesForNotes(events.map((e) => ({ lane: song.lanes.find((l) => l.id === e.laneId)!, pitch: e.pitch, velocity: e.velocity })));
    expect(played.length).toBeGreaterThan(0);
    for (const k of played) expect(keys.has(k.key)).toBe(true);
  });
});

describe('prepareAll', () => {
  afterEach(() => vi.unstubAllGlobals());

  function fakeOfflineContext() {
    const node = (): unknown =>
      new Proxy({} as Record<string, unknown>, {
        get(target, key) {
          if (key in target) return target[key as string];
          if (key === 'connect') return (n: unknown) => n;
          if (['gain', 'frequency', 'detune', 'Q', 'playbackRate'].includes(String(key))) return (target[key as string] = new Proxy({}, { get: () => () => undefined, set: () => true }));
          return () => undefined;
        },
        set(target, key, value) {
          target[key as string] = value;
          return true;
        },
      });
    return class {
      sampleRate = 44100;
      currentTime = 0;
      destination = node();
      channels: number;
      length: number;
      constructor(channels: number, length: number) {
        this.channels = channels;
        this.length = length;
        return new Proxy(this, { get: (t, key) => (key in t ? (t as never)[key] : () => node()) });
      }
      createBuffer() {
        return { getChannelData: () => new Float32Array(10) };
      }
      startRendering() {
        return Promise.resolve({ length: this.length, numberOfChannels: this.channels, duration: this.length / 44100 });
      }
    };
  }

  it('makes each recording once, in order, and returns them by key; progress counts up', async () => {
    vi.stubGlobal('OfflineAudioContext', fakeOfflineContext());
    let song = createSong();
    song = addLaneTo(song, laneWith(song, 'bass', 'synthBass', [[36], [37], [60]]));
    const samples = samplesNeeded(song, exportSections(song));
    expect(samples).toHaveLength(2);
    const progress: number[] = [];
    const recordings = await prepareAll(samples, (done) => progress.push(done));
    expect(progress).toEqual([0, 1, 2]);
    expect([...recordings.keys()]).toEqual(samples.map((s) => s.key));
    expect(recordings.get(samples[0]!.key)).toMatchObject({ root: 36 });
    expect(recordings.get(samples[1]!.key)).toMatchObject({ root: 60 });
    // Asking again is free and gives the same recordings.
    const again = await prepareAll(samples);
    expect(again.get(samples[0]!.key)).toBe(recordings.get(samples[0]!.key));
  });

  it('rejects when a recording cannot be made, and tries it again next time', async () => {
    let fail = true;
    const Good = fakeOfflineContext();
    vi.stubGlobal('OfflineAudioContext', class extends Good {
      startRendering() {
        return fail ? Promise.reject(new Error('no audio')) : super.startRendering();
      }
    });
    let song = createSong();
    song = addLaneTo(song, laneWith(song, 'bass', 'pluck', [[40]]));
    const samples = samplesNeeded(song, exportSections(song));
    await expect(prepareAll(samples)).rejects.toThrow('no audio');
    fail = false;
    expect((await prepareAll(samples)).size).toBe(1);
  });
});

describe('the tail of the real chain', () => {
  it('a reverb-heavy tone is held longer than a dry one, and a kit rings for its recording', () => {
    let song = createSong();
    song = addLaneTo(song, laneWith(song, 'chords', 'pads', [[60]], { space: 80, echo: 0 }));
    const wet = song.lanes[0]!;
    const dry = { ...wet, soundSettings: { space: 0, echo: 0 } };
    const events = exportEvents(timelineFor(selectScene(song, song.currentSceneId), { kind: 'song' }));
    expect(tailSeconds({ ...song, lanes: [wet] }, events, tailModel)).toBeGreaterThan(tailSeconds({ ...song, lanes: [dry] }, events, tailModel) + 2);
    expect(tailModel.ringOf({ ...dry, sound: 'kit' })).toBeGreaterThan(0.1);
  });
});
