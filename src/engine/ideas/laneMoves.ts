/**
 * What you can do with the notes a lane already has (M5): the moves on a melody, a bass line and a
 * beat, as families of ideas. Everything you selected changes in one action (FR-M5).
 */

import { spanAt } from '../analysis/fit';
import { guessKey } from '../analysis/roles';
import { DRUM_ROWS, DRUM_ROW_BY_PITCH } from '../lenses/drums';
import { newId } from '../model/ids';
import { withPattern } from '../model/notes';
import { REGISTERS } from '../model/registers';
import { TICKS_PER_STEP, type Tick } from '../model/time';
import { currentPattern, patternTicks, type Lane, type Note } from '../model/types';
import type { Key } from '../theory/key';
import { BASS_MOVES } from '../moves/bass';
import { DRUM_MOVES, type DrumHit } from '../moves/drums';
import { MELODY_MOVES, type MelodyNote } from '../moves/melody';
import type { Why } from '../moves/why';
import { idea, type Context } from './build';
import { chordOf, chordRuns, harmonyWithout } from './pitches';
import { notesInScope } from './scope';
import type { Idea, IdeaFamily } from './types';

const plain = ({ pitch, start, duration, velocity }: Note): MelodyNote => ({ pitch, start, duration, velocity });

/** Put `added` in the place of `gone`, without touching anything else. */
function swapNotes(lane: Lane, gone: Note[], added: MelodyNote[]): Lane {
  const ids = new Set(gone.map((n) => n.id));
  return withPattern(lane, (p) => ({ ...p, notes: [...p.notes.filter((n) => !ids.has(n.id)), ...added.map((n) => ({ ...n, id: newId('n') }))] }));
}

/** The line in what you selected: the highest note of each moment, per stretch. */
function lines(ctx: Context): { start: Tick; end: Tick; notes: Note[] }[] {
  const inside = notesInScope(ctx.lane, ctx.scope);
  const top = inside.filter((n) => !inside.some((m) => m.start === n.start && m.pitch > n.pitch));
  return ctx.scope.ranges.map((r) => ({ ...r, notes: top.filter((n) => n.start >= r.start && n.start < r.end) })).filter((l) => l.notes.length > 0);
}

function keyOf(ctx: Context): Key | null {
  return ctx.song.key ?? guessKey(chordRuns(ctx.song, ctx.lane.id).map((r) => ({ chord: r.chord, ticks: r.end - r.start })));
}

interface Move {
  id: string;
  family: string;
  name: string;
  hint: string;
  needs: string;
  why: Why;
}

function grouped(names: [id: string, name: string][], ideas: { family: string; idea: Idea }[]): IdeaFamily[] {
  return names.map(([id, name]) => ({ id: `move:${id}`, name, ideas: ideas.filter((i) => i.family === id).map((i) => i.idea) }));
}

/** Moves that only change when or how high notes are. They take along what sounds at the same moment. */
const TOGETHER = new Set(['early', 'late', 'shift', 'short', 'long', 'octave:12', 'octave:-12']);

/** A move on a line, worked out for each stretch you selected. */
function lineIdea(ctx: Context, move: Move, change: (notes: MelodyNote[], start: Tick, end: Tick) => MelodyNote[] | null): { family: string; idea: Idea } {
  let lane = ctx.lane;
  let count = 0;
  const inside = notesInScope(ctx.lane, ctx.scope);
  const stretches = lines(ctx);
  const single = stretches.reduce((sum, l) => sum + l.notes.length, 0) === inside.length;
  if (single || TOGETHER.has(move.id))
    for (const { start, end, notes } of stretches) {
      // A changed note remembers where it was, so the notes below it can follow.
      const result = change(notes.map((n) => ({ ...plain(n), was: n })), start, end) as (MelodyNote & { was?: Note })[] | null;
      if (!result) continue;
      const below = inside.filter((n) => n.start >= start && n.start < end && !notes.includes(n));
      const followed = result.flatMap(({ was, ...n }) => [
        n,
        ...below.filter((b) => b.start === was?.start).map((b) => ({ ...plain(b), pitch: b.pitch + n.pitch - was!.pitch, start: n.start, duration: Math.max(1, b.duration + n.duration - was!.duration) })),
      ]);
      lane = swapNotes(lane, [...notes, ...below], followed);
      count++;
    }
  return { family: move.family, idea: idea(ctx, { id: `move:${move.id}`, name: move.name, hint: move.hint, lane, why: move.why, ...(count ? {} : { unavailable: single || TOGETHER.has(move.id) ? move.needs : 'Needs one note at a time.' }) }) };
}

