/**
 * Ideas for a drums lane: whole grooves, single rows, the end of the phrase (R4) and changes every
 * few bars (R11). With rows selected, only those rows change; that's what locks were for (S4).
 */

import { hitsOf, tile, variations, type Hit } from '../generators/rhythm';
import { DRUM_ROWS, NORMAL_VELOCITY, velocityOf } from '../lenses/drums';
import type { Fill, NamedGroove } from '../lenses/types';
import { STEPS_PER_BAR, TICKS_PER_BAR, TICKS_PER_STEP } from '../model/time';
import { currentPattern, type Lane } from '../model/types';
import { idea, lensFamilies, MAX_VARIATIONS, origin, type Context } from './build';
import { hitsInScope, replaceInScope, type NewNote } from './scope';
import { sameNotes, type Idea, type IdeaFamily } from './types';

const rowById = new Map(DRUM_ROWS.map((r) => [r.id, r]));

type RowHits = Record<string, { hits: Hit[]; phrase: number }>;

function notesFor(ctx: Context, rows: RowHits): NewNote[] {
  return Object.entries(rows).flatMap(([id, { hits, phrase }]) => {
    const row = rowById.get(id);
    if (!row || (ctx.scope.rows && !ctx.scope.rows.includes(row.pitch))) return [];
    return hitsInScope(tile(hits, phrase, ctx.total), ctx.scope).map((h) => ({
      pitch: row.pitch,
      start: h.step * TICKS_PER_STEP,
      duration: TICKS_PER_STEP,
      velocity: velocityOf(h, NORMAL_VELOCITY),
    }));
  });
}

function grooveIdeas(ctx: Context, groove: NamedGroove): Idea[] {
  const id = `groove:${groove.id}`;
  const rows: RowHits = Object.fromEntries(Object.entries(groove.rows).map(([row, bars]) => [row, hitsOf(bars)]));
  const apply = (r: RowHits) => replaceInScope(ctx.lane, ctx.scope, notesFor(ctx, r));
  const first = apply(rows);

  // Variations change one row that isn't an anchor, in turn.
  const long = ctx.total >= 2 * STEPS_PER_BAR && ctx.scope.end - ctx.scope.start >= 2 * TICKS_PER_BAR;
  const perRow = Object.entries(rows)
    .filter(([row]) => !ctx.lens.anchors.includes(row) && (!ctx.scope.rows || ctx.scope.rows.includes(rowById.get(row)!.pitch)))
    .map(([row, { hits, phrase }]) => {
      const length = Math.max(phrase, long ? 2 * STEPS_PER_BAR : phrase);
      return variations(tile(hits, phrase, length), length).map((v) => ({ row, phrase: length, ...v }));
    });
  const varied = [];
  for (let i = 0; varied.length < MAX_VARIATIONS && perRow.some((list) => i < list.length); i++) for (const list of perRow) if (list[i] && varied.length < MAX_VARIATIONS) varied.push(list[i]!);

  const extra = origin(groove);
  const result = [idea(ctx, { id, name: groove.name, hint: groove.hint, lane: first, more: varied.length, ...extra })];
  varied.slice(0, ctx.open[id] ?? 0).forEach((v, i) => {
    const lane = apply({ ...rows, [v.row]: { hits: v.hits, phrase: v.phrase } });
    if (sameNotes(currentPattern(lane).notes, currentPattern(first).notes)) return;
    result.push(idea(ctx, { id: `${id}~${i + 1}`, name: `${groove.name} ${i + 2}`, hint: `${rowById.get(v.row)!.label}: ${v.hint}.`, lane, variation: true, ...extra }));
  });
  return result;
}

