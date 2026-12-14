/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, enterChord, focusLane, freshStart, ideasPanel, keepIdea, openIdeas, pickIdea, rollNotes, rollOnsets, selectBeats, soundsLike, steps, toggleNoteColours } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S9, old jazz: a melody built on the chords (04). Covers step 1 (with held chords: comping is
 * there to ask for in Ideas), step 2 (a skeleton for the lead: E | C♯ | F | B), step 3 (one
 * note circled in, and the others walked to), step 4 (E♭7 for A7, from the moves), step 5: another chord in bar 3, the clash it leaves in the lead, moving
 * that note, or redoing only that bar. And step 6: why is the A7 there?
 */

test('S9: old jazz, a melody built on the chords', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's9-old-jazz');
  await freshStart(page);
  await toggleNoteColours(page);

  // Step 1: jazz lens, a 4-bar chords lane with C6 | A7 | Dm7 | G7.
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'Jazz, old' });
  await addLane(page, 'Chords');
  const symbols = ['C6', 'A7', 'Dm7', 'G7'];
  for (const [bar, symbol] of symbols.entries()) await enterChord(page, bar * 4, bar * 4 + 4, 16, symbol);

  // Held blocks, one per bar (D38).
  expect(await rollOnsets(page)).toEqual(steps(0, 16, 32, 48));

  await expect(soundsLike(page)).toHaveCount(0);
  await step('chords');

  // Step 2: a skeleton for the lead. One long note per bar, the note that best defines each
  // chord: E | C♯ | F | B. Everything fits.
  await addLane(page, 'Lead');
  await openIdeas(page, 'Lead');
  await pickIdea(page, 'A skeleton from the chords', 'The 3rds');
  await keepIdea(page);
  const leadNotes = rollNotes(page);
  await expect(leadNotes).toHaveCount(4);
  expect(await rollOnsets(page)).toEqual(steps(0, 16, 32, 48));
  const pcs = await leadNotes.evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-pitch')) % 12));
  expect(pcs.sort((a, b) => a - b)).toEqual([1, 4, 5, 11]);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('skeleton');

  // Step 3: circle into bar 3's F: G, E, F, in the time the F had.
  await page.locator(`.piano-roll .roll-note[data-start="${32 * 24}"]`).click();
  await page.keyboard.press('i');
  await pickIdea(page, 'Between your notes', 'Circle in, from above');
  await ideasPanel(page).getByRole('button', { name: 'Why?' }).click();
  await step('circled-in');
  await keepIdea(page);
  await page.keyboard.press('Escape');
  await expect(leadNotes).toHaveCount(6);
  expect(await rollOnsets(page)).toEqual(steps(0, 16, 32, 34, 36, 48));
  // And walk from note to note: try it everywhere, then keep it in bars 1 and 2 only.
  await openIdeas(page, 'Lead');
  await pickIdea(page, 'Between your notes', 'Walk to the next note');
  await step('walked');
  await selectBeats(page, 0, 8, 16);
  await keepIdea(page);
  await page.keyboard.press('Escape');
  const count = 7;
  await expect(leadNotes).toHaveCount(count);
  await step('lead-line');

  // Step 4: swap A7 for E♭7 in the chords lane. The lead doesn't change: its C♯ is the same
  // pitch as D♭, the 7th of E♭7, so it still fits.
  await focusLane(page, 'Chords');
  await page.locator('[data-strip="Chords"] .strip-span').nth(1).click();
  // Step 6, asked before it's gone: why is the A7 there?
  await page.getByRole('button', { name: 'Why?' }).click();
  await expect(page.getByRole('status', { name: 'Why A7' })).toContainText('A7 borrows the pull of a chord that leads home, to lead into Dm7');
  await step('why-a7');
  await page.getByRole('button', { name: /^All ideas/ }).click();
  await pickIdea(page, 'Play another chord here', 'Slide instead: E♭7');
  await keepIdea(page);
  await expect(page.locator('[data-strip="Chords"] .strip-span')).toHaveText(['C6', 'E♭7', 'Dm7', 'G7']);
  await focusLane(page, 'Lead');
  await expect(leadNotes).toHaveCount(count);
  await step('tritone-sub');

  // Step 5: set bar 3 to Fm7. The lead's E now clashes; nothing is moved, but the app says so.
  await focusLane(page, 'Chords');
  await page.locator('[data-strip="Chords"] .strip-span').nth(2).click();
  await page.getByLabel('Chord', { exact: true }).fill('Fm7');
  await page.keyboard.press('Enter');
  const offer = page.getByRole('button', { name: 'Lead: 1 note clashes now' });
  await expect(offer).toBeVisible();
  await step('clash-offered');
  await offer.click();
  await expect(leadNotes).toHaveCount(count);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(1);

  // Move it to the nearest chord tone: E becomes E♭, and nothing clashes any more.
  await pickIdea(page, 'Fix the clash', 'To the nearest chord tone');
  await step('fix-previewed');
  await keepIdea(page);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  // With colours on, one selected note says what it is to its chord.
  await page.locator(`.piano-roll .roll-note[data-start="${34 * 24}"]`).click();
  await expect(page.locator('.note-fit')).toHaveText(/E♭: the 7th of Fm7, in the chord/);
  await step('clash-fixed');

  // Or redo bar 3 only: undo the move, select the bar, and ask for a skeleton there. The lead gets
  // one guide tone of Fm7 (A♭), and the other bars stay.
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await selectBeats(page, 8, 12, 16);
  await page.keyboard.press('i');
  await pickIdea(page, 'A skeleton from the chords', 'The 3rds');
  await keepIdea(page);
  await expect(leadNotes).toHaveCount(count - 2);
  const barThreeNow = page.locator(`.piano-roll .roll-note[data-start="${32 * 24}"]`);
  expect(Number(await barThreeNow.getAttribute('data-pitch')) % 12).toBe(8);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('bar-redone');

  // Colours can be switched off.
  await toggleNoteColours(page);
  await expect(page.locator('.piano-roll .roll-note[class*="fit-"]')).toHaveCount(0);
});
