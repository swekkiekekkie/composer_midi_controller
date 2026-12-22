/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, enterChord, forget, freshStart, mockOpxy } from './helpers.ts';
import { stepRecorder } from './steps.ts';

type Opxy = { sent: { data: number[]; at: number }[] };
/** The CC 7 messages the pretend OP-XY has been sent: [status, value]. */
const volumes = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { opxy: Opxy }).opxy.sent.filter((m) => m.data[1] === 7 && (m.data[0]! & 0xf0) === 0xb0).map((m) => [m.data[0]!, m.data[2]!]));

/** S25, a lane's volume with an OP-XY (lane-volume design, section 15): CC 7 on the lane's channel, never into a recording. */
test('S25: lane volume goes to the OP-XY as track volume', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's25-lane-volume-opxy');
  await mockOpxy(page);
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am7');
  const slider = page.getByRole('slider', { name: 'Volume for Chords' });

  // Step 1: with browser sounds the slider is not dimmed; with a device that isn't an OP-XY it would be.
  await expect(page.locator('.lane-volume.dimmed')).toHaveCount(0);

  // Step 2: with the OP-XY, a lane you haven't touched sends nothing, and moving the slider sends CC 7 on its channel (4).
  await page.getByLabel('Output').selectOption('connect');
  await expect(page.getByLabel('Output')).toHaveValue(/out-1/);
  await forget(page);
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: 'Stop' }).click();
  expect(await volumes(page)).toEqual([]);
  await slider.fill('50');
  await expect.poll(() => volumes(page)).toEqual([[0xb3, 13]]); // 127 * the gain at -20 dB
  await step('cc7-sent');

  // Step 3: it is sent again at play start, and 100 (the top) is 127.
  await forget(page);
  await page.getByRole('button', { name: 'Play' }).click();
  await expect.poll(async () => (await volumes(page)).length).toBeGreaterThan(0);
  expect(await volumes(page)).toEqual([[0xb3, 13]]);
  await slider.fill('100');
  await expect.poll(() => volumes(page)).toEqual([[0xb3, 13], [0xb3, 127]]);
  await page.getByRole('button', { name: 'Stop' }).click();

  // Step 4: back to the default sends unity, so the device isn't left turned down.
  await slider.fill('30');
  await forget(page);
  await slider.press('Backspace');
  await expect.poll(() => volumes(page)).toEqual([[0xb3, 127]]);

  // Step 5: a record pass sends no volume, and the slider moved during it isn't sent either.
  await slider.fill('60');
  await forget(page);
  await page.getByRole('button', { name: 'Record Chords into the OP-XY' }).click();
  const dialog = page.getByRole('dialog', { name: 'Record Chords into the OP-XY' });
  await dialog.getByRole('button', { name: '● Record' }).click();
  await expect(dialog).toContainText('Recording one pass');
  await slider.fill('40', { force: true });
  await expect(dialog).toContainText('Done', { timeout: 15000 });
  expect(await volumes(page)).toEqual([]);
  await step('nothing-while-recording');
});
