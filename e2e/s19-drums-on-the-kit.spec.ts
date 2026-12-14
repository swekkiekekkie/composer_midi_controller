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
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'House' });
  await addLane(page, 'Drums');

  // With browser sounds, no icons.
  await expect(icon(page, 'Kick')).toHaveCount(0);

  // Step 1: the OP-XY connected. Every row is unmapped, and the drums send nothing.
  await page.getByLabel('Output').selectOption('connect');
  await expect(icon(page, 'Kick')).toHaveAttribute('data-state', 'unmapped');
  await expect(icon(page, 'Snare')).toHaveAttribute('data-state', 'unmapped');
  expect(await drumNotesPlayed(page)).toEqual([]);
  await step('unmapped');

  // Steps 2–3: the kick's ⊘ opens the OP-XY's keyboard. A key clicked plays on the OP-XY and is the kick's.
  await icon(page, 'Kick').click();
  const dialog = page.getByRole('dialog', { name: 'Sound for Kick on the OP-XY' });
  await expect(dialog).toBeVisible();
  await expect(icon(page, 'Kick')).toHaveAttribute('data-state', 'waiting');
  await expect(dialog.getByRole('group', { name: 'OP-XY keys' }).getByRole('button')).toHaveCount(24);
  await step('the-opxy-keyboard');
  await forget(page);
  await dialog.getByRole('button', { name: 'G3', exact: true }).click(); // trying one
  expect(await sentPitches(page, DRUM_ON)).toEqual([55]); // heard on the OP-XY's track 2
  await dialog.getByRole('button', { name: 'F3', exact: true }).click(); // the last one counts
  await expect(dialog.getByRole('button', { name: 'F3, Kick' })).toBeVisible(); // its icon on the key
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(icon(page, 'Kick')).toHaveAttribute('data-state', 'mapped');
  await expect(icon(page, 'Kick')).toHaveAttribute('title', /Kick plays F3 on the OP-XY/);
  expect(new Set(await drumNotesPlayed(page))).toEqual(new Set([53]));

  // Step 4: Map kit goes through the rest the pattern plays, unmapped first: a key each, Next, or Skip.
  await page.getByRole('button', { name: "Map Drums to the OP-XY's kit" }).click();
  const kitDialog = page.getByRole('dialog', { name: /^Sound for .* on the OP-XY$/ });
  const first = (await kitDialog.getAttribute('aria-label'))!.replace('Sound for ', '').replace(' on the OP-XY', '');
  expect(first).not.toBe('Kick');
  await expect(kitDialog).toContainText('1 of');
  await expect(kitDialog.getByRole('button', { name: 'F3, Kick' })).toBeVisible(); // what's mapped already shows
  await kitDialog.getByRole('button', { name: 'A3', exact: true }).click();
  await step('mapping-the-kit');
  await kitDialog.getByRole('button', { name: 'Next' }).click();
  await expect(icon(page, first)).toHaveAttribute('data-state', 'mapped');
  // A note from the device maps too (another device, or the OP-XY as a controller).
  await pressKey(page, 59);
  const second = (await kitDialog.getAttribute('aria-label'))!.replace('Sound for ', '').replace(' on the OP-XY', '');
  await expect(kitDialog.getByRole('button', { name: `B3, ${second}` })).toBeVisible();
  // Skip the rest, so they stay unmapped.
  for (let i = 0; i < 9 && (await kitDialog.getByRole('button', { name: /^(Next|Skip)$/ }).count()); i++) {
    await kitDialog.getByRole('button', { name: /^(Next|Skip)$/ }).click();
  }
  await kitDialog.getByRole('button', { name: 'Done' }).click();
  await expect(kitDialog).toHaveCount(0);
  expect(new Set(await drumNotesPlayed(page))).toEqual(new Set([53, 57, 59]));

  // Step 5: another key for the kick, then unmap it with a right-click.
  await icon(page, 'Kick').click();
  await dialog.getByRole('button', { name: 'C4', exact: true }).click();
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(icon(page, 'Kick')).toHaveAttribute('title', /Kick plays C4/);
  await icon(page, 'Kick').click({ button: 'right' });
  await expect(icon(page, 'Kick')).toHaveAttribute('data-state', 'unmapped');

  // Escape closes the keyboard.
  await icon(page, 'Snare').click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // Step 6: the record dialog names what isn't mapped.
  await page.getByRole('button', { name: 'Record Drums into the OP-XY' }).click();
  await expect(page.getByRole('dialog')).toContainText('Kick');
  await expect(page.getByRole('dialog')).toContainText('won’t be recorded');
  await step('record-warns');
  await page.keyboard.press('Escape');

  // The map is kept with the song.
  await page.reload();
  await expect(page.getByLabel('Output')).toHaveValue('out-1'); // connected again by itself
  await expect(icon(page, first)).toHaveAttribute('data-state', 'mapped');
});
