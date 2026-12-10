/// <reference lib="dom" />
/**
 * Shared steps for the scenario tests: a clean start, lanes, chords and notes entered the way
 * you would with the mouse.
 */

import { expect, type Page } from '@playwright/test';

const ROW_HEIGHT = 10; // PianoRoll.tsx
const TOP_PITCH = 108; // FULL_RANGE.high in registers.ts
const VIEW_HEIGHT = 240; // PianoRoll.tsx

/** Open the app with an empty library. */
export async function freshStart(page: Page): Promise<void> {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

export async function addLane(page: Page, fn: 'Chords' | 'Bass' | 'Lead' | 'Drums'): Promise<void> {
  await page.getByRole('button', { name: '+ Add lane' }).click();
  await page.getByRole('button', { name: fn, exact: true }).click();
}

/** Focus a lane by clicking its thin strip (it must not be focused already). */
export async function focusLane(page: Page, name: string): Promise<void> {
  await page.locator(`[data-lane="${name}"] .lane-strip`).click();
}

/**
 * In the focused chords lane, select beats [fromBeat, toBeat) in the chord strip and enter a
 * chord. `beats` is how many beats the strip shows (the song's longest pattern).
 */
export async function enterChord(page: Page, fromBeat: number, toBeat: number, beats: number, symbol: string): Promise<void> {
  const box = (await page.locator('.chord-strip').boundingBox())!;
  const x = (beat: number) => box.x + ((beat + 0.5) / beats) * box.width;
  await page.mouse.move(x(fromBeat), box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(x(toBeat - 1), box.y + box.height / 2, { steps: 3 });
  await page.mouse.up();
  const input = page.getByLabel('Chord', { exact: true });
  await input.fill(symbol);
  await input.press('Enter');
  await page.keyboard.press('Escape');
}

/**
 * Click a note into the focused piano roll at `pitch`, starting at `beat` (of `beats` shown),
 * then drag its right edge so it lasts `lengthBeats`. Scrolls the pitch into view first.
 */
export async function addNote(page: Page, pitch: number, beat: number, beats: number, lengthBeats = 0.25): Promise<void> {
  const rowTop = (TOP_PITCH - pitch) * ROW_HEIGHT;
  await page.locator('.roll-scroll').evaluate((el, top) => (el.scrollTop = Math.max(0, top - (el.clientHeight || 240) / 2)), rowTop);
  const svg = (await page.locator('.roll-svg').boundingBox())!;
  const scroll = (await page.locator('.roll-scroll').boundingBox())!;
  const y = svg.y + rowTop + ROW_HEIGHT / 2;
  expect(y > scroll.y && y < scroll.y + Math.min(scroll.height, VIEW_HEIGHT)).toBe(true);
  const xAt = (b: number) => svg.x + (b / beats) * svg.width;
  await page.mouse.click(xAt(beat) + 2, y);
  if (lengthBeats > 0.25) {
    const edge = xAt(beat + 0.25) - 2;
    await page.mouse.move(edge, y);
    await page.mouse.down();
    await page.mouse.move(xAt(beat + lengthBeats) - 1, y, { steps: 4 });
    await page.mouse.up();
  }
  await page.keyboard.press('Escape');
}

/** The analysed chords lane's top readings, one per span with a reading. */
export function analysedNames(page: Page) {
  return page.locator('.analysed-span:not(.empty) .analysed-name');
}

/** Notes in the focused piano roll (not the faint repeats). */
export function rollNotes(page: Page) {
  return page.locator('.piano-roll .roll-note:not(.repeat)');
}

/** The onset ticks of the focused piano roll's notes, sorted, without duplicates. */
export async function rollOnsets(page: Page): Promise<number[]> {
  const starts = await rollNotes(page).evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-start'))));
  return [...new Set(starts)].sort((a, b) => a - b);
}

/** The pitches in the focused piano roll, sorted, without duplicates. */
export async function rollPitches(page: Page): Promise<number[]> {
  const pitches = await rollNotes(page).evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-pitch'))));
  return [...new Set(pitches)].sort((a, b) => a - b);
}

/** Steps (16ths) to ticks. */
export const steps = (...s: number[]) => s.map((n) => n * 24);

/** The steps (1-based, as labelled) where a drum row has a hit. */
export async function drumRow(page: Page, row: string): Promise<number[]> {
  const labels = await page
    .locator(`[role="gridcell"][aria-pressed="true"]`)
    .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));
  return labels
    .filter((l) => l.startsWith(`${row} step `) && !l.includes('(repeat)'))
    .map((l) => Number(/step (\d+)/.exec(l)![1]))
    .sort((a, b) => a - b);
}

/** Every hit in the drum grid, as "Row step N" labels: a fingerprint of the groove. */
export async function drumHits(page: Page): Promise<string[]> {
  const labels = await page
    .locator(`[role="gridcell"][aria-pressed="true"]`)
    .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));
  return labels.filter((l) => !l.includes('(repeat)')).map((l) => l.replace(' (locked)', ''));
}

/** Switch on the analysed chords lane and note colours (off by default). */
export async function showAnalysis(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Show chord analysis' }).click();
}

/** Open a focused lane's rhythm tools (closed by default). */
export async function openTools(page: Page, lane: string): Promise<void> {
  await page.getByRole('button', { name: `Rhythm tools for ${lane}` }).click();
}
