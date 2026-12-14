import { describe, expect, it } from 'vitest';
import { LENSES } from '../engine/lenses/lenses';
import { GENRES, genreForLens } from './genres';
import { pieces, whereToHear } from './link';
import { WORDS, WORD_BY_ID } from './words';

const marked = (text: string) => pieces(text).flatMap((p) => (typeof p === 'string' ? [] : [`${p.text}=${p.word.id}`]));

describe('words', () => {
  it('have their own id, name and forms, and point to words that exist', () => {
    expect(WORD_BY_ID.size).toBe(WORDS.length);
    const forms = WORDS.flatMap((w) => w.forms ?? []);
    expect(new Set(forms).size).toBe(forms.length);
    for (const w of WORDS) {
      for (const f of w.forms ?? []) expect(f).toBe(f.toLowerCase());
      for (const s of w.see ?? []) expect(WORD_BY_ID.has(s), `${w.id} → ${s}`).toBe(true);
    }
  });

  it('can be heard where they say', () => {
    for (const w of WORDS) if (w.hear) expect(whereToHear(w.hear), w.id).toMatch(/^With the .+ genre, under Ideas for (drums|chords|bass|lead): “.+”/);
  });

  it('are found in a text once each, the longest one first, and not inside other words', () => {
    expect(marked('Ghost notes and swing. More swing, on the offbeats.')).toEqual(['Ghost notes=ghost', 'swing=swing', 'offbeats=offbeat']);
    expect(marked('A chord every three 16ths, so it keeps slipping against the beat.')).toEqual(['every three 16ths=threes']);
    expect(marked('Swinging ridership on the G7thing')).toEqual([]);
    expect(pieces('An open hat.').map((p) => (typeof p === 'string' ? p : `[${p.text}]`)).join('')).toBe('An [open hat].');
    // Not where the word means something else (the check of these texts found these).
    expect(marked('Open hats just off the beat, a kick that walks like a break, roots four a bar.')).toEqual(['Open hats=open-hat', 'break=break', 'roots=root']);
    expect(marked('G♯: the major 7th of Amaj7')).toEqual(['major 7th=seventh']);
    expect(pieces('More swing', ['swing'])).toEqual(['More swing']);
  });

  it('cover the descriptions: most have at least one word to look up', () => {
    const hints = LENSES.filter((l) => ['House', 'Breaks'].includes(l.group)).flatMap((l) => [...l.grooves, ...l.chords, ...l.bass, ...l.vamps].map((x) => x.hint));
    expect(hints.filter((h) => marked(h).length > 0).length / hints.length).toBeGreaterThan(0.6);
    // And none is a wall of them.
    expect(Math.max(...hints.map((h) => marked(h).length))).toBeLessThanOrEqual(5);
  });
});

describe('genre pages', () => {
  it('there is one for every lens', () => {
    for (const lens of LENSES) expect(genreForLens(lens.id), lens.name).toBeDefined();
    for (const g of GENRES) for (const id of g.lensIds) expect(LENSES.some((l) => l.id === id), id).toBe(true);
  });
});
