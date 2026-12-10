import { expect, test } from '@playwright/test';
import { addLane, analysedNames, enterChord, focusLane, freshStart } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S10, techno: one chord and a lot of patience (04), steps 1–2: three lanes from the techno lens,
 * one Fm7 for all 4 bars, and an analysed chords lane that shows just that one chord.
 */
test('S10: techno, one chord (steps 1–2)', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's10-techno-one-chord');
  await freshStart(page);
  await page.getByLabel('Lens').selectOption({ label: 'Techno' });

  // Step 1: drums, bass and stab lanes. The drums start with four on the floor and offbeat hats.
  await addLane(page, 'Drums');
  for (const s of [1, 5, 9, 13]) await expect(page.getByRole('gridcell', { name: `Kick step ${s}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
  for (const s of [3, 7, 11, 15]) await expect(page.getByRole('gridcell', { name: `Closed hat step ${s}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
  await addLane(page, 'Bass');
  await addLane(page, 'Chords');
  await page.locator('[data-lane="Chords"] .lane-name').dblclick();
  await page.getByLabel('Lane name').fill('Stab');
  await page.getByLabel('Lane name').press('Enter');
  await step('three-lanes');

  // Step 2: Fm7 for all 4 bars. The analysed chords lane shows one chord.
  await enterChord(page, 0, 16, 16, 'Fm7');
  await expect(analysedNames(page)).toHaveText(['Fm7']);
  await expect(page.locator('.analysed-span')).toHaveCount(1);
  await focusLane(page, 'Drums');
  await step('one-chord');
});
