/**
 * A pattern as a Standard MIDI File (FR-D3, D58), for FL Studio or any other DAW.
 *
 * Chords, bass and lead: one track with the notes as they are. Drums are different, as on the OP-XY:
 * in FL a drum sound is usually its own channel in the channel rack, a sample played at its own pitch
 * (C5, MIDI 60). So by default each drum row becomes its own track, named after it, with every hit on
 * note 60; FL's import makes a channel of each. For a kit on one instrument (FPC and the like) the
 * other way keeps all rows in one track on their General MIDI notes, on channel 10.
 *
 * Notes are written as you entered them: the song's swing isn't baked in, since a DAW has its own.
 * Pure, so it's tested without a browser.
 */

import { DRUM_ROWS } from '../lenses/drums';
import { TICKS_PER_QUARTER, type Tick } from '../model/time';
import { currentPattern, patternTicks, type Lane, type Note, type Song } from '../model/types';

export type DrumLayout = 'rows' | 'kit';

interface Track {
  name: string;
  /** 0–15. */
  channel: number;
  notes: { pitch: number; start: Tick; duration: Tick; velocity: number }[];
}

/** A number as MIDI's variable-length quantity: 7 bits a byte, the high bit set on all but the last. */
export function varLen(value: number): number[] {
  const bytes = [value & 0x7f];
  for (let v = value >> 7; v > 0; v >>= 7) bytes.unshift((v & 0x7f) | 0x80);
  return bytes;
}

const text = (s: string) => [...new TextEncoder().encode(s)];
const u32 = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const u16 = (n: number) => [(n >> 8) & 0xff, n & 0xff];

function chunk(type: string, data: number[]): number[] {
  return [...text(type), ...u32(data.length), ...data];
}

/** One track chunk. The first also carries the tempo and 4/4. It ends where the pattern ends. */
function trackChunk(track: Track, end: Tick, tempo: number | null): number[] {
  const events: { tick: number; order: number; bytes: number[] }[] = [];
  const name = text(track.name);
  events.push({ tick: 0, order: 0, bytes: [0xff, 0x03, ...varLen(name.length), ...name] });
  if (tempo !== null) {
    const micros = Math.round(60_000_000 / tempo);
    events.push({ tick: 0, order: 0, bytes: [0xff, 0x51, 0x03, (micros >> 16) & 0xff, (micros >> 8) & 0xff, micros & 0xff] });
    events.push({ tick: 0, order: 0, bytes: [0xff, 0x58, 0x04, 4, 2, 24, 8] });
  }
  for (const n of track.notes) {
    const off = Math.min(n.start + n.duration, end);
    if (n.start >= end || off <= n.start) continue;
    // At the same tick a note ends before the next begins, so repeated notes don't swallow each other.
    events.push({ tick: n.start, order: 2, bytes: [0x90 | track.channel, n.pitch & 0x7f, Math.max(1, Math.min(127, n.velocity))] });
    events.push({ tick: off, order: 1, bytes: [0x80 | track.channel, n.pitch & 0x7f, 0] });
  }
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const data: number[] = [];
  let at = 0;
  for (const e of events) {
    data.push(...varLen(e.tick - at), ...e.bytes);
    at = e.tick;
  }
  data.push(...varLen(Math.max(0, end - at)), 0xff, 0x2f, 0x00);
  return chunk('MTrk', data);
}

/** A whole file: format 0 for one track, format 1 for several. */
export function smf(tracks: Track[], tempo: number, end: Tick): Uint8Array {
  const header = chunk('MThd', [...u16(tracks.length === 1 ? 0 : 1), ...u16(tracks.length), ...u16(TICKS_PER_QUARTER)]);
  const body = tracks.flatMap((t, i) => trackChunk(t, end, i === 0 ? tempo : null));
  return new Uint8Array([...header, ...body]);
}

const asTrackNote = (n: Note, pitch = n.pitch) => ({ pitch, start: n.start, duration: n.duration, velocity: n.velocity });

/** The tracks for a lane's current pattern. */
export function patternTracks(lane: Lane, drums: DrumLayout = 'rows'): Track[] {
  const notes = currentPattern(lane).notes;
  const channel = (lane.channel - 1) & 0x0f;
  if (lane.function !== 'drums') return [{ name: lane.name, channel, notes: notes.map((n) => asTrackNote(n)) }];
  if (drums === 'kit') return [{ name: lane.name, channel: 9, notes: notes.map((n) => asTrackNote(n)) }];
  const rows = DRUM_ROWS.filter((r) => notes.some((n) => n.pitch === r.pitch));
  if (rows.length === 0) return [{ name: lane.name, channel, notes: [] }];
  return rows.map((r) => ({ name: r.label, channel, notes: notes.filter((n) => n.pitch === r.pitch).map((n) => asTrackNote(n, 60)) }));
}

/** A lane's current pattern as a MIDI file. */
export function patternMidi(song: Song, lane: Lane, drums: DrumLayout = 'rows'): Uint8Array {
  return smf(patternTracks(lane, drums), song.tempo, patternTicks(currentPattern(lane)));
}

/** "Groove - Drums - 2.mid", with only letters, digits, spaces, dashes and underscores. */
export function midiFileName(song: Song, lane: Lane): string {
  const clean = (s: string) => s.replace(/[^\p{L}\p{N} _-]+/gu, '').trim();
  const parts = [clean(song.name) || 'Untitled', clean(lane.name), clean(currentPattern(lane).name)].filter(Boolean);
  return `${parts.join(' - ')}.mid`;
}
