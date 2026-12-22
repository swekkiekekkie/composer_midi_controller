/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, addNote, freshStart, rollNotes } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S27, a pattern longer than 4 bars (long-patterns design, section 6): chips 1 2 4 8 16, a stepper
 * for the rest, x2 that cuts off at 16, and a quiet note when shrinking hides notes (undo brings them back).
 */
test('S27: setting the length of a pattern', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's27-long-pattern-length');
  await freshStart(page);
  await addLane(page, 'Bass');
  const group = page.getByLabel('Bass pattern length', { exact: true });
  const chip = (n: string) => group.getByRole('radio', { name: n, exact: true });
  const stepper = page.getByRole('group', { name: 'Pattern length in bars' });
  const bars = stepper.locator('.length-value');
  const longer = page.getByRole('button', { name: 'One bar longer' });
  const shorter = page.getByRole('button', { name: 'One bar shorter' });
  const note = page.locator('.lane-note');
  await chip('4').click();
  await expect(bars).toHaveText('4');
  await addNote(page, 36, 0, 16, 2);
  await addNote(page, 38, 12, 16, 2); // in bar 4
  await expect(rollNotes(page)).toHaveCount(2);
  await step('four-bars');

  // Step 1: the stepper reaches 3; the chip lights only for chip lengths.
  await shorter.click();
  await expect(bars).toHaveText('3');
  for (const n of ['1', '2', '4', '8', '16']) await expect(chip(n)).toHaveAttribute('aria-checked', 'false');
  await expect(note).toHaveText('1 note after bar 3 is hidden. Make the pattern longer to get it back.');
  await step('three-bars');

  // Step 2: 8 and 16 by chip; the hidden note is back, and 16 is the cap.
  await chip('8').click();
  await expect(chip('8')).toHaveAttribute('aria-checked', 'true');
  await expect(note).toHaveCount(0);
  await expect(rollNotes(page)).toHaveCount(2);
  await step('eight-bars');
  await chip('16').click();
  await expect(bars).toHaveText('16');
  await expect(longer).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Double Bass pattern' })).toBeDisabled();
  await expect(rollNotes(page)).toHaveCount(2);
  await step('sixteen-bars');

  // Step 3: stepping from 10, x2 gives 16 (cut off), and its tooltip says so.
  await chip('8').click();
  await longer.click();
  await longer.click();
  await expect(bars).toHaveText('10');
  const double = page.getByRole('button', { name: 'Double Bass pattern' });
  await expect(double).toHaveAttribute('title', /cut off at 16/);
  await double.click();
  await expect(bars).toHaveText('16');
  await expect(chip('16')).toHaveAttribute('aria-checked', 'true');
  await step('doubled-to-the-cap');

  // Step 4: shrink so notes are hidden: the count shows, and Ctrl+Z restores the length and the note line goes.
  await chip('1').click();
  await expect(note).toContainText('after bar 1');
  await expect(note).toContainText('hidden');
  await step('shrunk');
  await page.keyboard.press('Control+z');
  await expect(bars).toHaveText('16');
  await expect(note).toHaveCount(0);
  await step('undone');

  // Step 5: nothing breaks at 16 bars in the other editors (they get cramped until scrolling lands).
  await chip('8').click();
  for (const fn of ['Drums', 'Chords', 'Lead'] as const) {
    await addLane(page, fn);
    await page.getByLabel(`${fn} pattern length`, { exact: true }).getByRole('radio', { name: '16', exact: true }).click();
    await expect(page.getByRole('group', { name: 'Pattern length in bars' }).locator('.length-value')).toHaveText('16');
    await expect(page.locator('.lane-row.focused')).toBeVisible();
    await step(`${fn.toLowerCase()}-at-16`);
  }
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Stop' }).click();
  expect(errors).toEqual([]);
});
