import { expect, test } from '@playwright/test';
import { addLane, drumRow, enterChord, freshStart, ideasPanel, keepIdea, openIdeas, pickIdea, rollOnsets, selectBeats, steps } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S14, one idea in several places (04): beats picked one by one, the same idea tried on one
 * selection after another, and a list with only what changes something there.
 */
test('S14: one idea in several places', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's14-idea-in-places');
  await freshStart(page);
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'House' });
  await addLane(page, 'Drums');
  const list = ideasPanel(page).locator('.idea-family .idea');
  const active = ideasPanel(page).locator('.idea-family .idea.active');
  const status = ideasPanel(page).getByRole('status');
  const keep = ideasPanel(page).getByRole('button', { name: 'Keep', exact: true });

  // Step 1: select beat 4 of bars 1 and 3, the second one with Shift.
  await selectBeats(page, 3, 4, 16);
  await selectBeats(page, 11, 12, 16, true);
  await expect(page.locator('.ruler-selection')).toHaveCount(2);
  await expect(page.getByRole('toolbar', { name: 'Selection actions' })).toContainText('Drums · beat 1.4, beat 3.4');
  await step('two-beats');

  // Step 2: an idea for both. The groove that's there already isn't in the list.
  await page.keyboard.press('i');
  await expect(ideasPanel(page)).toContainText('beat 1.4, beat 3.4');
  await expect(list.filter({ hasText: 'The basics' })).toHaveCount(0);
  await pickIdea(page, 'Grooves', 'Skipping hat');
  await expect(page.locator('.drum-cell.adding')).toHaveCount(6); // hats on 13 and 15, a snare on 16, twice
  await step('idea-on-both');

  // Step 3: bar 2 instead. The idea stays selected, and moves there.
  await selectBeats(page, 4, 8, 16);
  await expect(active).toContainText('Skipping hat');
  await expect(page.locator('.drum-cell.adding[aria-label^="Closed hat"]').first()).toHaveAttribute('aria-label', 'Closed hat step 17');
  await expect(page.locator('.drum-cell.adding[aria-label="Closed hat step 13"]')).toHaveCount(0);
  await step('same-idea-in-bar-2');

  // Step 4: only the snare on beat 1 of bar 2. The idea has nothing to do there, stays, and says so.
  await page.getByRole('button', { name: 'Select Snare row' }).click();
  await selectBeats(page, 4, 5, 16);
  await expect(active).toContainText('Skipping hat');
  await expect(status).toContainText('No change here');
  await expect(keep).toBeDisabled();
  await step('no-change-here');

  // Step 5: add beat 4 of that bar with Shift. Now there is something, and keeping it changes only that.
  await selectBeats(page, 7, 8, 16, true);
  await expect(status).not.toContainText('No change here');
  await keepIdea(page);
  expect(await drumRow(page, 'Snare')).toEqual([32]);
  expect(await drumRow(page, 'Closed hat')).toEqual([]);
  await step('kept-only-there');

  // Shift on a selected beat takes it out again.
  await selectBeats(page, 4, 5, 16, true);
  await expect(page.locator('.ruler-selection')).toHaveCount(1);
  await page.keyboard.press('Escape');

  // Step 6: the same with chords. What changes nothing is one click away.
  await addLane(page, 'Chords');
  for (const bar of [0, 1, 2, 3]) await enterChord(page, bar * 4, bar * 4 + 4, 16, bar % 2 ? 'Dm7' : 'Am7');
  const strip = (await page.locator('.lane-row.focused .chord-strip').boundingBox())!;
  const at = (beat: number) => [strip.x + ((beat + 0.5) / 16) * strip.width, strip.y + strip.height / 2] as const;
  await openIdeas(page, 'Chords');
  await expect(list.filter({ hasText: /^Held$/ })).toHaveCount(0); // it's held already
  await page.getByRole('button', { name: /nothing here/ }).click();
  await expect(list.filter({ hasText: 'Held' }).first()).toContainText('no change');
  await step('what-changes-nothing');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');

  // Step 7: both Dm7s, the second with Shift: one new chord for both, then one rhythm for both.
  await page.mouse.click(...at(5));
  await page.keyboard.down('Shift');
  await page.mouse.click(...at(13));
  await page.keyboard.up('Shift');
  await expect(page.getByLabel('Chord', { exact: true })).toHaveValue('Dm7');
  await page.getByLabel('Chord', { exact: true }).fill('D13');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-strip="Chords"] .strip-span:not(.repeat)')).toHaveText(['Am7', 'D13', 'Am7', 'D13']);
  await page.getByRole('toolbar').getByRole('button', { name: /^All ideas/ }).click();
  await pickIdea(page, 'Stabs', 'Threes');
  await step('stabs-on-both-chords');
  await keepIdea(page);
  expect(await rollOnsets(page)).toEqual(steps(0, ...[0, 3, 6, 9, 12, 14].map((s) => 16 + s), 32, ...[0, 3, 6, 9, 12, 14].map((s) => 48 + s)));
});
