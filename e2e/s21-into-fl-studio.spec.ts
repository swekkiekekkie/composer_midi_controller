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

const menu = (page: Page, lane: string) => page.getByRole('button', { name: `More for ${lane}` });

/** S21, a pattern into FL Studio (04, D58, D60): a MIDI file, downloaded and dragged from the browser's downloads. */
test('S21: a pattern into FL Studio', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's21-into-fl-studio');
  await lanesWithMusic(page);

  // Step 1: Save as MIDI file, in any browser.
  await menu(page, 'Drums').click();
  const saved = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save as MIDI file' }).click();
  const download = await saved;
  expect(download.suggestedFilename()).toBe('Untitled - Drums - 1.mid');
  const bytes = readFileSync((await download.path())!);
  expect(bytes.subarray(0, 4).toString()).toBe('MThd');
  expect(bytes.readUInt16BE(8)).toBe(1); // drums: a track per drum

  // Step 2: Export to FL Studio in Firefox downloads the file and says where to drag it from.
  await menu(page, 'Drums').click();
  const started = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export to FL Studio…' }).click();
  expect((await started).suggestedFilename()).toBe('Untitled - Drums - 1.mid');
  const dialog = page.getByRole('dialog', { name: 'Export Drums to FL Studio' });
  await expect(dialog).toContainText('drag the file from there');
  await expect(dialog.getByRole('img', { name: /Downloading the file/ })).toBeVisible(); // your recording
  await expect(dialog).toContainText('the channel rack');
  await step('firefox-downloads');

  // Step 3: one kit instead, downloaded again.
  await dialog.getByRole('radio', { name: 'One kit (FPC)' }).click();
  await expect(dialog).toContainText('piano roll of a kit');
  const again = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download again' }).click();
  const kit = readFileSync((await (await again).path())!);
  expect(kit.readUInt16BE(8)).toBe(0); // one track
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});
