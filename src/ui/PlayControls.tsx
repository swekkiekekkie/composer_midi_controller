/**
 * "Lanes that play" in the focused lane's header (M3, FR-T1–T5).
 *
 * - **Re-roll** replaces the lane's notes straight away (F9), keeping locked notes and rows.
 *   Undo takes a roll back; the numbered chips go back to any recent roll (FR-T3).
 * - **Rhythm** (chords and bass): from the lens, built against another lane (double, sparser,
 *   fill gaps, answer: R10), or spread as N hits over M steps (R3).
 * - **Skeleton** (lead and bass): one note per chord, from the chords (M9).
 *
 * A chords lane with notes but no chord entered plays a placeholder chord, and says so (S4).
 */

import { sameNotes, type RhythmSource } from '../engine/generators/generate';
import { AGAINST_MODES, type AgainstMode } from '../engine/generators/rhythm';
import { currentPattern, type Lane } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';

function sourceValue(source: RhythmSource): string {
  return source.kind === 'against' ? `against:${source.laneId}` : source.kind;
}

function RhythmPicker({ lane }: { lane: Lane }) {
  const lanes = useApp((s) => s.song.lanes);
  const source = useApp((s) => s.rhythmSources[lane.id]) ?? { kind: 'lens' };
  const store = getAppStore().getState();
  const others = lanes.filter((l) => l.id !== lane.id);
  // A source pointing at a removed lane falls back to the lens.
  const shown: RhythmSource = source.kind === 'against' && !others.some((l) => l.id === source.laneId) ? { kind: 'lens' } : source;
  const set = (next: RhythmSource) => store.setRhythmSource(lane.id, next);

  return (
    <>
      <label className="mini-field">
        <span>Rhythm</span>
        <select
          aria-label={`${lane.name} rhythm`}
          value={sourceValue(shown)}
          onChange={(e) => {
            const v = e.target.value;
            if (v === 'lens') set({ kind: 'lens' });
            else if (v === 'spread') set({ kind: 'spread', hits: 3, steps: 8 });
            else set({ kind: 'against', laneId: v.slice('against:'.length), mode: 'answer' });
          }}
        >
          <option value="lens">lens</option>
          {others.map((l) => (
            <option key={l.id} value={`against:${l.id}`}>
              against {l.name}
            </option>
          ))}
          <option value="spread">spread</option>
        </select>
      </label>
      {shown.kind === 'against' && (
        <div className="segmented small play-modes" role="radiogroup" aria-label={`${lane.name} build against mode`}>
          {AGAINST_MODES.map((m) => (
            <button
              key={m.id}
              role="radio"
              aria-checked={shown.mode === m.id}
              className={shown.mode === m.id ? 'active' : ''}
              onClick={() => set({ ...shown, mode: m.id as AgainstMode })}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}
      {shown.kind === 'spread' && (
        <div className="mini-field spread-field">
          <input
            type="number"
            min={1}
            max={shown.steps}
            aria-label="Hits"
            value={shown.hits}
            onChange={(e) => set({ ...shown, hits: Math.max(1, Math.min(shown.steps, Number(e.target.value) || 1)) })}
          />
          <span>hits over</span>
          <input
            type="number"
            min={2}
            max={16}
            aria-label="Steps"
            value={shown.steps}
            onChange={(e) => {
              const steps = Math.max(2, Math.min(16, Number(e.target.value) || 2));
              set({ ...shown, steps, hits: Math.min(shown.hits, steps) });
            }}
          />
          <span>steps</span>
        </div>
      )}
    </>
  );
}

export function PlayControls({ lane }: { lane: Lane }) {
  const rolls = useApp((s) => s.rolls[lane.id]) ?? [];
  const store = getAppStore().getState();
  const pattern = currentPattern(lane);
  const current = rolls.findIndex((r) => sameNotes(r, pattern.notes));
  const pitched = lane.function === 'chords' || lane.function === 'bass';
  const placeholder = lane.function === 'chords' && pattern.notes.length > 0 && pattern.chordSpans.length === 0;

  return (
    <div className="play-controls" aria-label={`${lane.name} plays`} role="group">
      {pitched && <RhythmPicker lane={lane} />}
      <div className="lane-buttons">
        {(lane.function === 'lead' || lane.function === 'bass') && (
          <button
            aria-label={`Skeleton for ${lane.name}`}
            title="One note per chord, from the chords: guide tones for a lead, roots for a bass"
            onClick={() => store.makeSkeleton(lane.id)}
          >
            Skeleton
          </button>
        )}
        <button
          aria-label={`Re-roll ${lane.name}`}
          title={
            lane.function === 'lead'
              ? 'A new skeleton variation'
              : lane.function === 'drums'
                ? 'A new groove from the lens. Locked rows and hits stay.'
                : 'A new rhythm on the same chords. Locked notes stay.'
          }
          onClick={() => store.reroll(lane.id)}
        >
          ⟳ Re-roll
        </button>
      </div>
      {rolls.length > 0 && (
        <div className="roll-chips" role="group" aria-label={`${lane.name} recent rolls`}>
          <span>Rolls</span>
          {rolls.map((_, i) => (
            <button
              key={i}
              aria-label={`Roll ${i + 1}`}
              aria-pressed={i === current}
              className={i === current ? 'active' : ''}
              title="Go back to this roll"
              onClick={() => store.pickRoll(lane.id, i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
      {placeholder && (
        <p className="play-note" role="note">
          Placeholder chord: select a span above the notes and type a chord to replace it.
        </p>
      )}
      {lane.function === 'drums' && <p className="play-note">Lock a row with its padlock, or Alt-click a hit to lock it.</p>}
    </div>
  );
}
