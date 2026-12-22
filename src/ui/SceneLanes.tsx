/**
 * Which lanes a scene plays, as a small fixed-size column of cells, one per lane, top to bottom in the lane order:
 * lit when the lane is heard in the scene, faint when it is muted there (a rest). On song blocks and on the scene
 * library's cards it is vertical and keeps its size whatever the width of the block (D81); on the scene bar's
 * chips CSS lays the same cells out as a short row.
 */

import { cellOf } from '../engine/model/scenes';
import type { Scene, Song } from '../engine/model/types';

export function SceneLanes({ song, scene }: { song: Pick<Song, 'lanes'>; scene: Scene }) {
  return (
    <span className="scene-lanes" aria-hidden="true">
      {song.lanes.map((lane) => {
        const cell = cellOf(scene, lane);
        const pattern = lane.patterns.find((p) => p.id === cell.patternId)?.name;
        return <i key={lane.id} data-for-lane={lane.name} data-muted={cell.muted} data-pattern={pattern} title={`${lane.name}: ${cell.muted ? 'muted' : `pattern ${pattern}`}`} />;
      })}
    </span>
  );
}
