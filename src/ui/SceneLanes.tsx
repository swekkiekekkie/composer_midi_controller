/** A scene's lanes as tiny bars, one per lane, lit when the lane is heard in the scene. On the scene chip and on song blocks. */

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
