import { sceneCycleTicks, songTicks } from '../engine/model/arrangement';
import { TICKS_PER_BAR, TICKS_PER_QUARTER } from '../engine/model/time';
import type { Song } from '../engine/model/types';

/** "3:42 · 96 bars" for the song at its tempo. */
export function songLength(song: Song): string {
  const ticks = songTicks(song);
  const seconds = Math.round((ticks / TICKS_PER_QUARTER) * (60 / song.tempo));
  const bars = ticks / TICKS_PER_BAR;
  return `${bars} bar${bars === 1 ? '' : 's'} · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** One pass of a scene, in bars (its longest audible pattern). */
export function sceneBars(song: Song, sceneId: string): number {
  return sceneCycleTicks(song, sceneId) / TICKS_PER_BAR;
}
