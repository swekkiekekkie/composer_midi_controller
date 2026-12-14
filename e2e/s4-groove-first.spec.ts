import { expect, test } from '@playwright/test';
import { addLane, drumHits, drumRow, freshStart, ideasPanel, keepIdea, openIdeas, pickIdea, rollOnsets, steps } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S4, groove-first breakbeat (04). Covers steps 1 and 3 to 7: the breakbeat lens, walking through
 * drum ideas (the backbeat is an anchor, so variations leave it alone), changing only the kick row, a soft snare
 * added by a move, a fill,
 * and a chord-stab lane that answers the snare with a placeholder chord. Step 2 (the curve)
 * comes later.
 */
test('S4: groove-first breakbeat', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's4-groove-first');
  await freshStart(page);

  // Step 1: breakbeat lens, a 2-bar drums lane with the lens's first groove.
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'Breakbeat' });
  await addLane(page, 'Drums');
  await page.getByLabel('Drums pattern length').getByRole('radio', { name: '2' }).click();
  await step('breakbeat-drums');

  // Step 3: another groove, then close variations of it. The snare stays on 2 and 4 (F6).
  await openIdeas(page, 'Drums');
  const start = await drumHits(page);
  await pickIdea(page, 'Grooves', 'With quiet snares');
  await expect(page.locator('.drum-cell.adding')).not.toHaveCount(0);
  expect(await drumHits(page)).toEqual(start); // only a preview
  await step('groove-previewed');
  await ideasPanel(page).getByRole('button', { name: 'More like this' }).click();
  await expect(ideasPanel(page).locator('.idea.variation')).toHaveCount(3);
  await keepIdea(page);
  expect(await drumHits(page)).not.toEqual(start);
  expect(await drumRow(page, 'Snare')).toEqual([5, 8, 10, 13, 16, 21, 24, 26, 29, 32]); // 2 and 4, and the quiet ones around them
  await step('variation-kept');

  // Step 4: you like the hats and snare, so select the kick row: ideas now leave the rest alone.
  const hats = await drumRow(page, 'Closed hat');
  const snare = await drumRow(page, 'Snare');
  await page.getByRole('button', { name: 'Select Kick row' }).click();
  await page.keyboard.press('i');
  await expect(ideasPanel(page)).toContainText('whole pattern · Kick');
  await pickIdea(page, 'Kick', 'Pushed');
  await step('only-the-kick');
  await keepIdea(page);
  expect(await drumRow(page, 'Kick')).toEqual([1, 8, 11, 17, 24, 27]);
  expect(await drumRow(page, 'Closed hat')).toEqual(hats);
  expect(await drumRow(page, 'Snare')).toEqual(snare);

  // Step 5: quiet snares, added to the beat you have. Nothing else changes.
  const ghosts = (await drumHits(page)).length;
  await page.keyboard.press('Escape');
  await openIdeas(page, 'Drums');
  await ideasPanel(page).getByRole('button', { name: 'Change what’s there' }).click();
  await step('what-you-can-do-with-a-beat');
  await pickIdea(page, 'The same beat, played differently', 'Softer hats in the gaps');
  await keepIdea(page);
  expect((await drumHits(page)).length).toBeGreaterThan(ghosts);
  expect(await drumRow(page, 'Snare')).toEqual(snare);

  // Step 6: something else at the end.
  await openIdeas(page, 'Drums');
  await ideasPanel(page).getByRole('button', { name: 'New', exact: true }).click();
  await ideasPanel(page).getByRole('group', { name: 'At the end' }).locator('.idea').first().click();
  await step('fill-at-the-end');
  await keepIdea(page);

  // Step 7: a chord-stab lane that answers the snare. There are no chords yet, so it plays a
  // placeholder chord, and says so.
  await addLane(page, 'Chords');
  await openIdeas(page, 'Chords');
  await pickIdea(page, 'With the other lanes', 'Answer the clap of Drums');
  await expect(ideasPanel(page).getByRole('status')).toContainText('placeholder Cm7');
  await step('stabs-answer-the-drums');
  await keepIdea(page);
  expect(await rollOnsets(page)).toEqual(steps(6, 14, 22, 30));
});
