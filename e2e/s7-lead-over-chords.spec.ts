import { expect, test } from '@playwright/test';
import { addLane, addNote, enterChord, focusLane, freshStart, keepIdea, pickIdea, rollNotes, soundsLike, toggleNoteColours } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S7, clone and elaborate (04), as far as M2 goes: one pattern per lane (clones and scenes are
 * M5). Steps 1, 2, 6 and 7: simple chords and drums, a lead's held F turning G into G7 with no
 * note changing, and the same F clashing with Em7, which the app points out and offers to fix.
 */
test('S7: a lead over simple chords (steps 1, 2, 6, 7)', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's7-lead-over-chords');
  await freshStart(page);
  await toggleNoteColours(page);
  await page.getByLabel('Lens').selectOption({ label: 'Techno' });

  // Step 1: chords | Am | Am | F | G |, long triads.
  await addLane(page, 'Chords');
  await enterChord(page, 0, 8, 16, 'Am');
  await enterChord(page, 8, 12, 16, 'F');
  await enterChord(page, 12, 16, 16, 'G');
  await expect(soundsLike(page)).toHaveCount(0);

  // Step 2: drums with four on the floor and offbeat hats from the techno lens.
  await addLane(page, 'Drums');
  for (const s of [1, 5, 9, 13]) await expect(page.getByRole('gridcell', { name: `Kick step ${s}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('gridcell', { name: 'Closed hat step 3', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await step('chords-and-drums');

  // Step 6: a sparse lead holding an F across bar 4. No notes change, but over G it makes G7.
  await addLane(page, 'Lead');
  await addNote(page, 77, 12, 16, 4);
  await expect(soundsLike(page)).toHaveAttribute('aria-label', 'sounds like G7');
  // The action bar says why.
  await page.locator('[data-strip="Chords"] .strip-span').nth(2).click();
  await expect(page.getByRole('group', { name: 'How it sounds' })).toContainText('You typed G. Lead plays F, so it sounds like G7.');
  await step('why-g7');
  // "That's not it": the remark goes, and the notes stay.
  await page.getByRole('button', { name: 'That’s not it' }).click();
  await expect(soundsLike(page)).toHaveCount(0);
  await page.keyboard.press('Escape');
  await focusLane(page, 'Lead');
  // Measured against the typed G, the F is a ♭7 that sits well: a colour tone, not a clash.
  await expect(page.locator('.piano-roll .roll-note.fit-colour')).toHaveCount(1);
  await step('lead-makes-g7');

  // Step 7: Em7 in bar 4 in place of G (a clone would hold it, in M5). The F is now a ♭9 over
  // Em7: coloured as a clash, and nothing changes automatically.
  await focusLane(page, 'Chords');
  const box = (await page.locator('[data-strip="Chords"]').boundingBox())!;
  await page.mouse.click(box.x + (box.width * 13.5) / 16, box.y + box.height / 2);
  const input = page.getByLabel('Chord', { exact: true });
  await expect(input).toHaveValue('G');
  await page.keyboard.type('Em7'); // the old chord is selected, so typing replaces it
  await page.keyboard.press('Enter');
  const offer = page.getByRole('button', { name: 'Lead: 1 note clashes now' });
  await expect(offer).toBeVisible();
  await step('f-clashes-with-em7');

  // Take the offer: the lead opens on that bar, with the clash in red and a fix first in the list.
  await offer.click();
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(1);
  await expect(rollNotes(page)).toHaveCount(1);
  await pickIdea(page, 'Fix the clash', 'To the nearest chord tone');
  await step('fix-previewed');
  await keepIdea(page);
  await expect(page.locator('.piano-roll .roll-note.fit-clash')).toHaveCount(0);
  await expect(page.locator('.piano-roll .roll-note.fit-tone')).toHaveCount(1);
  await step('f-moved-to-chord-tone');
});
