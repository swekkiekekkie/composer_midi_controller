/** Shared pieces for building ideas: the context, named rhythms with their variations, references. */

import { against, hitsOf, tile, variations, withLengths, type AgainstMode, type Hit } from '../generators/rhythm';
import { DRUM_ROWS } from '../lenses/drums';
import type { Lens, NamedRhythm } from '../lenses/types';
import { STEPS_PER_BAR, TICKS_PER_STEP, type Tick } from '../model/time';
import { currentPattern, patternTicks, type Lane, type Song } from '../model/types';
import { sameNotes, type Idea, type IdeaFamily, type OpenVariations, type Scope } from './types';

export interface Context {
  song: Song;
  lane: Lane;
  scope: Scope;
  lens: Lens;
  /** The pattern's length in steps. */
  total: number;
  open: OpenVariations;
}

export function contextFor(song: Song, lane: Lane, scope: Scope, lens: Lens, open: OpenVariations): Context {
  return { song, lane, scope, lens, total: patternTicks(currentPattern(lane)) / TICKS_PER_STEP, open };
}

/** How many variations can be opened per idea, and how many each press adds. */
export const MAX_VARIATIONS = 9;
export const VARIATIONS_PER_PRESS = 3;

export function idea(ctx: Context, fields: Omit<Idea, 'current' | 'more' | 'lane'> & { lane: Lane; more?: number }): Idea {
  return { ...fields, more: fields.more ?? 0, current: sameNotes(currentPattern(fields.lane).notes, currentPattern(ctx.lane).notes) };
}

/** Where an idea comes from, as optional fields. */
export function origin({ from, heard }: { from?: string; heard?: string }): { from?: string; heard?: string } {
  return { ...(from ? { from } : {}), ...(heard ? { heard } : {}) };
}

/** A rhythm as an idea, followed by the variations opened so far. */
export function rhythmIdeas(
  ctx: Context,
  base: { id: string; name: string; hint: string; hits: Hit[]; phrase: number; from?: string; heard?: string; against?: Idea['against'] },
  apply: (hits: Hit[]) => Lane,
): Idea[] {
  const extra = { ...origin(base), ...(base.against ? { against: base.against } : {}) };
  // Vary the second bar of a one-bar rhythm where there's room, so the first still says what it is.
  const phrase = Math.min(ctx.total, Math.max(base.phrase, ctx.scope.end - ctx.scope.start >= 2 * STEPS_PER_BAR * TICKS_PER_STEP ? 2 * STEPS_PER_BAR : base.phrase));
  const inPhrase = tile(base.hits, base.phrase, phrase);
  const varied = variations(inPhrase, phrase).slice(0, MAX_VARIATIONS);
  const first = apply(tile(base.hits, base.phrase, ctx.total));
  const result = [idea(ctx, { id: base.id, name: base.name, hint: base.hint, lane: first, more: varied.length, ...extra })];
  varied.slice(0, ctx.open[base.id] ?? 0).forEach((v, i) => {
    const lane = apply(tile(v.hits, phrase, ctx.total));
    if (sameNotes(currentPattern(lane).notes, currentPattern(first).notes)) return; // outside the selection
    result.push(idea(ctx, { id: `${base.id}~${i + 1}`, name: `${base.name} ${i + 2}`, hint: `${base.name}, ${v.hint}.`, lane, variation: true, ...extra }));
  });
  return result;
}

/** Named rhythms from the lens, grouped under their own headings in the order they come. */
export function lensFamilies(ctx: Context, rhythms: NamedRhythm[], prefix: string, apply: (hits: Hit[], rhythm: NamedRhythm) => Lane): IdeaFamily[] {
  const families = new Map<string, Idea[]>();
  for (const r of rhythms) {
    const { hits, phrase } = hitsOf(r.bars);
    const ideas = rhythmIdeas(ctx, { id: `${prefix}:${r.id}`, name: r.name, hint: r.hint, hits, phrase, ...origin(r) }, (h) => apply(h, r));
    families.set(r.family, [...(families.get(r.family) ?? []), ...ideas]);
  }
  return [...families].map(([name, ideas]) => ({ id: `${prefix}:${name}`, name, ideas }));
}

/** The onset steps of a lane's pattern, repeated over `total` steps; for drums, optionally some rows. */
export function onsetSteps(lane: Lane, total: number, rowIds?: string[]): number[] {
  const pattern = currentPattern(lane);
  const length = patternTicks(pattern) / TICKS_PER_STEP;
  const rows = rowIds && new Set(DRUM_ROWS.filter((r) => rowIds.includes(r.id)).map((r) => r.pitch));
  const own = [...new Set(pattern.notes.filter((n) => !rows || rows.has(n.pitch)).map((n) => Math.floor(n.start / TICKS_PER_STEP)).filter((s) => s < length))];
  const result: number[] = [];
  for (let offset = 0; offset < total; offset += length) for (const s of own) if (offset + s < total) result.push(offset + s);
  return result.sort((a, b) => a - b);
}

/** The lanes an idea can be built against: audible, and playing something. */
export function otherLanes(ctx: Context): Lane[] {
  return ctx.song.lanes.filter((l) => l.id !== ctx.lane.id && !l.muted && onsetSteps(l, ctx.total).length > 0);
}

/** An idea built against another lane (R10): named after it, and showing its hits. */
export function againstIdeas(
  ctx: Context,
  other: Lane,
  how: { id: string; name: string; hint: string; mode: AgainstMode; rows?: string[]; maxLength: number },
  apply: (hits: Hit[]) => Lane,
): Idea[] {
  const theirs = onsetSteps(other, ctx.total, how.rows);
  const onsets = against(theirs, ctx.total, how.mode);
  if (onsets.length === 0) return [];
  const stops = how.mode === 'double' ? [] : theirs;
  const hits = withLengths(onsets, ctx.total, how.maxLength, stops);
  const reference: { laneId: string; onsets: Tick[] } = { laneId: other.id, onsets: theirs.map((s) => s * TICKS_PER_STEP) };
  return rhythmIdeas(ctx, { id: `${how.id}:${other.id}`, name: how.name, hint: how.hint, hits, phrase: ctx.total, against: reference }, apply);
}

/** Families without empty ones, and without two options that sound the same. */
export function tidy(families: IdeaFamily[]): IdeaFamily[] {
  return families
    .map((f) => ({
      ...f,
      ideas: f.ideas.filter((x, i) => x.unavailable || !f.ideas.slice(0, i).some((y) => !y.unavailable && sameNotes(currentPattern(x.lane).notes, currentPattern(y.lane).notes))),
    }))
    .filter((f) => f.ideas.length > 0);
}
