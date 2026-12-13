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
import { TICKS_PER_BEAT } from '../model/time';
import { scaleAt } from '../moves/melody';
import { pitchFit, spanAt } from './fit';
import { guessKey } from './roles';
import { analyseHarmony } from './harmony';

export interface Clash {
  noteId: Id;
  /** The chord it clashes with: the first one, when a short pattern plays under several. */
  chord: Chord;
  /** It's short and steps into the next note, so it may well be meant like this. */
  passing: boolean;
}

/**
 * The clashing notes of a lane, of those starting in `ranges` of its pattern. A short note of the
 * scale on its way to the next one isn't a clash, whatever the chord.
 */
export function laneClashes(song: Song, lane: Lane, scope: { ranges: Range[]; noteIds?: Id[] }): Clash[] {
  if (lane.function !== 'bass' && lane.function !== 'lead') return [];
  const spans = analyseHarmony(song);
  const cycle = songCycleTicks(song);
  const length = patternTicks(currentPattern(lane));
  const notes = [...currentPattern(lane).notes].sort((a, b) => a.start - b.start);
  const key = song.key ?? guessKey(spans.flatMap((s) => (s.base ?? s.readings[0] ? [{ chord: (s.base ?? s.readings[0]?.chord)!, ticks: s.end - s.start }] : [])));
  return notes.flatMap((n): Clash[] => {
    if (!rangeAt(scope.ranges, n.start) || n.start >= length) return [];
    if (scope.noteIds && !scope.noteIds.includes(n.id)) return [];
    for (let at = n.start; at < cycle; at += length) {
      const span = spanAt(spans, at);
      const chord = span?.base ?? span?.readings[0]?.chord;
      if (!chord || pitchFit(n.pitch, chord) !== 'clash') continue;
      const next = notes.find((m) => m.start > n.start);
      const step = next && next.start - n.start <= TICKS_PER_BEAT / 2 ? Math.abs(next.pitch - n.pitch) : 0;
      const passing = n.duration <= TICKS_PER_BEAT / 2 && (step === 1 || step === 2);
      if (passing && scaleAt(chord, key).has(mod12(n.pitch))) continue;
      return [{ noteId: n.id, chord, passing }];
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
