/**
 * The Ideas panel (R2 and R3 in the redesign): named options for what you selected, in the action
 * bar's place. It's the one place the app proposes anything.
 *
 * Click an option, or walk through them with the arrow keys, to preview it: ghost notes in the
 * editor, and what you hear if the song is playing. Nothing starts playing by itself. "As it is"
 * goes back for comparison. Enter or Keep puts it in the song, Shift+Enter in a clone of the pattern; Escape or × drops it. "More like
 * this" adds close variations below the option, where they stay.
 *
 * The list has two halves, with a switch between them: for chords the chords and their rhythm, for other
 * lanes something new and what you can do with the notes you have. "Why?" tells why an idea works, when
 * to use it and how it goes wrong, only if you ask (FR-X1 to FR-X3).
 *
 * The list holds only what would change something in the selection. Select something else and the
 * idea you were trying stays selected, for the new selection; where it changes nothing, it says so.
 */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { VARIATIONS_PER_PRESS } from '../engine/ideas/build';
import { firstSection, ideasFor } from '../engine/ideas/ideas';
import type { Idea, IdeaFamily, Scope } from '../engine/ideas/types';
import { DRUM_ROW_BY_PITCH } from '../engine/lenses/drums';
import { getLens } from '../engine/lenses/lenses';
import { coversRange } from '../engine/model/ranges';
import { scenesHearing } from '../engine/model/arrangement';
import { currentPattern, patternTicks, type Id, type Lane } from '../engine/model/types';
import { getAppStore, useApp } from '../state/store';
import { genreForLens } from '../teach/genres';
import { Explained } from './Explained';
import { openReader } from './lookup';
import { isTyping } from './typing';
import { spreadOverColumns } from './columns';
import { beatsLabel } from './positions';

/** The narrowest column that fits most names on one line. */
const COLUMN_WIDTH = 206;

function scopeLabel(lane: Lane, scope: Scope): string {
  const parts = [];
  if (scope.noteIds) parts.push(`${scope.noteIds.length} selected ${scope.noteIds.length === 1 ? 'note' : 'notes'}`);
  else if (coversRange(scope.ranges, { start: 0, end: patternTicks(currentPattern(lane)) })) parts.push('whole pattern');
  else parts.push(beatsLabel(scope.ranges));
  if (scope.rows) parts.push(scope.rows.map((p) => DRUM_ROW_BY_PITCH.get(p)?.label ?? p).join(', '));
  return parts.join(' · ');
}

/** The idea a variation belongs to. */
const baseId = (id: string) => id.split('~')[0]!;

function moreLikeThis(laneId: Id, scope: Scope, families: IdeaFamily[], active: Idea): void {
  const store = getAppStore().getState();
  const base = baseId(active.id);
  const open = store.variations[laneId] ?? {};
  const next = { ...open, [base]: (open[base] ?? 0) + VARIATIONS_PER_PRESS };
  const known = new Set(families.flatMap((f) => f.ideas.map((i) => i.id)));
  const fresh = ideasFor(store.song, laneId, scope, next, active.id).flatMap((f) => f.ideas).find((i) => !known.has(i.id) && !isIdle(i));
  store.openVariations(laneId, base, next[base]!);
  if (fresh) store.setPreview(fresh);
}

/** Does nothing to what's selected. */
const isIdle = (idea: Idea) => idea.current || !!idea.unavailable;

/** The families to show: without the ideas that change nothing, but always with the selected one. */
function listed(families: IdeaFamily[], active: Idea | null, showAll: boolean, section: string | undefined): IdeaFamily[] {
  const shown = families.map((f) => ({ ...f, ideas: f.ideas.filter((i) => showAll || !isIdle(i) || i.id === active?.id) })).filter((f) => f.ideas.length > 0);
  if (!active?.family || active.family.section !== section || shown.some((f) => f.ideas.some((i) => i.id === active.id))) return shown;
  // It isn't offered at all for this selection.
  const { id, name } = active.family;
  if (shown.some((f) => f.id === id)) return shown.map((f) => (f.id === id ? { ...f, ideas: [active, ...f.ideas] } : f));
  return [{ id, name, ideas: [active] }, ...shown];
}

export function IdeasPanel() {
  const open = useApp((s) => s.ideas);
  const lane = useApp((s) => s.song.lanes.find((l) => l.id === open?.laneId));
  if (!open || !lane) return null;
  return <Panel key={lane.id} lane={lane} scope={open.scope} />;
}

