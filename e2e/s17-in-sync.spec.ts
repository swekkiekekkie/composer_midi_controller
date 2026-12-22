/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, enterChord, forget, freshStart, makeBusy, mockOpxy, press, sentWith, showSong } from './helpers.ts';
import { stepRecorder } from './steps.ts';

const CLOCK = 0xf8;
const START = 0xfa;
const STOP = 0xfc;

/** S17, recording into the OP-XY in sync (04): the app leads, the device follows (D50). */
test('S17: recording into the OP-XY in sync', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's17-in-sync');
  await mockOpxy(page);
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am7');

  // Step 1: connect. The OP-XY is picked, and Sync is on.
  await page.getByLabel('Output').selectOption('connect');
  await expect(page.getByLabel('Output')).toHaveValue('out-1');
  await expect(page.getByLabel('Sync')).toBeChecked();
  await step('connected');

  // Step 2: clock goes out while stopped, at the app's tempo (120: a pulse every 20.8 ms).
  await page.waitForTimeout(600);
  const idle = await sentWith(page, CLOCK);
  expect(idle.length).toBeGreaterThan(15);
  const gaps = idle.slice(1).map((t, i) => t - idle[i]);
  for (const gap of gaps) expect(gap).toBeCloseTo(500 / 24, 0);

  // Step 3: Play sends Start just before a pulse, and the first notes fall on that pulse.
  await forget(page);
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(400);
  const starts = await sentWith(page, START);
  expect(starts).toHaveLength(1);
  const pulses = await sentWith(page, CLOCK);
  const firstAfter = pulses.find((t) => t > starts[0])!;
  expect(firstAfter - starts[0]).toBeLessThan(2);
  const noteOns = await sentWith(page, 0x93); // chords, on channel 4 (the OP-XY's track 4)
  expect(noteOns.length).toBeGreaterThan(0);
  expect(Math.abs(noteOns[0] - firstAfter)).toBeLessThan(1);
  await step('playing');

  // Step 4: Stop sends Stop.
  await page.getByRole('button', { name: 'Stop' }).click();
  expect(await sentWith(page, STOP)).toHaveLength(1);

  // Step 5: Start and Stop on the device start and stop the app, and aren't sent back.
  await page.waitForTimeout(400);
  await forget(page);
  await press(page, START);
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await step('started-by-device');
  await page.waitForTimeout(300);
  await press(page, STOP);
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  expect(await sentWith(page, START)).toHaveLength(0);
  expect(await sentWith(page, STOP)).toHaveLength(0);

  // Step 6: Sync off: notes only, no clock, and the device's Start does nothing.
  await page.getByLabel('Sync').uncheck();
  await page.waitForTimeout(100);
  await forget(page);
  await page.waitForTimeout(300);
  expect(await sentWith(page, CLOCK)).toHaveLength(0);
  await press(page, START);
  await page.waitForTimeout(100);
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await step('sync-off');

  // Step 7: a device that won't take what's sent (another program holding it) shows on the output chip.
  await makeBusy(page, true);
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(page.locator('.chip.warning')).toBeVisible();
  await expect(page.locator('.chip.warning')).toHaveAttribute('title', /Another program or browser tab/);
  await page.getByRole('button', { name: 'Stop' }).click();
  await step('device-busy');
  await makeBusy(page, false);
  await page.getByLabel('Output').selectOption('out-1'); // choosing it again clears the warning
  await page.getByLabel('Output').selectOption('browser');
  await page.getByLabel('Output').selectOption('out-1');
  await expect(page.locator('.chip.warning')).toHaveCount(0);
});

/**
 * S17b, song mode in sync (song-mode design, 4.5): the song plays its blocks with no Start or Stop between
 * them and the clock runs on without a hitch; when it ends, Stop goes out just before the pulse after its
 * last tick, and not a pulse more has been sent.
 */
test('S17b: a song in sync, from block to block and to its end', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's17b-song-in-sync');
  await mockOpxy(page);
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am7');
  await page.getByRole('radio', { name: '1', exact: true }).click(); // one bar per scene
  await page.getByLabel('Tempo', { exact: true }).fill('240'); // a bar lasts a second
  await page.getByRole('button', { name: 'Clone scene' }).click();
  await showSong(page);
  await page.getByRole('button', { name: 'Add a block' }).click();
  await page.getByRole('menuitem', { name: 'All scenes, in order' }).click(); // two blocks
  await page.getByRole('button', { name: 'Song', exact: true }).click(); // Play now plays the song
  await page.getByLabel('Output').selectOption('connect');
  await expect(page.getByLabel('Output')).toHaveValue('out-1');
  await step('two-blocks');

  await page.waitForTimeout(300);
  await forget(page);
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible({ timeout: 8000 }); // the song stopped by itself
  await step('ended');

  const starts = await sentWith(page, START);
  const stops = await sentWith(page, STOP);
  expect(starts).toHaveLength(1); // none between the blocks
  expect(stops).toHaveLength(1);
  const pulses = (await sentWith(page, CLOCK)).filter((t) => t >= starts[0]! && t < stops[0]!);
  expect(pulses).toHaveLength(2 * 96); // two bars of 24 per beat, and not one more
  const interval = 60000 / (240 * 24);
  for (let i = 1; i < pulses.length; i++) expect(pulses[i]! - pulses[i - 1]!).toBeCloseTo(interval, 0); // steady across the block boundary
  expect(Math.abs(stops[0]! - (pulses[0]! + 2 * 96 * interval))).toBeLessThan(2); // Stop sits just before the pulse after the end
  expect((await sentWith(page, 0x93)).length).toBeGreaterThan(1);
});
