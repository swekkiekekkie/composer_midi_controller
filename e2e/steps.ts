import { rmSync } from 'node:fs';
import type { Page, TestInfo } from '@playwright/test';

/**
 * Records one scenario step: a numbered screenshot in e2e/screenshots/<scenario>/,
 * so a whole scenario can be checked visually, step by step (D25). The folder is emptied when
 * the test starts, so it only ever holds the latest run's steps.
 */
export function stepRecorder(page: Page, testInfo: TestInfo, scenario: string) {
  const dir = `e2e/screenshots/${scenario}`;
  rmSync(dir, { recursive: true, force: true });
  let n = 0;
  return async (label: string) => {
    n += 1;
    const file = `${dir}/${String(n).padStart(2, '0')}-${label}.png`;
    await page.screenshot({ path: file, fullPage: true });
    await testInfo.attach(label, { path: file, contentType: 'image/png' });
  };
}
