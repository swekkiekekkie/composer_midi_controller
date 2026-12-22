/// <reference types="node" />
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCENE_COLOURS } from './sceneColour';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

const variable = (name: string): string => {
  const m = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css);
  if (!m) throw new Error(`--${name} not found in styles.css`);
  return m[1]!.toLowerCase();
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const distance = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]!));

describe('scene colours (D81)', () => {
  const palette = Array.from({ length: SCENE_COLOURS }, (_, i) => variable(`scene-${i}`));

  it('are eight distinct colours', () => {
    expect(new Set(palette).size).toBe(SCENE_COLOURS);
  });

  it('never equal, or come close to, the selection ring or the accent that means playing', () => {
    for (const fn of ['select', 'accent']) {
      const colour = variable(fn);
      for (const [i, scene] of palette.entries()) expect(distance(scene, colour), `--scene-${i} against --${fn}`).toBeGreaterThan(60);
    }
  });
});
