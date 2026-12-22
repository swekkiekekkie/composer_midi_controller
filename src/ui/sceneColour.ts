/**
 * A scene's colour, from where it stands in the song's list of scenes (D77). One helper and eight CSS
 * variables (--scene-0 to --scene-7 in styles.css) hold all of it, so taking scene colours out again
 * means deleting this file and its uses. Reordering or deleting scenes shifts later colours; there
 * is no picker.
 */

import type { Id, Song } from '../engine/model/types';

export const SCENE_COLOURS = 8;

export function sceneColour(song: Pick<Song, 'scenes'>, sceneId: Id): string {
  const at = Math.max(0, song.scenes.findIndex((s) => s.id === sceneId));
  return `var(--scene-${at % SCENE_COLOURS})`;
}
