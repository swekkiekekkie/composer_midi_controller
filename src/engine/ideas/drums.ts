/**
 * Ideas for a drums lane: whole grooves, single rows, the end of the phrase (R4) and changes every
 * few bars (R11). With rows selected, only those rows change; that's what locks were for (S4).
 */

import { hitsOf, tile, variations, type Hit } from '../generators/rhythm';
import { DRUM_ROWS, NORMAL_VELOCITY, velocityOf } from '../lenses/drums';
import type { Fill, NamedGroove } from '../lenses/types';
import { clipRanges, coversRange, rangeAt } from '../model/ranges';
import { STEPS_PER_BAR, TICKS_PER_BAR, TICKS_PER_STEP } from '../model/time';
import type { Lane } from '../model/types';
import { audibleVariations, idea, lensFamilies, MAX_VARIATIONS, opened, origin, type Context } from './build';
import { hitsInScope, replaceInScope, type NewNote } from './scope';
import { type Idea, type IdeaFamily } from './types';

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

  // Variations change one row that isn't an anchor, in turn.
  const perRow = Object.entries(rows)
    .filter(([row]) => !ctx.lens.anchors.includes(row) && (!ctx.scope.rows || ctx.scope.rows.includes(rowById.get(row)!.pitch)))
    .map(([row, { hits, phrase }]) => {
      const length = Math.min(ctx.total, Math.max(phrase, 2 * STEPS_PER_BAR));
      const original = tile(hits, phrase, length);
      const all = variations(original, length).map((v, i) => ({ ...v, row, phrase: length, id: `${id}~${row}${i + 1}` }));
      return { all, audible: audibleVariations(ctx, all, original, length) };
    });
  const varied = [];
  for (let i = 0; varied.length < MAX_VARIATIONS && perRow.some((r) => i < r.audible.length); i++)
    for (const { audible } of perRow) if (audible[i] && varied.length < MAX_VARIATIONS) varied.push(audible[i]!);
  const shown = opened(ctx, id, varied, perRow.flatMap((r) => r.all));

  const extra = { ...origin(groove), ...(groove.swing === undefined ? {} : { swing: groove.swing }) };
  return [
    idea(ctx, { id, name: groove.name, hint: groove.hint, lane: apply(rows), more: varied.length, ...extra }),
    ...shown.map((v, i) =>
      idea(ctx, {
        id: v.id,
        name: `${groove.name} ${i + 2}`,
        hint: `${rowById.get(v.row)!.label}: ${v.hint}.`,
        lane: apply({ ...rows, [v.row]: { hits: v.hits, phrase: v.phrase } }),
        variation: true,
        ...extra,
      }),
    ),
  ];
}

/** Play a fill in the last steps before each of `ends` (in steps). */
function withFill(ctx: Context, lane: Lane, fill: Fill, ends: number[]): Lane {
  let result = lane;
  for (const end of ends) {
    const from = end - fill.steps;
    for (const [id, steps] of Object.entries(fill.rows)) {
      const row = rowById.get(id);
      if (!row || (ctx.scope.rows && !ctx.scope.rows.includes(row.pitch))) continue;
      const ranges = clipRanges(ctx.scope.ranges, from * TICKS_PER_STEP, end * TICKS_PER_STEP);
      if (ranges.length === 0) continue;
      const scope = { ranges, rows: [row.pitch] };
      const notes = hitsOf([steps]).hits.map((h) => ({ pitch: row.pitch, start: (from + h.step) * TICKS_PER_STEP, duration: TICKS_PER_STEP, velocity: velocityOf(h, NORMAL_VELOCITY) }));
      result = replaceInScope(result, scope, notes.filter((n) => rangeAt(ranges, n.start)));
    }
  }
  return result;
}

function phraseIdeas(ctx: Context): IdeaFamily[] {
  const { fills } = ctx.lens;
  if (fills.length === 0) return [];
  const fits = (f: Fill) => !ctx.scope.rows || Object.keys(f.rows).some((id) => ctx.scope.rows!.includes(rowById.get(id)?.pitch ?? -1));
  const usable = fills.filter(fits);
  const ends = ctx.scope.ranges.map((r) => r.end / TICKS_PER_STEP);
  const ending = usable.map((f) => idea(ctx, { id: `fill:${f.id}`, name: f.name, hint: f.hint, lane: withFill(ctx, ctx.lane, f, ends), ...origin(f) }));

  // Small changes at short periods, a bigger one at long periods (R11).
  const small = usable[0];
  const big = usable.at(-1);
  // Only after a whole bar you selected.
  const inBars = ctx.total / STEPS_PER_BAR;
  const bars = Array.from({ length: inBars }, (_, i) => i + 1).filter((bar) => coversRange(ctx.scope.ranges, { start: (bar - 1) * TICKS_PER_BAR, end: bar * TICKS_PER_BAR }));
  const every = (n: number) => bars.filter((bar) => bar % n === 0).map((bar) => bar * STEPS_PER_BAR);
  const need = (n: number) => (every(n).length > 0 ? {} : { unavailable: inBars < n ? `Needs a pattern of ${n} bars.` : `Comes at the end of bar ${n}, and that bar isn't selected.` });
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
  // With rows selected, one list: what those rows do in any groove.
  const heading = (g: NamedGroove) => (ctx.scope.rows ? 'These rows, from a groove' : (g.family ?? 'Grooves'));
  const grooves = [...new Set(ctx.lens.grooves.map(heading))].map((name, i) => ({
    id: i === 0 ? 'grooves' : `grooves:${name}`,
    name,
    ideas: ctx.lens.grooves.filter((g) => heading(g) === name).flatMap((g) => grooveIdeas(ctx, g)),
  }));
  return ctx.scope.rows?.length === 1 ? [...rows, ...grooves, ...phraseIdeas(ctx)] : [...grooves, ...rows, ...phraseIdeas(ctx)];
}
