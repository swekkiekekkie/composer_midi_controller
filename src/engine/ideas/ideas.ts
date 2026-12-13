/**
 * The Ideas engine: what the Ideas panel offers for a selection (the redesign, R2, R3).
 *
 * Every idea is a whole new version of the lane, worked out from the song as it is now, so nothing
 * stale comes back, and nothing outside the selection changes. The same song and selection always
 * give the same list. `keep` is the idea you have selected: it stays in the list when the selection
 * changes, also where it changes nothing.
 */

import { laneClashes, moveToChordTones } from '../analysis/clashes';
import { getLens } from '../lenses/lenses';
import { coversRange } from '../model/ranges';
import { currentPattern, patternTicks, type Id, type Lane, type Song } from '../model/types';
import { bassIdeas } from './bass';
import { contextFor, idea, tidy, type Context } from './build';
import { chordIdeas } from './chords';
import { drumIdeas } from './drums';
import { bassMoves, drumMoves, melodyMoves } from './laneMoves';
import { leadIdeas } from './lead';
import type { Idea, IdeaFamily, OpenVariations, Scope } from './types';

export function ideasFor(song: Song, laneId: Id, scope: Scope, open: OpenVariations = {}, keep?: string): IdeaFamily[] {
  const lane = song.lanes.find((l) => l.id === laneId);
  if (!lane || scope.ranges.length === 0) return [];
  const ctx = contextFor(song, lane, scope, getLens(song.lensId), open, keep);
  switch (lane.function) {
    case 'drums':
      return tidy([...inSection('New', drumIdeas(ctx)), ...inSection(CHANGE, drumMoves(ctx))], keep);
    case 'chords':
      return tidy(chordIdeas(ctx), keep);
    case 'bass':
      return tidy([...inSection('New', bassIdeas(ctx)), ...inSection(CHANGE, withFixes(ctx, bassMoves(ctx)))], keep);
    case 'lead':
      return tidy([...inSection('New', leadIdeas(ctx)), ...inSection(CHANGE, withFixes(ctx, melodyMoves(ctx)))], keep);
  }
}

/** The half of the panel about the notes that are there. The other half is called "New". */
const CHANGE = 'Change what’s there';
const inSection = (section: string, families: IdeaFamily[]) => families.map((f) => ({ ...f, section }));

/** The half of the panel to open with: what you're most likely to be looking for. */
export function firstSection(lane: Lane, scope: Scope, families: IdeaFamily[]): string | undefined {
  const sections = [...new Set(families.map((f) => f.section))];
  const prefer = (name: string) => (sections.includes(name) ? name : sections[0]);
  if (families.some((f) => f.id === 'fix')) return CHANGE;
  if (lane.function === 'lead') return prefer(CHANGE);
  if (lane.function !== 'chords') return prefer('New');
  // Chords you selected: the chords. The whole lane, or stabs you selected: the rhythm, once there are chords.
  const whole = coversRange(scope.ranges, { start: 0, end: patternTicks(currentPattern(lane)) });
  const empty = currentPattern(lane).notes.length === 0 || families.some((f) => f.id === 'way' && f.name.startsWith('Fill'));
  return prefer(empty || (!scope.noteIds && !whole) ? 'Chords' : 'Rhythm');
}

/**
 * The same idea for another selection. Where it can't do anything there, it's still that idea, with
 * the lane as it is.
 */
export function ideaElsewhere(song: Song, lane: Lane, scope: Scope, open: OpenVariations, wanted: Idea): Idea {
  const found = ideasFor(song, lane.id, scope, open, wanted.id).flatMap((f) => f.ideas).find((i) => i.id === wanted.id);
  if (found && !found.unavailable) return found;
  return { ...(found ?? wanted), lane, current: true, more: 0, unavailable: found?.unavailable ?? 'This one can’t be used on what you’ve selected.' };
}

/**
 * Notes that clash with the chords, moved to fit them (FR-A5). First in the list, unless they're all
 * short and on their way to another note: then it's probably how you want it.
 */
function withFixes(ctx: Context, moves: IdeaFamily[]): IdeaFamily[] {
  const clashes = laneClashes(ctx.song, ctx.lane, ctx.scope);
  if (clashes.length === 0) return moves;
  const count = clashes.length === 1 ? 'the note that clashes' : `the ${clashes.length} notes that clash`;
  const fix: IdeaFamily = {
    id: 'fix',
    name: 'Fix the clash',
    ideas: [idea(ctx, { id: 'fix:nearest', name: 'To the nearest chord tone', hint: `Moves ${count} to the closest note of the chord and leaves the rest.`, lane: moveToChordTones(ctx.lane, clashes) })],
  };
  return clashes.every((c) => c.passing) ? [...moves, fix] : [fix, ...moves];
}
