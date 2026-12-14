/**
 * The Sound panel (FR-SN5, FR-SN6, Flow 15, P10, D67), where Ideas opens. On the left what you choose
 * from: the genre's own named sounds, then all instruments that suit the lane. On the right, a quarter
 * of the width, *Shape*: the sound's own controls first, then the shared ones it has. Heard at once
 * while playing; while stopped a short chord or note plays when you let go. Each drag of a slider is
 * one undo step. *Genre's sound* puts back what the lens starts this lane with.
 */

import { useLayoutEffect, useRef } from 'react';
import { audition } from '../audio/audition';
import { useOutputName } from '../audio/midi';
import { transportStore } from '../audio/transport';
import { getLens } from '../engine/lenses/lenses';
import { currentPattern, type Lane } from '../engine/model/types';
import { controlsOf, familiesFor, family, settingsOf, type FamilyId, type SoundSettings } from '../engine/sound/families';
import { genreSounds, isSound } from '../engine/sound/genreSounds';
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
  const lens = getLens(lensId);
  const ours = genreSounds(lensId, lane.function);
  const current = ours.find((g) => isSound(g, lane.sound, lane.soundSettings));
  const isGenres = !!current && current === ours[0];

  const use = (sound: FamilyId, soundSettings?: SoundSettings) => {
    actions.changeLane(lane.id, (l) => ({ ...l, sound, soundSettings: soundSettings && Object.keys(soundSettings).length ? soundSettings : undefined }));
    hear(lane.id);
  };

  return (
    <div className="sound-panel" ref={boxRef} role="region" aria-label={`Sound for ${lane.name}`}>
      <div className="sound-choose">
        <div className="sound-head">
          <b>Sound for {lane.name}</b>
          {midi && <span className="sound-hint">You hear these with Browser sounds; the OP-XY plays its own.</span>}
          <button className="quiet sound-close" aria-label="Close" onClick={actions.closeSound}>
            ×
          </button>
        </div>
        <div className="sound-group">
          <span className="sound-group-name">{lensId ? lens.name : 'No lens'}</span>
          <div className="sound-choices" role="radiogroup" aria-label={`${lensId ? lens.name : 'Plain'} sounds`}>
            {ours.map((g, i) => (
              <button
                key={g.id}
                role="radio"
                aria-checked={current === g}
                className={`sound-choice${current === g ? ' on' : ''}`}
                title={`${g.hint}${g.standIn ? ` It stands in until there's ${g.standIn}.` : ''}`}
                onClick={() => use(g.family, g.settings)}
              >
                {i === 0 && <span className="sound-star" title="What new lanes start with">★</span>}
                {g.name}
              </button>
            ))}
          </div>
        </div>
        <div className="sound-group">
          <span className="sound-group-name">All instruments</span>
          <div className="sound-choices" role="radiogroup" aria-label="Instrument">
            {familiesFor(lane.function).map((f) => (
              <button key={f.id} role="radio" aria-checked={!current && lane.sound === f.id} className={`sound-family${lane.sound === f.id ? ' on' : ''}`} title={f.hint} onClick={() => use(f.id)}>
                {f.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="sound-shape" aria-label="Shape">
        <div className="sound-shape-head">
          <b>{current?.name ?? family(lane.sound).name}</b>
          <button disabled={isGenres} title={`What ${lensId ? lens.name : 'a plain lane'} starts this lane with: ${ours[0]!.name}`} onClick={() => use(ours[0]!.family, ours[0]!.settings)}>
            Genre’s sound
          </button>
        </div>
        <p className="sound-hint">
          {current?.hint ?? `${family(lane.sound).hint}.`}
          {current?.standIn && ` It stands in until there's ${current.standIn}.`}
        </p>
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
    </div>
  );
}
