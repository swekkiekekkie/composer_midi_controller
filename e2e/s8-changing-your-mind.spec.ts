import { expect, test } from '@playwright/test';
import { addLane, drumHits, enterChord, focusLane, freshStart, ideasPanel, keepIdea, openIdeas, pickIdea } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S8, changing your mind all evening (04). Covers steps 1, 3 and 4: a house loop, walking through
 * drum ideas and going back to the second one (it's still in the list, under the same name), and
 * undo in the drums taking back the drum change, not the chord typed before it (F17). Step 2's
 * moves come with M5, so D♭7 is typed here; steps 5–6 (clones) come with M4.
 */
test('S8: changing your mind all evening (steps 1, 3, 4)', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's8-changing-your-mind');
  await freshStart(page);

  // Step 1: house lens, drums and chords, | C | Am | Dm | G |.
  await page.getByLabel('Lens').selectOption({ label: 'House' });
  await addLane(page, 'Drums');
  await addLane(page, 'Chords');
  for (const [bar, symbol] of ['C', 'Am', 'Dm', 'G'].entries()) await enterChord(page, bar * 4, bar * 4 + 4, 16, symbol);
  // Step 2, typed for now: D♭7 in bar 4.
  await enterChord(page, 12, 16, 16, 'D♭7');
  const chords = page.locator('[data-strip="Chords"] .strip-span');
  await expect(chords).toHaveText(['C', 'Am', 'Dm', 'D♭7']);
  await step('house-loop');

  // Step 3: walk through the other four grooves with the arrow key (the one you have isn't in the
  // list). Nothing is in the song yet.
  await focusLane(page, 'Drums');
  const start = await drumHits(page);
  await openIdeas(page, 'Drums');
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
  await expect(ideasPanel(page).locator('.idea.active')).toHaveText('90s house');
  expect(await drumHits(page)).toEqual(start);
  await step('four-grooves-later');

  // The second one was the best. It's still there, under the same name.
  await pickIdea(page, 'Grooves', 'Skipping hat');
  await step('back-to-the-second');
  await keepIdea(page);
  const kept = await drumHits(page);
  expect(kept).not.toEqual(start);
  // Trying another and closing the panel leaves the kept one in place.
  await openIdeas(page, 'Drums');
  await pickIdea(page, 'Grooves', 'Chicago, 80s');
  await page.keyboard.press('Escape');
  expect(await drumHits(page)).toEqual(kept);

  // The genre's tempo and swing are there to try, with yours one click away.
  await openIdeas(page, 'Drums');
  const feel = page.getByRole('group', { name: 'Tempo and swing' });
  await feel.getByRole('button', { name: /^Looser/ }).click();
  await expect(page.getByLabel('Tempo', { exact: true })).toHaveValue('124');
  await step('tempo-and-swing');
  await feel.getByRole('button', { name: /^Put back/ }).click();
  await expect(page.getByLabel('Tempo', { exact: true })).toHaveValue('120');
  await page.keyboard.press('Escape');

  // Step 4: undo in the drums takes back the groove, not the D♭7.
  await page.keyboard.press('Control+z');
  expect(await drumHits(page)).toEqual(start);
  await expect(chords).toHaveText(['C', 'Am', 'Dm', 'D♭7']);
  await step('undo-in-drums');
});
