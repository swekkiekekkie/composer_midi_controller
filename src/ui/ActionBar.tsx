/**
 * The action bar (07): appears when something is selected, and offers what can be done with
 * it: entering a chord over a span (Flow 2), deleting notes, editing through the analysed
 * chords lane (Flow 4), the clashes such an edit leaves (they take priority), and locking notes
 * for re-rolls (FR-T2). Moves and "why?" join in later milestones.
 */

import { useState } from 'react';
import { audition } from '../audio/audition';
import { entryRhythm, getLens } from '../engine/lenses/lenses';
import { clearSpan, enterChord, fromChordRef } from '../engine/model/chords';
import { deleteNotes, toggleLock } from '../engine/model/notes';
import { TICKS_PER_BEAT, formatPosition } from '../engine/model/time';
import { currentPattern } from '../engine/model/types';
import { formatChord, parseChordSymbol } from '../engine/theory/chord';
import { getAppStore, useApp, type Selection } from '../state/store';
import { AnalysisActions, ClashActions } from './AnalysisActions';

function SpanActions({ selection }: { selection: Extract<Selection, { kind: 'span' }> }) {
  const lane = useApp((s) => s.song.lanes.find((l) => l.id === selection.laneId));
  const lensId = useApp((s) => s.song.lensId);
  const existing = lane ? currentPattern(lane).chordSpans.find((s) => s.start === selection.start && s.end === selection.end) : undefined;
  const [text, setText] = useState(existing ? formatChord(fromChordRef(existing.chord)) : '');
  const [error, setError] = useState<string | null>(null);

  if (!lane) return null;
  const actions = getAppStore().getState();
  const where = `Bars ${formatPosition(selection.start)}–${formatPosition(selection.end - TICKS_PER_BEAT)} · ${lane.name}`;

  return (
    <form
      className="action-bar-content"
      onSubmit={(e) => {
        e.preventDefault();
        const chord = parseChordSymbol(text);
        if (!chord) {
          setError('Not a chord symbol I know');
          return;
        }
        setError(null);
        actions.changeLane(lane.id, (l) => enterChord(l, selection.start, selection.end, chord, getLens(lensId).texture, entryRhythm(getLens(lensId))));
        // Play the new voicing: the notes on the first onset in the span.
        const entered = getAppStore().getState().song.lanes.find((l) => l.id === lane.id);
        const inSpan = entered ? currentPattern(entered).notes.filter((n) => n.start >= selection.start && n.start < selection.end) : [];
        const first = Math.min(...inSpan.map((n) => n.start));
        audition(lane, inSpan.filter((n) => n.start === first).map((n) => n.pitch));
      }}
    >
      <span className="action-where">{where}</span>
      <label className="chord-input">
        <span>Chord</span>
        <input
          autoFocus
          aria-label="Chord"
          value={text}
          placeholder="e.g. Am9"
          spellCheck={false}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <button type="submit">Set</button>
      <button type="button" onClick={() => actions.changeLane(lane.id, (l) => clearSpan(l, selection.start, selection.end))}>
        Clear
      </button>
      {error && <span className="action-error">{error}</span>}
    </form>
  );
}

function NoteActions({ selection }: { selection: Extract<Selection, { kind: 'notes' }> }) {
  const lane = useApp((s) => s.song.lanes.find((l) => l.id === selection.laneId));
  if (!lane) return null;
  const actions = getAppStore().getState();
  const count = selection.noteIds.length;
  const tools = getAppStore().getState().toolsOpen[lane.id] ?? false;
  const chosen = new Set(selection.noteIds);
  const allLocked = currentPattern(lane).notes.filter((n) => chosen.has(n.id)).every((n) => n.locked);
  return (
    <div className="action-bar-content">
      <span className="action-where">
        {count} {count === 1 ? 'note' : 'notes'} · {lane.name}
      </span>
      <button
        onClick={() => {
          actions.changeLane(lane.id, (l) => deleteNotes(l, selection.noteIds));
          actions.select(null);
        }}
      >
        Delete
      </button>
      {tools && (
        <button
          title="Locked notes stay when the lane re-rolls (L)"
          onClick={() => actions.changeLane(lane.id, (l) => toggleLock(l, selection.noteIds))}
        >
          {allLocked ? 'Unlock' : 'Lock'}
        </button>
      )}
    </div>
  );
}

export function ActionBar() {
  const selection = useApp((s) => s.selection);
  const pending = useApp((s) => s.pendingClashes);
  if (!selection && !pending) return null;
  const store = getAppStore().getState();
  return (
    <div className="action-bar" role="toolbar" aria-label="Selection actions">
      {pending ? (
        <ClashActions pending={pending} />
      ) : selection!.kind === 'span' ? (
        // Keyed by the span, so a new selection gets a fresh, focused input.
        <SpanActions key={`${selection!.laneId}:${selection!.start}:${selection!.end}`} selection={selection!} />
      ) : selection!.kind === 'analysis' ? (
        <AnalysisActions key={`analysis:${selection!.start}:${selection!.end}`} selection={selection!} />
      ) : (
        <NoteActions selection={selection!} />
      )}
      <button
        className="quiet close"
        aria-label={pending ? 'Keep and close' : 'Clear selection'}
        onClick={() => (pending ? store.setPendingClashes(null) : store.select(null))}
      >
        ×
      </button>
    </div>
  );
}
