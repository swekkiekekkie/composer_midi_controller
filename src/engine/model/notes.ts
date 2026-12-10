/**
 * Editing notes in a lane's current pattern. Every function takes a lane and returns a new
 * one; nothing is mutated, so the store can keep old lanes for undo.
 */

import { ACCENT_VELOCITY, NORMAL_VELOCITY } from '../lenses/drums';
import { newId } from './ids';
import { octaveShiftInto } from './registers';
import { loopTicks, type LoopBars, type Tick } from './time';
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
  return withPattern(lane, (p) => (p.lengthBars === lengthBars ? p : { ...p, lengthBars }));
}

/**
 * Double the current pattern (1 to 2 bars, 2 to 4), filling the new half with a copy of what's
 * there: notes and chord spans. Whatever was hidden past the old length is replaced, so the
 * result is an exact repeat. A 4-bar pattern is left alone (D19).
 */
export function doublePattern(lane: Lane): Lane {
  const pattern = currentPattern(lane);
  if (pattern.lengthBars === 4) return lane;
  const length = loopTicks(pattern.lengthBars);
  const notes = pattern.notes
    .filter((n) => n.start < length)
    .map((n) => ({ ...n, duration: Math.min(n.duration, length - n.start) }));
  const spans = pattern.chordSpans
    .filter((s) => s.start < length)
    .map((s) => ({ ...s, end: Math.min(s.end, length) }));
  return withPattern(lane, (p) => ({
    ...p,
    lengthBars: (p.lengthBars * 2) as LoopBars,
    notes: [...notes, ...notes.map((n) => ({ ...n, id: newId('n'), start: n.start + length }))],
    chordSpans: [...spans, ...spans.map((s) => ({ ...s, id: newId('s'), start: s.start + length, end: s.end + length }))],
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
 * A click on a drum step. Without `accent`, it adds a normal hit or removes the hit. With
 * `accent`, it adds an accented hit or switches an existing hit between normal and accented.
 */
export function toggleHit(lane: Lane, pitch: number, start: Tick, duration: Tick, accent: boolean): Lane {
  const existing = currentPattern(lane).notes.find((n) => n.pitch === pitch && n.start === start);
  if (!existing) {
    return addNote(lane, { pitch, start, duration, velocity: accent ? ACCENT_VELOCITY : NORMAL_VELOCITY }).lane;
  }
  if (!accent) return deleteNotes(lane, [existing.id]);
  const velocity = existing.velocity >= ACCENT_VELOCITY ? NORMAL_VELOCITY : ACCENT_VELOCITY;
  return updateNotes(lane, (n) => ({ ...n, velocity }), [existing.id]);
}

/**
 * Lock or unlock notes for re-rolls (FR-T2). If any of them is unlocked, all get locked;
 * otherwise all get unlocked.
 */
export function toggleLock(lane: Lane, ids: Iterable<Id>): Lane {
  const target = new Set(ids);
  const lock = currentPattern(lane).notes.some((n) => target.has(n.id) && !n.locked);
  return updateNotes(
    lane,
    (n) => {
      if (lock) return { ...n, locked: true };
      const unlocked = { ...n };
      delete unlocked.locked;
      return unlocked;
    },
    target,
  );
}

/** Lock or unlock a drum row: a re-roll then keeps its hits and rests (S4, step 4). */
export function toggleRowLock(lane: Lane, pitch: number): Lane {
  return withPattern(lane, (p) => {
    const rows = new Set(p.lockedRows ?? []);
    if (rows.has(pitch)) rows.delete(pitch);
    else rows.add(pitch);
    return { ...p, lockedRows: [...rows].sort((a, b) => a - b) };
  });
}
