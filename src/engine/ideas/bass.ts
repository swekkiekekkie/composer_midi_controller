/**
 * Ideas for a bass lane. Lines from the lens name a chord tone per hit and follow the chords.
 * Rhythms built against another lane, or spread evenly, keep the notes that are there, and play
 * roots where there are none (P2).
 */

import { spread, type Hit } from '../generators/rhythm';
import { spanAt } from '../analysis/fit';
import { NORMAL_VELOCITY, velocityOf } from '../lenses/drums';
import { TICKS_PER_BEAT, TICKS_PER_STEP, type Tick } from '../model/time';
import { updateNotes } from '../model/notes';
import { clipRanges } from '../model/ranges';
import type { Lane } from '../model/types';
import { chordPitchClasses, type Chord } from '../theory/chord';
import { mod12 } from '../theory/pitch';
import { againstIdeas, idea, lensFamilies, otherLanes, rhythmIdeas, type Context } from './build';
import { bassClass, bassNear, bassPitch, bassTonePitch, chordOf, chordRuns, harmonyWithout, placeholderChord } from './pitches';
import { comingSpan, hitsInScope, notesInScope, replaceInScope, touchesScope, type NewNote } from './scope';
import type { Idea, IdeaFamily } from './types';

const MAX_LENGTH = 4;

export function bassIdeas(ctx: Context): IdeaFamily[] {
  const spans = harmonyWithout(ctx.song, ctx.lane.id);
  const chordAt = (tick: Tick): Chord => chordOf(spanAt(spans, tick)) ?? placeholderChord(ctx.song);
  // An early hit plays the chord that's coming (`r` and `o` in a step string).
  const chordFor = (hit: Hit): Chord => {
    const tick = hit.step * TICKS_PER_STEP;
    return (hit.early && chordOf(comingSpan(spans, tick, ctx.total * TICKS_PER_STEP))) || chordAt(tick);
  };
  const own = notesInScope(ctx.lane, ctx.scope);
  const harmonyChanges = chordRuns(ctx.song, ctx.lane.id);

  /** A held note, moving to the new root where a chord arrives that it doesn't belong to. */
  const held = (note: NewNote): NewNote[] => {
    const end = note.start + note.duration;
    const change = harmonyChanges.find((r) => r.start > note.start && r.start < end && !chordPitchClasses(r.chord).has(mod12(note.pitch)));
    // Just before a change it may already be the next chord's note, or a short overlap nobody minds.
    if (!change || end - change.start < TICKS_PER_BEAT) return [note];
    return [{ ...note, duration: change.start - note.start }, ...held({ ...note, start: change.start, duration: end - change.start, pitch: bassPitch(bassClass(change.chord)) })];
  };
  const line = (all: Hit[]): Lane =>
    replaceInScope(
      ctx.lane,
      ctx.scope,
      hitsInScope(all, ctx.scope).flatMap((hit): NewNote[] => {
        const start = hit.step * TICKS_PER_STEP;
        return held({ start, pitch: bassTonePitch(chordFor(hit), hit.tone ?? 'root'), duration: hit.length * TICKS_PER_STEP, velocity: velocityOf(hit, NORMAL_VELOCITY) });
      }),
      true,
    );
  const rhythmOnly = (all: Hit[]): Lane =>
    replaceInScope(
      ctx.lane,
      ctx.scope,
      hitsInScope(all, ctx.scope).map((hit): NewNote => {
        const start = hit.step * TICKS_PER_STEP;
        const note = own.filter((n) => n.start <= start).at(-1) ?? own[0];
        return { start, pitch: note?.pitch ?? bassPitch(bassClass(chordAt(start))), duration: hit.length * TICKS_PER_STEP, velocity: velocityOf(hit, NORMAL_VELOCITY) };
      }),
      true,
    );

  const runs = harmonyChanges.filter((r) => touchesScope(ctx.scope, r.start, r.end));
  const simple: Idea[] = [];
  simple.push(
    idea(ctx, {
      id: 'roots:held',
      name: 'Held roots',
      hint: 'One long note per chord, on its root.',
      lane: replaceInScope(
        ctx.lane,
        ctx.scope,
        runs.flatMap((r) =>
          clipRanges(ctx.scope.ranges, r.start, r.end).map(({ start, end }) => ({ start, duration: end - start, pitch: bassPitch(bassClass(r.chord)), velocity: NORMAL_VELOCITY })),
        ),
        true,
      ),
      ...(runs.length === 0 ? { unavailable: 'There are no chords to follow yet.' } : {}),
    }),
  );
  if (own.length > 0 && runs.length > 0)
    simple.push(
      idea(ctx, {
        id: 'roots:move',
        name: 'Your rhythm, on the roots',
        hint: 'Keeps your rhythm and moves each note to the root of the chord under it.',
        lane: updateNotes(ctx.lane, (n) => ({ ...n, pitch: bassNear(bassClass(chordAt(n.start)), n.pitch) }), own.map((n) => n.id)),
      }),
    );

  const others: Idea[] = [];
  for (const other of otherLanes(ctx)) {
    if (other.function === 'drums') {
      others.push(
        ...againstIdeas(ctx, other, { id: 'double', name: `With the kick of ${other.name}`, hint: 'A note on every kick, so the two hit as one.', mode: 'double', rows: ['kick'], maxLength: 2 }, rhythmOnly),
        ...againstIdeas(ctx, other, { id: 'fill', name: `Between the kicks of ${other.name}`, hint: 'A note in each gap the kick leaves, so they never cover each other.', mode: 'fill', rows: ['kick'], maxLength: 2 }, rhythmOnly),
      );
    } else {
      others.push(
        ...againstIdeas(ctx, other, { id: 'fill', name: `Fill the gaps of ${other.name}`, hint: `A note wherever ${other.name} leaves room, stopping before it comes back.`, mode: 'fill', maxLength: MAX_LENGTH }, rhythmOnly),
        ...againstIdeas(ctx, other, { id: 'double', name: `Together with ${other.name}`, hint: `Plays exactly with ${other.name}.`, mode: 'double', maxLength: MAX_LENGTH }, rhythmOnly),
      );
    }
  }

  const spreads = [[3, 8], [5, 8], [5, 16], [7, 16]].flatMap(([hits, over]) =>
    rhythmIdeas(
      ctx,
      { id: `spread:${hits}-${over}`, name: `${hits} over ${over}`, hint: `${hits} notes spread as evenly as possible over ${over} steps, round and round.`, hits: spread(hits!, over!, ctx.total, MAX_LENGTH), phrase: ctx.total },
      rhythmOnly,
    ),
  );

  return [
    { id: 'roots', name: 'On the roots', ideas: simple },
    ...lensFamilies(ctx, ctx.lens.bass, 'bass', line),
    { id: 'others', name: 'With the other lanes', ideas: others },
    { id: 'spread', name: 'Spread evenly', ideas: spreads },
  ];
}
