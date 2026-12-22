/// <reference lib="dom" />
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { addLane, enterChord, freshStart } from './helpers.ts';
import { stepRecorder } from './steps.ts';

async function lanesWithMusic(page: Page) {
  await freshStart(page);
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'House' });
  await addLane(page, 'Chords');
  await enterChord(page, 0, 7, 16, 'Am7');
  await addLane(page, 'Drums');
}

/** What a WAV file says about itself, and its samples (16-bit stereo). */
export function readWav(bytes: Buffer) {
  expect(bytes.subarray(0, 4).toString()).toBe('RIFF');
  expect(bytes.subarray(8, 12).toString()).toBe('WAVE');
  const channels = bytes.readUInt16LE(22);
  const rate = bytes.readUInt32LE(24);
  const bits = bytes.readUInt16LE(34);
  const dataBytes = bytes.readUInt32LE(40);
  expect(bytes.length).toBe(44 + dataBytes);
  let peak = 0;
  for (let i = 44; i + 1 < bytes.length; i += 2) peak = Math.max(peak, Math.abs(bytes.readInt16LE(i)));
  return { channels, rate, bits, seconds: dataBytes / (channels * rate * (bits / 8)), peak: peak / 32768 };
}

const lengthShown = async (page: Page): Promise<number> => {
  const text = (await page.getByRole('dialog', { name: 'Export' }).textContent()) ?? '';
  const [, m, s] = /Length (\d+):(\d+)/.exec(text)!;
  return Number(m) * 60 + Number(s);
};

/** S28, a sound file out of the app: the scene, then one lane of it (mp3-export.md). */
test('S28: export the scene and a lane as WAV', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const step = stepRecorder(page, testInfo, 's28-export-audio');
  await lanesWithMusic(page);
  await step('song-with-two-lanes');

  // Step 1: the song menu's Export…, the scene (no blocks yet), as WAV.
  await page.getByRole('button', { name: 'Song menu' }).click();
  await page.getByRole('menuitem', { name: 'Export…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Export' });
  await dialog.getByRole('radio', { name: 'WAV' }).click();
  await expect(dialog.getByRole('radio', { name: 'Whole song' })).toBeDisabled(); // no blocks yet
  await expect(dialog.getByRole('radio', { name: /This scene/ })).toBeChecked();
  await expect(dialog).toContainText('not your connected device');
  await expect(dialog).toContainText('Untitled - ');
  const body = await lengthShown(page);
  await step('dialog-scene');

  const started = Date.now();
  const saved = page.waitForEvent('download', { timeout: 90_000 });
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  const download = await saved;
  console.log(`scene render+write: ${Date.now() - started} ms`);
  expect(download.suggestedFilename()).toMatch(/^Untitled - .+\.wav$/);
  const scene = readWav(readFileSync((await download.path())!));
  expect(scene).toMatchObject({ channels: 2, rate: 44100, bits: 16 });
  expect(scene.seconds).toBeGreaterThanOrEqual(body - 1); // the shown length is rounded down
  expect(scene.seconds).toBeLessThan(body + 14); // the body plus at most the tail
  expect(scene.peak).toBeGreaterThan(0.05); // it made sound
  expect(scene.peak).toBeLessThanOrEqual(1);
  await expect(dialog).toContainText('Peak');
  await step('saved');

  // Step 2: two loops make the body twice as long.
  await dialog.getByLabel('Loops').fill('2');
  expect(await lengthShown(page)).toBeGreaterThanOrEqual(2 * body - 1);
  await dialog.getByLabel('Loops').fill('1');

  // Step 3: one lane from its own menu: only that lane, as long as the scene, with no compressor.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: 'More for Drums' }).click();
  await page.getByRole('button', { name: 'Export audio…' }).click();
  await expect(dialog.getByRole('radio', { name: /One lane/ })).toBeChecked();
  await expect(dialog.getByRole('combobox', { name: 'Lane' })).toHaveValue(/.+/);
  await expect(dialog).toContainText('skips the master compressor');
  await expect(dialog.locator('b').first()).toContainText(/Untitled - .+ - Drums\.wav/);
  await step('dialog-lane');
  const stemSaved = page.waitForEvent('download', { timeout: 90_000 });
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  const stem = readWav(readFileSync((await (await stemSaved).path())!));
  expect(stem.peak).toBeGreaterThan(0.01);
  expect(Math.abs(stem.seconds - scene.seconds)).toBeLessThan(6); // same body; tails differ with the lanes' effects

  // Step 4: Escape closes it.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});
