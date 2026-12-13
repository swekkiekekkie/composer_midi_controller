/** What's being looked up: a word in a small card, or the reader with its pages. */

import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';

interface Lookup {
  /** The word's id, and the place on screen it was clicked. */
  card: { wordId: string; x: number; top: number; bottom: number } | null;
  reader: { page: 'genres' | 'words'; id: string | null } | null;
}

export const lookupStore = createStore<Lookup>()(() => ({ card: null, reader: null }));
export const useLookup = <T,>(selector: (s: Lookup) => T): T => useStore(lookupStore, selector);

export function showWord(wordId: string, at: DOMRect): void {
  lookupStore.setState({ card: { wordId, x: at.left, top: at.top, bottom: at.bottom } });
}
export const closeCard = () => lookupStore.setState({ card: null });
export function openReader(page: 'genres' | 'words', id: string | null = null): void {
  lookupStore.setState({ card: null, reader: { page, id } });
}
export const closeReader = () => lookupStore.setState({ reader: null });
