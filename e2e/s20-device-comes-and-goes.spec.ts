/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, enterChord, forget, freshStart, mockOpxy, plugIn, sentWith, unplug } from './helpers.ts';
import { stepRecorder } from './steps.ts';

const output = (page: import('@playwright/test').Page) => page.getByLabel('Output');

/** S20, the OP-XY comes and goes (04): unplugged, back, a reload, and switching while playing. */
test('S20: the OP-XY comes and goes', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's20-device-comes-and-goes');
  await mockOpxy(page);
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am7');
  await page.getByRole('radio', { name: '1', exact: true }).click(); // a 1-bar pattern: a new chord every 2 seconds
  await output(page).selectOption('connect');
  await expect(output(page)).toHaveValue('out-1');

  // Step 1: unplugged while playing. The music goes on through the browser sounds, and it says so once.
  await page.getByRole('button', { name: 'Play' }).click();
  await unplug(page);
  await expect(output(page)).toHaveValue('browser');
  await expect(page.getByRole('status')).toContainText('OP-XY is gone: playing through the browser sounds');
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await forget(page);
  await page.waitForTimeout(400);
  expect(await sentWith(page, 0x93)).toHaveLength(0); // nothing more to the unplugged device
  await step('unplugged');

  // Step 2: plugged back in: it's taken again.
  await plugIn(page);
  await expect(output(page)).toHaveValue('out-1');
  await expect(page.getByRole('status')).toContainText('OP-XY is back');
  await expect.poll(async () => (await sentWith(page, 0x93)).length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Stop' }).click();

  // Step 3: the record dialog closes when there's nothing left to record into.
  await page.getByRole('button', { name: 'Record Chords into the OP-XY' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await unplug(page);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await plugIn(page);
  await expect(output(page)).toHaveValue('out-1');

  // Step 4: switching to the browser sounds while playing leaves nothing hanging on the device.
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(200);
  await forget(page);
  await output(page).selectOption('browser');
  expect((await sentWith(page, 0xb3)).length).toBeGreaterThan(0); // all notes off, channel 4
  expect(await sentWith(page, 0xfc)).toHaveLength(1); // Stop
  await page.getByRole('button', { name: 'Stop' }).click();

  // Step 5: the browser sounds stay chosen after a reload.
  await page.reload();
  await page.waitForTimeout(300);
  await expect(output(page)).toHaveValue('browser');

  // Step 6: with the OP-XY chosen, a reload connects to it again without asking.
  await output(page).selectOption('connect');
  await expect(output(page)).toHaveValue('out-1');
  await page.reload();
  await expect(output(page)).toHaveValue('out-1');
  await step('reconnected-after-reload');
});
