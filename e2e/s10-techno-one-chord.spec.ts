import { expect, test } from '@playwright/test';
import { addLane, enterChord, focusLane, freshStart, keepIdea, openIdeas, pickIdea, rollOnsets, rollPitches, soundsLike, steps } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S10, techno: one chord and a lot of patience (04), steps 1–3: three lanes from the techno lens,
 * one Fm7 for all 4 bars with nothing to say about it, and a bass of 3 hits spread over 8 steps, all on F (R3). Steps 4 and 6 come later.
 */
test('S10: techno, one chord (steps 1–3)', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's10-techno-one-chord');
  await freshStart(page);
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'Techno' });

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

  // Step 2: Fm7 for all 4 bars. Its strip shows one chord and no remarks.
  await enterChord(page, 0, 16, 16, 'Fm7');
  await expect(page.locator('.strip-span')).toHaveText(['Fm7']);
  await expect(soundsLike(page)).toHaveCount(0);
  await focusLane(page, 'Drums');
  await step('one-chord');

  // Step 3: the bass plays 3 hits spread over 8 steps, all on F. It lines up with the kick on
  // every bar's 1 and 3.
  await focusLane(page, 'Bass');
  await openIdeas(page, 'Bass');
  await pickIdea(page, 'Spread evenly', '3 over 8');
  await keepIdea(page);
  const perBar = [0, 3, 6, 8, 11, 14];
  expect(await rollOnsets(page)).toEqual(steps(...[0, 16, 32, 48].flatMap((bar) => perBar.map((s) => bar + s))));
  expect(await rollPitches(page)).toEqual([41]);
  await expect(soundsLike(page)).toHaveCount(0);
  await step('bass-spread');
});
