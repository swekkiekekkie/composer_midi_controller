/** Working inside a selection: what's in it, and putting new notes there without touching the rest. */

import { newId } from '../model/ids';
import { withPattern } from '../model/notes';
import { TICKS_PER_BEAT, TICKS_PER_STEP, type Tick } from '../model/time';
import { currentPattern, patternTicks, type Lane, type Note } from '../model/types';
import type { Hit } from '../generators/rhythm';
import type { Scope } from './types';

export const wholeLane = (lane: Lane): Scope => ({ start: 0, end: patternTicks(currentPattern(lane)) });

/** The scope of some selected notes: those notes, over the beats they touch. */
export function notesScope(lane: Lane, noteIds: string[]): Scope | null {
  const wanted = new Set(noteIds);
  const notes = currentPattern(lane).notes.filter((n) => wanted.has(n.id));
  if (notes.length === 0) return null;
  const length = patternTicks(currentPattern(lane));
  const start = Math.floor(Math.min(...notes.map((n) => n.start)) / TICKS_PER_BEAT) * TICKS_PER_BEAT;
  const end = Math.ceil(Math.max(...notes.map((n) => n.start + n.duration)) / TICKS_PER_BEAT) * TICKS_PER_BEAT;
  return { start, end: Math.min(length, end), noteIds };
}

export function inScope(note: Note, scope: Scope): boolean {
  if (note.start < scope.start || note.start >= scope.end) return false;
  if (scope.rows && !scope.rows.includes(note.pitch)) return false;
  return !scope.noteIds || scope.noteIds.includes(note.id);
}

export function notesInScope(lane: Lane, scope: Scope): Note[] {
  return currentPattern(lane)
    .notes.filter((n) => inScope(n, scope))
    .sort((a, b) => a.start - b.start || a.pitch - b.pitch);
}

/** The hits that fall in the scope, none ringing past its end. */
export function hitsInScope(hits: Hit[], scope: Scope): Hit[] {
  const from = scope.start / TICKS_PER_STEP;
  const to = scope.end / TICKS_PER_STEP;
  return hits.filter((h) => h.step >= from && h.step < to).map((h) => ({ ...h, length: Math.min(h.length, to - h.step) }));
}

/**
 * The span an early note belongs to: the one that starts within a beat after it. At the end of the
 * pattern that's the first one, because it loops.
 */
export function comingSpan<T extends { start: Tick }>(spans: T[], tick: Tick, length: Tick): T | undefined {
  const ahead = (s: T) => (s.start > tick ? s.start : s.start + length) - tick;
  return spans.filter((s) => s.start < length && ahead(s) < TICKS_PER_BEAT).sort((a, b) => ahead(a) - ahead(b))[0];
}

export type NewNote = Omit<Note, 'id'>;

/**
 * Replace what's in the scope. A pitched note ringing in from before is cut where the scope
 * starts, and comes back after its end if it rang that far. New notes never land on top of notes
 * that stay.
 */
export function replaceInScope(lane: Lane, scope: Scope, added: NewNote[]): Lane {
  return withPattern(lane, (p) => {
    const kept: Note[] = [];
    for (const n of p.notes) {
      if (inScope(n, scope)) continue;
      const end = n.start + n.duration;
      const ringsIn = lane.function !== 'drums' && !scope.noteIds && n.start < scope.start && end > scope.start;
      if (!ringsIn) kept.push(n);
      else {
        kept.push({ ...n, duration: scope.start - n.start });
        if (end > scope.end) kept.push({ ...n, id: newId('n'), start: scope.end, duration: end - scope.end });
      }
    }
    const collides = (n: NewNote) => kept.some((k) => k.pitch === n.pitch && k.start < n.start + n.duration && k.start + k.duration > n.start);
    return { ...p, notes: [...kept, ...added.filter((n) => !collides(n)).map((n) => ({ ...n, id: newId('n') }))] };
  });
}
