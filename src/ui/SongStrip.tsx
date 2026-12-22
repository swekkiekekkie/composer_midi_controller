/**
 * The song strip (07, Flow 7, D77): the arrangement as blocks, each a scene played a number of whole
 * cycles, as wide as it is long. Under the scene bar, outside anything that scrolls vertically.
 *
 * Everything has a button or a key before it has a drag (D7):
 *  - click a block to select it (while stopped, Play starts from it); double-click or Enter cues it:
 *    while playing, the song jumps to it when the current block ends. A click never changes what you
 *    hear by accident.
 *  - the selected block has - and + for its repeats (also the keys + - and 1 to 9, or click ×N and
 *    type), earlier and later, copy and remove (also Shift+arrows, D, Delete). The scene stays.
 *  - ＋ at the end adds a block; a scene chip dragged here adds one at the drop; blocks can be dragged
 *    to reorder (Alt copies), and the right edge dragged to change the repeats.
 *
 * The keys work while the strip has focus (it is a listbox with one tab stop) and are not passed on,
 * so the lane shortcuts never see them. Space still plays, Escape lets go of the strip.
 */

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cueSection, play, sectionPosition, setFollow, setLoop, setPlayFrom, stop, useTransport } from '../audio/transport';
import { addSection, duplicateSection, moveSection, removeSection, sectionTicks, setRepeats, MAX_REPEATS } from '../engine/model/arrangement';
import type { Id, Section, Song } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { selectScene } from '../engine/model/scenes';
import { SCENE_DRAG } from './SceneBar';
import { sceneColour } from './sceneColour';
import { SceneLanes } from './SceneLanes';
import { songLength } from './songLength';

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

