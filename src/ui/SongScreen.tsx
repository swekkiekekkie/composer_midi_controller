/**
 * The Song screen (07, Flow 7, D80): the arrangement as blocks on a timeline, each a scene played a number of
 * whole cycles. Width is time: a block is as many bars wide as it plays (the scene's longest audible pattern,
 * times its repeats), at one fixed width per bar (`--song-bar-px`), never stretched to the screen. The repeats
 * are drawn as equal tiles inside the block, and a bar ruler runs above. A song longer than the screen
 * scrolls sideways, following the playhead while it plays; a short one leaves room on the right.
 *
 * Everything has a button or a key before it has a drag (D7):
 *  - click a block to select it (while stopped, Play starts from it); double-click or Enter cues it:
 *    while playing, the song jumps to it when the current block ends. A click never changes what you
 *    hear by accident.
 *  - the selected block's tools sit in one row under the timeline: - and + for its repeats (also the keys
 *    + - and 1 to 9, or click ×N and type), earlier and later, copy and remove (also Shift+arrows, D, Delete).
 *  - the scene library at the left: click a scene to pick it, + Add puts it at the end, Edit in Lanes goes
 *    back to the lanes with it. A scene dragged onto the timeline adds a block at the drop; blocks can be
 *    dragged to reorder (Alt copies), and the right edge dragged to change the repeats.
 *
 * The block keys work while the timeline has focus (it is a listbox with one tab stop) and are not passed
 * on, so the lane shortcuts never see them. Space still plays, Escape lets go of the timeline.
 */

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cueSection, play, sectionPosition, setFollow, setLoop, setPlayFrom, stop, useTransport } from '../audio/transport';
import { addSection, duplicateSection, moveSection, removeSection, setRepeats, songTicks, MAX_REPEATS } from '../engine/model/arrangement';
import type { Id, Section, Song } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { newScene, selectScene } from '../engine/model/scenes';
import { TICKS_PER_BAR } from '../engine/model/time';
import { SCENE_DRAG } from './SceneBar';
import { sceneBars } from './songLength';
import { sceneColour } from './sceneColour';
import { SceneLanes } from './SceneLanes';
import { songLength } from './songLength';

/** Pixels per bar: one value for the ruler and the blocks, stepped by the zoom buttons, remembered in this browser. */
const ZOOMS = [32, 48, 80, 112, 160];
const ZOOM_KEY = 'composer.view.songZoom';
const savedZoom = (): number => {
  try {
    const n = Number(globalThis.localStorage?.getItem(ZOOM_KEY));
    return ZOOMS.includes(n) ? n : 80;
  } catch {
    return 80;
  }
};

const SECTION_DRAG = 'application/x-composer-section';

const edit = (change: (song: Song) => Song) => getAppStore().getState().changeScenes(change);

function Repeats({ section, selected }: { section: Section; selected: boolean }) {
  const [text, setText] = useState<string | null>(null);
  const done = (save: boolean) => {
    const n = Number(text);
    if (save && Number.isFinite(n)) edit((s) => setRepeats(s, section.id, n));
    setText(null);
  };
  if (text !== null)
    return (
      <input
        className="block-repeats-input"
        type="number"
        min={1}
        max={MAX_REPEATS}
        aria-label="Repeats"
        autoFocus
        value={text}
        onFocus={(e) => e.target.select()}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => done(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') done(true);
          if (e.key === 'Escape') done(false);
          e.stopPropagation();
        }}
      />
    );
  return (
    <button
      className="block-repeats"
      tabIndex={-1}
      aria-label={`Repeats: ${section.repeats}. Click to type another number.`}
      title={selected ? 'How many times the scene plays. Click to type a number.' : undefined}
      onClick={(e) => {
        e.stopPropagation();
        setText(String(section.repeats));
      }}
    >
      ×{section.repeats}
    </button>
  );
}

const bars = (n: number) => `${n} bar${n === 1 ? '' : 's'}`;

