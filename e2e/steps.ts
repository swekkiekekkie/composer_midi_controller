import type { Page, TestInfo } from '@playwright/test';

/**
 * Records one scenario step: a numbered screenshot in e2e/screenshots/<scenario>/,
 * so a whole scenario can be checked visually, step by step (D25).
 */
export function stepRecorder(page: Page, testInfo: TestInfo, scenario: string) {
  let n = 0;
  return async (label: string) => {
    n += 1;
    const file = `e2e/screenshots/${scenario}/${String(n).padStart(2, '0')}-${label}.png`;
    await page.screenshot({ path: file, fullPage: true });
    await testInfo.attach(label, { path: file, contentType: 'image/png' });
  };
}
