/**
 * A text in which the words we can explain have a faint dotted line (FR-X5). Click one for a small
 * card. Nothing explains itself unless you ask (D21).
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { pieces, whereToHear } from '../teach/link';
import { WORD_BY_ID, type Word } from '../teach/words';
import { closeCard, openReader, showWord, useLookup } from './lookup';

export function Explained({ text, skip }: { text: string; skip?: string[] }) {
  return (
    <>
      {pieces(text, skip).map((p, i) =>
        typeof p === 'string' ? (
          p
        ) : (
          <button key={i} type="button" className="explain" title="What’s this?" onClick={(e) => showWord(p.word.id, e.currentTarget.getBoundingClientRect())}>
            {p.text}
          </button>
        ),
      )}
    </>
  );
}

/** What there is to say about a word. Used in the card and in the reader. */
export function WordText({ word, onSee }: { word: Word; onSee: (id: string) => void }) {
  const hear = word.hear && whereToHear(word.hear);
  return (
    <>
      <p>
        <Explained text={word.short} skip={[word.id]} />
      </p>
      {word.more && (
        <p className="word-more">
          <Explained text={word.more} skip={[word.id]} />
        </p>
      )}
      {hear && (
        <p className="word-hear">
          <b>Hear it here.</b> {hear}
        </p>
      )}
      {word.see && (
        <p className="word-see">
          See also{' '}
          {word.see.map((id, i) => (
            <span key={id}>
              {i > 0 && ', '}
              <button type="button" className="explain" onClick={() => onSee(id)}>
                {WORD_BY_ID.get(id)!.name}
              </button>
            </span>
          ))}
        </p>
      )}
    </>
  );
}

const WIDTH = 340;

/** The card for the word you clicked. Closes on Escape or a click elsewhere. */
export function WordCard() {
  const card = useLookup((s) => s.card);
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const word = card && WORD_BY_ID.get(card.wordId);

  useLayoutEffect(() => setHeight(ref.current?.offsetHeight ?? 0), [card]);
  useEffect(() => {
    if (!card) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) closeCard();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation(); // only the card, not the panel behind it
      closeCard();
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [card]);

  if (!card || !word) return null;
  const below = card.bottom + 8 + height <= window.innerHeight;
  const top = below ? card.bottom + 6 : Math.max(8, card.top - height - 6);
  const left = Math.max(8, Math.min(card.x, window.innerWidth - WIDTH - 8));
  return (
    <div className="word-card" ref={ref} role="dialog" aria-label={word.name} style={{ top, left, width: WIDTH }}>
      <header>
        <strong>{word.name}</strong>
        <button type="button" className="quiet" aria-label="Close" onClick={closeCard}>
          ×
        </button>
      </header>
      {/* Words inside the card open in its place. */}
      <WordText word={word} onSee={(id) => showWord(id, new DOMRect(card.x, card.top, 0, card.bottom - card.top))} />
      <button type="button" className="word-all" onClick={() => openReader('words', word.id)}>
        All words
      </button>
    </div>
  );
}
