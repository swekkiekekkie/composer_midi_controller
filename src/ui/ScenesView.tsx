/**
 * The Scenes view (07, FR-P2): which pattern each lane plays, scene by scene. Click a scene's name to
 * hear it; while it plays, it comes in at the end of the loop. Click a pattern to use it in that
 * scene, and the lit one to let the lane rest. Double-click a pattern to open it in the Lanes view.
 */

import { useTransport } from '../audio/transport';
import { cellOf, copyScene, removeScene, selectScene, setCell } from '../engine/model/scenes';
import type { Id, Lane, Scene } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { EditableName } from './EditableName';
import { MoreMenu } from './MoreMenu';
import { PatternPicker } from './PatternPicker';

/** The pattern the lane plays in the scene, or null when it is muted there (the old rest). */
const sceneCell = (scene: Scene, lane: Lane): Id | null => {
  const cell = cellOf(scene, lane);
  return cell.muted ? null : cell.patternId;
};

export function ScenesView() {
  const song = useApp((s) => s.song);
  const playing = useTransport((s) => s.playing);
  const leaving = useTransport((s) => s.leaving);
  const waiting = useTransport((s) => s.waiting);
  const actions = getAppStore().getState();

  const openPattern = (sceneId: Id, laneId: Id, patternId: Id) => {
    actions.changeScenes((s) => setCell(selectScene(s, sceneId), sceneId, laneId, { patternId, muted: false }));
    actions.setView('lanes');
    actions.focusLane(laneId);
  };

  if (song.lanes.length === 0) return <p className="scenes-empty">Scenes say which patterns play together. Add a lane in the Lanes view first.</p>;
  return (
    <div className="scenes-view">
      <table className="scene-grid">
        <thead>
          <tr>
            <th />
            {song.lanes.map((l) => (
              <th key={l.id} scope="col" className={l.muted ? 'muted' : ''}>
                {l.name}
                {l.muted && ' (muted)'}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {song.scenes.map((scene) => {
            const current = scene.id === song.currentSceneId;
            const state = !playing ? '' : leaving === null ? (current ? 'playing' : '') : current ? 'next' : scene.id === leaving ? 'playing' : '';
            return (
              <tr key={scene.id} className={current ? 'current' : ''} data-scene={scene.name}>
                <th scope="row">
                  <div className="scene-head">
                    <EditableName
                      name={scene.name}
                      label="Scene name"
                      className="scene-name"
                      onClick={() => actions.changeScenes((s) => selectScene(s, scene.id))}
                      onRename={(name) => actions.changeScenes((s) => ({ ...s, scenes: s.scenes.map((x) => (x.id === scene.id ? { ...x, name: name.trim().slice(0, 24) } : x)) }))}
                    />
                    <span className={`scene-state ${state}`}>{state}</span>
                    <MoreMenu label={`More for ${scene.name}`} title="Copy, remove">
                      {(close) => (
                        <>
                          <button
                            className="menu-item"
                            onClick={() => {
                              actions.changeScenes((s) => copyScene(s, scene.id));
                              close();
                            }}
                          >
                            Copy scene
                          </button>
                          <button
                            className="menu-item danger"
                            disabled={song.scenes.length === 1}
                            onClick={() => {
                              if (window.confirm(`Remove ${scene.name}? Its patterns stay.`)) actions.changeScenes((s) => removeScene(s, scene.id));
                              close();
                            }}
                          >
                            Remove scene
                          </button>
                        </>
                      )}
                    </MoreMenu>
                  </div>
                </th>
                {song.lanes.map((lane) => (
                  <td key={lane.id} className={lane.muted ? 'muted' : ''}>
                    <PatternPicker
                      lane={lane}
                      playing={sceneCell(scene, lane)}
                      waiting={current && waiting.includes(lane.id)}
                      label={`${lane.name} in ${scene.name}`}
                      rest
                      onPick={(id) => actions.changeScenes((s) => setCell(s, scene.id, lane.id, id === null ? { muted: true } : { patternId: id, muted: false }))}
                      onOpen={(id) => openPattern(scene.id, lane.id, id)}
                    />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <button className="add-scene" title="A copy of the current scene, to change from there" onClick={() => actions.changeScenes((s) => copyScene(s, s.currentSceneId))}>
        + Scene
      </button>
      <p className="scenes-help">Click a scene’s name to play it. Click a pattern to use it there, or the lit one to let the lane rest. Double-click a pattern to edit it.</p>
    </div>
  );
}

/** Above the lanes, once there's more than one scene: which one you're in. */
export function SceneSwitch() {
  const scenes = useApp((s) => s.song.scenes);
  const current = useApp((s) => s.song.currentSceneId);
  const leaving = useTransport((s) => s.leaving);
  if (scenes.length < 2) return null;
  return (
    <div className="scene-switch" role="radiogroup" aria-label="Scene">
      {scenes.map((s) => (
        <button
          key={s.id}
          role="radio"
          aria-checked={s.id === current}
          className={`pattern${s.id === current ? ' on' : ''}${s.id === current && leaving ? ' waiting' : ''}`}
          title={s.id === current && leaving ? 'Comes in at the end of the loop' : `Go to ${s.name}`}
          onClick={() => getAppStore().getState().changeScenes((song) => selectScene(song, s.id))}
        >
          {s.name}
        </button>
      ))}
    </div>
  );
}
