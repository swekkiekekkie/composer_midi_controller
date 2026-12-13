/**
 * The Ideas engine: what the Ideas panel offers for a selection (the redesign, R2, R3).
 *
 * Every idea is a whole new version of the lane, worked out from the song as it is now, so nothing
 * stale comes back, and nothing outside the selection changes. The same song and selection always
 * give the same list.
 */

import { laneClashes, moveToChordTones } from '../analysis/clashes';
import { getLens } from '../lenses/lenses';
import type { Id, Song } from '../model/types';
import { bassIdeas } from './bass';
import { contextFor, idea, tidy, type Context } from './build';
import { chordIdeas } from './chords';
import { drumIdeas } from './drums';
import { leadIdeas } from './lead';
import type { IdeaFamily, OpenVariations, Scope } from './types';

export function ideasFor(song: Song, laneId: Id, scope: Scope, open: OpenVariations = {}): IdeaFamily[] {
  const lane = song.lanes.find((l) => l.id === laneId);
  if (!lane || scope.end <= scope.start) return [];
  const ctx = contextFor(song, lane, scope, getLens(song.lensId), open);
  switch (lane.function) {
    case 'drums':
      return tidy(drumIdeas(ctx));
    case 'chords':
      return tidy(chordIdeas(ctx));
    case 'bass':
      return tidy([...fixes(ctx), ...bassIdeas(ctx)]);
    case 'lead':
      return tidy([...fixes(ctx), ...leadIdeas(ctx)]);
  }
}

/** Notes that clash with the chords, moved to fit them (FR-A5). First in the list when there are any. */
function fixes(ctx: Context): IdeaFamily[] {
  const clashes = laneClashes(ctx.song, ctx.lane, ctx.scope);
  if (clashes.length === 0) return [];
  const count = clashes.length === 1 ? 'the note that clashes' : `the ${clashes.length} notes that clash`;
  return [
    {
      id: 'fix',
      name: 'Fix the clash',
      ideas: [idea(ctx, { id: 'fix:nearest', name: 'To the nearest chord tone', hint: `Moves ${count} to the closest note of the chord and leaves the rest.`, lane: moveToChordTones(ctx.lane, clashes) })],
    },
  ];
}
