/**
 * Notes that clash with the chord under them, and moving them to fit (FR-A5, S8, S9). Nothing is
 * moved by itself: the Ideas panel offers it, and after you change a chord the app says which
 * lanes now clash.
 */

import { updateNotes } from '../model/notes';
import { joinRanges, rangeAt, type Range } from '../model/ranges';
import { currentPattern, isSilent, patternTicks, songCycleTicks, type Id, type Lane, type Song } from '../model/types';
import { chordPitchClasses, type Chord } from '../theory/chord';
import { mod12, type Midi } from '../theory/pitch';
import { pitchFit, spanAt } from './fit';
import { analyseHarmony } from './harmony';

export interface Clash {
  noteId: Id;
  /** The chord it clashes with: the first one, when a short pattern plays under several. */
  chord: Chord;
}

/** The clashing notes of a lane, of those starting in `ranges` of its pattern. */
export function laneClashes(song: Song, lane: Lane, scope: { ranges: Range[]; noteIds?: Id[] }): Clash[] {
  if (lane.function !== 'bass' && lane.function !== 'lead') return [];
  const spans = analyseHarmony(song);
  const cycle = songCycleTicks(song);
  const length = patternTicks(currentPattern(lane));
  return currentPattern(lane).notes.flatMap((n): Clash[] => {
    if (!rangeAt(scope.ranges, n.start) || n.start >= length) return [];
    if (scope.noteIds && !scope.noteIds.includes(n.id)) return [];
    for (let at = n.start; at < cycle; at += length) {
      const span = spanAt(spans, at);
      const chord = span?.base ?? span?.readings[0]?.chord;
      if (chord && pitchFit(n.pitch, chord) === 'clash') return [{ noteId: n.id, chord }];
    }
    return [];
  });
}

/** The chord tone nearest a pitch; on a tie, the one below, so lines don't creep upward. */
export function nearestChordTone(pitch: Midi, chord: Chord): Midi {
  const tones = chordPitchClasses(chord);
  for (let distance = 0; distance <= 6; distance++) {
    if (tones.has(mod12(pitch - distance))) return pitch - distance;
    if (tones.has(mod12(pitch + distance))) return pitch + distance;
  }
  return pitch;
}

export function moveToChordTones(lane: Lane, clashes: Clash[]): Lane {
  const chords = new Map(clashes.map((c) => [c.noteId, c.chord]));
  return updateNotes(lane, (n) => ({ ...n, pitch: nearestChordTone(n.pitch, chords.get(n.id)!) }), chords.keys());
}

export interface LaneClashes {
  laneId: Id;
  name: string;
  count: number;
  /** The stretches you changed, in the lane's own pattern. */
  ranges: Range[];
}

/** Which other lanes clash while `changed` (in the cycle) plays. For the offer after a chord change. */
export function clashesAfterChange(song: Song, changed: Range[], except: Id): LaneClashes[] {
  return song.lanes.flatMap((lane): LaneClashes[] => {
    if (lane.id === except || isSilent(lane)) return [];
    const length = patternTicks(currentPattern(lane));
    // A shorter pattern repeats, so a stretch may run over its end and start again.
    const ranges = joinRanges(
      changed.flatMap(({ start, end }) => {
        if (end - start >= length) return [{ start: 0, end: length }];
        const from = start % length;
        const to = from + (end - start);
        return [{ start: from, end: Math.min(length, to) }, { start: 0, end: Math.max(0, to - length) }];
      }),
    );
    const count = laneClashes(song, lane, { ranges }).length;
    return count ? [{ laneId: lane.id, name: lane.name, count, ranges }] : [];
  });
}
