/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { stepRecorder } from './steps.ts';

/**
 * S9, old jazz: a melody built on the chords (04). Covers what M2 supports: the analysed
 * chords lane reading the chords, note colours, and step 5, editing bar 3 through the analysed
 * chords lane, with the clash in the lead marked and moved to the nearest chord tone.
 */

const ROW_HEIGHT = 10; // PianoRoll.tsx
const TOP_PITCH = 108; // FULL_RANGE.high

/** Select a span in the chord strip by beats (0-based, end exclusive) and enter a chord. */
async function enterChord(page: Page, fromBeat: number, toBeat: number, beats: number, symbol: string) {
  const box = (await page.locator('.chord-strip').boundingBox())!;
  const x = (beat: number) => box.x + ((beat + 0.5) / beats) * box.width;
  await page.mouse.move(x(fromBeat), box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(x(toBeat - 1), box.y + box.height / 2, { steps: 3 });
  await page.mouse.up();
  await page.getByLabel('Chord', { exact: true }).fill(symbol);
  await page.getByLabel('Chord', { exact: true }).press('Enter');
}

/** Click a note into the focused piano roll at a pitch and a beat (one-step note). */
async function addNote(page: Page, pitch: number, beat: number, beats: number) {
  const svg = (await page.locator('.roll-svg').boundingBox())!;
  const scroll = (await page.locator('.roll-scroll').boundingBox())!;
  const y = svg.y + (TOP_PITCH - pitch) * ROW_HEIGHT + ROW_HEIGHT / 2;
  expect(y > scroll.y && y < scroll.y + scroll.height).toBe(true);
  await page.mouse.click(svg.x + ((beat + 0.1) / beats) * svg.width, y);
}

test('S9: old jazz, editing through the analysed chords lane', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's9-old-jazz');
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // Step 1: jazz lens, a 4-bar chords lane with C6 | A7 | Dm7 | G7.
  await page.getByLabel('Lens').selectOption({ label: 'Jazz, old' });
  await page.getByRole('button', { name: '+ Add lane' }).click();
  await page.getByRole('button', { name: 'Chords', exact: true }).click();
  const symbols = ['C6', 'A7', 'Dm7', 'G7'];
  for (const [bar, symbol] of symbols.entries()) await enterChord(page, bar * 4, bar * 4 + 4, 16, symbol);
  await page.keyboard.press('Escape');

  // The analysed chords lane reads them back.
  const analysed = page.locator('.analysed-span:not(.empty) .analysed-name');
  await expect(analysed).toHaveText(['C6', 'A7', 'Dm7', 'G7']);
  await step('chords-read');

  // A lead line in bar 3: G, E, F (the enclosure from step 3).
  await page.getByRole('button', { name: '+ Add lane' }).click();
  await page.getByRole('button', { name: 'Lead', exact: true }).click();
  await addNote(page, 67, 8, 16);
  await addNote(page, 64, 9, 16);
  await addNote(page, 65, 10, 16);
  const leadNotes = page.locator('.piano-roll .roll-note:not(.repeat)');
  await expect(leadNotes).toHaveCount(3);
  await page.keyboard.press('Escape');
  await step('lead-line');

  // Step 5: set bar 3 to Fm7 through the analysed chords lane, for the chords and the lead.
  await page.getByRole('button', { name: /^Analysed chord at 3\.1/ }).click();
  const input = page.getByLabel('Analysed chord', { exact: true });
  await expect(input).toHaveValue('Dm7');
  await input.fill('Fm7');
  await expect(page.getByRole('checkbox', { name: 'Chords' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Lead' })).toBeChecked();
  await step('analysed-edit');
  await input.press('Enter');

  // The chords lane took Fm7; the lead's E now clashes and is marked.
  await expect(analysed.nth(2)).toHaveText('Fm7');
  await expect(page.getByRole('group', { name: 'Clashes' })).toContainText('1 clash with Fm7 in Lead, bar 3');
  await expect(page.locator('.piano-roll .roll-note.marked')).toHaveCount(1);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(1);
  await step('clash-marked');

  // Move it to the nearest chord tone: E becomes E♭, and nothing clashes any more.
  await page.getByRole('button', { name: 'Nearest chord tone' }).click();
  await expect(page.locator('.piano-roll .roll-note.marked')).toHaveCount(0);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('clash-resolved');

  // Colours can be switched off.
  await page.getByRole('button', { name: 'Colour notes by fit' }).click();
  await expect(page.locator('.piano-roll .roll-note[class*="fit-"]')).toHaveCount(0);
});
