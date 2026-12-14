/**
 * Building a subgenre (D41): one base genre, chosen parts of other genres, and what's its own.
 *
 * The base isn't just one of the parents. It keeps the time: the tempo, the swing, and the kick,
 * backbeat and offbeat hat. Take those from the other parent and you get another genre (jazz
 * drumming under house chords is closer to broken beat or nu jazz). Around that, each role is filled from
 * named parts, never by averaging. Nothing is hidden: the rest of the base is still offered, after
 * what makes the subgenre itself.
 *
 * A part that only works when changed says so (`adapt`). Jazz swings its 8ths and house its 16ths,
 * so jazz phrasing is borrowed at twice the speed. A part that sounds different in its new
 * place, or is described by something that isn't there, gets new words: `hints`, by id, and `family`.
 */

import type { Lens, NamedRhythm, Roles, Steps } from './types';

type ListRole = 'grooves' | 'fills' | 'chords' | 'bass' | 'vamps';

export type Take =
  | { from: Lens; role: ListRole; ids: string[]; adapt?: 'double time'; hints?: Record<string, string>; family?: string }
  | { from: Lens; role: 'rows'; row: string; ids: string[]; adapt?: 'double time'; hints?: Record<string, string>; family?: string };

export interface Recipe extends Partial<Pick<Lens, 'texture' | 'sounds' | 'stabSteps' | 'anchors' | 'drumRows'>> {
  id: string;
  name: string;
  about: string;
  base: Lens;
  own?: Partial<Roles>;
  take?: Take[];
  /** Parts of the base that don't belong here, by id. */
  leaveOut?: string[];
  feel: Lens['feel'];
}

/** One bar at twice the speed, played twice. Only for bars with nothing between the 8ths. */
export function doubleTime(bar: Steps): Steps {
  const steps = bar.padEnd(16, '.');
  if ([...steps].some((ch, i) => i % 2 === 1 && ch !== '.' && ch !== '-')) throw new Error(`Can't double ${bar}: it has 16ths`);
  const half = [...steps].filter((_, i) => i % 2 === 0).join('');
  return half + half;
}

function pick<T extends { id: string; from?: string }>(list: T[], ids: string[], from: Lens): T[] {
  return ids.map((id) => {
    const item = list.find((x) => x.id === id);
    if (!item) throw new Error(`${from.name} has no "${id}"`);
    return { ...item, from: item.from ?? from.name };
  });
}

function adapted(rhythms: NamedRhythm[], { adapt, hints, family }: Take): NamedRhythm[] {
  return rhythms.map((r) => ({
    ...r,
    hint: hints?.[r.id] ?? r.hint,
    family: family ?? r.family,
    ...(adapt ? { evidence: r.evidence === 'mine' ? ('mine' as const) : ('derived' as const), bars: r.bars.map(doubleTime) } : {}),
  }));
}

/** Own parts first, then what was taken, then the rest of the base. The same part only once. */
function merge<T extends { id: string; from?: string }>(recipe: Recipe, own: T[], taken: T[], base: T[]): T[] {
  const rest = base.filter((x) => !recipe.leaveOut?.includes(x.id)).map((x) => ({ ...x, from: x.from ?? recipe.base.name }));
  const result: T[] = [];
  for (const item of [...own, ...taken, ...rest]) if (!result.some((r) => r.id === item.id)) result.push(item);
  return result;
}

export function compose(recipe: Recipe): Lens {
  const { base, own = {}, take = [] } = recipe;
  const list = <R extends ListRole>(role: R): Lens[R] => {
    const taken = take.flatMap((t) => {
      if (t.role !== role) return [];
      const items = pick(t.from[role] as { id: string }[], t.ids, t.from);
      return role === 'chords' || role === 'bass' ? adapted(items as NamedRhythm[], t) : items;
    });
    return merge(recipe, (own[role] ?? []) as { id: string }[], taken as { id: string }[], base[role] as { id: string }[]) as Lens[R];
  };
  const rowIds = new Set([...Object.keys(own.rows ?? {}), ...take.flatMap((t) => (t.role === 'rows' ? [t.row] : [])), ...Object.keys(base.rows)]);
  const rows = Object.fromEntries(
    [...rowIds].map((id) => {
      const taken = take.flatMap((t) => (t.role === 'rows' && t.row === id ? adapted(pick(t.from.rows[id] ?? [], t.ids, t.from), t) : []));
      return [id, merge(recipe, own.rows?.[id] ?? [], taken, base.rows[id] ?? [])];
    }),
  );
  return {
    id: recipe.id,
    name: recipe.name,
    group: base.group,
    about: recipe.about,
    texture: recipe.texture ?? base.texture,
    sounds: recipe.sounds ?? base.sounds,
    stabSteps: recipe.stabSteps ?? base.stabSteps,
    anchors: recipe.anchors ?? base.anchors,
    ...(recipe.drumRows ?? base.drumRows ? { drumRows: recipe.drumRows ?? base.drumRows } : {}),
    feel: recipe.feel,
    grooves: list('grooves'),
    fills: list('fills'),
    chords: list('chords'),
    bass: list('bass'),
    vamps: list('vamps'),
    rows,
  };
}
