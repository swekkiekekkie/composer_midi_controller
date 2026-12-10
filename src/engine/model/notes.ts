/**
 * Editing notes in a lane's current pattern. Every function takes a lane and returns a new
 * one; nothing is mutated, so the store can keep old lanes for undo.
 */

import { ACCENT_VELOCITY, NORMAL_VELOCITY } from '../lenses/drums';
import { newId } from './ids';
import type { Tick } from './time';
import { currentPattern, type Id, type Lane, type Note, type Pattern } from './types';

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
