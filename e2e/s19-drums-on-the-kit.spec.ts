/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { addLane, forget, freshStart, mockOpxy, pressKey, sentPitches } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/** Drums are on channel 2, the OP-XY's second drum track: note-ons start with 0x91. */
const DRUM_ON = 0x91;
const icon = (page: Page, row: string) => page.getByRole('button', { name: `Map ${row} to the OP-XY` });

/** Play for a moment and return the drum notes that went out. */
async function drumNotesPlayed(page: Page): Promise<number[]> {
  await forget(page);
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: 'Stop' }).click();
  return sentPitches(page, DRUM_ON);
}

/** S19, drums that land on the right sounds (04, D54): the kit map. */
test('S19: drums that land on the right sounds', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's19-drums-on-the-kit');
  await mockOpxy(page);
  await freshStart(page);
  await page.getByLabel('Lens').selectOption({ label: 'House' });
  await addLane(page, 'Drums');

  // With browser sounds, no icons.
  await expect(icon(page, 'Kick')).toHaveCount(0);

  // Step 1: the OP-XY connected. Every row is unmapped, and the drums send nothing.
  await page.getByLabel('Output').selectOption('connect');
  await expect(icon(page, 'Kick')).toHaveAttribute('data-state', 'unmapped');
  await expect(icon(page, 'Snare')).toHaveAttribute('data-state', 'unmapped');
  expect(await drumNotesPlayed(page)).toEqual([]);
  await step('unmapped');

  // Steps 2–3: map the kick to a key pressed on the OP-XY. Only the kick plays, on that key.
  await icon(page, 'Kick').click();
  await expect(icon(page, 'Kick')).toHaveAttribute('data-state', 'waiting');
  await expect(page.getByRole('status')).toContainText('Press a key on the OP-XY for Kick');
  await step('waiting-for-a-key');
  await pressKey(page, 53);
  await expect(icon(page, 'Kick')).toHaveAttribute('data-state', 'mapped');
  await expect(icon(page, 'Kick')).toHaveAttribute('title', /Kick plays F3 on the OP-XY/);
  expect(new Set(await drumNotesPlayed(page))).toEqual(new Set([53]));

  // Step 4: Map kit goes through the rest the pattern plays, unmapped first: one key each, or Skip.
  await page.getByRole('button', { name: "Map Drums to the OP-XY's kit" }).click();
  const status = page.getByRole('status');
  const first = (await status.locator('b').textContent())!;
  expect(first).not.toBe('Kick');
  await pressKey(page, 55);
  await expect(icon(page, first)).toHaveAttribute('data-state', 'mapped');
  await step('mapping-the-kit');
  // Skip the rest, so they stay unmapped.
  while (await status.count()) {
    const skip = page.getByRole('button', { name: 'Skip' });
    if (await skip.count()) await skip.click();
    else break;
  }
  await expect(status).toHaveCount(0);
  expect(new Set(await drumNotesPlayed(page))).toEqual(new Set([53, 55]));

  // Step 5: remap the kick, then unmap it with a right-click.
  await icon(page, 'Kick').click();
  await pressKey(page, 48);
  await expect(icon(page, 'Kick')).toHaveAttribute('title', /Kick plays C3/);
  await icon(page, 'Kick').click({ button: 'right' });
  await expect(icon(page, 'Kick')).toHaveAttribute('data-state', 'unmapped');

  // Escape stops waiting.
  await icon(page, 'Snare').click();
  await page.keyboard.press('Escape');
  await expect(icon(page, 'Snare')).not.toHaveAttribute('data-state', 'waiting');

  // Step 6: the record dialog names what isn't mapped.
  await page.getByRole('button', { name: 'Record Drums into the OP-XY' }).click();
  await expect(page.getByRole('dialog')).toContainText('Kick');
  await expect(page.getByRole('dialog')).toContainText('won’t be recorded');
  await step('record-warns');
  await page.keyboard.press('Escape');

  // The map is kept with the song.
  await page.reload();
  await page.getByLabel('Output').selectOption('connect');
  await expect(icon(page, first)).toHaveAttribute('data-state', 'mapped');
});
