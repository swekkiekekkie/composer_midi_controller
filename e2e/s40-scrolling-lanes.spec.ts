/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { addLane, freshStart } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * Long patterns, step 3 (the lanes screen above 4 bars). The length control is another change, so
 * the song is made with its lanes at 4 bars, saved to a file, given longer lengths, and loaded back.
 */
async function reloadWithLengths(page: Page, bars: Record<string, number>): Promise<void> {
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Song menu' }).click();
  await page.getByRole('menuitem', { name: /Save to file/ }).click();
  const download = await downloadPromise;
  const { readFileSync } = await import('node:fs');
  const song = JSON.parse(readFileSync(await download.path(), 'utf8'));
  for (const lane of song.lanes) for (const p of lane.patterns) p.lengthBars = bars[lane.name] ?? p.lengthBars;
  await page.locator('#song-file-input').setInputFiles({ name: 'long.composer.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(song)) });
}

test('S40: scrolling lanes above 4 bars', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's40-scrolling-lanes');
  await freshStart(page);
  await addLane(page, 'Chords');
  await addLane(page, 'Bass');
  await addLane(page, 'Drums');
  const names = await page.locator('[data-lane] .lane-name').allTextContents();
  const scroll = page.locator('.lanes-scroll');
  await expect(scroll).not.toHaveClass(/long/); // 4 bars: the old layout
  await step('four-bars-unchanged');

  // 8 bars: the lanes area scrolls, the chords lane is the longest.
  await reloadWithLengths(page, { [names[0]]: 8 });
  await expect(scroll).toHaveClass(/long/);
  const dims = () => scroll.evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
  const eight = await dims();
  expect(eight.scrollWidth).toBeGreaterThan(eight.clientWidth);
  await step('eight-bars');

  // 16 bars, with the drum grid at 256 columns.
  await page.locator('[data-lane] .lane-strip').first().click();
  await reloadWithLengths(page, { [names[0]]: 16, [names[2]]: 16, [names[1]]: 8 });
  await expect(page.locator('.bar-ruler, .chord-strip').first()).toBeVisible();
  const sixteen = await dims();
  expect(sixteen.scrollWidth).toBeGreaterThan(eight.scrollWidth);
  await scroll.evaluate((el) => (el.scrollLeft = 0)); // Playwright's click may have scrolled a wide strip into view
  await step('sixteen-bars');

  // The drum grid at 16 bars (256 columns) and the piano roll in the bass lane, in the same scroll box.
  const t0 = Date.now();
  await page.locator(`[data-lane="${names[2]}"] .lane-strip`).click();
  await expect(page.locator('.drum-cell').first()).toBeVisible();
  const drumsMs = Date.now() - t0;
  console.log(`drum grid at 16 bars: ${await page.locator('.drum-cell').count()} cells, focus took ${drumsMs} ms`);
  await scroll.evaluate((el) => (el.scrollLeft = 0));
  await step('drum-grid-sixteen-bars');
  await page.locator(`[data-lane="${names[1]}"] .lane-strip`).click();
  await expect(page.locator('.roll-svg')).toBeVisible();
  await scroll.evaluate((el) => (el.scrollLeft = 0));
  await step('bass-roll-eight-bars');
  await page.locator(`[data-lane="${names[0]}"] .lane-strip`).click();

  // Scrolled: the headers stay, the scene bar and song strip don't move.
  const header = page.locator('.lane-header').first();
  const before = (await header.boundingBox())!;
  const bar = (await page.locator('.scene-bar').boundingBox())!;
  await scroll.evaluate((el) => (el.scrollLeft = 1500));
  const after = (await header.boundingBox())!;
  expect(Math.abs(after.x - before.x)).toBeLessThan(1);
  expect((await page.locator('.scene-bar').boundingBox())!.x).toBe(bar.x);
  await step('sticky-header-scrolled');

  // Play: the playhead is followed to the right while it runs.
  await scroll.evaluate((el) => (el.scrollLeft = 0));
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(() => scroll.evaluate((el) => el.scrollLeft), { timeout: 30000 }).toBeGreaterThan(300);
  await step('playhead-following');

  // Scrolling by hand stops the following.
  await scroll.hover();
  await page.mouse.wheel(-100, 0);
  await scroll.evaluate((el) => (el.scrollLeft = 0));
  await page.waitForTimeout(1500);
  expect(await scroll.evaluate((el) => el.scrollLeft)).toBe(0);
  await step('following-stopped');
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
});
