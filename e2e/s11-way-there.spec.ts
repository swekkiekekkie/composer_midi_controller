import { expect, test } from '@playwright/test';
import { addLane, enterChord, freshStart, ideasPanel, keepIdea, openIdeas, pickIdea } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S11, building backward from a chord (04). Covers steps 3 and 4, with the chord typed instead of
 * played on the device: Cm in bar 1, E♭maj7 in bar 4, and three ways through the two empty bars.
 */
test('S11: a way to the chord you love (steps 3–4)', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's11-way-there');
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 4, 16, 'Cm');
  await enterChord(page, 12, 16, 16, 'E♭maj7');
  const chords = page.locator('[data-strip="Chords"] .strip-span');
  await step('start-and-end');

  await openIdeas(page, 'Chords');
  for (const name of ['The usual way: Fm7 B♭7', 'Warm and open: A♭maj7 B♭', 'Slide in at the end: Fm7 E7']) await pickIdea(page, 'Fill the empty bars', name);
  await ideasPanel(page).getByRole('button', { name: 'Why?' }).click();
  await step('three-ways');
  await keepIdea(page);
  await expect(chords).toHaveText(['Cm', 'Fm7', 'E7', 'E♭maj7']);
  await step('chosen');
});
