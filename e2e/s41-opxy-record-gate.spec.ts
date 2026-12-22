/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, freshStart, mockOpxy } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/** S41, the OP-XY recording gate (long-patterns design, section 7): at most 64 steps (4 bars) records. */
test('S41: a pattern longer than 4 bars cannot be recorded into the OP-XY', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's41-opxy-record-gate');
  await mockOpxy(page);
  await freshStart(page);
  await addLane(page, 'Bass');
  await page.getByLabel('Output').selectOption('connect');
  const group = page.getByLabel('Bass pattern length', { exact: true });
  const chip = (n: string) => group.getByRole('radio', { name: n, exact: true });
  const record = page.getByRole('button', { name: 'Record Bass into the OP-XY' });
  const note = page.locator('.lane-note');
  const dialog = page.getByRole('dialog', { name: 'Record Bass into the OP-XY' });

  // Step 1: 8 bars. The button is there but disabled in spirit; clicking says why.
  await chip('8').click();
  await expect(record).toBeVisible();
  await expect(record).toHaveAttribute('aria-disabled', 'true');
  await expect(record).not.toHaveAttribute('disabled', /.*/); // aria-disabled only, so clicks and tooltips work
  await expect(group.locator('.opxy-dot')).toHaveCount(2); // chips 8 and 16
  await expect(page.locator('.length-stepper .opxy-dot')).toHaveCount(1);
  await expect(group.locator('.opxy-dot').first()).toHaveAttribute('title', 'Longer than the OP-XY can record (4 bars)');
  await record.click({ force: true }); // Playwright counts aria-disabled as not actionable
  await expect(dialog).toHaveCount(0);
  await expect(note).toContainText('8 bars is 128 steps. An OP-XY pattern holds at most 64 (4 bars)');
  await expect(note).toContainText('whole song live to the OP-XY works at any length');
  await step('eight-bars-blocked');

  // Step 2: 3 bars records, and the dialog says 48 steps.
  await page.getByRole('button', { name: 'One bar shorter' }).click(); // 7
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'One bar shorter' }).click();
  await expect(page.locator('.length-value')).toHaveText('3');
  await expect(record).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('.length-stepper .opxy-dot')).toHaveCount(0); // 3 is no longer past the limit
  await record.click();
  await expect(dialog).toContainText('48 steps (3 bars)');
  await step('three-bars-records');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);

  // Step 3: 4 bars still records as before.
  await chip('4').click();
  await record.click();
  await expect(dialog).toContainText('64 steps (4 bars)');
  await step('four-bars-records');
});