const OCTAVE_WHY: Why = { why: 'The same music in another place, so it gets out of the way of other lanes.', when: 'When two lanes sit at the same height and you can’t tell them apart.' };

function octaves(ctx: Context, family: string, low: number, high: number): { family: string; idea: Idea }[] {
  const move = (by: number, name: string) =>
    lineIdea(ctx, { id: `octave:${by}`, family, name, hint: `Every note 12 semitones ${by > 0 ? 'up' : 'down'}.`, needs: 'It’s already as far as it goes.', why: OCTAVE_WHY }, (notes) =>
      notes.every((n) => n.pitch + by >= low && n.pitch + by <= high) ? notes.map((n) => ({ ...n, pitch: n.pitch + by })) : null,
    );
  return [move(12, 'An octave higher'), move(-12, 'An octave lower')];
}

export function melodyMoves(ctx: Context): IdeaFamily[] {
  if (notesInScope(ctx.lane, ctx.scope).length === 0) return [];
  const spans = harmonyWithout(ctx.song, ctx.lane.id);
  const chordAt = (tick: Tick) => chordOf(spanAt(spans, tick));
  const key = keyOf(ctx);
  const ideas = MELODY_MOVES.map((m) => lineIdea(ctx, m, (notes, start, end) => m.change(notes, { start, end, chordAt, key })));
  return grouped(
    [['between', 'Between your notes'], ['idea', 'Say it twice'], ['timing', 'Timing'], ['less', 'Less']],
    [...ideas, ...octaves(ctx, 'timing', REGISTERS.lead.low - 12, REGISTERS.lead.high + 12)],
  ).map((f) => (f.id === 'move:timing' ? { ...f, name: 'Timing and height' } : f));
}

export function bassMoves(ctx: Context): IdeaFamily[] {
  if (notesInScope(ctx.lane, ctx.scope).length === 0) return [];
  const runs = chordRuns(ctx.song, ctx.lane.id);
  const length = patternTicks(currentPattern(ctx.lane));
  const key = ctx.song.key ?? guessKey(runs.map((r) => ({ chord: r.chord, ticks: r.end - r.start })));
  const ideas = BASS_MOVES.map((m) => lineIdea(ctx, m, (notes, start, end) => m.change(notes, { start, end, runs, length, key })));
  return grouped([['next', 'Into the next chord'], ['move', 'More movement, or less'], ['less', 'Length and height']], [...ideas, ...octaves(ctx, 'less', REGISTERS.bass.low, REGISTERS.bass.high + 5)]);
}

export function drumMoves(ctx: Context): IdeaFamily[] {
  const notes = notesInScope(ctx.lane, ctx.scope).filter((n) => DRUM_ROW_BY_PITCH.has(n.pitch) && n.start < ctx.total * TICKS_PER_STEP);
  if (notes.length === 0) return [];
  const pitches = new Map(DRUM_ROWS.map((r) => [r.id, r.pitch]));
  const rows = new Set(DRUM_ROWS.filter((r) => !ctx.scope.rows || ctx.scope.rows.includes(r.pitch)).map((r) => r.id));
  const steps = Array.from({ length: ctx.total }, (_, i) => i).filter((s) => ctx.scope.ranges.some((r) => s * TICKS_PER_STEP >= r.start && s * TICKS_PER_STEP < r.end));
  const hits = notes.map((n): DrumHit => {
    const step = Math.floor(n.start / TICKS_PER_STEP);
    return { row: DRUM_ROW_BY_PITCH.get(n.pitch)!.id, step, off: n.start - step * TICKS_PER_STEP, velocity: n.velocity };
  });
  const ideas = DRUM_MOVES.map((m) => {
    const changed = m.oneRow && rows.size !== 1 ? null : m.change(hits, steps, rows);
    const result = changed?.length ? changed : null; // silence isn't a beat
    const lane = result ? swapNotes(ctx.lane, notes, result.map((h) => ({ pitch: pitches.get(h.row)!, start: h.step * TICKS_PER_STEP + h.off, duration: TICKS_PER_STEP, velocity: h.velocity }))) : ctx.lane;
    return { family: m.family, idea: idea(ctx, { id: `move:${m.id}`, name: m.name, hint: m.hint, lane, why: m.why, ...(result ? {} : { unavailable: m.needs }) }) };
  });
  return grouped([['feel', 'The same beat, played differently'], ['less', 'Take something away'], ['place', 'Move one row']], ideas);
}
