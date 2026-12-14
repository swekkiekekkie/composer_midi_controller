/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, enterChord, freshStart, ideasPanel, selectBeats } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/** S23, finding Ideas (04, P11): the bottom bar always offers ideas for what you're on. */
test('S23: finding Ideas from the bottom bar', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's23-ask-bar');
  await freshStart(page);
  const bar = page.getByRole('toolbar').first();

  // Step 1: no lane yet: the bar says how to start.
  await expect(bar).toContainText('Pick a lane, some beats, or a few notes');

  // Step 2: a lane: ideas for its whole pattern, how many, and three to try. No Ideas button in the lane.
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'House' });
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am7');
  await page.getByRole('button', { name: 'Clear selection' }).click({ timeout: 1000 }).catch(() => undefined);
  await expect(bar).toContainText('Chords · whole pattern');
  const all = bar.getByRole('button', { name: /^All ideas/ });
  await expect(all).toBeVisible();
  expect(Number((await all.locator('.ask-count').textContent())!)).toBeGreaterThan(5);
  await expect(bar.locator('.ask-idea')).toHaveCount(3);
  await expect(page.locator('.lane-header').getByRole('button', { name: /^Ideas/ })).toHaveCount(0);
  await step('ask-bar');

  // Step 3: a name to try opens Ideas with it previewing.
  const first = (await bar.locator('.ask-idea').first().textContent())!;
  await bar.locator('.ask-idea').first().click();
  await expect(ideasPanel(page)).toBeVisible();
  await expect(ideasPanel(page).locator('.idea.active')).toHaveText(first);
  await step('tried');
  await page.keyboard.press('Escape');

  // Step 4: another lane, some bars of it, and the bar follows.
  await addLane(page, 'Drums');
  await expect(bar).toContainText('Drums · whole pattern');
  await selectBeats(page, 8, 16, 16);
  await expect(bar).toContainText('Drums · bars 3–4');
  await step('bars-selected');

  // Step 5: Escape steps back: first the selection (the whole lane, with a hint to narrow it), then the lane itself.
  await page.keyboard.press('Escape');
  await expect(bar).toContainText('Drums · whole pattern');
  await expect(bar).toContainText('Select some beats or notes to narrow it down.');
  await page.keyboard.press('Escape');
  await expect(bar).toContainText('Pick a lane, some beats, or a few notes');
  await step('nothing-focused');

  // Step 6: a lane again, then a click on the empty space below the lanes lets go of it.
  await page.locator('[data-lane="Chords"] .lane-strip').click();
  await expect(bar).toContainText('Chords · whole pattern');
  const main = (await page.locator('.main-area').boundingBox())!;
  await page.mouse.click(main.x + main.width / 2, main.y + main.height - 120);
  await expect(bar).toContainText('Pick a lane, some beats, or a few notes');
});
