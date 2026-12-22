/**
 * The scene bar (07, Flow 7, D77): one chip per scene, always shown, above the lanes and outside
 * anything that scrolls. Click a chip to edit that scene; while playing, it comes in at the end of
 * the loop. Double-click, or Rename, to rename it. Each chip carries a tiny strip, one bar per
 * lane, lit when the lane is heard in that scene. New is an empty scene (every lane muted: build it
 * up by un-muting), Clone copies the edited one.
 */

import { useState } from 'react';
import { useTransport } from '../audio/transport';
import { addSection, sectionsUsing } from '../engine/model/arrangement';
import { cellOf, copyScene, MAX_SCENE_NAME, newScene, removeScene, renameScene, selectScene } from '../engine/model/scenes';
import type { Id } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { sceneColour } from './sceneColour';

function RenameInput({ name, onDone }: { name: string; onDone: (name: string | null) => void }) {
  const [text, setText] = useState(name);
  return (
    <input
      className="scene-name-input"
      aria-label="Scene name"
      autoFocus
      maxLength={MAX_SCENE_NAME}
      value={text}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => onDone(text)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onDone(text);
        if (e.key === 'Escape') onDone(null);
        e.stopPropagation(); // keep Space and Delete away from the global shortcuts
      }}
    />
  );
}

export function SceneBar() {
  const song = useApp((s) => s.song);
  const playing = useTransport((s) => s.playing);
  const leaving = useTransport((s) => s.leaving);
  const [renaming, setRenaming] = useState<Id | null>(null);
  const actions = getAppStore().getState();
  const current = song.scenes.find((s) => s.id === song.currentSceneId)!;

  const stateOf = (id: Id): '' | 'playing' | 'next' => {
    if (!playing) return '';
    if (leaving === null) return id === song.currentSceneId ? 'playing' : '';
    return id === song.currentSceneId ? 'next' : id === leaving ? 'playing' : '';
  };

  const remove = () => {
    const used = sectionsUsing(song, current.id);
    const text = `Delete ${current.name}? Its patterns stay.${used ? ` It is used ${used === 1 ? 'once' : `${used} times`} in the song, and ${used === 1 ? 'that block goes' : 'those blocks go'} too.` : ''} This can't be undone.`;
    if (window.confirm(text)) actions.changeScenes((s) => removeScene(s, current.id));
  };

  return (
    <nav className="scene-bar" aria-label="Scenes">
      <span className="scene-bar-label">Scenes</span>
      <div className="scene-chips">
        {song.scenes.map((scene) => {
          const isCurrent = scene.id === song.currentSceneId;
          const state = stateOf(scene.id);
          return (
            <div
              key={scene.id}
              className={`scene-chip${isCurrent ? ' current' : ''}${state ? ` ${state}` : ''}`}
              style={{ ['--scene-colour' as string]: sceneColour(song, scene.id) }}
              data-scene={scene.name}
              data-state={state}
              data-current={isCurrent}
              onClick={() => actions.changeScenes((s) => selectScene(s, scene.id))}
            >
              {renaming === scene.id ? (
                <RenameInput
                  name={scene.name}
                  onDone={(name) => {
                    setRenaming(null);
                    if (name !== null) actions.changeScenes((s) => renameScene(s, scene.id, name));
                  }}
                />
              ) : (
                <button
                  className="scene-name"
                  aria-pressed={isCurrent}
                  title={state === 'next' ? 'Comes in at the end of the loop. Double-click to rename.' : 'Edit this scene. Double-click to rename.'}
                  onDoubleClick={() => setRenaming(scene.id)}
                >
                  {scene.name}
                </button>
              )}
              <span className="scene-lanes" aria-hidden="true">
                {song.lanes.map((lane) => {
                  const cell = cellOf(scene, lane);
                  return <i key={lane.id} data-for-lane={lane.name} data-muted={cell.muted} data-pattern={lane.patterns.find((p) => p.id === cell.patternId)?.name} title={`${lane.name}: ${cell.muted ? 'muted' : `pattern ${lane.patterns.find((p) => p.id === cell.patternId)?.name}`}`} />;
                })}
              </span>
            </div>
          );
        })}
      </div>
      <div className="scene-actions">
        <button aria-label="New scene" title="An empty scene: every lane muted, to build up by un-muting" onClick={() => actions.changeScenes(newScene)}>
          + New
        </button>
        <button aria-label="Clone scene" title="A copy of this scene, to change from there" onClick={() => actions.changeScenes((s) => copyScene(s, s.currentSceneId))}>
          Clone
        </button>
        <button aria-label="Rename scene" title="Rename this scene" onClick={() => setRenaming(current.id)}>
          Rename
        </button>
        <button className="danger" aria-label="Delete scene" disabled={song.scenes.length === 1} title={song.scenes.length === 1 ? 'The last scene can’t be deleted' : 'Delete this scene'} onClick={remove}>
          Delete
        </button>
      </div>
      {/* Temporary, until the song strip (phase 4): enough to hear song mode. */}
      <div className="scene-actions song-temp">
        <button aria-pressed={song.playMode === 'song'} disabled={song.arrangement.length === 0} title="What Play does" onClick={() => actions.changeScenes((s) => ({ ...s, playMode: s.playMode === 'song' ? 'scene' : 'song' }))}>
          {song.playMode === 'song' ? 'Song' : 'Scene loop'}
        </button>
        <button title="Add every scene to the song, in order" onClick={() => actions.changeScenes((s) => s.scenes.reduce((acc, sc) => addSection(acc, sc.id), s))}>
          Add all scenes
        </button>
      </div>
    </nav>
  );
}
