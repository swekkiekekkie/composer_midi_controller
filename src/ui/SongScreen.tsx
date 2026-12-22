/**
 * The Song tab (07, Flow 7, D81): you edit the song and you hear the song. The upper half is the scene library
 * at the left and the timeline at the right, the lower half is the mixer (Mixer.tsx). The Scene | Song tabs
 * are the mode switch: Play on this tab plays the blocks one after another, on the Scene tab it loops one scene.
 *
 * The timeline is blocks in time. Width is time: a block is as many bars wide as its scene lasts (the longest
 * audible pattern), at one fixed width per bar (`--song-bar-px`), never stretched to the screen. There are no
 * repeats: a scene plays twice in a row by being in the song twice. A bar ruler runs above. A song longer than
 * the screen scrolls sideways, following the playhead while it plays.
 *
 *  - Click a block to select it. That also picks its scene as the scene to edit (the Scene tab then shows it),
 *    and while stopped it is where Play starts (a marker says so). Double-click, or Enter, plays from it, or
 *    while playing cues it: the song jumps to it when the current block ends, and it blinks until then.
 *  - Drag a scene card onto the timeline to add it, or press the + after the last block (a popover lists the
 *    scenes), or double-click a card. Drag the blocks to reorder them (Alt copies; a line shows where it
 *    lands). Drop a block on the library to take it out, or press Delete, or the small x on the selected block.
 *  - The keys work while the timeline has focus (it is a listbox with one tab stop) and are not passed on, so
 *    the lane shortcuts never see them: arrows select, Shift+arrows move, D copies, Delete removes, Enter plays
 *    or cues, F is Follow. Space still plays, Escape lets go of the timeline.
 */

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cueSection, play, sectionPosition, setFollow, setLoop, setPlayFrom, useTransport } from '../audio/transport';
import { addSection, duplicateSection, moveSection, removeSection, songTicks } from '../engine/model/arrangement';
import type { Id, Song } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { newScene, selectScene } from '../engine/model/scenes';
import { TICKS_PER_BAR } from '../engine/model/time';
import { Mixer } from './Mixer';
import { SCENE_DRAG } from './SceneBar';
import { sceneColour } from './sceneColour';
import { SceneLanes } from './SceneLanes';
import { sceneBars, songLength } from './songLength';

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

const bars = (n: number) => `${n} bar${n === 1 ? '' : 's'}`;

/**
 * The + after the last block: a small square button that opens a popover listing the scenes to add. The
 * popover is fixed to the viewport next to the button, flips up or left to stay inside it, and takes
 * no room in the layout; it closes on a click elsewhere, on Escape, and when the page scrolls or resizes.
 */
