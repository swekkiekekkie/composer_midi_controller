/**
 * Working inside a selection: what's in it, and putting new notes there without touching the rest.
 * A selection can be several separate stretches. An idea is worked out for the whole pattern, and
 * then only its notes in those stretches are used, so it's the same idea wherever you apply it.
 */

import { newId } from '../model/ids';
import { withPattern } from '../model/notes';
import { clipRanges, rangeAt, withoutRanges } from '../model/ranges';
import { TICKS_PER_BEAT, TICKS_PER_STEP, type Tick } from '../model/time';
import { currentPattern, patternTicks, type Lane, type Note } from '../model/types';
import type { Hit } from '../generators/rhythm';
import type { Scope } from './types';

export const wholeLane = (lane: Lane): Scope => ({ ranges: [{ start: 0, end: patternTicks(currentPattern(lane)) }] });

/** The scope of some selected notes: those notes, over the beats they touch. */
export function notesScope(lane: Lane, noteIds: string[]): Scope | null {
  const wanted = new Set(noteIds);
  const notes = currentPattern(lane).notes.filter((n) => wanted.has(n.id));
  if (notes.length === 0) return null;
  const length = patternTicks(currentPattern(lane));
  const start = Math.floor(Math.min(...notes.map((n) => n.start)) / TICKS_PER_BEAT) * TICKS_PER_BEAT;
  const end = Math.ceil(Math.max(...notes.map((n) => n.start + n.duration)) / TICKS_PER_BEAT) * TICKS_PER_BEAT;
  return { ranges: [{ start, end: Math.min(length, end) }], noteIds };
}

export function inScope(note: Note, scope: Scope): boolean {
  if (!rangeAt(scope.ranges, note.start)) return false;
  if (scope.rows && !scope.rows.includes(note.pitch)) return false;
  return !scope.noteIds || scope.noteIds.includes(note.id);
}

export function notesInScope(lane: Lane, scope: Scope): Note[] {
  return currentPattern(lane)
    .notes.filter((n) => inScope(n, scope))
    .sort((a, b) => a.start - b.start || a.pitch - b.pitch);
}

/** Whether anything from `start` to `end` is in the scope. */
export const touchesScope = (scope: Scope, start: Tick, end: Tick) => clipRanges(scope.ranges, start, end).length > 0;

/** The hits that fall in the scope, none ringing past the end of its stretch. */
export function hitsInScope(hits: Hit[], scope: Scope): Hit[] {
  return hits.flatMap((h) => {
    const range = rangeAt(scope.ranges, h.step * TICKS_PER_STEP);
    return range ? [{ ...h, length: Math.min(h.length, range.end / TICKS_PER_STEP - h.step) }] : [];
  });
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
 * Replace what's in the scope. A pitched note ringing in from before is cut where the scope starts,
 * and comes back after it if it rang that far. New notes never land on top of notes that stay.
 *
 * With `keepTails`, a note that starts in the scope also comes back after it, if there's a beat or
 * more left of it: give a new rhythm to beat 1 of a held chord, and the rest of the chord stays.
 */
export function replaceInScope(lane: Lane, scope: Scope, added: NewNote[], keepTails = false): Lane {
  return withPattern(lane, (p) => {
    const kept: Note[] = [];
    for (const n of p.notes) {
      const whole = { start: n.start, end: n.start + n.duration };
      const replaced = inScope(n, scope);
      if (lane.function === 'drums' || scope.noteIds) {
        if (!replaced) kept.push(n);
        continue;
      }
      const left = replaced && !keepTails ? [] : withoutRanges([whole], scope.ranges).filter((r) => !replaced || r.end - r.start >= TICKS_PER_BEAT);
      if (left.length === 1 && left[0]!.start === whole.start && left[0]!.end === whole.end) kept.push(n);
      else left.forEach((r, i) => kept.push({ ...n, id: i === 0 && !replaced ? n.id : newId('n'), start: r.start, duration: r.end - r.start }));
    }
    const collides = (n: NewNote) => kept.some((k) => k.pitch === n.pitch && k.start < n.start + n.duration && k.start + k.duration > n.start);
    return { ...p, notes: [...kept, ...added.filter((n) => !collides(n)).map((n) => ({ ...n, id: newId('n') }))] };
  });
}
