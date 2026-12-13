/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, addNote, enterChord, focusLane, freshStart, keepIdea, openIdeas, pickIdea, rollNotes, rollOnsets, selectBeats, soundsLike, steps, toggleNoteColours } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S9, old jazz: a melody built on the chords (04). Covers step 1 (with held chords: comping is
 * there to ask for in Ideas), step 2 (a skeleton for the lead: E | C♯ | F | B), step 4 with the
 * tritone sub typed, and step 5: another chord in bar 3, the clash it leaves in the lead, moving
 * that note, or redoing only that bar. Step 3's decoration comes with M5, so its notes are entered
 * by hand.
 */

test('S9: old jazz, a melody built on the chords', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's9-old-jazz');
  await freshStart(page);
  await toggleNoteColours(page);

  // Step 1: jazz lens, a 4-bar chords lane with C6 | A7 | Dm7 | G7.
  await page.getByLabel('Lens').selectOption({ label: 'Jazz, old' });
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

  // Step 3 by hand, as M4 brings decoration: bar 3's F becomes the enclosure G, E, F.
  const barThree = page.locator(`.piano-roll .roll-note[data-start="${32 * 24}"]`);
  await barThree.click({ button: 'right' });
  await addNote(page, 67, 8, 16);
  await addNote(page, 64, 9, 16);
  await addNote(page, 65, 10, 16);
  await expect(leadNotes).toHaveCount(6);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('lead-line');

  // Step 4: swap A7 for E♭7 in the chords lane. The lead doesn't change: its C♯ is the same
  // pitch as D♭, the 7th of E♭7, so it still fits.
  await focusLane(page, 'Chords');
  await enterChord(page, 4, 8, 16, 'E♭7');
  await expect(page.locator('[data-strip="Chords"] .strip-span')).toHaveText(['C6', 'E♭7', 'Dm7', 'G7']);
  await focusLane(page, 'Lead');
  await expect(leadNotes).toHaveCount(6);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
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
  await expect(leadNotes).toHaveCount(6);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(1);

  // Move it to the nearest chord tone: E becomes E♭, and nothing clashes any more.
  await pickIdea(page, 'Fix the clash', 'To the nearest chord tone');
  await step('fix-previewed');
  await keepIdea(page);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  // With colours on, one selected note says what it is to its chord.
  await page.locator(`.piano-roll .roll-note[data-start="${36 * 24}"]`).click();
  await expect(page.locator('.note-fit')).toHaveText(/E♭: the 7th of Fm7, in the chord/);
  await step('clash-fixed');

  // Or redo bar 3 only: undo the move, select the bar, and ask for a skeleton there. The lead gets
  // one guide tone of Fm7 (A♭), and the other bars stay.
  await page.getByRole('button', { name: 'Undo in Lead' }).click();
  await selectBeats(page, 8, 12, 16);
  await page.keyboard.press('i');
  await pickIdea(page, 'A skeleton from the chords', 'The 3rds');
  await keepIdea(page);
  await expect(leadNotes).toHaveCount(4);
  const barThreeNow = page.locator(`.piano-roll .roll-note[data-start="${32 * 24}"]`);
  expect(Number(await barThreeNow.getAttribute('data-pitch')) % 12).toBe(8);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await step('bar-redone');

  // Colours can be switched off.
  await toggleNoteColours(page);
  await expect(page.locator('.piano-roll .roll-note[class*="fit-"]')).toHaveCount(0);
});