export function SongStrip() {
  const song = useApp((s) => s.song);
  const playing = useTransport((s) => s.playing);
  const sectionId = useTransport((s) => s.sectionId);
  const pass = useTransport((s) => s.pass);
  const cue = useTransport((s) => s.cue);
  const loop = useTransport((s) => s.loop);
  const from = useTransport((s) => s.from);
  const follow = useTransport((s) => s.follow);
  const [selected, setSelected] = useState<Id | null>(null);
  const [open, setOpen] = useState(true);
  const [adding, setAdding] = useState(false);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const blocks = useRef(new Map<Id, HTMLDivElement>());
  const fills = useRef(new Map<Id, HTMLDivElement>());
  const list = song.arrangement;
  const songMode = song.playMode === 'song' && list.length > 0;
  const current = selected && list.some((s) => s.id === selected) ? selected : null;
  const playingIndex = songMode && playing ? list.findIndex((s) => s.id === sectionId) : -1;

  // The playing block fills left to right over its whole length, one transform per frame.
  useEffect(() => {
    if (!playing || !songMode) return;
    const bars = fills.current;
    let frame = requestAnimationFrame(function update() {
      const pos = sectionPosition();
      const live = getAppStore().getState().song;
      for (const [id, el] of bars) {
        const section = live.arrangement.find((s) => s.id === id);
        const f = pos && section && pos.sectionId === id ? Math.min(1, pos.within / Math.max(1, section.repeats * pos.cycle)) : 0;
        el.style.transform = `scaleX(${f})`;
      }
      frame = requestAnimationFrame(update);
    });
    return () => {
      cancelAnimationFrame(frame);
      for (const el of bars.values()) el.style.transform = 'scaleX(0)';
    };
  }, [playing, songMode]);

  // Follow: the edited scene goes along with the block that sounds. Selection and an open Ideas panel are
  // dropped, as for any scene change.
  useEffect(() => {
    if (!follow || !playing || !sectionId) return;
    const live = getAppStore().getState().song;
    const scene = live.arrangement.find((s) => s.id === sectionId)?.sceneId;
    if (scene && scene !== live.currentSceneId) getAppStore().getState().changeScenes((s) => selectScene(s, scene));
  }, [follow, playing, sectionId]);

  // Keep the playing block in view in a long song.
  useEffect(() => {
    if (sectionId) blocks.current.get(sectionId)?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }, [sectionId]);

  if (song.scenes.length < 2 && list.length === 0) return null;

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

  return (
    <section className={`song-strip${open ? '' : ' collapsed'}`} aria-label="Song">
      <div className="song-head">
        <button className="strip-toggle" aria-expanded={open} aria-label={open ? 'Collapse the song' : 'Expand the song'} onClick={() => setOpen(!open)}>
          {open ? '▾' : '▸'}
        </button>
        <span className="song-label">Song</span>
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
        <button
          disabled={!current}
          title={current ? 'Play the song from the selected block' : 'Select a block first'}
          onClick={() => {
            if (!current) return;
            if (playing) stop();
            startFrom(current);
          }}
        >
          ▶ From here
        </button>
        <button className={`song-loop${loop ? ' on' : ''}`} aria-pressed={loop} title="When the song ends, start again from the top. Remembered in this browser." onClick={() => setLoop(!loop)}>
          ⟲ Loop
        </button>
        <button className={`song-follow${follow ? ' on' : ''}`} aria-pressed={follow} title="While the song plays, the lanes show the scene that sounds (F)" onClick={() => setFollow(!follow)}>
          Follow
        </button>
        <span className="song-length">{list.length ? songLength(song) : ''}</span>
      </div>
      {open && (
        <div className="song-body">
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
            {list.length === 0 && <p className="song-empty">No blocks yet. Use + to add a scene, or drag a scene here.</p>}
            {list.map((section, i) => {
              const scene = song.scenes.find((s) => s.id === section.sceneId)!;
              const now = playingIndex === i;
              const isSelected = current === section.id;
              const ticks = sectionTicks(song, section);
              return (
                <div
                  key={section.id}
                  ref={(el) => {
                    if (el) blocks.current.set(section.id, el);
                    else blocks.current.delete(section.id);
                  }}
                  className={`song-block${isSelected ? ' selected' : ''}${now ? ' playing' : ''}${playingIndex > i ? ' played' : ''}${cue === section.id ? ' cued' : ''}${from === section.id && !playing ? ' starts' : ''}${dropAt === i ? ' drop-before' : ''}${dropAt === list.length && i === list.length - 1 ? ' drop-after' : ''}`}
                  style={{ flexGrow: ticks, ['--scene-colour' as string]: sceneColour(song, scene.id) }}
                  role="option"
                  aria-selected={isSelected}
                  aria-label={`${scene.name}, ${section.repeats} ${section.repeats === 1 ? 'time' : 'times'}`}
                  tabIndex={isSelected || (!current && i === 0) ? 0 : -1}
                  data-section={section.id}
                  data-scene={scene.name}
                  data-repeats={section.repeats}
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
                  <div className="block-top">
                    <span className="block-name">{scene.name}</span>
                    <Repeats section={section} selected={isSelected} />
                  </div>
                  <SceneLanes song={song} scene={scene} />
                  {now && section.repeats > 1 && <span className="block-pass">pass {pass}/{section.repeats}</span>}
                  {isSelected && (
                    <div className="block-tools" onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
                      <button tabIndex={-1} aria-label={`Fewer repeats of ${scene.name}`} title="Play it one time less (-)" disabled={section.repeats <= 1} onClick={() => edit((s) => setRepeats(s, section.id, section.repeats - 1))}>−</button>
                      <button tabIndex={-1} aria-label={`More repeats of ${scene.name}`} title="Play it one more time (+)" disabled={section.repeats >= MAX_REPEATS} onClick={() => edit((s) => setRepeats(s, section.id, section.repeats + 1))}>+</button>
                      <button tabIndex={-1} aria-label="Move block earlier" title="Earlier (Shift+←)" disabled={i === 0} onClick={() => edit((s) => moveSection(s, section.id, i - 1))}>←</button>
                      <button tabIndex={-1} aria-label="Move block later" title="Later (Shift+→)" disabled={i === list.length - 1} onClick={() => edit((s) => moveSection(s, section.id, i + 1))}>→</button>
                      <button tabIndex={-1} aria-label="Copy block" title="A copy right after (D)" onClick={() => edit((s) => duplicateSection(s, section.id))}>⧉</button>
                      <button tabIndex={-1} aria-label="Remove block" title="Take it out of the song; the scene stays (Delete)" onClick={() => edit((s) => removeSection(s, section.id))}>✕</button>
                      <button tabIndex={-1} aria-label={playing ? 'Cue block' : 'Play from this block'} title={playing ? 'Jump here when the current block ends (Enter)' : 'Play the song from here (Enter)'} onClick={() => trigger(section.id)}>
                        {playing ? 'Cue' : '▶'}
                      </button>
                    </div>
                  )}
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
      )}
    </section>
  );
}
