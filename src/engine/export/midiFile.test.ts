import { describe, expect, it } from 'vitest';
import { toggleHit } from '../model/notes';
import { createLane, createSong } from '../model/song';
import type { Lane, Note } from '../model/types';
import { midiFileName, patternMidi, patternTracks, varLen } from './midiFile';

/** Read a file back: format, track names, tempo and each track's notes as [pitch, start, end]. */
function read(bytes: Uint8Array) {
  let i = 0;
  const u = (n: number) => {
    let v = 0;
    for (let k = 0; k < n; k++) v = (v << 8) | bytes[i++]!;
    return v >>> 0;
  };
  const vl = () => {
    let v = 0;
    let b: number;
    do {
      b = bytes[i++]!;
      v = (v << 7) | (b & 0x7f);
    } while (b & 0x80);
    return v;
  };
  const tag = () => String.fromCharCode(...bytes.slice(i, (i += 4)));
  expect(tag()).toBe('MThd');
  u(4);
  const format = u(2);
  const count = u(2);
  const ppq = u(2);
  const tracks: { name: string; channel: number | null; notes: number[][]; end: number }[] = [];
  let tempo = 0;
  for (let t = 0; t < count; t++) {
    expect(tag()).toBe('MTrk');
    const stop = u(4) + i;
    let at = 0;
    let name = '';
    let channel: number | null = null;
    const open = new Map<number, number>();
    const notes: number[][] = [];
    while (i < stop) {
      at += vl();
      const status = bytes[i++]!;
      if (status === 0xff) {
        const type = bytes[i++]!;
        const len = vl();
        const data = bytes.slice(i, (i += len));
        if (type === 0x03) name = new TextDecoder().decode(data);
        if (type === 0x51) tempo = Math.round(60_000_000 / ((data[0]! << 16) | (data[1]! << 8) | data[2]!));
      } else {
        const pitch = bytes[i++]!;
        const velocity = bytes[i++]!;
        channel = status & 0x0f;
        if ((status & 0xf0) === 0x90 && velocity > 0) open.set(pitch, at);
        else {
          notes.push([pitch, open.get(pitch)!, at]);
          open.delete(pitch);
        }
      }
    }
    tracks.push({ name, channel, notes: notes.sort((a, b) => a[1]! - b[1]!), end: at });
  }
  return { format, ppq, tempo, tracks };
}

function lead(notes: Omit<Note, 'id'>[]): Lane {
  const lane = createLane(createSong(), 'lead', 1);
  return { ...lane, name: 'Lead', patterns: lane.patterns.map((p) => ({ ...p, notes: notes.map((n, k) => ({ ...n, id: `n${k}` })) })) };
}

function drums(): Lane {
  let lane = createLane(createSong(), 'drums', 1);
  lane = { ...lane, patterns: lane.patterns.map((p) => ({ ...p, notes: [] })) };
  for (const [pitch, step] of [[36, 0], [36, 8], [38, 4], [42, 2]] as const) lane = toggleHit(lane, pitch, step * 24, 24, false);
  return lane;
}

describe('MIDI files (FR-D3)', () => {
  it('writes variable-length numbers', () => {
    expect(varLen(0)).toEqual([0]);
    expect(varLen(127)).toEqual([0x7f]);
    expect(varLen(128)).toEqual([0x81, 0x00]);
    expect(varLen(0x3fff)).toEqual([0xff, 0x7f]);
  });

  it('writes a lead as one track with its notes, tempo, and the pattern’s length', () => {
    const song = { ...createSong(), tempo: 124 };
    const lane = lead([
      { pitch: 69, start: 0, duration: 96, velocity: 100 },
      { pitch: 72, start: 96, duration: 48, velocity: 90 },
    ]);
    const file = read(patternMidi(song, lane));
    expect(file.format).toBe(0);
    expect(file.ppq).toBe(96);
    expect(file.tempo).toBe(124);
    expect(file.tracks).toHaveLength(1);
    expect(file.tracks[0]!.name).toBe('Lead');
    expect(file.tracks[0]!.notes).toEqual([
      [69, 0, 96],
      [72, 96, 144],
    ]);
    expect(file.tracks[0]!.end).toBe(384); // one bar
  });

  it('cuts a note at the pattern’s end, and repeats of one note don’t swallow each other', () => {
    const lane = lead([
      { pitch: 60, start: 0, duration: 96, velocity: 100 },
      { pitch: 60, start: 96, duration: 96, velocity: 100 },
      { pitch: 64, start: 336, duration: 200, velocity: 100 },
    ]);
    expect(read(patternMidi(createSong(), lane)).tracks[0]!.notes).toEqual([
      [60, 0, 96],
      [60, 96, 192],
      [64, 336, 384],
    ]);
  });

  it('writes drums as one track per row the pattern plays, each hit on C5, for FL’s channel rack', () => {
    const file = read(patternMidi(createSong(), drums()));
    expect(file.format).toBe(1);
    expect(file.tracks.map((t) => t.name)).toEqual(['Kick', 'Snare', 'Closed hat']);
    expect(file.tracks[0]!.notes).toEqual([
      [60, 0, 24],
      [60, 192, 216],
    ]);
    expect(file.tempo).toBe(120);
  });

  it('or as one kit on General MIDI notes, channel 10', () => {
    const tracks = patternTracks(drums(), 'kit');
    expect(tracks).toHaveLength(1);
    expect(tracks[0]!.channel).toBe(9);
    expect(tracks[0]!.notes.map((n) => n.pitch).sort()).toEqual([36, 36, 38, 42]);
  });

  it('names the file after the song, lane and pattern', () => {
    const song = { ...createSong(), name: 'Groove/2' };
    expect(midiFileName(song, drums())).toBe('Groove2 - Drums - 1.mid');
  });
});
