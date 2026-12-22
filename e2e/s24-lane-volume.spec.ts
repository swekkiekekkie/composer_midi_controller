/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, addNote, freshStart, rollNotes } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/** S24, turning a lane down (lane-volume design): a slider in every lane header, not undoable, kept with the song. */
test('S24: a volume slider per lane', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's24-lane-volume');
  await freshStart(page);
  await addLane(page, 'Bass');
  await addNote(page, 36, 0, 16, 2);
  const slider = page.getByRole('slider', { name: 'Volume for Bass' });
  await expect(slider).toBeVisible();
  const start = await slider.inputValue();
  await step('default');

  // Step 1: drag it down (volume 0 stays silent in the tests, D52): the value is read out in dB.
  await slider.fill('50');
  await expect(slider).toHaveAttribute('aria-valuetext', '-20.0 dB');
  await page.getByRole('button', { name: 'Play' }).click();
  await slider.fill('0');
  await expect(slider).toHaveAttribute('aria-valuetext', '-inf dB');
  await slider.fill('60');
  await page.getByRole('button', { name: 'Stop' }).click();
  await step('turned-down');

  // Step 2: it isn't an edit, so undo leaves it alone.
  await page.getByRole('button', { name: 'Undo', exact: true }).click(); // the note's length
  await page.keyboard.press('Control+z'); // the note itself
  await expect(rollNotes(page)).toHaveCount(0); // the note went, the volume stayed
  await expect(slider).toHaveValue('60');
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await page.keyboard.press('Control+Shift+z');
  await expect(rollNotes(page)).toHaveCount(1);
  await expect(slider).toHaveValue('60');

  // Step 3: kept with the song.
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.getByRole('slider', { name: 'Volume for Bass' })).toHaveValue('60');

  // Step 4: Backspace or Delete on the slider puts it back and removes nothing, even with notes selected.
  await expect(rollNotes(page)).toHaveCount(1);
  await page.keyboard.press('Control+a');
  await page.getByRole('slider', { name: 'Volume for Bass' }).focus();
  await page.keyboard.press('Delete');
  await expect(page.getByRole('slider', { name: 'Volume for Bass' })).toHaveValue(start);
  await expect(rollNotes(page)).toHaveCount(1);

  // Step 5: double-click resets too.
  await slider.fill('20');
  await slider.dblclick();
  await expect(slider).toHaveValue(start);

  // Step 6: eight lanes, each with its own slider, and the header still reads.
  for (let i = 0; i < 7; i++) await addLane(page, i % 2 ? 'Chords' : 'Lead');
  await expect(page.getByRole('slider', { name: /^Volume for / })).toHaveCount(8);
  await step('eight-lanes');
});
