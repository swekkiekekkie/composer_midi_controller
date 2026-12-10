/**
 * Chord spans in a chords lane (P2).
 *
 * Entering a chord over a span re-voices the notes in that span and keeps their timing: the
 * rhythm stays because it's just where the notes are. An empty span gets one held chord.
 */

import type { Texture } from '../lenses/lenses';
import { getQuality, type Chord } from '../theory/chord';
import type { Midi } from '../theory/pitch';
import { voiceChord } from '../voicing/voicing';
import { newId } from './ids';
import { withPattern } from './notes';
import type { Tick } from './time';
import { currentPattern, type ChordRef, type ChordSpan, type Lane, type Note, type Pattern } from './types';

export function toChordRef(chord: Chord): ChordRef {
  const ref: ChordRef = { root: chord.root, qualityId: chord.quality.id };
  if (chord.bass) ref.bass = chord.bass;
  return ref;
}

export function fromChordRef(ref: ChordRef): Chord {
  const chord: Chord = { root: ref.root, quality: getQuality(ref.qualityId) };
  if (ref.bass) chord.bass = ref.bass;
  return chord;
}

/** Remove the part of every span inside [start, end), trimming or splitting spans at the edges. */
function cutSpans(spans: ChordSpan[], start: Tick, end: Tick): ChordSpan[] {
  return spans.flatMap((span) => {
    if (span.end <= start || span.start >= end) return [span];
    const pieces: ChordSpan[] = [];
    if (span.start < start) pieces.push({ ...span, end: start });
    if (span.end > end) pieces.push({ ...span, id: pieces.length ? newId('s') : span.id, start: end });
    return pieces;
  });
}

/**
 * Remove notes starting inside [start, end), and shorten notes from before it that ring into it.
 * Returns the remaining notes and the removed ones, so their rhythm can be reused.
 */
function cutNotes(notes: Note[], start: Tick, end: Tick): { kept: Note[]; removed: Note[] } {
  const kept: Note[] = [];
  const removed: Note[] = [];
  for (const n of notes) {
    if (n.start >= start && n.start < end) removed.push(n);
    else if (n.start < start && n.start + n.duration > start) kept.push({ ...n, duration: start - n.start });
    else kept.push(n);
  }
  return { kept, removed };
}

/** The notes of the last onset before `tick`, for voice leading into the next chord. */
export function voicingBefore(pattern: Pattern, tick: Tick): Midi[] {
  const before = pattern.notes.filter((n) => n.start < tick);
  if (before.length === 0) return [];
  const last = Math.max(...before.map((n) => n.start));
  return before
    .filter((n) => n.start === last)
    .map((n) => n.pitch)
    .sort((a, b) => a - b);
}

export function enterChord(lane: Lane, start: Tick, end: Tick, chord: Chord, texture: Texture): Lane {
  return withPattern(lane, (pattern) => {
    const { kept, removed } = cutNotes(pattern.notes, start, end);

    // Onsets to keep: the rhythm of the notes that were there, or one held chord.
    const onsets = new Map<Tick, { duration: Tick; velocity: number }>();
    for (const n of removed) {
      const prev = onsets.get(n.start);
      onsets.set(n.start, {
        duration: Math.max(prev?.duration ?? 0, n.duration),
        velocity: Math.max(prev?.velocity ?? 0, n.velocity),
      });
    }
    if (onsets.size === 0) onsets.set(start, { duration: end - start, velocity: 96 });

    const notes = [...kept];
    let previous = voicingBefore({ ...pattern, notes: kept }, start);
    for (const [onset, { duration, velocity }] of [...onsets].sort((a, b) => a[0] - b[0])) {
      const pitches = voiceChord(chord, { texture, previous });
      for (const pitch of pitches) {
        notes.push({ id: newId('n'), pitch, start: onset, duration: Math.min(duration, end - onset), velocity });
      }
      // Lead the next onset from the upper notes, not from a slash bass.
      previous = chord.bass ? pitches.slice(1) : pitches;
    }

    const span: ChordSpan = { id: newId('s'), start, end, chord: toChordRef(chord) };
    const spans = [...cutSpans(pattern.chordSpans, start, end), span].sort((a, b) => a.start - b.start);
    return { ...pattern, notes, chordSpans: spans };
  });
}

/** Remove chords and notes from [start, end). */
export function clearSpan(lane: Lane, start: Tick, end: Tick): Lane {
  return withPattern(lane, (pattern) => ({
    ...pattern,
    notes: cutNotes(pattern.notes, start, end).kept,
    chordSpans: cutSpans(pattern.chordSpans, start, end),
  }));
}

export function spanAt(lane: Lane, tick: Tick): ChordSpan | undefined {
  return currentPattern(lane).chordSpans.find((s) => s.start <= tick && tick < s.end);
}
