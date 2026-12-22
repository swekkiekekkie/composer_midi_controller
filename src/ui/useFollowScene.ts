/**
 * Follow (D77): while the song plays, the edited scene goes along with the block that sounds, so the lanes
 * show what you hear. It lives at the app level, not on the Song screen: it matters most on the Lanes screen.
 * Selection and an open Ideas panel are dropped, as for any scene change.
 */

import { useEffect } from 'react';
import { useTransport } from '../audio/transport';
import { selectScene } from '../engine/model/scenes';
import { getAppStore } from '../state/store';

export function useFollowScene(): void {
  const playing = useTransport((s) => s.playing);
  const sectionId = useTransport((s) => s.sectionId);
  const follow = useTransport((s) => s.follow);
  useEffect(() => {
    if (!follow || !playing || !sectionId) return;
    const live = getAppStore().getState().song;
    const scene = live.arrangement.find((s) => s.id === sectionId)?.sceneId;
    if (scene && scene !== live.currentSceneId) getAppStore().getState().changeScenes((s) => selectScene(s, scene));
  }, [follow, playing, sectionId]);
}
