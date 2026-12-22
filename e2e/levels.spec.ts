/// <reference lib="dom" />
import { test } from '@playwright/test';

/**
 * Not a scenario: the probe that measures how loud every instrument family is (audio/measure.ts),
 * run in the browser because it needs OfflineAudioContext. It prints a table; the checks that
 * guard the default volumes and the master are in e2e/levels-guard.spec.ts.
 */
test('levels: measure every family', async ({ page }) => {
  await page.goto('/');
  const levels = await page.evaluate(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const load = (path: string): Promise<any> => import(/* @vite-ignore */ path);
    const { measureFamilies } = await load('/src/audio/measure.ts');
    return measureFamilies();
  });
  console.log(JSON.stringify(levels, null, 1));
});
