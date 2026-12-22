/**
 * Long patterns (6): while playing, keep the playhead in view in the scrolling lanes area. When it
 * leaves the visible range it is brought to about a quarter from the left. Scrolling by hand (wheel,
 * touch, or dragging the scrollbar) stops the following until the next Play. It only runs while the
 * playhead is shown (grid.ts `usePlayhead`: hidden when the sounding scene isn't the edited one).
 */

import { useEffect, type RefObject } from 'react';
import { playPosition, transportStore } from '../audio/transport';
import { songCycleTicks } from '../engine/model/types';
import { getAppStore } from '../state/store';
import { HEADER_WIDTH } from './grid';

/** Width of the editor gutter (--gutter in styles.css). */
const GUTTER = 92;
const FOLLOW_AT = 0.25;

export function useFollowPlayhead(ref: RefObject<HTMLDivElement | null>, long: boolean): void {
  useEffect(() => {
    const box = ref.current;
    if (!box || !long) return;
    let manual = false;
    let frame = 0;
    const stopFollowing = () => {
      manual = true;
    };
    const onPointerDown = (e: PointerEvent) => {
      // Only the scrollbar itself (the container, not what is inside it) counts as scrolling by hand.
      if (e.target === box) stopFollowing();
    };
    box.addEventListener('wheel', stopFollowing, { passive: true });
    box.addEventListener('touchmove', stopFollowing, { passive: true });
    box.addEventListener('pointerdown', onPointerDown);

    const step = () => {
      const transport = transportStore.getState();
      const song = getAppStore().getState().song;
      const shown = transport.playing && !(transport.soundingSceneId !== null && transport.soundingSceneId !== song.currentSceneId);
      const at = shown ? playPosition() : null;
      if (at !== null && !manual) {
        const cycle = songCycleTicks(song);
        const lanesWidth = (box.firstElementChild as HTMLElement | null)?.scrollWidth ?? 0;
        const x = HEADER_WIDTH + GUTTER + ((at % cycle) / cycle) * (lanesWidth - HEADER_WIDTH - GUTTER);
        const visibleStart = box.scrollLeft + HEADER_WIDTH; // the sticky headers cover the left
        const visibleEnd = box.scrollLeft + box.clientWidth;
        if (x < visibleStart || x > visibleEnd) {
          box.scrollLeft = x - HEADER_WIDTH - FOLLOW_AT * (box.clientWidth - HEADER_WIDTH);
        }
      }
      frame = requestAnimationFrame(step);
    };
    // A new Play starts following again.
    let wasPlaying = transportStore.getState().playing;
    const unsubscribe = transportStore.subscribe((s) => {
      if (s.playing && !wasPlaying) manual = false;
      wasPlaying = s.playing;
    });
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      box.removeEventListener('wheel', stopFollowing);
      box.removeEventListener('touchmove', stopFollowing);
      box.removeEventListener('pointerdown', onPointerDown);
    };
  }, [ref, long]);
}