export function SongScreen() {
  const song = useApp((s) => s.song);
  const playing = useTransport((s) => s.playing);
  const sectionId = useTransport((s) => s.sectionId);
  const pass = useTransport((s) => s.pass);
  const cue = useTransport((s) => s.cue);
  const loop = useTransport((s) => s.loop);
  const from = useTransport((s) => s.from);
  const follow = useTransport((s) => s.follow);
  const [selected, setSelected] = useState<Id | null>(null);
  const [adding, setAdding] = useState(false);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const [barPx, setBarPx] = useState(savedZoom);
  const blocks = useRef(new Map<Id, HTMLDivElement>());
  const fills = useRef(new Map<Id, HTMLDivElement>());
  const scroller = useRef<HTMLDivElement>(null);
  const manualScroll = useRef(false);
  const list = song.arrangement;
  const songMode = song.playMode === 'song' && list.length > 0;
  const current = selected && list.some((s) => s.id === selected) ? selected : null;
  const playingIndex = songMode && playing ? list.findIndex((s) => s.id === sectionId) : -1;
  const totalBars = songTicks(song) / TICKS_PER_BAR;

  const zoom = (dir: 1 | -1) => {
    const next = ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, ZOOMS.indexOf(barPx) + dir))]!;
    setBarPx(next);
    try {
      globalThis.localStorage?.setItem(ZOOM_KEY, String(next));
    } catch {
      // not remembered; fine
    }
  };

  // The playing block fills left to right over its whole length, one transform per frame; the timeline
  // follows the playhead (a quarter from the left) until it is scrolled by hand, until the next Play.
  useEffect(() => {
    if (!playing || !songMode) return;
    manualScroll.current = false;
    const box = scroller.current;
    const byHand = () => {
      manualScroll.current = true;
    };
    box?.addEventListener('wheel', byHand, { passive: true });
    box?.addEventListener('touchmove', byHand, { passive: true });
    const rows = fills.current;
    let frame = requestAnimationFrame(function update() {
      const pos = sectionPosition();
      const live = getAppStore().getState().song;
      for (const [id, el] of rows) {
        const section = live.arrangement.find((s) => s.id === id);
        const f = pos && section && pos.sectionId === id ? Math.min(1, pos.within / Math.max(1, section.repeats * pos.cycle)) : 0;
        el.style.transform = `scaleX(${f})`;
        if (f > 0 && box && !manualScroll.current) {
          const block = blocks.current.get(id);
          if (block) {
            const x = block.offsetLeft + f * block.offsetWidth;
            if (x < box.scrollLeft || x > box.scrollLeft + box.clientWidth) box.scrollLeft = x - 0.25 * box.clientWidth;
          }
        }
      }
      frame = requestAnimationFrame(update);
    });
    return () => {
      cancelAnimationFrame(frame);
      box?.removeEventListener('wheel', byHand);
      box?.removeEventListener('touchmove', byHand);
      for (const el of rows.values()) el.style.transform = 'scaleX(0)';
    };
  }, [playing, songMode]);

  const select = (id: Id) => {
    setSelected(id);
    setPlayFrom(id);
    blocks.current.get(id)?.focus();
  };
  const startFrom = (id: Id) => {
    if (song.playMode !== 'song') edit((s) => ({ ...s, playMode: 'song' }));
    setPlayFrom(id);
    play();
  };
  const trigger = (id: Id) => (playing ? cueSection(id) : startFrom(id));
  const indexOf = (id: Id) => list.findIndex((s) => s.id === id);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      (e.target as HTMLElement).blur();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || list.length === 0 || (e.target as HTMLElement).tagName === 'INPUT') return;
    const at = current ? indexOf(current) : -1;
    let handled = true;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const dir = e.key === 'ArrowLeft' ? -1 : 1;
      if (e.shiftKey && current) edit((s) => moveSection(s, current, at + dir));
      else select(list[Math.min(list.length - 1, Math.max(0, at < 0 ? 0 : at + dir))]!.id);
      if (e.shiftKey && current) requestAnimationFrame(() => blocks.current.get(current)?.focus());
    } else if (!current) handled = false;
    else if (e.key === '+' || e.key === '=') edit((s) => setRepeats(s, current, list[at]!.repeats + 1));
    else if (e.key === '-' || e.key === '_') edit((s) => setRepeats(s, current, list[at]!.repeats - 1));
    else if (/^[1-9]$/.test(e.key)) edit((s) => setRepeats(s, current, Number(e.key)));
    else if (e.key.toLowerCase() === 'd') edit((s) => duplicateSection(s, current));
    else if (e.key.toLowerCase() === 'f') setFollow(!follow);
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      const neighbour = list[at + 1] ?? list[at - 1];
      edit((s) => removeSection(s, current));
      if (neighbour) requestAnimationFrame(() => select(neighbour.id));
    } else if (e.key === 'Enter') trigger(current);
    else handled = false;
    if (handled) {
      e.preventDefault();
      e.stopPropagation(); // the lane shortcuts never see these
    }
  };

  const insertIndex = (x: number): number => list.filter((s) => {
    const r = blocks.current.get(s.id)?.getBoundingClientRect();
    return r ? x > r.left + r.width / 2 : false;
  }).length;

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const index = insertIndex(e.clientX);
    setDropAt(null);
    const scene = e.dataTransfer.getData(SCENE_DRAG);
    const section = e.dataTransfer.getData(SECTION_DRAG);
    if (scene) edit((s) => addSection(s, scene, index));
    else if (section) {
      const was = indexOf(section);
      if (e.altKey) edit((s) => addSection(s, list[was]!.sceneId, index, list[was]!.repeats));
      else edit((s) => moveSection(s, section, index - (was < index ? 1 : 0)));
    }
  };

  const edgeDrag = (e: React.PointerEvent<HTMLDivElement>, section: Section) => {
    e.preventDefault();
    e.stopPropagation();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    const unit = (blocks.current.get(section.id)?.getBoundingClientRect().width ?? 1) / section.repeats;
    const startX = e.clientX;
    const startRepeats = section.repeats;
    const move = (m: PointerEvent) => edit((s) => setRepeats(s, section.id, startRepeats + Math.round((m.clientX - startX) / unit)));
    const up = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up);
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
  };

  const sel = current ? list.find((s) => s.id === current)! : null;
  const selIndex = sel ? indexOf(sel.id) : -1;
  const selScene = sel ? song.scenes.find((s) => s.id === sel.sceneId) : undefined;
  const rulerStep = barPx >= 40 ? 1 : 4;
  // The ruler covers the song and a little more, and the whole visible width when the song is short.
  const canvasBars = Math.max(totalBars + 4, 16);

  return (
    <section className="song-screen" aria-label="Song">
      <div className="song-head">
        <div className="segmented small" role="group" aria-label="What Play does">
          <button
            aria-pressed={!songMode}
            className={!songMode ? 'active' : ''}
            title="Play loops the scene you are editing"
            onClick={() => edit((s) => ({ ...s, playMode: 'scene' }))}
          >
            Scene loop
          </button>
          <button
            aria-pressed={songMode}
            className={songMode ? 'active' : ''}
            disabled={list.length === 0}
            title={list.length === 0 ? 'Add a block to the song first' : 'Play plays the blocks, one after another'}
            onClick={() => edit((s) => ({ ...s, playMode: 'song' }))}
          >
            Song
          </button>
        </div>
        <button className={`song-loop${loop ? ' on' : ''}`} aria-pressed={loop} title="When the song ends, start again from the top. Remembered in this browser." onClick={() => setLoop(!loop)}>
          ⟲ Loop
        </button>
        <button className={`song-follow${follow ? ' on' : ''}`} aria-pressed={follow} title="While the song plays, the lanes show the scene that sounds (F)" onClick={() => setFollow(!follow)}>
          Follow
        </button>
        <span className="song-length">{list.length ? songLength(song) : 'No blocks yet'}</span>
        <div className="song-zoom" role="group" aria-label="Zoom">
          <button aria-label="Zoom out" title="Fewer pixels per bar" disabled={barPx === ZOOMS[0]} onClick={() => zoom(-1)}>−</button>
          <button aria-label="Zoom in" title="More pixels per bar" disabled={barPx === ZOOMS[ZOOMS.length - 1]} onClick={() => zoom(1)}>+</button>
        </div>
      </div>

      <div className="song-main">
        <aside className="scene-library" aria-label="Scenes">
          <div className="library-head">
            <span>Scenes</span>
            <button aria-label="New scene" title="An empty scene: every lane muted, to build up by un-muting in the lanes" onClick={() => getAppStore().getState().changeScenes(newScene)}>
              + New
            </button>
          </div>
          {song.scenes.map((scene) => {
            const isCurrent = scene.id === song.currentSceneId;
            return (
              <div
                key={scene.id}
                className={`scene-card${isCurrent ? ' current' : ''}`}
                style={{ ['--scene-colour' as string]: sceneColour(song, scene.id) }}
                data-scene={scene.name}
                data-current={isCurrent}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(SCENE_DRAG, scene.id);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onClick={() => getAppStore().getState().changeScenes((s) => selectScene(s, scene.id))}
              >
                <div className="scene-card-top">
                  <span className="scene-card-name">{scene.name}</span>
                  <span className="scene-card-bars">{bars(sceneBars(song, scene.id))}</span>
                </div>
                <SceneLanes song={song} scene={scene} />
                {isCurrent && (
                  <div className="scene-card-tools" onClick={(e) => e.stopPropagation()}>
                    <button aria-label={`Add ${scene.name} to the song`} title="A block of this scene at the end of the song" onClick={() => edit((s) => addSection(s, scene.id))}>
                      + Add
                    </button>
                    <button aria-label="Edit in Lanes" title="Go to the lanes with this scene, to change what it plays" onClick={() => getAppStore().getState().setView('lanes')}>
                      Edit in Lanes
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </aside>

        <div className="song-timeline" ref={scroller} style={{ ['--song-bar-px' as string]: `${barPx}px` }}>
          <div className="song-canvas" style={{ width: `calc(var(--song-bar-px) * ${canvasBars})` }}>
            <div className="song-ruler" aria-hidden="true">
              {Array.from({ length: Math.ceil(canvasBars / rulerStep) }, (_, i) => (
                <span key={i} style={{ left: `calc(var(--song-bar-px) * ${i * rulerStep})` }}>
                  {i * rulerStep + 1}
                </span>
              ))}
            </div>
            <div
              className="song-blocks"
              role="listbox"
              aria-label="Blocks of the song"
              onKeyDown={onKeyDown}
              onDragOver={(e) => {
                if ([...e.dataTransfer.types].some((t) => t === SCENE_DRAG || t === SECTION_DRAG)) {
                  e.preventDefault();
                  setDropAt(insertIndex(e.clientX));
                }
              }}
              onDragLeave={() => setDropAt(null)}
              onDrop={onDrop}
            >
              {list.length === 0 && <p className="song-empty">No blocks yet. Pick a scene on the left and press + Add, or drag it here.</p>}
              {list.map((section, i) => {
                const scene = song.scenes.find((s) => s.id === section.sceneId)!;
                const now = playingIndex === i;
                const isSelected = current === section.id;
                const cycle = sceneBars(song, scene.id);
                return (
                  <div
                    key={section.id}
                    ref={(el) => {
                      if (el) blocks.current.set(section.id, el);
                      else blocks.current.delete(section.id);
                    }}
                    className={`song-block${isSelected ? ' selected' : ''}${now ? ' playing' : ''}${playingIndex > i ? ' played' : ''}${cue === section.id ? ' cued' : ''}${from === section.id && !playing ? ' starts' : ''}${dropAt === i ? ' drop-before' : ''}${dropAt === list.length && i === list.length - 1 ? ' drop-after' : ''}`}
                    style={{ width: `calc(var(--song-bar-px) * ${cycle * section.repeats})`, ['--scene-colour' as string]: sceneColour(song, scene.id), ['--cycle-bars' as string]: cycle }}
                    role="option"
                    aria-selected={isSelected}
                    aria-label={`${scene.name}, ${section.repeats} ${section.repeats === 1 ? 'time' : 'times'}`}
                    tabIndex={isSelected || (!current && i === 0) ? 0 : -1}
                    data-section={section.id}
                    data-scene={scene.name}
                    data-repeats={section.repeats}
                    data-bars={cycle * section.repeats}
                    data-state={now ? 'playing' : cue === section.id ? 'cued' : ''}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData(SECTION_DRAG, section.id);
                      e.dataTransfer.effectAllowed = 'copyMove';
                    }}
                    onClick={() => select(section.id)}
                    onDoubleClick={() => trigger(section.id)}
                  >
                    <div className="block-fill" ref={(el) => { if (el) fills.current.set(section.id, el); else fills.current.delete(section.id); }} />
                    <div className="block-tiles" aria-hidden="true">
                      {Array.from({ length: section.repeats }, (_, t) => (
                        <i key={t} className={now && pass === t + 1 ? 'pass' : ''} />
                      ))}
                    </div>
                    <span className="block-name">{scene.name}</span>
                    <div className="block-mid">
                      <Repeats section={section} selected={isSelected} />
                      {now && section.repeats > 1 && <span className="block-pass">pass {pass}/{section.repeats}</span>}
                    </div>
                    <SceneLanes song={song} scene={scene} />
                    <div className="block-edge" title="Drag to change how many times it plays" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }} onPointerDown={(e) => edgeDrag(e, section)} />
                  </div>
                );
              })}
              <div className="song-add">
                <button aria-label="Add a block" aria-expanded={adding} title="Add a scene to the end of the song" onClick={() => setAdding(!adding)}>
                  +
                </button>
                {adding && (
                  <div className="song-add-list" role="menu">
                    {song.scenes.map((s) => (
                      <button
                        key={s.id}
                        role="menuitem"
                        onClick={() => {
                          edit((x) => addSection(x, s.id));
                          setAdding(false);
                        }}
                      >
                        {s.name}
                      </button>
                    ))}
                    <button
                      role="menuitem"
                      onClick={() => {
                        edit((x) => x.scenes.reduce((acc, sc) => addSection(acc, sc.id), x));
                        setAdding(false);
                      }}
                    >
                      All scenes, in order
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="song-tools" aria-label="The selected block">
        {sel && selScene ? (
          <>
            <span className="song-tools-name" style={{ ['--scene-colour' as string]: sceneColour(song, selScene.id) }}>
              {selScene.name} · {bars(sceneBars(song, selScene.id))} × {sel.repeats} = {bars((sceneBars(song, selScene.id)) * sel.repeats)}
            </span>
            <button aria-label={`Fewer repeats of ${selScene.name}`} title="Play it one time less (-)" disabled={sel.repeats <= 1} onClick={() => edit((s) => setRepeats(s, sel.id, sel.repeats - 1))}>−</button>
            <button aria-label={`More repeats of ${selScene.name}`} title="Play it one more time (+)" disabled={sel.repeats >= MAX_REPEATS} onClick={() => edit((s) => setRepeats(s, sel.id, sel.repeats + 1))}>+</button>
            <button aria-label="Move block earlier" title="Earlier (Shift+←)" disabled={selIndex === 0} onClick={() => edit((s) => moveSection(s, sel.id, selIndex - 1))}>←</button>
            <button aria-label="Move block later" title="Later (Shift+→)" disabled={selIndex === list.length - 1} onClick={() => edit((s) => moveSection(s, sel.id, selIndex + 1))}>→</button>
            <button aria-label="Copy block" title="A copy right after (D)" onClick={() => edit((s) => duplicateSection(s, sel.id))}>⧉ Copy</button>
            <button aria-label="Remove block" title="Take it out of the song; the scene stays (Delete)" onClick={() => edit((s) => removeSection(s, sel.id))}>✕ Remove</button>
            <button
              aria-label="Edit scene in Lanes"
              title="Go to the lanes with this block's scene"
              onClick={() => {
                getAppStore().getState().changeScenes((s) => selectScene(s, sel.sceneId));
                getAppStore().getState().setView('lanes');
              }}
            >
              Edit in Lanes
            </button>
            <span className="song-tools-spacer" />
            {playing && (
              <button aria-label="Cue block" title="Jump here when the current block ends (Enter)" onClick={() => cueSection(sel.id)}>
                Cue
              </button>
            )}
            <button
              title="Play the song from the selected block"
              onClick={() => {
                if (playing) stop();
                startFrom(sel.id);
              }}
            >
              ▶ From here
            </button>
          </>
        ) : (
          <span className="song-tools-hint">{list.length ? 'Select a block to change how often it plays, move it, copy it or play from it.' : ''}</span>
        )}
      </div>
    </section>
  );
}
