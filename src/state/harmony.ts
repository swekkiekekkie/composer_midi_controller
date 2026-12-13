/**
 * The song's effective harmony (engine/analysis/harmony.ts), computed once per song version
 * and shared by every component that shows it: the chord strips, the action bar and the note
 * colours.
 */

import { analyseHarmony, type HarmonySpan } from '../engine/analysis/harmony';
import type { Song } from '../engine/model/types';
import { useApp } from './store';

const cache = new WeakMap<Song, HarmonySpan[]>();

export function harmonyOf(song: Song): HarmonySpan[] {
  let spans = cache.get(song);
  if (!spans) {
    spans = analyseHarmony(song);
    cache.set(song, spans);
  }
  return spans;
}

export function useHarmony(): HarmonySpan[] {
  return harmonyOf(useApp((s) => s.song));
}
