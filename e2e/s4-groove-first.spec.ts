import { expect, test, type Page } from '@playwright/test';
import { addLane, drumHits, drumRow, freshStart, openTools, rollOnsets, steps } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S4, groove-first breakbeat (04). Covers steps 1, 3, 4 and 7: the breakbeat lens, re-rolling
 * the drums (the backbeat is an anchor, so it stays put), locking the snare row and one kick,
 * and a chord-stab lane built against the drums, playing a placeholder chord. Steps 2, 5 and 6
 * (the curve, ghost notes, fills) come in later milestones.
 */
test('S4: groove-first breakbeat', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's4-groove-first');
  await freshStart(page);

  // Step 1: breakbeat lens, a 2-bar drums lane with the lens's starting groove.
  await page.getByLabel('Lens').selectOption({ label: 'Breakbeat' });
  await addLane(page, 'Drums');
  await page.getByLabel('Drums pattern length').getByRole('radio', { name: '2' }).click();
  await step('breakbeat-drums');

  // Step 3: re-roll a few times. Each roll changes the groove, and the snare stays on 2 and 4:
  // the lens marks the backbeat as an anchor (F6).
  await openTools(page, 'Drums');
  const reroll = page.getByRole('button', { name: 'Re-roll Drums' });
  const seen = new Set<string>();
  seen.add((await drumHits(page)).join('|'));
  for (let i = 0; i < 4; i++) {
    await reroll.click();
    seen.add((await drumHits(page)).join('|'));
    expect(await drumRow(page, 'Snare')).toEqual([5, 13, 21, 29]);
    expect(await drumRow(page, 'Kick')).toContain(1);
  }
  expect(seen.size).toBeGreaterThan(2);
  await expect(page.getByRole('group', { name: 'Drums recent rolls' }).getByRole('button')).toHaveCount(4);
  // Keep rolling until the hats leave room between them (8ths, not 16ths), for step 7's answers.
  for (let i = 0; i < 20 && (await drumRow(page, 'Closed hat')).length > 16; i++) await reroll.click();
  await step('rerolled');

  // Step 4: lock the snare row and the closed hats, and one kick you like (Alt-click). Re-roll
  // only changes the rest.
  await page.getByRole('button', { name: 'Lock Snare row' }).click();
  await page.getByRole('button', { name: 'Lock Closed hat row' }).click();
  const kicks = await drumRow(page, 'Kick');
  const liked = kicks.find((s) => s !== 1) ?? 1;
  await page.getByRole('gridcell', { name: `Kick step ${liked}`, exact: true }).click({ modifiers: ['Alt'] });
  await expect(page.getByRole('gridcell', { name: `Kick step ${liked} (locked)`, exact: true })).toBeVisible();
  const snare = await drumRow(page, 'Snare');
  const hats = await drumRow(page, 'Closed hat');
  for (let i = 0; i < 3; i++) {
    await reroll.click();
    expect(await drumRow(page, 'Snare')).toEqual(snare);
    expect(await drumRow(page, 'Closed hat')).toEqual(hats);
    expect(await drumRow(page, 'Kick')).toContain(liked);
  }
  await step('locked-and-rerolled');

  // Step 7: a chord-stab lane. The drum hits show faintly above its roll, and its rhythm is
  // built against them: it answers. There are no chords yet, so it plays a placeholder chord,
  // and says so.
  await addLane(page, 'Chords');
  await openTools(page, 'Chords');
  await expect(page.locator('.roll-context rect')).not.toHaveCount(0);
  await page.getByLabel('Chords rhythm').selectOption({ label: 'against Drums' });
  await expect(page.getByLabel('Chords build against mode').getByRole('radio', { name: 'answer' })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('button', { name: 'Re-roll Chords' }).click();
  const onsets = await rollOnsets(page);
  expect(onsets.length).toBeGreaterThan(0);
  await expect(page.getByRole('note')).toContainText('Placeholder chord');
  // The answers never land on a drum hit.
  const drumTicks = steps(...(await contextSteps(page)));
  for (const at of onsets) expect(drumTicks).not.toContain(at);
  await step('stabs-answer-the-drums');
});

/** The other lanes' onsets shown faintly above the focused roll, in steps from 0 (2 bars). */
async function contextSteps(page: Page): Promise<number[]> {
  const xs = await page.locator('.roll-context rect').evaluateAll((els) => els.map((e) => Number(e.getAttribute('x'))));
  const width = await page.locator('.roll-context').evaluate((e) => Number(e.getAttribute('width')));
  return xs.map((x) => Math.round((x / width) * 32));
}
