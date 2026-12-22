/** File names for exports: one rule for every format, so the MIDI, audio and project files of a song sort together. */

import type { Song } from '../model/types';
import type { ExportScope } from './arrangement';

/** Only letters, digits, spaces, dashes and underscores survive in a name. */
export function clean(s: string): string {
  return s.replace(/[^\p{L}\p{N} _-]+/gu, '').trim();
}

/**
 * "Groove.mp3" for the whole song, "Groove - Drop.mp3" for a scene, "Groove - Drop - Bass.mp3" for a
 * lane of it. An empty song name reads "Untitled"; empty scene or lane names are left out.
 */
export function exportFileName(song: Song, scope: ExportScope, ext: string): string {
  const parts = [clean(song.name) || 'Untitled'];
  if (scope.kind !== 'song') parts.push(clean(song.scenes.find((s) => s.id === scope.sceneId)?.name ?? ''));
  if (scope.kind === 'lane') parts.push(clean(song.lanes.find((l) => l.id === scope.laneId)?.name ?? ''));
  return `${parts.filter(Boolean).join(' - ')}.${ext.replace(/^\./, '')}`;
}
