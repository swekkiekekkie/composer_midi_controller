/**
 * The Sound panel (FR-SN5, FR-SN6, Flow 15, P10): a lane's instrument family and its controls, in the
 * place where Ideas opens. Pick a family, or shape it with the sliders: heard at once while playing,
 * and while stopped a short chord or note plays when you let go. Each drag of a slider is one undo
 * step. *Genre's sound* puts back what the lens starts this lane with.
 */

import { useLayoutEffect, useRef } from 'react';
import { audition } from '../audio/audition';
import { useOutputName } from '../audio/midi';
import { transportStore } from '../audio/transport';
import { getLens } from '../engine/lenses/lenses';
import { currentPattern, type Lane } from '../engine/model/types';
import { controlsOf, familiesFor, family, settingsOf, type FamilyId } from '../engine/sound/families';
import { getAppStore, useApp } from '../state/store';

/** What to play when you let go of a control while stopped: the lane's first chord or note, or a sample. */
function sample(lane: Lane): number[] {
  const notes = currentPattern(lane).notes;
  if (notes.length) {
    const first = Math.min(...notes.map((n) => n.start));
    return notes.filter((n) => n.start === first).map((n) => n.pitch);
  }
  return { chords: [60, 64, 67, 71], bass: [36], lead: [72], drums: [36, 42] }[lane.function];
}

function hear(laneId: string): void {
  if (transportStore.getState().playing) return; // you hear it in the loop
  const lane = getAppStore()
    .getState()
    .song.lanes.find((l) => l.id === laneId);
  if (lane) audition(lane, sample(lane), 96);
}

export function SoundPanel() {
  const laneId = useApp((s) => s.soundPanel);
  const lane = useApp((s) => s.song.lanes.find((l) => l.id === laneId));
  const lensId = useApp((s) => s.song.lensId);
  const midi = useOutputName() !== null;
  const drag = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);

  // The page gets room for the panel below the lanes, as with Ideas.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const room = () => document.documentElement.style.setProperty('--dock', `${box.offsetHeight}px`);
    room();
    const observer = new ResizeObserver(room);
    observer.observe(box);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty('--dock');
    };
  }, [laneId]);

  if (!lane) return null;
  const actions = getAppStore().getState();
  const settings = settingsOf(lane.sound, lane.soundSettings);
  const genres = getLens(lensId).sounds[lane.function];

  const choose = (id: FamilyId) => {
    actions.changeLane(lane.id, (l) => ({ ...l, sound: id, soundSettings: undefined }));
    hear(lane.id);
  };
  const isGenres = lane.sound === genres && !lane.soundSettings;

  return (
    <div className="sound-panel" ref={boxRef} role="region" aria-label={`Sound for ${lane.name}`}>
      <div className="sound-head">
        <b>Sound for {lane.name}</b>
        <span className="sound-hint">{family(lane.sound).hint}.</span>
        {midi && <span className="sound-hint">You hear these with Browser sounds; the OP-XY plays its own.</span>}
        <span className="sound-head-actions">
          <button disabled={isGenres} title={`What ${getLens(lensId).name} starts this lane with: ${family(genres).name}`} onClick={() => choose(genres)}>
            Genre’s sound
          </button>
          <button className="quiet" aria-label="Close" onClick={actions.closeSound}>
            ×
          </button>
        </span>
      </div>
      <div className="sound-families" role="radiogroup" aria-label="Instrument">
        {familiesFor(lane.function).map((f) => (
          <button key={f.id} role="radio" aria-checked={lane.sound === f.id} className={`sound-family${lane.sound === f.id ? ' on' : ''}`} title={f.hint} onClick={() => choose(f.id)}>
            {f.id === genres && <span className="sound-star" title="The genre’s own">★</span>}
            {f.name}
          </button>
        ))}
      </div>
      <div className="sound-controls">
        {controlsOf(lane.sound).map((c) => (
          <label key={c.id} className="sound-control" title={`${c.hint}${c.rerender ? '. Takes a moment: the sound is made again.' : ''}`}>
            <span className="sound-control-name">{c.name}</span>
            <input
              type="range"
              min={0}
              max={100}
              aria-label={c.name}
              value={settings[c.id]}
              onPointerDown={() => (drag.current += 1)}
              onKeyDown={() => (drag.current += 1)}
              onChange={(e) => {
                const value = Number(e.target.value);
                actions.changeLane(lane.id, (l) => ({ ...l, soundSettings: { ...settingsOf(l.sound, l.soundSettings), [c.id]: value } }), `sound:${c.id}:${drag.current}`);
              }}
              onPointerUp={() => hear(lane.id)}
              onKeyUp={() => hear(lane.id)}
            />
            <span className="sound-control-value">{settings[c.id]}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
