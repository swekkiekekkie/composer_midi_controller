/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { stepRecorder } from './steps.ts';

/** S13, starting over without losing anything (04): the song library, files. */
test('S13: starting over without losing anything', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's13-start-over');
  const lanes = page.locator('[data-lane]');
  const songName = page.locator('.song-name');

  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(songName).toHaveText('Untitled');

  // Step 1: name the song and put something in it.
  await songName.click();
  await page.getByLabel('Song name').fill('Groove');
  await page.getByLabel('Song name').press('Enter');
  await expect(songName).toHaveText('Groove');
  await page.getByRole('button', { name: '+ Add lane' }).click();
  await page.getByRole('button', { name: 'Drums', exact: true }).click();
  await expect(lanes).toHaveCount(1);
  await step('groove');

  // Step 2: a new, empty song; "Groove" stays in the library.
  await page.getByRole('button', { name: 'Song menu' }).click();
  await step('song-menu');
  await page.getByRole('menuitem', { name: 'New song' }).click();
  await expect(songName).toHaveText('Untitled');
  await expect(lanes).toHaveCount(0);
  await step('new-song');

  // Step 3: open "Groove" again from the list.
  await page.keyboard.press('Control+o');
  const dialog = page.getByRole('dialog', { name: 'Open song' });
  await expect(dialog.locator('.song-row')).toHaveCount(2);
  await expect(dialog.locator('.song-row-name').first()).toContainText('Untitled');
  await step('open-list');
  await dialog.getByRole('button', { name: 'Open Groove' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(songName).toHaveText('Groove');
  await expect(lanes).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled(); // undo doesn't carry across songs

  // Step 4: save to a file, then load it back as a new song.
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Song menu' }).click();
  await page.getByRole('menuitem', { name: /Save to file/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('Groove.composer.json');
  await page.locator('#song-file-input').setInputFiles(await download.path());
  await expect(songName).toHaveText('Groove 2');
  await expect(lanes).toHaveCount(1);

  // A file that isn't a song is refused, with a message.
  await page.locator('#song-file-input').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(page.getByRole('alert')).toContainText("isn't a song file");
  await expect(songName).toHaveText('Groove 2');
  await page.getByRole('button', { name: 'Dismiss' }).click();

  // The open song survives a reload.
  await page.waitForTimeout(600);
  await page.reload();
  await expect(songName).toHaveText('Groove 2');

  // Step 5: delete "Untitled" from the list.
  await page.keyboard.press('Control+o');
  await expect(dialog.locator('.song-row')).toHaveCount(3);
  page.once('dialog', (d) => void d.accept());
  await dialog.locator('li', { hasText: 'Untitled' }).hover();
  await dialog.getByRole('button', { name: 'Delete Untitled' }).click();
  await expect(dialog.locator('.song-row')).toHaveCount(2);
  await step('after-delete');
});
