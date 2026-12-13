/**
 * Chord spans in a chords lane (P2).
 *
 * Entering a chord over a span re-voices the notes in that span (D35, FR-E17):
 *
 * - **Timing stays:** every stab keeps its onset, and each note its length and velocity.
 * - **Note count stays:** a stab of two notes stays two notes, a single note stays one.
 * - **The top line keeps its contour:** each stab's top note becomes the chord tone nearest its
 *   old top, moving the same way as before (up, down or staying) from the previous stab's top
 *   where a chord tone allows it. The rest of the stab is built down from it in close position.
 *
 * An empty span gets one held chord, voiced by the lens and led smoothly from what came before
 * (D38: no automatic rhythm).
 */

import type { Range } from './ranges';
import type { Texture } from '../lenses/lenses';
import { formatChord, getQuality, type Chord } from '../theory/chord';
import type { Midi } from '../theory/pitch';
import { tonesForCount, tonesNear, voiceChord, voiceUnderTop } from '../voicing/voicing';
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

/**
 * Set the chord for [start, end). Existing stabs are re-voiced (D35). An empty span gets one
 * held chord, voiced by the lens and led from the voicing before it. Rhythms are for you to ask
 * for, in the Ideas panel (D38, D40).
 */
export function enterChord(lane: Lane, start: Tick, end: Tick, chord: Chord, texture: Texture): Lane {
  return withPattern(lane, (pattern) => {
    const { kept, removed } = cutNotes(pattern.notes, start, end);
    const notes = [...kept];

    if (removed.length === 0) {
      const previous = voicingBefore({ ...pattern, notes: kept }, start);
      for (const pitch of voiceChord(chord, { texture, previous })) {
        notes.push({ id: newId('n'), pitch, start, duration: end - start, velocity: 96 });
      }
    } else {
      notes.push(...revoiceStabs(removed, chord, texture));
    }

    const span: ChordSpan = { id: newId('s'), start, end, chord: toChordRef(chord) };
    const spans = [...cutSpans(pattern.chordSpans, start, end), span].sort((a, b) => a.start - b.start);
    return withoutOverrides({ ...pattern, notes, chordSpans: spans }, start, end);
  });
}

/**
 * Re-voice existing stabs into `chord`, keeping each stab's note count and the contour of the
 * top notes. Notes keep their ids, onsets, lengths and velocities, matched by rank (lowest to
 * lowest), so a selection survives.
 */
function revoiceStabs(notes: Note[], chord: Chord, texture: Texture): Note[] {
  const onsets = [...new Set(notes.map((n) => n.start))].sort((a, b) => a - b);
  const result: Note[] = [];
  let oldTopBefore: Midi | null = null;
  let newTopBefore: Midi | null = null;
  for (const onset of onsets) {
    const stab = notes.filter((n) => n.start === onset).sort((a, b) => a.pitch - b.pitch);
    const oldTop = stab[stab.length - 1]!.pitch;
    const upperCount = chord.bass && stab.length >= 2 ? stab.length - 1 : stab.length;
    const candidates = tonesNear(oldTop, tonesForCount(chord, upperCount, texture));
    let top = candidates[0] ?? oldTop;
    if (oldTopBefore !== null && newTopBefore !== null) {
      const direction = Math.sign(oldTop - oldTopBefore);
      const before = newTopBefore;
      top = candidates.find((c) => Math.sign(c - before) === direction) ?? top;
    }
    const pitches = voiceUnderTop(chord, stab.length, top, texture);
    stab.forEach((n, i) => result.push({ ...n, pitch: pitches[i]! }));
    oldTopBefore = oldTop;
    newTopBefore = top;
  }
  return result;
}

/** Remove chords and notes from [start, end). */
export function clearSpan(lane: Lane, start: Tick, end: Tick): Lane {
  return withPattern(lane, (pattern) =>
    withoutOverrides({ ...pattern, notes: cutNotes(pattern.notes, start, end).kept, chordSpans: cutSpans(pattern.chordSpans, start, end) }, start, end),
  );
}

/** Your corrections don't survive a new chord in the same place. */
function withoutOverrides(pattern: Pattern, start: Tick, end: Tick): Pattern {
  if (!pattern.readingOverrides?.length) return pattern;
  return { ...pattern, readingOverrides: pattern.readingOverrides.filter((o) => o.end <= start || o.start >= end) };
}

/**
 * Write down the chord for [start, end) without touching a note: for when the strip says what it
 * sounds like and you agree.
 */
export function labelSpan(lane: Lane, start: Tick, end: Tick, chord: Chord): Lane {
  return withPattern(lane, (pattern) => {
    const span: ChordSpan = { id: newId('s'), start, end, chord: toChordRef(chord) };
    const chordSpans = [...cutSpans(pattern.chordSpans, start, end), span].sort((a, b) => a.start - b.start);
    return withoutOverrides({ ...pattern, chordSpans }, start, end);
  });
}

/** "That's not it" (FR-A9): over [start, end), read `chord` where the app says `instead`. */
export function overrideReading(lane: Lane, start: Tick, end: Tick, instead: Chord, chord: Chord): Lane {
  return withPattern(lane, (pattern) => {
    const kept = withoutOverrides(pattern, start, end).readingOverrides ?? [];
    return { ...pattern, readingOverrides: [...kept, { start, end, instead: formatChord(instead), chord: toChordRef(chord) }] };
  });
}

export function spanAt(lane: Lane, tick: Tick): ChordSpan | undefined {
  return currentPattern(lane).chordSpans.find((s) => s.start <= tick && tick < s.end);
}

/** Clear several stretches. */
export function clearRanges(lane: Lane, ranges: Range[]): Lane {
  return ranges.reduce((l, r) => clearSpan(l, r.start, r.end), lane);
}
