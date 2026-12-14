import { expect, test } from '@playwright/test';
import { addLane, drumRow, focusLane, freshStart, ideasPanel, keepIdea, openIdeas, pickIdea, rollNotes } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S15, a broken beat under house chords (04): the House breaks lens. A modern groove, then a
 * famous break with its own swing, house chords with a rhythm, and a long, low bass.
 */
test('S15: a broken beat under house chords', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's15-house-breaks');
  await freshStart(page);

  // Step 1: the lens, and drums. The beat is broken from the start, with no kick on beat 2, 3 or 4.
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'House breaks' });
  await addLane(page, 'Drums');
  expect(await drumRow(page, 'Kick')).toEqual([1, 8, 11, 17, 24, 27, 31, 33, 40, 43, 49, 56, 59, 63]);
  await step('broken-from-the-start');

  // Step 2: a famous break, with the swing of its record. The tempo stays yours.
  await openIdeas(page, 'Drums');
  await pickIdea(page, 'Famous breaks', 'Impeach the President');
  const status = ideasPanel(page).getByRole('status');
  await expect(status).toContainText('Hear it in The Honey Drippers');
  await expect(status).toContainText('From Breakbeat');
  const tempo = await page.getByLabel('Tempo', { exact: true }).inputValue();
  await page.getByRole('button', { name: /^This break’s own: 40% swing/ }).click();
  await expect(page.getByLabel('Tempo', { exact: true })).toHaveValue(tempo);
  await expect(page.locator('.drum-cell.adding')).not.toHaveCount(0); // still previewing
  await step('break-with-its-swing');
  await keepIdea(page);
  expect((await drumRow(page, 'Kick')).slice(0, 5)).toEqual([1, 8, 9, 11, 15]);

  // Step 3: chords from house, and a long one that waits for the drums.
  await addLane(page, 'Chords');
  await openIdeas(page, 'Chords');
  await pickIdea(page, 'Chords to start from', 'Falling, in minor');
  await step('falling-minor');
  await keepIdea(page);
  await openIdeas(page, 'Chords');
  await pickIdea(page, 'Long chords', 'Electric piano');
  await expect(status).toContainText('From Deep house');
  await step('house-chords-on-a-break');
  await keepIdea(page);

  // Step 4: a bass that leaves the drums the room.
  await addLane(page, 'Bass');
  await openIdeas(page, 'Bass');
  await pickIdea(page, 'Long and low', 'Long notes');
  await step('long-low-bass');
  await keepIdea(page);
  await expect(rollNotes(page)).not.toHaveCount(0);
  await focusLane(page, 'Drums');
  await step('all-together');

  // Space plays and stops, and the screen shows it, also right after choosing a lens or touching swing.
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'House breaks' });
  await page.getByLabel('Swing amount').focus();
  await page.keyboard.press(' ');
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(page.locator('.drum-playhead')).toBeVisible();
  await step('playing-with-space');
  await page.keyboard.press(' ');
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await expect(page.locator('.drum-playhead')).toHaveCount(0);
});
