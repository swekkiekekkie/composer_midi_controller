import { expect, test } from '@playwright/test';
import { addLane, drumHits, enterChord, focusLane, freshStart, ideasPanel, keepIdea, openIdeas, pickIdea } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S8, changing your mind all evening (04). Covers steps 1 to 4 and 6: a house loop, two
 * endings tried in bar 4 and the first one kept, walking through
 * drum ideas and going back to the second one (it's still in the list, under the same name), and
 * undo in the drums taking back the drum change, not the chord typed before it (F17). Step 6's
 * clone gets the other ending.
 */
test('S8: changing your mind all evening (steps 1–4, 6)', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's8-changing-your-mind');
  await freshStart(page);

  // Step 1: house lens, drums and chords, | C | Am | Dm | G |.
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'House' });
  await addLane(page, 'Drums');
  await addLane(page, 'Chords');
  for (const [bar, symbol] of ['C', 'Am', 'Dm', 'G'].entries()) await enterChord(page, bar * 4, bar * 4 + 4, 16, symbol);
  // Step 2: another chord than the G in bar 4. Nothing changes until you keep it.
  const chords = page.locator('[data-strip="Chords"] .strip-span');
  await chords.nth(3).click();
  await page.getByRole('button', { name: 'Why?' }).click();
  await expect(page.getByRole('status', { name: 'Why G' })).toContainText('G leads home to C');
  await step('why-g');
  await page.getByRole('button', { name: /^All ideas/ }).click();
  await pickIdea(page, 'Lead into the next chord', 'Side door: Fm7 B♭7');
  await pickIdea(page, 'Play another chord here', 'Slide instead: D♭7');
  await step('slide-instead');
  await keepIdea(page);
  await page.keyboard.press('Escape');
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

  // Step 4: undo takes back the groove, the last edit, and the D♭7 stays.
  await page.keyboard.press('Control+z');
  expect(await drumHits(page)).toEqual(start);
  await expect(chords).toHaveText(['C', 'Am', 'Dm', 'D♭7']);
  await step('undo-in-drums');

  // Step 6: clone before anything risky. The clone gets the other ending, and you swap between them.
  await focusLane(page, 'Chords');
  await page.getByRole('button', { name: 'Clone pattern 1 of Chords' }).click();
  await chords.nth(2).click();
  await chords.nth(3).click({ modifiers: ['Shift'] });
  await page.keyboard.press('i');
  await pickIdea(page, 'Another way to C', 'By the side door: Fm7 B♭7');
  await keepIdea(page);
  await expect(chords).toHaveText(['C', 'Am', 'Fm7', 'B♭7']);
  await step('other-ending-on-a-clone');
  await page.getByRole('button', { name: 'Chords pattern 1' }).click();
  await expect(chords).toHaveText(['C', 'Am', 'Dm', 'D♭7']);
  await page.getByRole('button', { name: 'Chords pattern 2' }).click();
  await expect(chords).toHaveText(['C', 'Am', 'Fm7', 'B♭7']);
});
