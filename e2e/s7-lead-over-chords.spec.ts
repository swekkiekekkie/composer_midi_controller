import { expect, test } from '@playwright/test';
import { addLane, addNote, enterChord, focusLane, freshStart, ideasPanel, keepIdea, openIdeas, pickIdea, rollNotes, sceneGrid, soundsLike, toggleNoteColours } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S7, clone and elaborate, then build scenes (04). Steps 1, 2, 5 to 8, and step 3 with an idea for the
 * second drum pattern (ghost notes and fills as moves are M5): simple chords and drums, a lead's held F turning G into G7 with no
 * note changing, and the same F clashing with Em7, which the app points out and offers to fix.
 * Then five scenes from those patterns, switched while it plays.
 */
test('S7: clone and elaborate, then build scenes (steps 1–3, 5–8)', async ({ page }, testInfo) => {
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

  // Step 5: a clone of the chords, to try another ending without losing this one.
  await focusLane(page, 'Chords');
  await page.getByRole('button', { name: 'Clone pattern 1 of Chords' }).click();
  await expect(page.getByRole('button', { name: 'Chords pattern 2' })).toHaveAttribute('aria-pressed', 'true');
  await step('chords-cloned');

  // Step 7: Em7 in bar 4 of the clone, in place of G. The F is now a ♭9 over
  // Em7: coloured as a clash, and nothing changes automatically.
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

  // The first chords are still there, with the G. And back.
  await focusLane(page, 'Chords');
  const chords = page.locator('[data-strip="Chords"] .strip-span');
  await expect(chords).toHaveText(['Am', 'F', 'Em7']);
  await page.getByRole('button', { name: 'Chords pattern 1' }).click();
  await expect(chords).toHaveText(['Am', 'F', 'G']);

  // Step 3: a second drum pattern, by keeping an idea on a clone. The first stays as it was.
  await focusLane(page, 'Drums');
  await openIdeas(page, 'Drums');
  await pickIdea(page, 'Grooves', 'Busy hats');
  await ideasPanel(page).getByRole('button', { name: 'Keep on a clone' }).click();
  await expect(page.getByRole('button', { name: 'Drums pattern 2' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Undo in Drums' })).toBeDisabled(); // nothing done in this pattern yet
  await step('drums-cloned');

  // Step 8: scenes. The first one sparse, then more.
  await page.getByRole('tab', { name: 'Scenes' }).click();
  const cell = (scene: string, lane: string, pattern: string) => page.getByRole('group', { name: `${lane} in ${scene}` }).getByRole('button', { name: `${lane} pattern ${pattern}` });
  await cell('Scene 1', 'Drums', '1').click();
  await cell('Scene 1', 'Lead', '1').click(); // it was playing: now it rests
  expect(await sceneGrid(page)).toEqual(['1 1 –']);
  await page.getByRole('button', { name: '+ Scene' }).click();
  await cell('Scene 2', 'Drums', '2').click();
  await page.getByRole('button', { name: '+ Scene' }).click();
  await cell('Scene 3', 'Chords', '2').click();
  await cell('Scene 3', 'Lead', '1').click();
  expect(await sceneGrid(page)).toEqual(['1 1 –', '1 2 –', '2 2 1']);
  await step('three-scenes');

  // Switching while it plays: the scene waits for the loop to end.
  await page.getByLabel('Tempo', { exact: true }).fill('240');
  await page.getByRole('button', { name: 'Scene 1', exact: true }).click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  const state = (scene: string) => page.locator(`[data-scene="${scene}"] .scene-state`);
  await expect(state('Scene 1')).toHaveText('playing');
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Scene 3', exact: true }).click();
  await expect(state('Scene 3')).toHaveText('next');
  await expect(state('Scene 1')).toHaveText('playing');
  await step('scene-3-next');
  await expect(state('Scene 3')).toHaveText('playing', { timeout: 6000 });
  await page.getByRole('button', { name: 'Stop', exact: true }).click();

  // Double-click a pattern to edit it, in its scene. There the lead clashes no more, and in scene 1 it rests.
  await cell('Scene 1', 'Chords', '1').dblclick();
  await expect(page.locator('.lane-row.focused')).toHaveAttribute('data-lane', 'Chords');
  await expect(chords).toHaveText(['Am', 'F', 'G']);
  await expect(page.locator('[data-lane="Lead"]')).toContainText('rests');
  await expect(soundsLike(page)).toHaveCount(0); // without the lead, the G is just a G
  await step('back-in-lanes');
  await page.waitForTimeout(600);
  await page.reload();
  await page.getByRole('tab', { name: 'Scenes' }).click();
  expect(await sceneGrid(page)).toEqual(['1 1 –', '1 2 –', '2 2 1']);
});
