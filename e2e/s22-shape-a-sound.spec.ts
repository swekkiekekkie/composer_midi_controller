/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, enterChord, freshStart } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/** S22, shaping a lane's sound (04, Flow 15, P10): pick an instrument, shape it, undo, the genre's sound. */
test('S22: shaping a lane’s sound', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's22-shape-a-sound');
  await freshStart(page);
  await page.getByLabel('Lens').selectOption({ label: 'Deep house' });
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am9');

  // Step 1: the lane's sound is a chip in its header; it opens the Sound panel.
  const chip = page.getByRole('button', { name: /^Sound for Chords: / });
  await expect(chip).toHaveText('Electric piano ▾');
  await chip.click();
  const panel = page.getByRole('region', { name: 'Sound for Chords' });
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('radio', { name: /Electric piano/ })).toHaveAttribute('aria-checked', 'true');
  await expect(panel.getByRole('radio', { name: /Electric piano/ })).toContainText('★'); // the genre's own
  await expect(panel.getByRole('slider')).toHaveCount(7);
  await step('sound-panel');

  // Step 2: another instrument.
  await panel.getByRole('radio', { name: /Strings and pads/ }).click();
  await expect(chip).toHaveText('Strings and pads ▾');
  await expect(panel.getByRole('slider', { name: 'Attack' })).toHaveValue('45'); // pads swell in

  // Step 3: shape it, and play it while doing so.
  await page.getByRole('button', { name: 'Play' }).click();
  await panel.getByRole('slider', { name: 'Brightness' }).fill('20');
  await panel.getByRole('slider', { name: 'Space' }).fill('80');
  await expect(panel.getByRole('slider', { name: 'Brightness' })).toHaveValue('20');
  await step('shaped');
  await page.getByRole('button', { name: 'Stop' }).click();

  // Step 4: undo takes back one change at a time.
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(panel.getByRole('slider', { name: 'Space' })).toHaveValue('35');
  await expect(panel.getByRole('slider', { name: 'Brightness' })).toHaveValue('20');

  // Step 5: the genre's sound puts back what deep house starts chords with.
  await panel.getByRole('button', { name: 'Genre’s sound' }).click();
  await expect(chip).toHaveText('Electric piano ▾');
  await expect(panel.getByRole('button', { name: 'Genre’s sound' })).toBeDisabled();

  // Step 6: Escape closes it; the sound is kept with the song.
  await page.getByRole('radio', { name: /Synth stab/ }).click();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.getByRole('button', { name: /^Sound for Chords: / })).toHaveText('Synth stab ▾');
});
