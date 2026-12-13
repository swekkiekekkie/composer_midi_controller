/**
 * The action bar (07): appears when something is selected, and offers what can be done with it.
 * Typing a chord (Flow 2), clearing, deleting, and Ideas for exactly what's selected.
 *
 * Over a chord that sounds like something else, it says so and why, with "That's not it" for when
 * you disagree (FR-A9). After you change a chord, it says which lanes now clash with it; the
 * options for those are in the Ideas panel like everything else.
 *
 * The Ideas panel takes its place while it's open, so there's one panel at a time.
 */

import { useEffect, useRef, useState } from 'react';
import { audition } from '../audio/audition';
import { clashesAfterChange } from '../engine/analysis/clashes';
import { describePitch, spanAt, type Fit } from '../engine/analysis/fit';
import { stripMarks, type StripMark } from '../engine/analysis/marks';
import { DRUM_ROW_BY_PITCH } from '../engine/lenses/drums';
import { getLens } from '../engine/lenses/lenses';
import { clearSpan, enterChord, fromChordRef, labelSpan, overrideReading } from '../engine/model/chords';
import { deleteNotes } from '../engine/model/notes';
import { currentPattern, patternTicks, type Lane } from '../engine/model/types';
import { formatChord, parseChordSymbol, type Chord } from '../engine/theory/chord';
import { useHarmony } from '../state/harmony';
import { getAppStore, useApp, type Selection } from '../state/store';
import { IdeasPanel } from './IdeasPanel';
import { beatsLabel } from './positions';

type SpanSelection = Extract<Selection, { kind: 'span' }>;

function IdeasButton({ lane }: { lane: Lane }) {
  return (
    <button type="button" className="ideas-button" title="Options for what's selected (I)" onClick={() => getAppStore().getState().openIdeas(lane.id)}>
      Ideas
    </button>
  );
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Some beats of a chords lane: type a chord. */
function ChordActions({ lane, selection }: { lane: Lane; selection: SpanSelection }) {
  const song = useApp((s) => s.song);
  const harmony = useHarmony();
  const existing = currentPattern(lane).chordSpans.find((s) => s.start === selection.start && s.end === selection.end);
  const [text, setText] = useState(existing ? formatChord(fromChordRef(existing.chord)) : '');
  const [error, setError] = useState<string | null>(null);
  const [changed, setChanged] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const actions = getAppStore().getState();

  // Typing replaces the old chord.
  useEffect(() => inputRef.current?.select(), []);

  const mark = stripMarks(song, lane, harmony).find((m) => m.start < selection.end && m.end > selection.start);
  const clashes = changed ? clashesAfterChange(song, selection.start, selection.end, lane.id) : [];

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
        actions.changeLane(lane.id, (l) => enterChord(l, selection.start, selection.end, chord, getLens(song.lensId).texture));
        setChanged(true);
        // Play the new voicing: the notes on the first onset in the span.
        const entered = getAppStore().getState().song.lanes.find((l) => l.id === lane.id);
        const inSpan = entered ? currentPattern(entered).notes.filter((n) => n.start >= selection.start && n.start < selection.end) : [];
        const first = Math.min(...inSpan.map((n) => n.start));
        audition(lane, inSpan.filter((n) => n.start === first).map((n) => n.pitch));
      }}
    >
      <span className="action-where">
        {capital(beatsLabel(selection.start, selection.end))} · {lane.name}
      </span>
      <label className="chord-input">
        <span>Chord</span>
        <input
          ref={inputRef}
          autoFocus
          aria-label="Chord"
          value={text}
          placeholder="e.g. Am9"
          spellCheck={false}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // No chord starts with an I, so it can open the ideas from here too.
            const { selectionStart, selectionEnd } = e.currentTarget;
            const untouched = selectionStart === 0 && selectionEnd === text.length;
            if (e.key.toLowerCase() === 'i' && !e.ctrlKey && !e.metaKey && untouched) {
              e.preventDefault();
              e.stopPropagation();
              actions.openIdeas(lane.id);
            }
          }}
        />
      </label>
      <button type="submit">Set</button>
      <button type="button" onClick={() => actions.changeLane(lane.id, (l) => clearSpan(l, selection.start, selection.end))}>
        Clear
      </button>
      <IdeasButton lane={lane} />
      {error && <span className="action-error">{error}</span>}
      {clashes.map((c) => (
        <button
          key={c.laneId}
          type="button"
          className="clash-offer"
          title="See what you could do about it. Nothing has been changed."
          onClick={() => {
            actions.focusLane(c.laneId);
            actions.select({ kind: 'span', laneId: c.laneId, start: c.start, end: c.end });
            actions.openIdeas(c.laneId);
          }}
        >
          {c.name}: {c.count} {c.count === 1 ? 'note clashes' : 'notes clash'} now
        </button>
      ))}
      {mark && clashes.length === 0 && <MarkActions lane={lane} mark={mark} />}
    </form>
  );
}

