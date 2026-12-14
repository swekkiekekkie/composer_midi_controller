import { expect, test } from '@playwright/test';
import { addLane, enterChord, freshStart, keepIdea, openIdeas, pickIdea } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S2, modern jazz reharmonisation (04), as a 4-bar version (D19): a plain progression made more
 * interesting one move at a time, asking why, then spread differently.
 */
test('S2: a plain progression, one move at a time (4 bars)', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's2-reharmonise');
  await freshStart(page);
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'Jazz, modern' });
  await addLane(page, 'Chords');
  for (const [bar, symbol] of ['Cmaj7', 'Am7', 'Dm7', 'G7'].entries()) await enterChord(page, bar * 4, bar * 4 + 4, 16, symbol);
  const chords = page.locator('[data-strip="Chords"] .strip-span');

  await chords.nth(3).click();
  await page.getByRole('button', { name: /^All ideas/ }).click();
  await step('moves-for-g7');
  await pickIdea(page, 'Play another chord here', 'Slide instead: D♭7');
  await keepIdea(page);
  await page.getByRole('button', { name: 'Why?' }).click();
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Why D♭7' })).toContainText('shares its two most important notes with G7');
  await step('why-d-flat-7');

  await chords.nth(1).click();
  await page.getByRole('button', { name: /^All ideas/ }).click();
  await pickIdea(page, 'Play another chord here', 'Make it pull: A7');
  await keepIdea(page);
  await expect(chords).toHaveText(['Cmaj7', 'A7', 'Dm7', 'D♭7']);
  await page.keyboard.press('Escape');

  await openIdeas(page, 'Chords');
  await pickIdea(page, 'Spread the notes differently', 'Open it up');
  await step('opened-up');
  await keepIdea(page);
  await expect(chords).toHaveText(['Cmaj7', 'A7', 'Dm7', 'D♭7']);
});
