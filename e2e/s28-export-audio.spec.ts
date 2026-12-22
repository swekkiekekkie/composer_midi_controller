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
  console.log(`peaks: scene ${scene.peak.toFixed(3)}, drum stem ${stem.peak.toFixed(3)}`);
  expect(stem.peak).toBeGreaterThan(0.01);
  expect(Math.abs(stem.seconds - scene.seconds)).toBeLessThan(6); // same body; tails differ with the lanes' effects

  // Step 4: Escape closes it.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

const openSongExport = async (page: Page) => {
  await page.getByRole('button', { name: 'Song menu' }).click();
  await page.getByRole('menuitem', { name: 'Export…' }).click();
  return page.getByRole('dialog', { name: 'Export' });
};

/** MPEG frame sync on the first bytes (eleven set bits, MPEG 1, layer 3). */
const isMp3 = (bytes: Buffer) => bytes[0] === 0xff && (bytes[1]! & 0xfe) === 0xfa;

/** S28 (MP3): the default format, at 192 and at 128 kbps, and the credits the encoder's licence asks for. */
test('S28: export the scene as MP3, and the credits', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const step = stepRecorder(page, testInfo, 's28-export-mp3');
  await lanesWithMusic(page);

  const dialog = await openSongExport(page);
  await expect(dialog.getByRole('radio', { name: 'MP3' })).toBeChecked(); // the default
  await expect(dialog.getByRole('combobox', { name: 'Quality' })).toHaveValue('192');
  await expect(dialog).toContainText(/Untitled - .+\.mp3/);
  const body = await lengthShown(page);
  await step('dialog-mp3');

  const started = Date.now();
  const saved = page.waitForEvent('download', { timeout: 90_000 });
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  const download = await saved;
  console.log(`scene render+encode (mp3 192): ${Date.now() - started} ms`);
  expect(download.suggestedFilename()).toMatch(/^Untitled - .+\.mp3$/);
  const mp3 = readFileSync((await download.path())!);
  expect(isMp3(mp3)).toBe(true);
  const perSecond = (192 * 1000) / 8;
  expect(mp3.length).toBeGreaterThan((body - 1) * perSecond);
  expect(mp3.length).toBeLessThan((body + 14) * perSecond);
  await expect(dialog).toContainText('Peak');
  await step('saved');

  // 128 kbps is a third smaller.
  await dialog.getByRole('combobox', { name: 'Quality' }).selectOption('128');
  const second = page.waitForEvent('download', { timeout: 90_000 });
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  const small = readFileSync((await (await second).path())!);
  expect(isMp3(small)).toBe(true);
  expect(small.length / mp3.length).toBeGreaterThan(0.6);
  expect(small.length / mp3.length).toBeLessThan(0.72);
  await page.keyboard.press('Escape');

  // The credits and the licence text.
  await page.getByRole('button', { name: 'View options' }).click();
  await page.getByRole('button', { name: 'Credits and licences' }).click();
  const credits = page.getByRole('dialog', { name: 'Credits and licences' });
  await expect(credits).toContainText('GNU Lesser General Public License');
  await expect(credits.getByRole('link', { name: /github.com\/shijinyu\/lamejs/ })).toBeVisible();
  const href = await credits.getByRole('link', { name: /GNU Lesser/ }).getAttribute('href');
  const licence = await page.request.get(href!);
  expect(licence.ok()).toBe(true);
  expect(await licence.text()).toContain('GNU LESSER GENERAL PUBLIC LICENSE');
  await step('credits');
});

/** If the encoder's own file can't load, the export still works: a WAV, and it says so. */
test('S28: a WAV when the MP3 encoder cannot load', async ({ page }) => {
  test.setTimeout(120_000);
  await lanesWithMusic(page);
  await page.route(/mp3\.worker|lamejs/, (route) => route.abort());
  const dialog = await openSongExport(page);
  const saved = page.waitForEvent('download', { timeout: 90_000 });
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  const download = await saved;
  expect(download.suggestedFilename()).toMatch(/\.wav$/);
  readWav(readFileSync((await download.path())!));
  await expect(dialog).toContainText('could not load');
});

