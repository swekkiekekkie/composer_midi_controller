import { expect, test } from '@playwright/test';
import { addLane, addNote, analysedNames, enterChord, focusLane, freshStart, rollNotes, showAnalysis } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S7, clone and elaborate (04), as far as M2 goes: one pattern per lane (clones and scenes are
 * M5). Steps 1, 2, 6 and 7: simple chords and drums, a lead's held F turning G into G7 with no
 * note changing, and the same F clashing with Em7, resolved through the analysed chords lane.
 */
test('S7: a lead over simple chords (steps 1, 2, 6, 7)', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's7-lead-over-chords');
  await freshStart(page);
  await showAnalysis(page);
  await page.getByLabel('Lens').selectOption({ label: 'Techno' });

  // Step 1: chords | Am | Am | F | G |, long triads.
  await addLane(page, 'Chords');
  await enterChord(page, 0, 8, 16, 'Am');
  await enterChord(page, 8, 12, 16, 'F');
  await enterChord(page, 12, 16, 16, 'G');
  await expect(analysedNames(page)).toHaveText(['Am', 'F', 'G']);

  // Step 2: drums with four on the floor and offbeat hats from the techno lens.
  await addLane(page, 'Drums');
  for (const s of [1, 5, 9, 13]) await expect(page.getByRole('gridcell', { name: `Kick step ${s}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('gridcell', { name: 'Closed hat step 3', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await step('chords-and-drums');

  // Step 6: a sparse lead holding an F across bar 4. No notes change, but over G it makes G7.
  await addLane(page, 'Lead');
  await addNote(page, 77, 12, 16, 4);
  await expect(analysedNames(page)).toHaveText(['Am', 'F', 'G7']);
  // Measured against the typed G, the F is a ♭7 that sits well: a colour tone, not a clash.
  await expect(page.locator('.piano-roll .roll-note.fit-colour')).toHaveCount(1);
  await step('lead-makes-g7');

  // Step 7: Em7 in bar 4 in place of G (a clone would hold it, in M5). The F is now a ♭9 over
  // Em7: coloured as a clash, and nothing changes automatically.
  await focusLane(page, 'Chords');
  await enterChord(page, 12, 16, 16, 'Em7');
  await focusLane(page, 'Lead');
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(1);
  await expect(rollNotes(page)).toHaveCount(1);
  await step('f-clashes-with-em7');

  // Set Em7 in the analysed chords lane for the lead only, and move the F to a chord tone (F15).
  await page.getByRole('button', { name: /^Analysed chord at 4\.1/ }).click();
  await page.getByLabel('Analysed chord', { exact: true }).fill('Em7');
  await page.getByRole('checkbox', { name: 'Chords' }).uncheck();
  await page.getByRole('checkbox', { name: 'Lead' }).check();
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByRole('group', { name: 'Clashes' })).toContainText('1 clash with Em7 in Lead, bar 4');
  await page.getByRole('button', { name: 'Nearest chord tone' }).click();
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await expect(page.locator('.piano-roll .roll-note.fit-tone')).toHaveCount(1);
  await step('f-moved-to-chord-tone');
});
