/**
 * The action bar (07): appears when something is selected, and offers what can be done with it.
 * Typing a chord (Flow 2), clearing, deleting, and Ideas for exactly what's selected.
 *
 * Over a chord that sounds like something else, it says so and why, with "That's not it" for when
 * you disagree (FR-A9). After you change a chord, it says which lanes now clash with it; the
 * options for those are in the Ideas panel like everything else.
 *
 * "Why?" says what a chord does there, or what a note is to its chord: one line, and more if you ask
 * again (FR-X1, FR-X2).
 *
 * The Ideas panel takes its place while it's open, so there's one panel at a time.
 */

import { useEffect, useRef, useState } from 'react';
import { audition } from '../audio/audition';
import { clashesAfterChange } from '../engine/analysis/clashes';
import { describePitch, spanAt, type Fit } from '../engine/analysis/fit';
import { stripMarks, type StripMark } from '../engine/analysis/marks';
import { guessKey, roleOf } from '../engine/analysis/roles';
import { laneChords, placesIn } from '../engine/moves/place';
import { DRUM_ROW_BY_PITCH } from '../engine/lenses/drums';
import { getLens } from '../engine/lenses/lenses';
import { clearRanges, enterChord, fromChordRef, labelSpan, overrideReading } from '../engine/model/chords';
import { clearRows, deleteNotes } from '../engine/model/notes';
import { clipRanges, rangeAt, type Range } from '../engine/model/ranges';
import { currentPattern, patternTicks, type Lane } from '../engine/model/types';
import { formatChord, parseChordSymbol, type Chord } from '../engine/theory/chord';
import { useHarmony } from '../state/harmony';
import { getAppStore, useApp, type Selection } from '../state/store';
import { Explained } from './Explained';
import { IdeasPanel } from './IdeasPanel';
import { SoundPanel } from './SoundPanel';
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
  const { ranges } = selection;
  // The chord that's there, if it's the same in everything you selected.
  const there = new Set(ranges.map((r) => currentPattern(lane).chordSpans.find((s) => s.start === r.start && s.end === r.end)).map((s) => (s ? formatChord(fromChordRef(s.chord)) : '')));
  const [text, setText] = useState(there.size === 1 ? [...there][0]! : '');
  const [error, setError] = useState<string | null>(null);
  const [changed, setChanged] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const actions = getAppStore().getState();

  // Typing replaces the old chord.
  useEffect(() => inputRef.current?.select(), []);

  const mark = ranges.length === 1 ? stripMarks(song, lane, harmony).find((m) => clipRanges(ranges, m.start, m.end).length > 0) : undefined;
  const clashes = changed ? clashesAfterChange(song, ranges, lane.id) : [];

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
        actions.changeLane(lane.id, (l) => ranges.reduce((r, { start, end }) => enterChord(r, start, end, chord, getLens(song.lensId).texture), l));
        setChanged(true);
        // Play the new voicing: the notes on the first onset in the span.
        const entered = getAppStore().getState().song.lanes.find((l) => l.id === lane.id);
        const inSpan = entered ? currentPattern(entered).notes.filter((n) => rangeAt(ranges.slice(0, 1), n.start)) : [];
        const first = Math.min(...inSpan.map((n) => n.start));
        audition(lane, inSpan.filter((n) => n.start === first).map((n) => n.pitch));
      }}
    >
      <span className="action-where">
        {capital(beatsLabel(selection.ranges))} · {lane.name}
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
      <button type="button" onClick={() => actions.changeLane(lane.id, (l) => clearRanges(l, ranges))}>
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
            actions.select({ kind: 'span', laneId: c.laneId, ranges: c.ranges });
            actions.openIdeas(c.laneId);
          }}
        >
          {c.name}: {c.count} {c.count === 1 ? 'note clashes' : 'notes clash'} now
        </button>
      ))}
      <WhyChord lane={lane} ranges={ranges} />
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
        {capital(beatsLabel(selection.ranges))} · {lane.name}
        {rows && ` · ${rows}`}
      </span>
      <IdeasButton lane={lane} />
      <button onClick={() => actions.changeLane(lane.id, (l) => (selection.rows ? clearRows(l, selection.ranges, selection.rows) : clearRanges(l, selection.ranges)))}>Clear</button>
    </div>
  );
}

