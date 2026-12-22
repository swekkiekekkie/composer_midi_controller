/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, enterChord, focusLane, freshStart, mockOpxy, press, sentWith } from './helpers.ts';
import { stepRecorder } from './steps.ts';

const START = 0xfa;
const STOP = 0xfc;
const CLOCK = 0xf8;

/** S18, recording a lane into the OP-XY (04, D53): one pass, that lane alone, at the app's tempo. */
test('S18: recording a lane into the OP-XY', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's18-record-into-opxy');
  await mockOpxy(page);
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am7');
  await addLane(page, 'Drums');

  // Step 1: with browser sounds, no record button and no MIDI channel.
  await expect(page.getByRole('button', { name: 'Record Drums into the OP-XY' })).toHaveCount(0);
  await page.getByRole('button', { name: 'More for Drums' }).click();
  await expect(page.getByLabel('Drums MIDI channel')).toHaveCount(0);
  await page.keyboard.press('Escape');

  // Step 2: an OP-XY connected. Drums are on channel 2 and chords on 4, as its tracks have them.
  await page.getByLabel('Output').selectOption('connect');
  await page.getByRole('button', { name: 'More for Drums' }).click();
  await expect(page.getByLabel('Drums MIDI channel')).toHaveValue('2');
  await page.keyboard.press('Escape');
  await page.getByRole('radio', { name: '1', exact: true }).click(); // a 1-bar drum pattern
  await page.getByRole('button', { name: 'Map Kick to the OP-XY' }).click(); // drums play on the OP-XY once mapped (D54)
  await page.getByRole('button', { name: 'F3', exact: true }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await step('opxy-connected');

  // Step 3: the record button opens what to do on the device.
  await page.getByRole('button', { name: 'Record Drums into the OP-XY' }).click();
  const dialog = page.getByRole('dialog', { name: 'Record Drums into the OP-XY' });
  await expect(dialog).toContainText('track 2');
  await expect(dialog).toContainText('16 steps');
  await expect(dialog).toContainText('press ● record, then ▶ play');
  await step('arm-the-opxy');

  // Step 4: Record plays one pass of the drums alone: Start, then Stop one bar later.
  await page.evaluate(() => ((window as unknown as { opxy: { sent: unknown[] } }).opxy.sent.length = 0));
  await dialog.getByRole('button', { name: '● Record' }).click();
  await expect(dialog).toContainText('Recording one pass');
  await step('recording');
  await expect(dialog).toContainText('Done', { timeout: 5000 });
  const [start] = await sentWith(page, START);
  const [stop] = await sentWith(page, STOP);
  expect(stop - start).toBeGreaterThan(1990); // one bar at 120 BPM is 2000 ms
  expect(stop - start).toBeLessThan(2010);
  const pulses = (await sentWith(page, CLOCK)).filter((t) => t > start && t < stop);
  expect(pulses).toHaveLength(96); // 4 beats of 24, and none of the next pass
  expect((await sentWith(page, 0x91)).length).toBeGreaterThan(0); // drums, channel 2
  expect(await sentWith(page, 0x93)).toHaveLength(0); // chords, channel 4: silent
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await step('done');

  // Step 5: while the dialog is open, a Start from the device doesn't loop the lane, and Space records one pass again.
  await press(page, START);
  await page.waitForTimeout(300);
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await page.evaluate(() => ((window as unknown as { opxy: { sent: unknown[] } }).opxy.sent.length = 0));
  await page.keyboard.press(' ');
  await expect(dialog).toContainText('Recording one pass');
  await expect(dialog).toContainText('Done', { timeout: 5000 });
  expect(await sentWith(page, START)).toHaveLength(1);
  expect(await sentWith(page, STOP)).toHaveLength(1);
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();

  // Step 6: closing brings the other lanes back.
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: 'Play' }).click();
  await expect.poll(async () => (await sentWith(page, 0x93)).length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Stop' }).click();
  await focusLane(page, 'Chords');
  await step('all-lanes-again');
});
