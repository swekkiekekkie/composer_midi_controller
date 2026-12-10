import { expect, test } from '@playwright/test';
import { stepRecorder } from './steps.ts';

/**
 * S1, deep house stab loop (04). Covers the steps M1 supports: lens, lanes, entering Am9
 * into the stab lane, and the rootless voicing. Later steps join as their features land.
 */
test('S1: deep house stab loop', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's1-deep-house');
  const notes = page.locator('.piano-roll .roll-note:not(.preview)');

  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await step('empty');

  // Step 1: pick a lens and add lanes.
  await page.getByLabel('Lens').selectOption({ label: 'Deep house' });
  await page.getByLabel('Loop length').getByRole('radio', { name: '2' }).click();
  await page.getByRole('button', { name: '+ Add lane' }).click();
  await page.getByRole('button', { name: 'Drums', exact: true }).click();
  await expect(page.getByRole('gridcell', { name: 'Kick step 1', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('gridcell', { name: 'Kick step 2', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await step('lens-and-drums');

  await page.getByRole('button', { name: '+ Add lane' }).click();
  await page.getByRole('button', { name: 'Chords', exact: true }).click();
  await expect(page.locator('[data-lane="Chords"] .lane-header.focused')).toBeVisible();
  await step('chords-lane');

  // Step 2: select bars 1–2 in the stab lane and enter Am9.
  const strip = page.locator('.chord-strip');
  const box = (await strip.boundingBox())!;
  await page.mouse.move(box.x + 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  const chordInput = page.getByLabel('Chord', { exact: true });
  await expect(chordInput).toBeFocused();
  await chordInput.fill('Am9');
  await chordInput.press('Enter');

  // The rootless deep house voicing: four notes, C E G B.
  await expect(strip).toContainText('Am9');
  await expect(notes).toHaveCount(4);
  await step('am9-entered');

  // Undo in the chords lane removes the chord but leaves the drums alone (F17).
  await page.getByRole('button', { name: 'Undo in Chords' }).click();
  await expect(notes).toHaveCount(0);
  await step('undone');

  // Autosave: the song survives a reload.
  await page.getByRole('button', { name: 'Redo in Chords' }).click();
  await expect(notes).toHaveCount(4);
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator('[data-lane="Chords"]')).toBeVisible();
  await expect(page.locator('[data-lane="Drums"]')).toBeVisible();
  await step('after-reload');
});
