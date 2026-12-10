/**
 * Action bar contents for the analysed chords lane (D17, Flow 4, FR-A4, FR-A5).
 *
 * `AnalysisActions`: with a span of the analysed lane selected, type a chord and choose which
 * lanes it reaches. Chords lanes take the chord; other lanes keep their pitches, and any note
 * that now clashes is marked. By default the chords and lead lanes are ticked and bass lanes
 * aren't, since the bass usually decides the chord rather than following it.
 *
 * `ClashActions`: after such an edit, the marked notes wait for a choice: move them to the
 * nearest chord tone, keep them, or redo the span (a new skeleton note, or the new root for a bass).
 */

import { useState } from 'react';
import { audition } from '../audio/audition';
import { applyAnalysedChord, moveToChordTones, notesInSpan } from '../engine/analysis/apply';
import { redoSpan } from '../engine/generators/generate';
import { currentPattern } from '../engine/model/types';
import { entryRhythm, getLens } from '../engine/lenses/lenses';
import { fromChordRef, toChordRef } from '../engine/model/chords';
import { TICKS_PER_BAR, TICKS_PER_BEAT, formatPosition, type Tick } from '../engine/model/time';
import { formatChord, parseChordSymbol } from '../engine/theory/chord';
import { useHarmony } from '../state/harmony';
import { getAppStore, useApp, type PendingClashes, type Selection } from '../state/store';
import { spanAt } from '../engine/analysis/fit';

function barsLabel(start: Tick, end: Tick): string {
  const first = Math.floor(start / TICKS_PER_BAR) + 1;
  const last = Math.floor((end - 1) / TICKS_PER_BAR) + 1;
  return first === last ? `bar ${first}` : `bars ${first}–${last}`;
}

export function AnalysisActions({ selection }: { selection: Extract<Selection, { kind: 'analysis' }> }) {
  const lanes = useApp((s) => s.song.lanes).filter((l) => l.function !== 'drums');
  const lensId = useApp((s) => s.song.lensId);
  const spans = useHarmony();
  const top = spanAt(spans, selection.start)?.readings[0];
  const [text, setText] = useState(top ? formatChord(top.chord) : '');
  const [chosen, setChosen] = useState(() => new Set(lanes.filter((l) => l.function !== 'bass').map((l) => l.id)));
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="action-bar-content"
      onSubmit={(e) => {
        e.preventDefault();
        const chord = parseChordSymbol(text);
        if (!chord) return setError('Not a chord symbol I know');
        if (chosen.size === 0) return setError('Pick at least one lane');
        setError(null);
        const store = getAppStore().getState();
        const result = applyAnalysedChord(store.song.lanes, chosen, selection.start, selection.end, chord, getLens(lensId).texture, entryRhythm(getLens(lensId)));
        for (const lane of result.changed) store.changeLane(lane.id, () => lane);
        const firstChords = result.changed[0];
        if (firstChords) {
          // Play the new chord's first stab, as when entering one in a chords lane (D32).
          const ids = new Set(notesInSpan(firstChords, selection.start, selection.end));
          const inSpan = currentPattern(firstChords).notes.filter((n) => ids.has(n.id));
          const first = Math.min(...inSpan.map((n) => n.start));
          audition(firstChords, inSpan.filter((n) => n.start === first).map((n) => n.pitch));
        }
        store.setPendingClashes(
          result.clashes.length ? { chord: toChordRef(chord), start: selection.start, end: selection.end, clashes: result.clashes } : null,
        );
        store.select(null);
      }}
    >
      <span className="action-where">
        Bars {formatPosition(selection.start)}–{formatPosition(selection.end - TICKS_PER_BEAT)} · Analysed chords
      </span>
      <label className="chord-input">
        <span>Chord</span>
        <input autoFocus aria-label="Analysed chord" value={text} placeholder="e.g. Fm7" spellCheck={false} onChange={(e) => setText(e.target.value)} />
      </label>
      <fieldset className="apply-to">
        <legend>Apply to</legend>
        {lanes.length === 0 && <span className="action-where">no lanes yet</span>}
        {lanes.map((lane) => (
          <label key={lane.id}>
            <input
              type="checkbox"
              checked={chosen.has(lane.id)}
              onChange={(e) => {
                const next = new Set(chosen);
                if (e.target.checked) next.add(lane.id);
                else next.delete(lane.id);
                setChosen(next);
              }}
            />
            {lane.name}
          </label>
        ))}
      </fieldset>
      <button type="submit">Apply</button>
      {error && <span className="action-error">{error}</span>}
    </form>
  );
}

export function ClashActions({ pending }: { pending: PendingClashes }) {
  const lanes = useApp((s) => s.song.lanes);
  const store = getAppStore().getState();
  const count = pending.clashes.reduce((sum, c) => sum + c.noteIds.length, 0);
  const names = pending.clashes.map((c) => lanes.find((l) => l.id === c.laneId)?.name ?? 'a lane');
  const chord = fromChordRef(pending.chord);

  return (
    <div className="action-bar-content" role="group" aria-label="Clashes">
      <span className="clash-summary">
        {count} {count === 1 ? 'clash' : 'clashes'} with {formatChord(chord)} in {names.join(', ')}, {barsLabel(pending.start, pending.end)}
      </span>
      <button
        onClick={() => {
          for (const clash of pending.clashes) store.changeLane(clash.laneId, (l) => moveToChordTones(l, clash.noteIds, chord));
          store.setPendingClashes(null);
        }}
      >
        Nearest chord tone
      </button>
      <button onClick={() => store.setPendingClashes(null)}>Keep</button>
      <button
        title="Replace what's in this span: a bass moves to the new root, a lead gets one guide tone of the new chord"
        onClick={() => {
          for (const clash of pending.clashes) store.changeLane(clash.laneId, (l) => redoSpan(l, pending.start, pending.end, chord));
          store.setPendingClashes(null);
        }}
      >
        Redo {barsLabel(pending.start, pending.end)}
      </button>
    </div>
  );
}