/** A long song, for the numbers in the design doc: EXPORT_PERF=1 pnpm e2e e2e/s28-export-audio.spec.ts */
test('S28: timing of a four minute export', async ({ page }) => {
  test.skip(!process.env.EXPORT_PERF, 'a measurement, not a check');
  test.setTimeout(300_000);
  await lanesWithMusic(page);
  const dialog = await openSongExport(page);
  await dialog.getByLabel('Loops').fill('30');
  console.log(`length shown: ${await lengthShown(page)} s`);
  for (const format of ['WAV', 'MP3'] as const) {
    await dialog.getByRole('radio', { name: format }).click();
    const started = Date.now();
    const saved = page.waitForEvent('download', { timeout: 280_000 });
    await dialog.getByRole('button', { name: 'Export', exact: true }).click();
    const file = readFileSync((await (await saved).path())!);
    console.log(`${format}: ${Date.now() - started} ms, ${file.length} bytes, ${(await dialog.getByRole('status').textContent())?.trim()}`);
  }
});

/** The exact length a scope's body should be (the engine's own sum), in frames at 44.1 kHz. */
const bodyFrames = (page: Page, kind: 'scene' | 'lane') =>
  page.evaluate(async (k) => {
    const { getAppStore } = await import('/src/state/store.ts' as string);
    const { planFor } = await import('/src/audio/exportRender.ts' as string);
    const song = getAppStore().getState().song;
    const scene = song.scenes.find((s: { id: string }) => s.id === song.currentSceneId) ?? song.scenes[0]!;
    const scope = k === 'scene' ? { kind: 'scene' as const, sceneId: scene.id, loops: 1 } : { kind: 'lane' as const, sceneId: scene.id, laneId: song.lanes[0]!.id, loops: 1 };
    return Math.round(planFor(song, scope).bodySeconds * 44100);
  }, kind);

/** S28 (loop-ready, normalize): the tail wraps to the start, so the file is exactly the body; MP3 is off the table. */
test('S28: a loop-ready WAV is exactly the body long, and normalize lands on -1 dBFS', async ({ page }) => {
  test.setTimeout(120_000);
  await lanesWithMusic(page);
  const dialog = await openSongExport(page);
  const frames = await bodyFrames(page, 'scene');

  // Plain: the body plus a tail.
  await dialog.getByRole('radio', { name: 'WAV' }).click();
  let saved = page.waitForEvent('download', { timeout: 90_000 });
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  const plain = readWav(readFileSync((await (await saved).path())!));
  expect(plain.seconds * 44100).toBeGreaterThan(frames + 1000);

  // Loop-ready: forces WAV (the MP3 choice is disabled, and says why), and ends exactly at the body.
  await dialog.getByRole('radio', { name: 'MP3' }).click();
  await dialog.getByLabel('Loop-ready (tail wraps to the start)').check();
  await expect(dialog.getByRole('radio', { name: 'WAV' })).toBeChecked();
  await expect(dialog.getByRole('radio', { name: 'MP3' })).toBeDisabled();
  await expect(dialog).toContainText('encoder padding');
  await expect(dialog.locator('b').first()).toContainText(/\.wav$/);
  saved = page.waitForEvent('download', { timeout: 90_000 });
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  const loop = readWav(readFileSync((await (await saved).path())!));
  expect(Math.round(loop.seconds * 44100)).toBe(frames);
  expect(loop.peak).toBeGreaterThan(0.05);

  // Normalize on top: the peak is -1 dBFS (0.891), and the dialog says from what.
  await dialog.getByLabel('Normalize to -1 dBFS').check();
  saved = page.waitForEvent('download', { timeout: 90_000 });
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  const normal = readWav(readFileSync((await (await saved).path())!));
  expect(Math.round(normal.seconds * 44100)).toBe(frames);
  expect(normal.peak).toBeGreaterThan(0.885);
  expect(normal.peak).toBeLessThan(0.895);
  await expect(dialog).toContainText('normalized to -1.0 dBFS');

  // The lane scope has the same option.
  await dialog.getByRole('radio', { name: /One lane/ }).check();
  await expect(dialog.getByLabel('Loop-ready (tail wraps to the start)')).toBeVisible();
});

/** S28 (all lanes): a file per lane of the scene, one after another. */
test('S28: export all lanes saves one WAV per lane', async ({ page }) => {
  test.setTimeout(120_000);
  await lanesWithMusic(page);
  const dialog = await openSongExport(page);
  await dialog.getByRole('radio', { name: 'WAV' }).click();
  await expect(dialog).toContainText('multiple downloads');
  const names: string[] = [];
  page.on('download', (d) => names.push(d.suggestedFilename()));
  await dialog.getByRole('button', { name: 'Export all lanes' }).click();
  await expect(dialog).toContainText('Lane 1/2', { timeout: 20_000 });
  await expect(dialog).toContainText('Saved 2 files', { timeout: 60_000 });
  expect(names).toHaveLength(2);
  expect(names[0]).toMatch(/ - Chords\.wav$/);
  expect(names[1]).toMatch(/ - Drums\.wav$/);
});