/** What the selected chord does between the ones around it. Also for a chord you didn't type. */
function WhyChord({ lane, ranges }: { lane: Lane; ranges: Range[] }) {
  const song = useApp((s) => s.song);
  const [open, setOpen] = useState(false);
  const chords = laneChords(song, lane);
  const place = ranges.length === 1 ? placesIn(chords, ranges) : [];
  if (place.length !== 1) return null;
  const { at, next, previous } = place[0]!;
  const around = chords.find((c) => c.start <= at.start && at.start < c.end)!;
  const i = chords.indexOf(around);
  const key = song.key ?? guessKey(chords.map((c) => ({ chord: c.chord, ticks: c.end - c.start })));
  const role = roleOf(at.chord, chords[(i + 1) % chords.length]?.chord ?? next, chords[(i - 1 + chords.length) % chords.length]?.chord ?? previous, key);
  return <Why open={open} setOpen={setOpen} what={formatChord(at.chord)} short={role.short} more={role.more} />;
}

/** One line when you ask, and the rest when you ask again. */
function Why({ open, setOpen, what, short, more }: { open: boolean; setOpen: (open: boolean) => void; what: string; short: string; more?: string | undefined }) {
  const [all, setAll] = useState(false);
  return (
    <span className="why-answer">
      <button type="button" className="quiet ideas-why" aria-expanded={open} title={`What ${what} does here`} onClick={() => setOpen(!open)}>
        Why?
      </button>
      {open && (
        <span role="status" aria-label={`Why ${what}`}>
          <Explained text={short} />{' '}
          {more && (all ? <Explained text={more} /> : <button type="button" className="quiet ideas-why" onClick={() => setAll(true)}>More</button>)}
        </span>
      )}
    </span>
  );
}

const FIT_WORDS: Record<Fit, string> = { tone: 'in the chord', colour: 'not in the chord, but sits well on it', clash: 'rubs against the chord' };

const FIT_MORE: Record<Fit, string> = {
  tone: 'It’s part of the chord, so it never rubs against it. Long notes and endings are usually one of these.',
  colour: 'It adds something the chord doesn’t have, and you can hold it. On a chord that pulls it may add tension, so listen.',
  clash: 'It’s a semitone away from an important note of the chord, or it changes what kind of chord it is. Short, on the way to another note, it’s fine. Long, it stands out: listen if you want that.',
};

/** What the selected note is to the chord under it: at once while note colours are on, else when you ask. */
function NoteFit({ lane, noteIds }: { lane: Lane; noteIds: string[] }) {
  const on = useApp((s) => s.noteColours);
  const [open, setOpen] = useState(false);
  const harmony = useHarmony();
  if (noteIds.length !== 1) return null;
  const note = currentPattern(lane).notes.find((n) => n.id === noteIds[0]);
  const span = note && spanAt(harmony, note.start);
  const chord = span?.base ?? span?.readings[0]?.chord;
  if (!note || !chord) return null;
  const { note: name, role, fit } = describePitch(note.pitch, chord);
  const line = `${name}: the ${role} of ${formatChord(chord)}, ${FIT_WORDS[fit]}`;
  return (
    <span className="note-fit">
      {on && <i className={`swatch ${fit}`} />}
      {on && !open && <Explained text={line} />}
      <Why open={open} setOpen={setOpen} what={name} short={`${line}.`} more={FIT_MORE[fit]} />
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
      {lane.function !== 'drums' && <NoteFit key={noteIds.join()} lane={lane} noteIds={noteIds} />}
    </div>
  );
}

export function ActionBar() {
  const selection = useApp((s) => s.selection);
  const ideasOpen = useApp((s) => s.ideas !== null);
  const soundOpen = useApp((s) => s.soundPanel !== null);
  const lane = useApp((s) => s.song.lanes.find((l) => l.id === s.selection?.laneId));
  if (ideasOpen) return <IdeasPanel />;
  if (soundOpen) return <SoundPanel />;
  if (!selection || !lane) return null;
  return (
    <div className="action-bar" role="toolbar" aria-label="Selection actions">
      {selection.kind === 'notes' ? (
        <NoteActions lane={lane} noteIds={selection.noteIds} />
      ) : lane.function === 'chords' ? (
        // Keyed by the span, so a new selection gets a fresh, focused input.
        <ChordActions key={`${lane.id}:${selection.ranges.map((r) => `${r.start}-${r.end}`).join()}`} lane={lane} selection={selection} />
      ) : (
        <RangeActions lane={lane} selection={selection} />
      )}
      <button className="quiet close" aria-label="Clear selection" onClick={() => getAppStore().getState().select(null)}>
        ×
      </button>
    </div>
  );
}
