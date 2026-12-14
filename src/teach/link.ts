/** Finding the words we can explain in a text, and where you can hear one. */

import { getLens } from '../engine/lenses/lenses';
import { functionName } from '../engine/model/song';
import { WORDS, type Hear, type Word } from './words';

export type Piece = string | { word: Word; text: string };

const FORMS = WORDS.flatMap((w) => (w.forms ?? []).map((form) => [form, w] as const)).sort((a, b) => b[0].length - a[0].length);
const WORD_BY_FORM = new Map(FORMS);
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Longest first, so "ghost note" wins from "ghost". Not inside another word: "swing" isn't in "swinging".
const PATTERN = new RegExp(`(?<![\\p{L}\\p{N}-])(${FORMS.map(([f]) => escape(f)).join('|')})(?![\\p{L}\\p{N}])`, 'giu');

/** A text in pieces, with each word we can explain marked the first time it comes up. */
export function pieces(text: string, skip: string[] = []): Piece[] {
  const result: Piece[] = [];
  const seen = new Set(skip);
  let at = 0;
  for (const match of text.matchAll(PATTERN)) {
    const word = WORD_BY_FORM.get(match[0].toLowerCase())!;
    if (seen.has(word.id)) continue;
    seen.add(word.id);
    if (match.index > at) result.push(text.slice(at, match.index));
    result.push({ word, text: match[0] });
    at = match.index + match[0].length;
  }
  if (at < text.length) result.push(text.slice(at));
  return result;
}

/** "With the House genre, under Ideas for drums: “90s house”." Null when the genre no longer has it. */
export function whereToHear({ lensId, lane, role, id, notice }: Hear): string | null {
  const lens = getLens(lensId);
  const list: { id: string; name: string }[] = role.startsWith('rows:') ? (lens.rows[role.slice(5)] ?? []) : lens[role as 'grooves' | 'chords' | 'bass' | 'vamps' | 'fills'];
  const item = list.find((x) => x.id === id);
  if (lens.id !== lensId || !item) return null;
  return `With the ${lens.name} genre, under Ideas for ${functionName(lane).toLowerCase()}: “${item.name}”.${role === 'vamps' ? ' It’s only offered for bars that are still empty.' : ''}${notice ? ` ${notice}` : ''}`;
}