/** Why a chord sounds like something else, and what you can say back. */
function MarkActions({ lane, mark }: { lane: Lane; mark: StripMark }) {
  const actions = getAppStore().getState();
  const length = patternTicks(currentPattern(lane));
  const start = mark.start % length;
  const end = start + (mark.end - mark.start);
  const reject = (chord: Chord) => actions.changeLane(lane.id, (l) => overrideReading(l, start, end, mark.chord, chord));
  return (
    <span className="mark-actions" role="group" aria-label="How it sounds">
      <span className="mark-why">{mark.why}</span>
      <button type="button" title="Write this chord down. Your notes stay as they are." onClick={() => actions.changeLane(lane.id, (l) => labelSpan(l, start, end, mark.chord))}>
        Call it {formatChord(mark.chord)}
      </button>
      {mark.typed ? (
        <button type="button" title={`Keep reading it as ${formatChord(mark.typed)}, until the notes change`} onClick={() => reject(mark.typed!)}>
          That’s not it
        </button>
      ) : (
        mark.alternatives.map((chord) => (
          <button key={formatChord(chord)} type="button" title={`Read it as ${formatChord(chord)} instead, until the notes change`} onClick={() => reject(chord)}>
            No, {formatChord(chord)}
          </button>
        ))
      )}
    </span>
  );
}

/** Some beats of a bass, lead or drums lane. */
function RangeActions({ lane, selection }: { lane: Lane; selection: SpanSelection }) {
  const actions = getAppStore().getState();
  const rows = selection.rows?.map((p) => DRUM_ROW_BY_PITCH.get(p)?.label ?? p).join(', ');
  return (
    <div className="action-bar-content">
      <span className="action-where">
        {capital(beatsLabel(selection.start, selection.end))} · {lane.name}
        {rows && ` · ${rows}`}
      </span>
      <IdeasButton lane={lane} />
      <button onClick={() => actions.changeLane(lane.id, (l) => clearSelected(l, selection))}>Clear</button>
    </div>
  );
}

/** Empty the selected beats, or only the selected drum rows in them. */
export function clearSelected(lane: Lane, { start, end, rows }: SpanSelection): Lane {
  if (!rows) return clearSpan(lane, start, end);
  return deleteNotes(lane, currentPattern(lane).notes.filter((n) => n.start >= start && n.start < end && rows.includes(n.pitch)).map((n) => n.id));
}

const FIT_WORDS: Record<Fit, string> = { tone: 'in the chord', colour: 'not in the chord, but sits well on it', clash: 'rubs against the chord' };

/** What the selected note is to the chord under it. Only while note colours are on. */
function NoteFit({ lane, noteIds }: { lane: Lane; noteIds: string[] }) {
  const on = useApp((s) => s.noteColours);
  const harmony = useHarmony();
  if (!on || noteIds.length !== 1) return null;
  const note = currentPattern(lane).notes.find((n) => n.id === noteIds[0]);
  const span = note && spanAt(harmony, note.start);
  const chord = span?.base ?? span?.readings[0]?.chord;
  if (!note || !chord) return null;
  const { note: name, role, fit } = describePitch(note.pitch, chord);
  return (
    <span className="note-fit">
      <i className={`swatch ${fit}`} />
      {name}: the {role} of {formatChord(chord)}, {FIT_WORDS[fit]}
    </span>
  );
}

function NoteActions({ lane, noteIds }: { lane: Lane; noteIds: string[] }) {
  const actions = getAppStore().getState();
  return (
    <div className="action-bar-content">
      <span className="action-where">
        {noteIds.length} {noteIds.length === 1 ? 'note' : 'notes'} · {lane.name}
      </span>
      <IdeasButton lane={lane} />
      <button
        onClick={() => {
          actions.changeLane(lane.id, (l) => deleteNotes(l, noteIds));
          actions.select(null);
        }}
      >
        Delete
      </button>
      {lane.function !== 'drums' && <NoteFit lane={lane} noteIds={noteIds} />}
    </div>
  );
}

export function ActionBar() {
  const selection = useApp((s) => s.selection);
  const ideasOpen = useApp((s) => s.ideas !== null);
  const lane = useApp((s) => s.song.lanes.find((l) => l.id === s.selection?.laneId));
  if (ideasOpen) return <IdeasPanel />;
  if (!selection || !lane) return null;
  return (
    <div className="action-bar" role="toolbar" aria-label="Selection actions">
      {selection.kind === 'notes' ? (
        <NoteActions lane={lane} noteIds={selection.noteIds} />
      ) : lane.function === 'chords' ? (
        // Keyed by the span, so a new selection gets a fresh, focused input.
        <ChordActions key={`${lane.id}:${selection.start}:${selection.end}`} lane={lane} selection={selection} />
      ) : (
        <RangeActions lane={lane} selection={selection} />
      )}
      <button className="quiet close" aria-label="Clear selection" onClick={() => getAppStore().getState().select(null)}>
        ×
      </button>
    </div>
  );
}
