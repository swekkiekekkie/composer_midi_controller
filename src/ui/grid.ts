/**
 * Shared geometry for every time-based editor (piano roll, chord strip, drum grid, thin lane
 * strips), so they all line up column for column.
 *
 * Editors fill the width of their lane body. `useWidth` measures it; the conversion helpers
 * turn ticks into pixels and back.
 */

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { playPosition, useTransport } from '../audio/transport';
import { TICKS_PER_STEP, type Tick } from '../engine/model/time';
import { songCycleTicks } from '../engine/model/types';
import { useApp } from '../state/store';

/** Width of the lane header column, in pixels. LanesView uses it for its grid. */
export const HEADER_WIDTH = 200;

/** Width of a measured element, kept up to date. */
export function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export function tickToX(tick: Tick, width: number, loopLength: Tick): number {
  return (tick / loopLength) * width;
}

export function xToTick(x: number, width: number, loopLength: Tick): Tick {
  return (x / Math.max(1, width)) * loopLength;
}

/** The step (16th) under an x position, clamped to the loop. */
export function xToStep(x: number, width: number, loopLength: Tick): number {
  const steps = loopLength / TICKS_PER_STEP;
  return Math.min(steps - 1, Math.max(0, Math.floor((x / Math.max(1, width)) * steps)));
}

/**
 * The length every editor spans: the longest pattern in the song, so lanes line up column for
 * column. A lane with a shorter pattern shows its repeats faintly in the extra bars.
 */
export function useCycle(): Tick {
  return useApp((s) => songCycleTicks(s.song));
}

/** Pattern repeats that fall inside the cycle: offsets 0, length, 2 × length, … */
export function repeatOffsets(patternLength: Tick, cycle: Tick): Tick[] {
  const offsets: Tick[] = [];
  for (let at = 0; at < cycle; at += patternLength) offsets.push(at);
  return offsets;
}

/** The playhead position in ticks within the displayed cycle, updated every frame while playing. */
export function usePlayhead(): Tick | null {
  const playing = useTransport((s) => s.playing);
  // The playhead counts from the sounding scene: hide it in the editors of another scene (song mode, D77).
  const elsewhere = useTransport((s) => s.soundingSceneId !== null);
  const sounding = useTransport((s) => s.soundingSceneId);
  const edited = useApp((s) => s.song.currentSceneId);
  const cycle = useCycle();
  const [tick, setTick] = useState<Tick | null>(null);
  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function update() {
      const at = playPosition();
      setTick(at === null ? null : at % cycle);
      frame = requestAnimationFrame(update);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, cycle]);
  return playing && !(elsewhere && sounding !== edited) ? tick : null;
}
