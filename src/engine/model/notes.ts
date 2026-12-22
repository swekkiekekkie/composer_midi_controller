/**
 * Editing notes in a lane's current pattern. Every function takes a lane and returns a new
 * one; nothing is mutated, so the store can keep old lanes for undo.
 */

import { rangeAt, type Range } from './ranges';
import { ACCENT_VELOCITY, GHOST_VELOCITY, hitLevel, NORMAL_VELOCITY } from '../lenses/drums';
import { newId } from './ids';
import { octaveShiftInto } from './registers';
import { isPatternBars, loopTicks, MAX_PATTERN_BARS, type LoopBars, type Tick } from './time';
import { currentPattern, type Id, type Lane, type LaneFunction, type Note, type Pattern } from './types';

export function withPattern(lane: Lane, change: (pattern: Pattern) => Pattern): Lane {
  const current = currentPattern(lane);
  return { ...lane, patterns: lane.patterns.map((p) => (p.id === current.id ? change(p) : p)) };
}

export function addNote(lane: Lane, note: Omit<Note, 'id'>): { lane: Lane; id: Id } {
  const id = newId('n');
  return { lane: withPattern(lane, (p) => ({ ...p, notes: [...p.notes, { ...note, id }] })), id };
}

export function deleteNotes(lane: Lane, ids: Iterable<Id>): Lane {
  const remove = new Set(ids);
  return withPattern(lane, (p) => ({ ...p, notes: p.notes.filter((n) => !remove.has(n.id)) }));
}

/** Remove the hits of some drum rows from [start, end). */
export function clearRows(lane: Lane, ranges: Range[], rows: number[]): Lane {
  return deleteNotes(lane, currentPattern(lane).notes.filter((n) => rangeAt(ranges, n.start) && rows.includes(n.pitch)).map((n) => n.id));
}

export function updateNotes(lane: Lane, change: (note: Note) => Note | null, ids: Iterable<Id>): Lane {
  const target = new Set(ids);
  return withPattern(lane, (p) => ({
    ...p,
    notes: p.notes.flatMap((n) => {
      if (!target.has(n.id)) return [n];
      const updated = change(n);
      return updated ? [updated] : [];
    }),
  }));
}

/** Move notes in time and pitch, keeping them inside the loop and the MIDI range. */
export function moveNotes(lane: Lane, ids: Iterable<Id>, deltaTicks: Tick, deltaPitch: number, loopLength: Tick): Lane {
  return updateNotes(
    lane,
    (n) => ({
      ...n,
      start: Math.min(loopLength - 1, Math.max(0, n.start + deltaTicks)),
      pitch: Math.min(127, Math.max(0, n.pitch + deltaPitch)),
    }),
    ids,
  );
}

export function resizeNotes(lane: Lane, ids: Iterable<Id>, deltaTicks: Tick, minimum: Tick): Lane {
  return updateNotes(lane, (n) => ({ ...n, duration: Math.max(minimum, n.duration + deltaTicks) }), ids);
}

/**
 * The stab a note belongs to: every note in the lane starting at the same moment (D22,
 * "move a whole chord stab at once").
 */
export function stabGroup(lane: Lane, noteId: Id): Id[] {
  const notes = currentPattern(lane).notes;
  const note = notes.find((n) => n.id === noteId);
  if (!note) return [];
  return notes.filter((n) => n.start === note.start).map((n) => n.id);
}

/**
 * Change the current pattern's length. Notes past a shorter length are kept, silent and
 * hidden, and come back if the pattern gets longer again. Nothing is filled in when it gets
 * longer: the new bars start empty.
 */
export function setPatternLength(lane: Lane, lengthBars: LoopBars): Lane {
  if (!isPatternBars(lengthBars)) return lane;
  return withPattern(lane, (p) => (p.lengthBars === lengthBars ? p : { ...p, lengthBars }));
}

/**
 * Double the current pattern, filling the new half with a copy of what's there: notes and
 * chord spans. Whatever was hidden past the old length is replaced, so the result is an exact
 * repeat. Past the cap it cuts off instead: 10 bars doubles to 16, and the last 4 bars of the
 * copy are dropped (notes and chord spans that straddle bar 16 are clipped there, overrides
 * that do are dropped). A pattern already at the cap is returned unchanged (D76).
 */
