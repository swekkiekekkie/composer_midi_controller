/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, addNote, analysedNames, enterChord, focusLane, freshStart, openTools, rollNotes, rollOnsets, showAnalysis, steps } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S9, old jazz: a melody built on the chords (04). Covers step 1 (the chords comp in the lens's
 * swing rhythm), step 2 (a skeleton for the lead: E | C♯ | F | B), step 4 with the tritone sub
 * typed, and step 5, editing bar 3 through the analysed chords lane, with the clash in the lead
 * marked, moved to the nearest chord tone, and then the span redone. Step 3's decoration comes
 * with M4, so its notes are entered by hand.
 */

test('S9: old jazz, editing through the analysed chords lane', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's9-old-jazz');
  await freshStart(page);
  await showAnalysis(page);

  // Step 1: jazz lens, a 4-bar chords lane with C6 | A7 | Dm7 | G7.
  await page.getByLabel('Lens').selectOption({ label: 'Jazz, old' });
  await addLane(page, 'Chords');
  const symbols = ['C6', 'A7', 'Dm7', 'G7'];
  for (const [bar, symbol] of symbols.entries()) await enterChord(page, bar * 4, bar * 4 + 4, 16, symbol);

  // The chords comp in the lens's rhythm: the Charleston, on 1 and the "and" of 2, every bar.
  expect(await rollOnsets(page)).toEqual(steps(0, 6, 16, 22, 32, 38, 48, 54));

  // The analysed chords lane reads them back.
  const analysed = analysedNames(page);
  await expect(analysed).toHaveText(['C6', 'A7', 'Dm7', 'G7']);
  await step('chords-comping');

  // Step 2: a skeleton for the lead. One long note per bar, the note that best defines each
  // chord: E | C♯ | F | B. Everything fits.
  await addLane(page, 'Lead');
  await openTools(page, 'Lead');
  await page.getByRole('button', { name: 'Skeleton for Lead' }).click();
  const leadNotes = rollNotes(page);
  await expect(leadNotes).toHaveCount(4);
  expect(await rollOnsets(page)).toEqual(steps(0, 16, 32, 48));
  const pcs = await leadNotes.evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-pitch')) % 12));
  expect(pcs.sort((a, b) => a - b)).toEqual([1, 4, 5, 11]);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('skeleton');

  // Step 3 by hand, as M4 brings decoration: bar 3's F becomes the enclosure G, E, F.
  const barThree = page.locator(`.piano-roll .roll-note[data-start="${32 * 24}"]`);
  await barThree.click({ button: 'right' });
  await addNote(page, 67, 8, 16);
  await addNote(page, 64, 9, 16);
  await addNote(page, 65, 10, 16);
  await expect(leadNotes).toHaveCount(6);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('lead-line');

  // Step 4: swap A7 for E♭7 in the chords lane. The lead doesn't change: its C♯ is the same
  // pitch as D♭, the 7th of E♭7, so it still fits.
  await focusLane(page, 'Chords');
  await enterChord(page, 4, 8, 16, 'E♭7');
  await expect(analysed).toHaveText(['C6', 'E♭7', 'Dm7', 'G7']);
  await focusLane(page, 'Lead');
  await expect(leadNotes).toHaveCount(6);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('tritone-sub');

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
  await expect(analysed).toHaveText(['C6', 'E♭7', 'Fm7', 'G7']);
  await expect(page.getByRole('group', { name: 'Clashes' })).toContainText('1 clash with Fm7 in Lead, bar 3');
  await expect(page.locator('.piano-roll .roll-note.marked')).toHaveCount(1);
  await expect(leadNotes).toHaveCount(6);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(1);
  await step('clash-marked');

  // Move it to the nearest chord tone: E becomes E♭, and nothing clashes any more.
  await page.getByRole('button', { name: 'Nearest chord tone' }).click();
  await expect(page.locator('.piano-roll .roll-note.marked')).toHaveCount(0);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('clash-resolved');

  // Or redo bar 3 instead: undo the move, apply Fm7 again, and redo the span. The lead gets one
  // guide tone of Fm7 there (A♭), and nothing clashes.
  await page.getByRole('button', { name: 'Undo in Lead' }).click();
  await page.getByRole('button', { name: /^Analysed chord at 3\.1/ }).click();
  await page.getByLabel('Analysed chord', { exact: true }).fill('Fm7');
  await page.getByLabel('Analysed chord', { exact: true }).press('Enter');
  await page.getByRole('button', { name: 'Redo bar 3' }).click();
  await expect(leadNotes).toHaveCount(4);
  const barThreeNow = page.locator(`.piano-roll .roll-note[data-start="${32 * 24}"]`);
  expect(Number(await barThreeNow.getAttribute('data-pitch')) % 12).toBe(8);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('span-redone');

  // Colours can be switched off.
  await page.getByRole('button', { name: 'Colour notes by fit' }).click();
  await expect(page.locator('.piano-roll .roll-note[class*="fit-"]')).toHaveCount(0);
});