function Panel({ lane, scope }: { lane: Lane; scope: Scope }) {
  const song = useApp((s) => s.song);
  const preview = useApp((s) => s.preview);
  const variations = useApp((s) => s.variations[lane.id]);
  const active = preview?.idea ?? null;
  const [showAll, setShowAll] = useState(false);
  const everything = useMemo(() => ideasFor(song, lane.id, scope, variations, active?.id), [song, lane.id, scope, variations, active?.id]);
  const all = everything.flatMap((f) => f.ideas);
  const sections = [...new Set(everything.flatMap((f) => f.section ?? []))];
  const [chosen, setChosen] = useState(() => firstSection(lane, scope, everything));
  const section = sections.includes(chosen ?? '') ? chosen : sections[0];
  const half = useMemo(() => everything.filter((f) => f.section === section), [everything, section]);
  const here = half.flatMap((f) => f.ideas);
  const [why, setWhy] = useState(false);
  // Only what changes something here, and the one you've selected. When nothing does, all of it, with why.
  const idle = here.filter((i) => isIdle(i) && i.id !== active?.id).length;
  const nothing = !here.some((i) => !isIdle(i));
  const families = useMemo(() => listed(half, active, showAll || nothing, section), [half, active, showAll, nothing, section]);
  const actions = getAppStore().getState();
  const activeBase = active && all.find((i) => i.id === baseId(active.id));
  const canMore = !!activeBase && activeBase.more > (variations?.[activeBase.id] ?? 0);
  const boxRef = useRef<HTMLDivElement>(null);
  const [columnCount, setColumnCount] = useState(() => Math.floor(window.innerWidth / COLUMN_WIDTH));
  const columns = spreadOverColumns(families, (f) => f.ideas.length + 1.2, columnCount);

  // The page gets room for the panel below the lanes, and the lane it's about stays in view.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    // The button that opened it would otherwise take Enter for itself.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    const room = () => {
      document.documentElement.style.setProperty('--dock', `${box.offsetHeight}px`);
      setColumnCount(Math.floor(box.offsetWidth / COLUMN_WIDTH));
    };
    room();
    const observer = new ResizeObserver(room);
    observer.observe(box);
    document.querySelector('.lane-row.focused')?.scrollIntoView({ block: 'nearest' });
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty('--dock');
    };
  }, []);

  useEffect(() => {
    if (active) boxRef.current?.querySelector(`[data-idea="${CSS.escape(active.id)}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      const store = getAppStore().getState();
      const usable = families.map((f) => f.ideas.filter((i) => !i.unavailable)).filter((f) => f.length > 0);
      const flat = usable.flat();
      const at = flat.findIndex((i) => i.id === store.preview?.idea.id);
      const column = usable.findIndex((f) => f.some((i) => i.id === store.preview?.idea.id));
      const go = (idea: Idea | null | undefined) => store.setPreview(idea ?? null);
      if (e.key === 'ArrowDown') go(flat[Math.min(at + 1, flat.length - 1)]);
      else if (e.key === 'ArrowUp') go(at > 0 ? flat[at - 1] : null); // above the first one: as it is
      else if (e.key === 'ArrowRight') go(usable[Math.min(column + 1, usable.length - 1)]?.[0]);
      else if (e.key === 'ArrowLeft') go(column > 0 ? usable[column - 1]![0] : null);
      else if (e.key === 'Enter' && store.preview && !boxRef.current?.contains(e.target as Node)) store.keepPreview(e.shiftKey); // a button you tabbed to in the panel keeps its own Enter
      else return;
      e.preventDefault();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [families]);

  const lens = getLens(song.lensId);
  return (
    <section className="ideas-panel" ref={boxRef} aria-label="Ideas" onMouseDown={(e) => e.target instanceof Element && e.target.closest('button') && e.preventDefault()}>
      <header className="ideas-head">
        <strong>Ideas for {lane.name}</strong>
        <span className="ideas-scope">{scopeLabel(lane, scope)}</span>
        {sections.length > 1 && (
          <span className="ideas-sections" role="group" aria-label="Kind of ideas">
            {sections.map((name) => (
              <button key={name} aria-pressed={name === section} onClick={() => setChosen(name)}>
                {name}
              </button>
            ))}
          </span>
        )}
        <button className={`idea as-is${active ? '' : ' active'}`} aria-pressed={!active} title="Go back to your own notes, to compare" onClick={() => actions.setPreview(null)}>
          As it is
        </button>
        <span className="ideas-space" />
        <button
          disabled={!canMore}
          title={active ? 'Add close variations of this one' : 'Pick an idea first'}
          onClick={() => active && moreLikeThis(lane.id, scope, everything, active)}
        >
          More like this
        </button>
        <button disabled={!active || active.current} title="Put this in a copy of the pattern, and leave the original as it was (Shift+Enter)" onClick={() => actions.keepPreview(true)}>
          Keep on a clone
        </button>
        <button className="keep" disabled={!active || active.current} title="Put this in the song (Enter)" onClick={() => actions.keepPreview()}>
          Keep
        </button>
        <button className="quiet close" aria-label="Close ideas" title="Close without changing anything (Escape)" onClick={() => actions.closeIdeas()}>
          ×
        </button>
      </header>
      <div className="ideas-scroll">
        <div className="ideas-families">
          {columns.map((column) => (
            <div key={column[0]!.id} className="ideas-column">
              {column.map((family) => (
                <div key={family.id} className="idea-family" role="group" aria-label={family.name}>
                  <h3>{family.name}</h3>
                  {family.ideas.map((idea) => (
                    <button
                      key={idea.id}
                      data-idea={idea.id}
                      className={`idea${idea.id === active?.id ? ' active' : ''}${idea.variation ? ' variation' : ''}${isIdle(idea) ? ' idle' : ''}`}
                      aria-pressed={idea.id === active?.id}
                      disabled={!!idea.unavailable && idea.id !== active?.id}
                      title={idea.unavailable ?? idea.hint}
                      onClick={() => actions.setPreview(idea)}
                    >
                      <span>{idea.name}</span>
                      {idea.current && <span className="idea-tag">no change</span>}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <footer className="ideas-foot" role="status">
        {active ? (
          <>
            {active.current && (
              <strong className="ideas-warning">No change here{active.unavailable ? `: ${active.unavailable}` : ': what you selected already sounds like this.'}</strong>
            )}
            <span>
              <Explained text={active.hint} />
            </span>
            {active.why && (
              <button className="quiet ideas-why" aria-expanded={why} onClick={() => setWhy(!why)}>
                Why?
              </button>
            )}
            {active.from && <span className="ideas-from">From {active.from}.</span>}
            {active.heard && <span className="ideas-from">Hear it in {active.heard}.</span>}
            <HeardWhere lane={lane} />
            {why && active.why && (
              <dl className="why" aria-label={`Why ${active.name}`}>
                <WhyLine name="Why it works" text={active.why.why} />
                <WhyLine name="When to use it" text={active.why.when} />
                <WhyLine name="Watch out" text={active.why.careful} />
              </dl>
            )}
          </>
        ) : (
          <span>
            <b>{lens.name}.</b> <Explained text={lens.about} />
            {genreForLens(song.lensId) && (
              <button className="quiet ideas-read" onClick={() => openReader('genres', genreForLens(song.lensId)!.id)}>
                Read more
              </button>
            )}
          </span>
        )}
        {nothing && !active && <span className="ideas-from">Nothing in the list would change what you selected.</span>}
        {!nothing && idle > 0 && (
          <button className="quiet ideas-idle" aria-pressed={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Hide' : 'Show'} {idle} that {idle === 1 ? 'changes' : 'change'} nothing here
          </button>
        )}
      </footer>
      {lane.function === 'drums' && <FeelLine own={active?.swing} />}
    </section>
  );
}

/**
 * In song mode a previewed idea sounds in every block whose scene plays this pattern, not only in the scene
 * you are editing, so when the song plays you may hear nothing of it for a while. Say where.
 */
function HeardWhere({ lane }: { lane: Lane }) {
  const song = useApp((s) => s.song);
  if (song.playMode !== 'song' || song.arrangement.length === 0) return null;
  const pattern = currentPattern(lane);
  const where = scenesHearing(song, lane.id, pattern.id);
  return (
    <span className="ideas-from" data-testid="heard-where">
      {where.length ? `Heard where pattern ${pattern.name} plays in the song: ${where.join(', ')}.` : `No block of the song plays pattern ${pattern.name} of ${lane.name} unmuted, so you won't hear it in the song.`}
    </span>
  );
}

function WhyLine({ name, text }: { name: string; text: string | undefined }) {
  if (!text) return null;
  return (
    <div>
      <dt>{name}</dt>
      <dd>
        <Explained text={text} />
      </dd>
    </div>
  );
}

/** How the genre usually moves, and how the break you're trying does, to use if you like. The lens never sets it by itself. */
function FeelLine({ own }: { own?: number | undefined }) {
  const song = useApp((s) => s.song);
  const before = useApp((s) => s.feelBefore);
  const { feel } = getLens(song.lensId);
  const actions = getAppStore().getState();
  if (!feel) return null;
  const percent = (amount: number) => `${Math.round(amount * 100)}%`;
  return (
    <div className="feel-line" role="group" aria-label="Tempo and swing">
      <span>
        <Explained text={feel.text} />
      </span>
      {own !== undefined && (
        <button
          aria-pressed={song.swing.amount === own && song.swing.grid === 16}
          title="How much this break swings on the record. Your tempo stays."
          onClick={() => actions.tryFeel({ tempo: song.tempo, swing: { amount: own, grid: 16 } })}
        >
          This break’s own: {percent(own)} swing
        </button>
      )}
      {feel.presets.map((p) => (
        <button
          key={p.name}
          aria-pressed={song.tempo === p.tempo && song.swing.amount === p.swing && song.swing.grid === p.grid}
          title="Set the song's tempo and swing"
          onClick={() => actions.tryFeel({ tempo: p.tempo, swing: { amount: p.swing, grid: p.grid } })}
        >
          {p.name}: {p.tempo} bpm, {percent(p.swing)} swing
        </button>
      ))}
      {before && (
        <button className="quiet" onClick={() => actions.restoreFeel()}>
          Put back {before.tempo} bpm, {percent(before.swing.amount)} swing
        </button>
      )}
    </div>
  );
}
