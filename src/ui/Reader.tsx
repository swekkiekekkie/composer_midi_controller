/**
 * The reader: a page about each genre, and all the words, next to your music while it plays (P9).
 * Opens with ? in the top bar, on the genre you're in. Nothing here changes the song.
 */

import { useEffect, useRef, useState } from 'react';
import { GENRES, genreForLens, type GenrePage } from '../teach/genres';
import { WORDS } from '../teach/words';
import { useApp } from '../state/store';
import { Explained, WordText } from './Explained';
import { closeReader, openReader, useLookup } from './lookup';

function Genre({ page }: { page: GenrePage }) {
  return (
    <article className="reader-page">
      <h2>{page.name}</h2>
      <p>
        <Explained text={page.intro} />
      </p>
      <h3>What makes it what it is</h3>
      {page.points.map((p) => (
        <section key={p.title}>
          <h4>{p.title}</h4>
          <p>
            <Explained text={p.text} />
          </p>
        </section>
      ))}
      {page.steps && (
        <>
          <h3>Build it up</h3>
          <p>In this order. Hear each step before the next.</p>
          <ol>
            {page.steps.map((s) => (
              <li key={s}>
                <Explained text={s} />
              </li>
            ))}
          </ol>
        </>
      )}
      <h3>Listen to</h3>
      <ul>
        {page.listen.map((l) => (
          <li key={l.record}>
            <b>{l.record}.</b> <Explained text={l.what} />
          </li>
        ))}
      </ul>
      {page.myths && (
        <>
          <h3>Often said, but not true</h3>
          <ul>
            {page.myths.map((m) => (
              <li key={m}>
                <Explained text={m} />
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="reader-trust">
        <b>How sure is this?</b> {page.trust}
      </p>
    </article>
  );
}

function Words({ open }: { open: string | null }) {
  const [search, setSearch] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const wanted = search.trim().toLowerCase();
  const found = WORDS.filter((w) => !wanted || [w.name, w.short, ...(w.forms ?? [])].some((t) => ` ${t.toLowerCase()}`.includes(` ${wanted}`)));
  useEffect(() => {
    if (open) listRef.current?.querySelector(`[data-word="${open}"]`)?.scrollIntoView({ block: 'start' });
  }, [open]);
  const go = (id: string) => {
    setSearch('');
    openReader('words', id);
  };
  return (
    <div className="reader-words" ref={listRef}>
      <input type="search" aria-label="Find a word" placeholder="Find a word" value={search} onChange={(e) => setSearch(e.target.value)} />
      {[...new Set(found.map((w) => w.group))].map((group) => (
        <section key={group}>
          <h3>{group}</h3>
          {found
            .filter((w) => w.group === group)
            .map((w) => (
              <div key={w.id} data-word={w.id} className={`reader-word${w.id === open ? ' on' : ''}`}>
                <h4>{w.name}</h4>
                <WordText word={w} onSee={go} />
              </div>
            ))}
        </section>
      ))}
      {found.length === 0 && <p>Nothing found.</p>}
    </div>
  );
}

export function Reader() {
  const reader = useLookup((s) => s.reader);
  const lensId = useApp((s) => s.song.lensId);
  useEffect(() => {
    if (!reader) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || (e.target instanceof HTMLElement && !e.target.closest('.reader'))) return;
      e.stopImmediatePropagation();
      closeReader();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [reader]);
  const open = reader !== null;
  // The lanes and what's docked below them make room, so you can read and go on working.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement.style;
    root.setProperty('--reader', 'min(420px, 100vw)');
    return () => void root.removeProperty('--reader');
  }, [open]);
  if (!reader) return null;
  const page = GENRES.find((g) => g.id === reader.id) ?? genreForLens(lensId) ?? GENRES[0]!;
  return (
    <aside className="reader" aria-label="Words and genres">
      <header>
        <div className="segmented" role="tablist" aria-label="What to read">
          <button role="tab" aria-selected={reader.page === 'genres'} className={reader.page === 'genres' ? 'active' : ''} onClick={() => openReader('genres')}>
            Genres
          </button>
          <button role="tab" aria-selected={reader.page === 'words'} className={reader.page === 'words' ? 'active' : ''} onClick={() => openReader('words')}>
            Words
          </button>
        </div>
        {reader.page === 'genres' && (
          <select aria-label="Genre page" value={page.id} onChange={(e) => openReader('genres', e.target.value)}>
            {GENRES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        )}
        <button className="quiet" aria-label="Close reader" title="Close" onClick={closeReader}>
          ×
        </button>
      </header>
      <div className="reader-body" key={`${reader.page}:${reader.page === 'genres' ? page.id : ''}`}>
        {reader.page === 'genres' ? <Genre page={page} /> : <Words open={reader.id} />}
      </div>
    </aside>
  );
}