function AddBlock({ song }: { song: Song }) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !button.current || !popover.current) return;
    const b = button.current.getBoundingClientRect();
    const p = popover.current.getBoundingClientRect();
    const margin = 8;
    const left = Math.max(margin, Math.min(b.left, window.innerWidth - margin - p.width));
    const below = b.bottom + 4;
    const top = below + p.height > window.innerHeight - margin ? Math.max(margin, b.top - 4 - p.height) : below;
    setAt({ left, top });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      setAt(null);
    };
    const outside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!popover.current?.contains(t) && !button.current?.contains(t)) close();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      close();
      button.current?.focus();
    };
    document.addEventListener('mousedown', outside);
    window.addEventListener('keydown', key, true);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('mousedown', outside);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [open]);

  const add = (change: (s: Song) => Song) => {
    edit(change);
    setOpen(false);
    setAt(null);
  };
  return (
    <div className="song-add">
      <button ref={button} aria-label="Add a block" aria-haspopup="menu" aria-expanded={open} title="Add a scene to the end of the song" onClick={() => setOpen(!open)}>
        +
      </button>
      {open && (
        <div ref={popover} className="song-add-list" role="menu" aria-label="Scenes to add" style={at ? { left: at.left, top: at.top } : { left: 0, top: 0, visibility: 'hidden' }}>
          {song.scenes.map((s) => (
            <button key={s.id} role="menuitem" onClick={() => add((x) => addSection(x, s.id))}>
              {s.name}
            </button>
          ))}
          {song.scenes.length > 1 && (
            <button role="menuitem" onClick={() => add((x) => x.scenes.reduce((acc, sc) => addSection(acc, sc.id), x))}>
              All scenes, in order
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function SongScreen() {
  const song = useApp((s) => s.song);
  const playing = useTransport((s) => s.playing);
  const sectionId = useTransport((s) => s.sectionId);
  const cue = useTransport((s) => s.cue);
  const loop = useTransport((s) => s.loop);
  const from = useTransport((s) => s.from);
  const follow = useTransport((s) => s.follow);
  const [selected, setSelected] = useState<Id | null>(null);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [barPx, setBarPx] = useState(savedZoom);
  const blocks = useRef(new Map<Id, HTMLDivElement>());
  const fills = useRef(new Map<Id, HTMLDivElement>());
  const scroller = useRef<HTMLDivElement>(null);
  const manualScroll = useRef(false);
  const list = song.arrangement;
  const hasBlocks = list.length > 0;
  const current = selected && list.some((s) => s.id === selected) ? selected : null;
  const playingIndex = hasBlocks && playing ? list.findIndex((s) => s.id === sectionId) : -1;
  const totalBars = songTicks(song) / TICKS_PER_BAR;
  // Where Play starts: the block you picked, else the top.
  const startsAt = !playing && hasBlocks ? (list.find((s) => s.id === from) ?? list[0])!.id : null;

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
    if (!playing || !hasBlocks) return;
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
  }, [playing, hasBlocks]);

  const indexOf = (id: Id) => list.findIndex((s) => s.id === id);

  /** Select a block: its scene becomes the scene you edit, and while stopped Play starts here. */
  const select = (id: Id) => {
    setSelected(id);
    setPlayFrom(id);
    const sceneId = list.find((s) => s.id === id)?.sceneId;
    if (sceneId && sceneId !== song.currentSceneId) edit((s) => selectScene(s, sceneId));
    blocks.current.get(id)?.focus();
  };
  const trigger = (id: Id) => {
    if (playing) return cueSection(id);
    setPlayFrom(id);
    play();
  };
  const remove = (id: Id) => {
    const at = indexOf(id);
    const neighbour = list[at + 1] ?? list[at - 1];
    edit((s) => removeSection(s, id));
    if (neighbour) requestAnimationFrame(() => select(neighbour.id));
    else setSelected(null);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      (e.target as HTMLElement).blur();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || list.length === 0) return;
    const at = current ? indexOf(current) : -1;
    let handled = true;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const dir = e.key === 'ArrowLeft' ? -1 : 1;
      if (e.shiftKey && current) edit((s) => moveSection(s, current, at + dir));
      else select(list[Math.min(list.length - 1, Math.max(0, at < 0 ? 0 : at + dir))]!.id);
      if (e.shiftKey && current) requestAnimationFrame(() => blocks.current.get(current)?.focus());
    } else if (!current) handled = false;
    else if (e.key.toLowerCase() === 'd') edit((s) => duplicateSection(s, current));
    else if (e.key.toLowerCase() === 'f') setFollow(!follow);
    else if (e.key === 'Delete' || e.key === 'Backspace') remove(current);
    else if (e.key === 'Enter') trigger(current);
    else handled = false;
    if (handled) {
      e.preventDefault();
      e.stopPropagation(); // the lane shortcuts never see these
    }
  };

  const insertIndex = (x: number): number =>
    list.filter((s) => {
      const r = blocks.current.get(s.id)?.getBoundingClientRect();
      return r ? x > r.left + r.width / 2 : false;
    }).length;

  const dragKinds = (e: React.DragEvent) => [...e.dataTransfer.types];

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const index = insertIndex(e.clientX);
    setDropAt(null);
    const scene = e.dataTransfer.getData(SCENE_DRAG);
    const section = e.dataTransfer.getData(SECTION_DRAG);
    if (scene) edit((s) => addSection(s, scene, index));
    else if (section) {
      const was = indexOf(section);
      if (was < 0) return;
      if (e.altKey) edit((s) => addSection(s, list[was]!.sceneId, index));
      else edit((s) => moveSection(s, section, index - (was < index ? 1 : 0)));
    }
  };

  const rulerStep = barPx >= 40 ? 1 : 4;
  // The ruler covers the song and a little more, and the whole visible width when the song is short.
  const canvasBars = Math.max(totalBars + 4, 16);

  return (
    <section className="song-screen" aria-label="Song">
      <div className="song-head">
        <button className={`song-loop${loop ? ' on' : ''}`} aria-pressed={loop} title="When the song ends, start again from the top. Remembered in this browser." onClick={() => setLoop(!loop)}>
          ⟲ Loop
        </button>
        <button className={`song-follow${follow ? ' on' : ''}`} aria-pressed={follow} title="While the song plays, the Scene tab shows the scene that sounds (F)" onClick={() => setFollow(!follow)}>
          Follow
        </button>
        <span className="song-length">{hasBlocks ? songLength(song) : 'No blocks yet'}</span>
        <div className="song-zoom" role="group" aria-label="Zoom">
          <button aria-label="Zoom out" title="Fewer pixels per bar" disabled={barPx === ZOOMS[0]} onClick={() => zoom(-1)}>−</button>
          <button aria-label="Zoom in" title="More pixels per bar" disabled={barPx === ZOOMS[ZOOMS.length - 1]} onClick={() => zoom(1)}>+</button>
        </div>
      </div>

      <div className="song-main">
        <aside
          className={`scene-library${dragging ? ' removing' : ''}`}
          aria-label="Scenes"
          onDragOver={(e) => {
            if (dragKinds(e).includes(SECTION_DRAG)) e.preventDefault();
          }}
          onDrop={(e) => {
            const section = e.dataTransfer.getData(SECTION_DRAG);
            if (!section) return;
            e.preventDefault();
            setDragging(false);
            remove(section);
          }}
        >
          <div className="library-head">
            <span>Scenes</span>
            <button aria-label="New scene" title="An empty scene: every lane muted, to build up by un-muting on the Scene tab" onClick={() => getAppStore().getState().changeScenes(newScene)}>
              + New
            </button>
          </div>
          <div className="library-cards">
            {song.scenes.map((scene) => {
              const isCurrent = scene.id === song.currentSceneId;
              return (
                <div
                  key={scene.id}
                  className={`scene-card${isCurrent ? ' current' : ''}`}
                  style={{ ['--scene-colour' as string]: sceneColour(song, scene.id) }}
                  data-scene={scene.name}
                  data-current={isCurrent}
                  title="Click to edit it on the Scene tab. Drag it onto the timeline, or double-click, to add it to the song."
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(SCENE_DRAG, scene.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => getAppStore().getState().changeScenes((s) => selectScene(s, scene.id))}
                  onDoubleClick={() => edit((s) => addSection(s, scene.id))}
                >
                  <SceneLanes song={song} scene={scene} />
                  <div className="scene-card-text">
                    <span className="scene-card-name">{scene.name}</span>
                    <span className="scene-card-bars">{bars(sceneBars(song, scene.id))}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {dragging && <div className="library-remove">Drop here to take the block out of the song</div>}
        </aside>

        <div className="song-timeline" ref={scroller} style={{ ['--song-bar-px' as string]: `${barPx}px` }}>
          <div
            className="song-canvas"
            style={{ width: `calc(var(--song-bar-px) * ${canvasBars})` }}
            onDragOver={(e) => {
              if (dragKinds(e).some((t) => t === SCENE_DRAG || t === SECTION_DRAG)) {
                e.preventDefault();
                setDropAt(insertIndex(e.clientX));
              }
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropAt(null);
            }}
            onDrop={onDrop}
          >
            <div className="song-ruler" aria-hidden="true">
              {Array.from({ length: Math.ceil(canvasBars / rulerStep) }, (_, i) => (
                <span key={i} style={{ left: `calc(var(--song-bar-px) * ${i * rulerStep})` }}>
                  {i * rulerStep + 1}
                </span>
              ))}
            </div>
            <div className="song-blocks" role="listbox" aria-label="Blocks of the song" onKeyDown={onKeyDown}>
              {!hasBlocks && <p className="song-empty">No blocks yet. Drag a scene here, or press +.</p>}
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
                    className={`song-block${isSelected ? ' selected' : ''}${now ? ' playing' : ''}${playingIndex > i ? ' played' : ''}${cue === section.id ? ' cued' : ''}${startsAt === section.id ? ' starts' : ''}${dropAt === i ? ' drop-before' : ''}${dropAt === list.length && i === list.length - 1 ? ' drop-after' : ''}`}
                    style={{ width: `calc(var(--song-bar-px) * ${cycle * section.repeats})`, ['--scene-colour' as string]: sceneColour(song, scene.id) }}
                    role="option"
                    aria-selected={isSelected}
                    aria-label={`${scene.name}, ${bars(cycle * section.repeats)}`}
                    tabIndex={isSelected || (!current && i === 0) ? 0 : -1}
                    data-section={section.id}
                    data-scene={scene.name}
                    data-bars={cycle * section.repeats}
                    data-state={now ? 'playing' : cue === section.id ? 'cued' : ''}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData(SECTION_DRAG, section.id);
                      e.dataTransfer.effectAllowed = 'copyMove';
                      setTimeout(() => setDragging(true)); // after the drag has begun: changing the page in dragstart can cancel it
                    }}
                    onDragEnd={() => {
                      setDragging(false);
                      setDropAt(null);
                    }}
                    onClick={() => select(section.id)}
                    onDoubleClick={() => trigger(section.id)}
                  >
                    <div className="block-fill" ref={(el) => { if (el) fills.current.set(section.id, el); else fills.current.delete(section.id); }} />
                    <SceneLanes song={song} scene={scene} />
                    <div className="block-text">
                      <span className="block-name">{scene.name}</span>
                      <span className="block-bars">
                        {startsAt === section.id && <b className="block-start" title="Play starts here">▶ </b>}
                        {bars(cycle * section.repeats)}
                      </span>
                    </div>
                    {isSelected && (
                      <button
                        className="block-remove"
                        tabIndex={-1}
                        aria-label={`Remove ${scene.name} from the song`}
                        title="Take this block out of the song. The scene stays (Delete)"
                        onClick={(e) => {
                          e.stopPropagation();
                          remove(section.id);
                        }}
                      >
                        ×
                      </button>
                    )}
                  </div>
                );
              })}
              <AddBlock song={song} />
            </div>
          </div>
        </div>
      </div>

      <Mixer />
    </section>
  );
}
