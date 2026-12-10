import { expect, test } from '@playwright/test';
import { stepRecorder } from './steps';

test('M0: the app opens on an empty Lanes view, and the engine reads a chord', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 'm0-smoke');

  await page.goto('/');
  await expect(page.getByText('Analysed chords')).toBeVisible();
  await expect(page.getByRole('button', { name: '+ Add lane' })).toBeVisible();
  await step('empty-lanes-view');

  const input = page.getByLabel('Chord symbol');
  await input.fill('D♭7');
  await expect(page.getByText('D♭ F A♭ C♭')).toBeVisible();
  await step('typed-db7');
});
