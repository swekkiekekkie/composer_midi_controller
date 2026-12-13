import { describe, expect, it } from 'vitest';
import { getQuality } from '../theory/chord';
import { compose, doubleTime } from './compose';
import { DRUM_ROWS } from './drums';
import { getLens, LENSES } from './lenses';

const ALL = [...LENSES, getLens(null)];
const CHARS = { drums: /^[xXg.]*$/, chords: /^[xXn.-]*$/, bass: /^[RO3567ro.-]*$/ };
const rowIds = new Set(DRUM_ROWS.map((r) => r.id));
const FOUR = [0, 4, 8, 12];
const hits = (bar: string) => [...bar].flatMap((ch, i) => (ch === '.' || ch === '-' ? [] : [i]));

describe('lens data', () => {
  it.each(ALL.map((l) => [l.name, l] as const))('%s: every pattern is whole bars of 16 steps, in letters the parser knows', (_, lens) => {
    const bars = (list: string[], allowed: RegExp) => {
      expect([1, 2, 4]).toContain(list.length);
      for (const bar of list) {
        expect([0, 16]).toContain(bar.length);
        expect(bar).toMatch(allowed);
      }
    };
    for (const g of lens.grooves) for (const [row, list] of Object.entries(g.rows)) {
      expect(rowIds.has(row)).toBe(true);
      bars(list, CHARS.drums);
    }
    for (const [row, list] of Object.entries(lens.rows)) {
      expect(rowIds.has(row)).toBe(true);
      for (const r of list) bars(r.bars, CHARS.drums);
    }
    for (const f of lens.fills) for (const [row, steps] of Object.entries(f.rows)) {
      expect(rowIds.has(row)).toBe(true);
      expect(steps).toHaveLength(f.steps);
      expect(steps).toMatch(CHARS.drums);
    }
    for (const r of lens.chords) bars(r.bars, CHARS.chords);
    for (const r of lens.bass) bars(r.bars, CHARS.bass);
    for (const v of lens.vamps) {
      expect([4, 8, 16]).toContain(v.chords.reduce((sum, c) => sum + c[2], 0));
      for (const [, quality] of v.chords) expect(() => getQuality(quality)).not.toThrow();
      // One shape moved around means one kind of chord.
      if (v.parallel) expect(new Set(v.chords.map((c) => c[1])).size).toBe(1);
    }
    for (const list of [lens.grooves, lens.fills, lens.chords, lens.bass, lens.vamps, ...Object.values(lens.rows)]) {
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
      expect(new Set(list.map((x) => x.name)).size).toBe(list.length);
    }
  });

  it.each(['jazz-old', 'jazz-modern'])('%s keeps to the 8ths: swing on 8ths doesn’t move anything in between', (id) => {
    const lens = getLens(id);
    const bars = [...lens.grooves.flatMap((g) => Object.values(g.rows).flat()), ...Object.values(lens.rows).flat().flatMap((r) => r.bars), ...lens.chords.flatMap((c) => c.bars), ...lens.bass.flatMap((b) => b.bars)];
    for (const bar of bars) for (const s of hits(bar)) expect(s % 2, bar).toBe(0);
  });

  it('every house groove has four on the floor, except the one that says it doesn’t', () => {
    for (const lens of LENSES.filter((l) => l.group === 'House'))
      for (const g of lens.grooves) {
        const onBeats = g.rows.kick!.every((bar) => FOUR.every((s) => hits(bar).includes(s)));
        expect(onBeats, `${lens.name}: ${g.name}`).toBe(g.id !== 'broken-kick');
      }
  });
});

describe('breaks (D45)', () => {
  const breaks = LENSES.filter((l) => l.group === 'Breaks');

  it('keep the kick off the snares, start on it nearly always, and never play it on every beat', () => {
    expect(breaks.map((l) => l.id)).toEqual(['house-breaks', 'breakbeat']);
    for (const lens of breaks)
      for (const g of lens.grooves) {
        for (const bar of g.rows.kick!) for (const s of [4, 12]) expect(hits(bar), `${g.name}`).not.toContain(s);
        expect(hits(g.rows.kick![0]!)).toContain(0);
        // The first snare stays on beat 2. Only the second one moves.
        for (const bar of g.rows.snare!) expect(hits(bar), g.name).toContain(4);
      }
  });

  it('offer a swing only for breaks it was measured for, inside what was measured', () => {
    for (const g of getLens('breakbeat').grooves) {
      if (g.swing === undefined) continue;
      expect(g.heard).toBeDefined();
      expect(50 + 25 * g.swing).toBeGreaterThanOrEqual(51.5);
      expect(50 + 25 * g.swing).toBeLessThanOrEqual(63);
    }
  });

  it('at house tempo take chords and bass from house, without talking about a kick on every beat', () => {
    const lens = getLens('house-breaks');
    expect(lens.chords.map((c) => c.from)).toContain('Deep house');
    const borrowed = lens.bass.filter((b) => b.family === 'From house');
    expect(borrowed).toHaveLength(4);
    for (const r of [...lens.bass, ...lens.chords].filter((x) => x.from === 'House' || x.from === 'Deep house')) expect(`${r.family} ${r.hint}`).not.toMatch(/kick/i);
  });
});

describe('composing a subgenre (D41)', () => {
  const jazzy = getLens('jazzy-house');

  it('puts its own parts first, then borrowed ones with their source, then the rest of the base', () => {
    const froms = jazzy.vamps.map((v) => v.from);
    expect(froms[0]).toBeUndefined();
    expect(froms).toContain('Jazz, modern');
    expect(froms.at(-1)).toBe('House');
    expect(froms.lastIndexOf(undefined)).toBeLessThan(froms.findIndex((f) => f !== undefined));
  });

  it('keeps the time of the base: its first groove has the house kick and clap', () => {
    expect(jazzy.grooves[0]!.rows.kick).toEqual(getLens('house').grooves[0]!.rows.kick);
    expect(jazzy.anchors).toEqual(getLens('house').anchors);
  });

  it('borrows jazz phrasing at twice the speed', () => {
    expect(doubleTime('x-----x---------')).toBe('x--x----x--x----');
    expect(jazzy.chords.find((c) => c.id === 'charleston')!.bars).toEqual(['x--x----x--x----']);
    expect(() => doubleTime('x..x............')).toThrow();
  });

  it('never claims more than the original, and describes what it sounds like at the new speed', () => {
    expect(jazzy.rows.ride!.find((r) => r.id === 'swing')!.evidence).toBe('mine');
    expect(jazzy.chords.find((c) => c.id === 'charleston')!.evidence).toBe('derived');
    expect(jazzy.chords.find((c) => c.id === 'charleston')!.hint).toMatch(/On beats 1 and 3/);
  });

  it('can leave parts of the base out, and refuses a part that isn’t there', () => {
    expect(getLens('deep-house').fills.map((f) => f.id)).not.toContain('snare-run');
    const recipe = { id: 't', name: 'T', about: '', base: getLens('house'), feel: null };
    expect(() => compose({ ...recipe, take: [{ from: getLens('techno'), role: 'chords', ids: ['nope'] }] })).toThrow(/no "nope"/);
  });
});