export function doublePattern(lane: Lane): Lane {
  const pattern = currentPattern(lane);
  if (pattern.lengthBars >= MAX_PATTERN_BARS) return lane;
  const length = loopTicks(pattern.lengthBars);
  const newBars = Math.min(pattern.lengthBars * 2, MAX_PATTERN_BARS);
  const newLength = loopTicks(newBars);
  const notes = pattern.notes
    .filter((n) => n.start < length)
    .map((n) => ({ ...n, duration: Math.min(n.duration, length - n.start) }));
  const spans = pattern.chordSpans
    .filter((s) => s.start < length)
    .map((s) => ({ ...s, end: Math.min(s.end, length) }));
  const copies = notes.filter((n) => n.start + length < newLength).map((n) => ({ ...n, id: newId('n'), start: n.start + length, duration: Math.min(n.duration, newLength - length - n.start) }));
  const spanCopies = spans.filter((s) => s.start + length < newLength).map((s) => ({ ...s, id: newId('s'), start: s.start + length, end: Math.min(s.end + length, newLength) }));
  return withPattern(lane, (p) => ({
    ...p,
    lengthBars: newBars,
    notes: [...notes, ...copies],
    chordSpans: [...spans, ...spanCopies],
    ...(p.readingOverrides ? { readingOverrides: p.readingOverrides.filter((o) => o.end <= length).flatMap((o) => [o, ...(o.end + length <= newLength ? [{ ...o, start: o.start + length, end: o.end + length }] : [])]) } : {}),
  }));
}

/** Notes as copied: positions relative to the earliest one, plus the length of the block. */
export interface CopiedNotes {
  notes: Omit<Note, 'id'>[];
  /** From the earliest start to the latest end, so pasting right after doesn't overlap. */
  length: Tick;
  /** Where the block started when it was copied. */
  originalStart: Tick;
  /** The function of the lane it came from, to decide whether pasting needs a register change. */
  sourceFunction: LaneFunction;
}

export function copyNotes(lane: Lane, ids: Iterable<Id>): CopiedNotes | null {
  const wanted = new Set(ids);
  const notes = currentPattern(lane).notes.filter((n) => wanted.has(n.id));
  if (notes.length === 0) return null;
  const start = Math.min(...notes.map((n) => n.start));
  const end = Math.max(...notes.map((n) => n.start + n.duration));
  return {
    notes: notes.map(({ pitch, start: s, duration, velocity }) => ({ pitch, start: s - start, duration, velocity })),
    length: end - start,
    originalStart: start,
    sourceFunction: lane.function,
  };
}

/**
 * Paste copied notes starting at `at`. Notes that would start past the loop are left out.
 *
 * Pasting into a lane with a different function moves the notes by whole octaves into that
 * lane's register (chords copied into a bass lane go down), keeping their shape. Within the
 * same function, pitches stay exactly as copied.
 */
export function pasteNotes(lane: Lane, copied: CopiedNotes, at: Tick, loopLength: Tick): { lane: Lane; ids: Id[] } {
  const shift =
    copied.sourceFunction === lane.function || lane.function === 'drums'
      ? 0
      : octaveShiftInto(copied.notes.map((n) => n.pitch), lane.function);
  const ids: Id[] = [];
  const added: Note[] = [];
  for (const n of copied.notes) {
    const start = at + n.start;
    if (start < 0 || start >= loopLength) continue;
    const id = newId('n');
    ids.push(id);
    added.push({ ...n, id, start, pitch: n.pitch + shift });
  }
  return { lane: withPattern(lane, (p) => ({ ...p, notes: [...p.notes, ...added] })), ids };
}

/**
 * A click on a drum step. Without `level`, it adds a normal hit or removes the hit. With it, it
 * adds an accented hit, or changes how loud the hit is: normal, accented, quiet, normal.
 */
export function toggleHit(lane: Lane, pitch: number, start: Tick, duration: Tick, level: boolean): Lane {
  const existing = currentPattern(lane).notes.find((n) => n.pitch === pitch && n.start === start);
  if (!existing) {
    return addNote(lane, { pitch, start, duration, velocity: level ? ACCENT_VELOCITY : NORMAL_VELOCITY }).lane;
  }
  if (!level) return deleteNotes(lane, [existing.id]);
  return updateNotes(lane, (n) => ({ ...n, velocity: nextLevel(n.velocity) }), [existing.id]);
}

export function nextLevel(velocity: number): number {
  const level = hitLevel(velocity);
  return level === 'normal' ? ACCENT_VELOCITY : level === 'accent' ? GHOST_VELOCITY : NORMAL_VELOCITY;
}

/**
 * What the current pattern keeps past its end: notes and chord spans starting at or after the
 * last bar (hidden and silent after a shrink, back when it grows again, D76). `bars` is the
 * length, so the note can say "after bar N".
 */
export function hiddenPastEnd(lane: Lane): { notes: number; spans: number; bars: number } {
  const pattern = currentPattern(lane);
  const end = loopTicks(pattern.lengthBars);
  return {
    notes: pattern.notes.filter((n) => n.start >= end).length,
    spans: pattern.chordSpans.filter((s) => s.start >= end).length,
    bars: pattern.lengthBars,
  };
}
