import { expect, test } from '@playwright/test';
import { addLane, analysedNames, drumHits, enterChord, focusLane, freshStart, openTools, showAnalysis } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S8, changing your mind all evening (04). Covers steps 1, 3 and 4: a house loop, six drum
 * re-rolls with the second one brought back from the lane's recent rolls (FR-T3), and undo in
 * the drums taking back the drum change, not the chord typed before it (F17). Step 2's ghosts
 * come with M4, so D♭7 is typed here; steps 5–6 (clones) come with M5.
 */
test('S8: changing your mind all evening (steps 1, 3, 4)', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's8-changing-your-mind');
  await freshStart(page);
  await showAnalysis(page);

  // Step 1: house lens, drums and chords, | C | Am | Dm | G |.
  await page.getByLabel('Lens').selectOption({ label: 'House' });
  await addLane(page, 'Drums');
  await addLane(page, 'Chords');
  for (const [bar, symbol] of ['C', 'Am', 'Dm', 'G'].entries()) await enterChord(page, bar * 4, bar * 4 + 4, 16, symbol);
  await expect(analysedNames(page)).toHaveText(['C', 'Am', 'Dm', 'G']);
  // Step 2, typed for now: D♭7 in bar 4.
  await enterChord(page, 12, 16, 16, 'D♭7');
  await expect(analysedNames(page)).toHaveText(['C', 'Am', 'Dm', 'D♭7']);
  await step('house-loop');

  // Step 3: re-roll the drums six times. The second roll was the best.
  await focusLane(page, 'Drums');
  await openTools(page, 'Drums');
  const reroll = page.getByRole('button', { name: 'Re-roll Drums' });
  const rolls: string[] = [];
  for (let i = 0; i < 6; i++) {
    await reroll.click();
    rolls.push((await drumHits(page)).join('|'));
  }
  const chips = page.getByRole('group', { name: 'Drums recent rolls' }).getByRole('button');
  await expect(chips).toHaveCount(6);
  await expect(chips.nth(5)).toHaveAttribute('aria-pressed', 'true');
  await step('six-rolls');

  // "The one from two rolls ago" is a click: bring back roll 2.
  await page.getByRole('button', { name: 'Roll 2', exact: true }).click();
  expect((await drumHits(page)).join('|')).toBe(rolls[1]);
  await expect(chips.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await step('roll-two-back');

  // Step 4: undo in the drums takes back the drum change (back to roll 6), not the D♭7.
  await page.keyboard.press('Control+z');
  expect((await drumHits(page)).join('|')).toBe(rolls[5]);
  await expect(chips.nth(5)).toHaveAttribute('aria-pressed', 'true');
  await expect(analysedNames(page)).toHaveText(['C', 'Am', 'Dm', 'D♭7']);
  await step('undo-in-drums');
});
