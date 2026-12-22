/**
 * Songs saved by the build that was live on GitHub Pages (version 4 saves, from fd68643, plus hand-made
 * version 1-3 saves) still load, lose nothing, and sound the same. See __fixtures__/compat/README.md.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sceneCycleTicks } from './arrangement';
import { cellOf, selectScene } from './scenes';
import { parseSong, serializeSong } from './serialize';
import { TICKS_PER_BAR } from './time';
import { currentPattern, type Song } from './types';
import { eventsInWindow } from '../playback/events';
import { isFamilyId, LEGACY_SOUNDS } from '../sound/families';

interface Fixture {
  kind: 'random' | 'hand';
  text: string;
  events: Record<string, { l: string; p: number; v: number; t: number; d: number }[]>;
}
const dir = join(import.meta.dirname, '__fixtures__', 'compat');
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const fixtures = files.map((f) => [f, JSON.parse(readFileSync(join(dir, f), 'utf8')) as Fixture] as const);

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const round = (n: number) => Math.round(n * 1e4) / 1e4;
const key = (e: { l: string; t: number; p: number; v: number; d: number }) => `${e.l}|${String(e.t).padStart(10, '0')}|${e.p}|${e.v}|${e.d}`;

describe('corpus size', () => {
  it('actually contains music to compare', () => {
    const counts = fixtures.flatMap(([, f]) => Object.values(f.events).map((e) => e.length));
    expect(counts.reduce((a, b) => a + b, 0)).toBeGreaterThan(3000);
    expect(counts.filter((n) => n === 0).length).toBeGreaterThan(0); // fully muted or empty scenes too
  });
  it('has a meaningful corpus', () => {
    expect(fixtures.length).toBeGreaterThanOrEqual(35);
    expect(fixtures.filter(([, f]) => f.kind === 'hand').length).toBeGreaterThanOrEqual(10);
  });
});

describe.each(fixtures)('%s', (_name, fx) => {
  const raw = JSON.parse(fx.text) as Raw;
  const song = parseSong(fx.text)!;

  it('loads and round-trips', () => {
    expect(song).not.toBeNull();
    const again = parseSong(serializeSong(song))!;
    expect(again).toEqual(song);
    expect(serializeSong(again)).toBe(serializeSong(song));
  });

  it('is structurally sound', () => {
    expect(song.version).toBe(5);
    expect(song.scenes.length).toBeGreaterThanOrEqual(1);
    expect(song.scenes.some((s) => s.id === song.currentSceneId)).toBe(true);
    for (const l of song.lanes) {
      expect(l.patterns.some((p) => p.id === l.currentPatternId)).toBe(true);
      expect('resting' in l).toBe(false);
      for (const p of l.patterns) {
        expect(Number.isInteger(p.lengthBars) && p.lengthBars >= 1 && p.lengthBars <= 16).toBe(true);
        for (const n of p.notes) for (const v of [n.pitch, n.start, n.duration, n.velocity]) expect(Number.isFinite(v)).toBe(true);
      }
      if (l.volume !== undefined) expect(l.volume >= 0 && l.volume <= 100).toBe(true);
      expect(isFamilyId(l.sound)).toBe(true);
    }
    for (const s of song.scenes) {
      expect(Object.keys(s.cells).sort()).toEqual(song.lanes.map((l) => l.id).sort());
      for (const l of song.lanes) expect(l.patterns.some((p) => p.id === s.cells[l.id]!.patternId)).toBe(true);
    }
    const current = song.scenes.find((s) => s.id === song.currentSceneId)!;
    for (const l of song.lanes) expect({ patternId: l.currentPatternId, muted: l.muted }).toEqual(cellOf(current, l));
    for (const b of song.arrangement) {
      expect(song.scenes.some((s) => s.id === b.sceneId)).toBe(true);
      expect(b.repeats).toBe(1);
    }
    expect(Number.isFinite(song.tempo)).toBe(true);
  });

  it('loses nothing', () => {
    expect(song.name).toBe(raw.version >= 3 ? raw.name : 'Untitled');
    expect(song.tempo).toBe(raw.tempo);
    expect(song.swing).toEqual(raw.swing);
    expect(song.key).toEqual(raw.key);
    expect(song.lensId).toBe(raw.lensId);
    expect(song.lanes.map((l) => l.id)).toEqual(raw.lanes.map((l: Raw) => l.id));
    raw.lanes.forEach((rl: Raw, i: number) => {
      const l = song.lanes[i]!;
      expect(l.name).toBe(rl.name);
      expect(l.function).toBe(rl.function);
      expect(l.channel).toBe(rl.channel);
      if (isFamilyId(rl.sound)) expect(l.sound).toBe(rl.sound);
      else if (LEGACY_SOUNDS[rl.sound]) expect(l.sound).toBe(LEGACY_SOUNDS[rl.sound]);
      const settings = Object.entries(rl.soundSettings ?? {}).filter(([, v]) => typeof v === 'number' && v >= 0 && v <= 100);
      expect(Object.entries(l.soundSettings ?? {}).sort()).toEqual(settings.sort());
      const kit = Object.entries(rl.kitMap ?? {}).filter(([k, v]) => /^\d+$/.test(k) && Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 127);
      expect(Object.entries(l.kitMap ?? {}).sort()).toEqual(kit.sort());
      expect(l.patterns.map((p) => p.id)).toEqual(rl.patterns.map((p: Raw) => p.id));
      rl.patterns.forEach((rp: Raw, j: number) => {
        const p = l.patterns[j]!;
        expect(p.name).toBe(raw.version <= 3 ? rp.name.replace(/^Pattern (?=\d+$)/, '') : rp.name);
        const bars = rp.lengthBars ?? raw.loopBars;
        expect(p.lengthBars).toBe(Math.min(16, Math.max(1, Math.round(bars))));
        // Every note, including hidden ones past the pattern end, only without the old lock flag.
        expect(p.notes).toEqual(rp.notes.map(({ locked: _l, ...n }: Raw) => n));
        expect(p.chordSpans).toEqual(rp.chordSpans);
        expect(p.readingOverrides).toEqual(rp.readingOverrides);
      });
    });
  });

  it('scenes are the old scenes, in order, one block each when there are two or more', () => {
    const rawScenes: Raw[] = raw.version >= 4 ? raw.scenes : [{ id: 'x' }];
    expect(song.scenes).toHaveLength(rawScenes.length);
    if (raw.version >= 4) expect(song.scenes.map((s) => [s.id, s.name])).toEqual(rawScenes.map((s) => [s.id, s.name]));
    expect(song.arrangement.map((b) => b.sceneId)).toEqual(rawScenes.length >= 2 ? song.scenes.map((s) => s.id) : []);
    expect(song.currentSceneId).toBe(raw.version >= 4 ? raw.currentSceneId : song.scenes[0]!.id);
  });

  it('every scene sounds the same as it did', () => {
    // Saves before version 4 had no scene ids; the one scene gets a fresh id on load, so match by order.
    const oldIds = Object.keys(fx.events);
    expect(oldIds).toHaveLength(song.scenes.length);
    for (const [i, scene] of song.scenes.entries()) {
      const s: Song = selectScene(song, scene.id);
      const now = eventsInWindow(s, 0, 16 * TICKS_PER_BAR, sceneCycleTicks(song, scene.id)).map((e) => ({ l: e.laneId, p: e.pitch, v: e.velocity, t: round(e.tick), d: round(e.duration) }));
      expect(now.map(key).sort()).toEqual(fx.events[oldIds[i]!]!.map(key).sort());
    }
  });

  it('keeps every lane current pattern readable after selecting each scene', () => {
    for (const scene of song.scenes) for (const l of selectScene(song, scene.id).lanes) expect(() => currentPattern(l)).not.toThrow();
  });
});