/** Play a fill in the last steps before each of `ends` (in steps). */
function withFill(ctx: Context, lane: Lane, fill: Fill, ends: number[]): Lane {
  let result = lane;
  for (const end of ends) {
    const from = end - fill.steps;
    for (const [id, steps] of Object.entries(fill.rows)) {
      const row = rowById.get(id);
      if (!row || (ctx.scope.rows && !ctx.scope.rows.includes(row.pitch))) continue;
      const scope = { start: Math.max(ctx.scope.start, from * TICKS_PER_STEP), end: end * TICKS_PER_STEP, rows: [row.pitch] };
      const notes = hitsOf([steps]).hits.map((h) => ({ pitch: row.pitch, start: (from + h.step) * TICKS_PER_STEP, duration: TICKS_PER_STEP, velocity: velocityOf(h, NORMAL_VELOCITY) }));
      result = replaceInScope(result, scope, notes.filter((n) => n.start >= scope.start));
    }
  }
  return result;
}

function phraseIdeas(ctx: Context): IdeaFamily[] {
  const { fills } = ctx.lens;
  if (fills.length === 0) return [];
  const fits = (f: Fill) => !ctx.scope.rows || Object.keys(f.rows).some((id) => ctx.scope.rows!.includes(rowById.get(id)?.pitch ?? -1));
  const usable = fills.filter(fits);
  const end = ctx.scope.end / TICKS_PER_STEP;
  const ending = usable.map((f) => idea(ctx, { id: `fill:${f.id}`, name: f.name, hint: f.hint, lane: withFill(ctx, ctx.lane, f, [end]), ...origin(f) }));

  // Small changes at short periods, a bigger one at long periods (R11).
  const small = usable[0];
  const big = usable.at(-1);
  const first = Math.ceil(ctx.scope.start / TICKS_PER_BAR);
  const last = Math.floor(ctx.scope.end / TICKS_PER_BAR);
  const every = (n: number) => Array.from({ length: last }, (_, bar) => bar + 1).filter((bar) => bar > first && bar % n === 0).map((bar) => bar * STEPS_PER_BAR);
  const need = (bars: number) => (last - first >= bars ? {} : { unavailable: `Needs ${bars} bars. Make the pattern longer, or select more of it.` });
  const periodic: Idea[] = [];
  if (small && big) {
    periodic.push(idea(ctx, { id: 'every:2', name: 'Something small every 2nd bar', hint: `${small.name} at the end of bars 2 and 4.`, lane: withFill(ctx, ctx.lane, small, every(2)), ...need(2) }));
    if (big !== small)
      periodic.push(
        idea(ctx, { id: 'every:2-4', name: 'Small every 2nd, bigger every 4th', hint: `${small.name} after bar 2, ${big.name.toLowerCase()} after bar 4.`, lane: withFill(ctx, withFill(ctx, ctx.lane, small, every(2)), big, every(4)), ...need(4) }),
      );
  }
  return [
    { id: 'fills', name: 'At the end', ideas: ending },
    { id: 'every', name: 'Every few bars', ideas: periodic },
  ];
}

export function drumIdeas(ctx: Context): IdeaFamily[] {
  const inRows = (id: string) => !ctx.scope.rows || ctx.scope.rows.includes(rowById.get(id)?.pitch ?? -1);
  const single = Object.entries(ctx.lens.rows)
    .filter(([id]) => inRows(id))
    .flatMap(([id, rhythms]) =>
      lensFamilies(ctx, rhythms, `row:${id}`, (hits) => {
        const scope = { ...ctx.scope, rows: [rowById.get(id)!.pitch] };
        return replaceInScope(ctx.lane, scope, notesFor({ ...ctx, scope }, { [id]: { hits, phrase: ctx.total } }));
      }),
    );
  const rows = [...new Map(single.map((f) => [f.name, f.name])).keys()].map((name) => ({ id: `rows:${name}`, name, ideas: single.filter((f) => f.name === name).flatMap((f) => f.ideas) }));
  const grooves = { id: 'grooves', name: ctx.scope.rows ? 'These rows, from a groove' : 'Grooves', ideas: ctx.lens.grooves.flatMap((g) => grooveIdeas(ctx, g)) };
  return ctx.scope.rows?.length === 1 ? [...rows, grooves, ...phraseIdeas(ctx)] : [grooves, ...rows, ...phraseIdeas(ctx)];
}
