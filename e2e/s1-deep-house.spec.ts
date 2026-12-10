/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, addNote, analysedNames, enterChord, focusLane, rollNotes } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S1, deep house stab loop (04). Covers steps 1–2 (lens, lanes, Am9 as a rootless voicing and
 * its two readings) and step 6 with the bass entered by hand. Steps 3–5 join with M3 and M4.
 */
test('S1: deep house stab loop', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's1-deep-house');
  const notes = page.locator('.piano-roll .roll-note:not(.preview):not(.repeat)');

  // Count sounds started, to check that placing notes plays them (every preview starts a gain).
  await page.addInitScript(() => {
    const w = window as unknown as { soundsStarted: number };
    w.soundsStarted = 0;
    const original = AudioContext.prototype.createGain;
    AudioContext.prototype.createGain = function (this: AudioContext) {
      w.soundsStarted++;
      return original.call(this);
    };
  });
  const soundsStarted = () => page.evaluate(() => (window as unknown as { soundsStarted: number }).soundsStarted);

  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await step('empty');

  // Step 1: pick a lens and add lanes.
  await page.getByLabel('Lens').selectOption({ label: 'Deep house' });
  await page.getByRole('button', { name: '+ Add lane' }).click();
  await page.getByRole('button', { name: 'Drums', exact: true }).click();
  await expect(page.getByRole('gridcell', { name: 'Kick step 1', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('gridcell', { name: 'Kick step 2', exact: true })).toHaveAttribute('aria-pressed', 'false');
  // Pattern length lives in the lane header, per pattern (D28): make the drums 2 bars.
  await page.getByLabel('Drums pattern length').getByRole('radio', { name: '2' }).click();
  await expect(page.getByRole('gridcell', { name: 'Kick step 32', exact: true })).toBeVisible();
  await expect(page.getByRole('gridcell', { name: 'Kick step 33', exact: true })).toHaveCount(0);
  // Placing a hit plays it.
  const before = await soundsStarted();
  await page.getByRole('gridcell', { name: 'Kick step 3', exact: true }).click();
  expect(await soundsStarted()).toBeGreaterThan(before);
  await page.getByRole('gridcell', { name: 'Kick step 3', exact: true }).click();
  await step('lens-and-drums');

  await page.getByRole('button', { name: '+ Add lane' }).click();
  await page.getByRole('button', { name: 'Chords', exact: true }).click();
  await expect(page.locator('[data-lane="Chords"] .lane-header.focused')).toBeVisible();
  // A new lane is as long as the longest pattern.
  await expect(page.getByLabel('Chords pattern length').getByRole('radio', { name: '2' })).toHaveAttribute('aria-checked', 'true');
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
  const beforeChord = await soundsStarted();
  await chordInput.press('Enter');

  // The rootless deep house voicing: four notes, C E G B.
  await expect(strip).toContainText('Am9');
  await expect(notes).toHaveCount(4);
  // Entering a chord plays its voicing.
  expect(await soundsStarted()).toBeGreaterThan(beforeChord);
  // The analysed chords lane reads it as typed, with the stab's other reading (S1: C E G B is
  // Cmaj7 on its own).
  await expect(page.locator('.analysed-span:not(.empty) .analysed-name')).toHaveText(['Am9']);
  await expect(page.locator('.analysed-span:not(.empty) .analysed-alt')).toContainText('Cmaj7');
  await step('am9-entered');

  // Note editing: click one note selects only that note; right-click deletes it.
  const first = notes.first();
  await first.click();
  await expect(page.locator('.piano-roll .roll-note.selected')).toHaveCount(1);
  await first.click({ button: 'right' });
  await expect(notes).toHaveCount(3);
  // Drag-select the rest, copy, and paste them into bar 2.
  const roll = page.locator('.roll-svg');
  const rollBox = (await roll.boundingBox())!;
  const scroll = (await page.locator('.roll-scroll').boundingBox())!;
  await page.mouse.move(rollBox.x + 4, scroll.y + 4);
  await page.mouse.down();
  await page.mouse.move(rollBox.x + rollBox.width / 4, scroll.y + scroll.height - 4, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator('.piano-roll .roll-note.selected')).toHaveCount(3);
  await page.keyboard.press('Control+c');
  await page.mouse.move(rollBox.x + rollBox.width / 2 + 2, scroll.y + scroll.height / 2);
  await page.keyboard.press('Control+v');
  await expect(notes).toHaveCount(6);
  await step('edited-and-pasted');

  // Undo the paste and the delete, in this lane only (F17).
  await page.getByRole('button', { name: 'Undo in Chords' }).click();
  await page.getByRole('button', { name: 'Undo in Chords' }).click();
  await expect(notes).toHaveCount(4);

  // Undo in the chords lane removes the chord but leaves the drums alone (F17).
  await page.getByRole('button', { name: 'Undo in Chords' }).click();
  await expect(notes).toHaveCount(0);
  await step('undone');

  // Muting a lane is a switch, not an edit: it doesn't touch the notes or the undo history.
  const mute = page.getByRole('button', { name: 'Mute Drums' });
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
  await step('drums-muted');

  // Autosave: the song survives a reload.
  await page.getByRole('button', { name: 'Redo in Chords' }).click();
  await expect(notes).toHaveCount(4);
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator('[data-lane="Chords"]')).toBeVisible();
  await expect(page.locator('[data-lane="Drums"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mute Drums' })).toHaveAttribute('aria-pressed', 'true');
  await step('after-reload');

  // Shorten the chords to 1 bar: the editor still spans the drums' 2 bars, and bar 2 shows the
  // chords repeating faintly.
  await page.locator('[data-lane="Chords"] .lane-strip').click();
  await page.getByLabel('Chords pattern length').getByRole('radio', { name: '1' }).click();
  await expect(page.locator('.piano-roll .roll-note.repeat')).toHaveCount(4);
  await step('chords-one-bar');

  // ×2 doubles the pattern and repeats its contents into the new bar: Am9 now plays twice.
  await page.getByRole('button', { name: 'Double Chords pattern' }).click();
  await expect(page.getByLabel('Chords pattern length').getByRole('radio', { name: '2' })).toHaveAttribute('aria-checked', 'true');
  await expect(notes).toHaveCount(8);
  await expect(page.locator('.piano-roll .roll-note.repeat')).toHaveCount(0);
  await expect(strip).toContainText('Am9Am9');
  await step('chords-doubled');

  // Step 6, with the bass entered by hand (its suggested rhythms come with M3): a held A under
  // the stabs. Now the stab reads firmly as Am9: Cmaj7 drops out, though no stab note changed.
  await addLane(page, 'Bass');
  await addNote(page, 33, 0, 8, 8);
  await expect(analysedNames(page)).toHaveText(['Am9']);
  await expect(page.locator('.analysed-span:not(.empty) .analysed-alt')).not.toContainText('Cmaj7');
  await step('bass-added');

  // Changing the chord over stabs that are already there keeps each stab's note count and the
  // top line (D35): drop a note from the first stab, then enter Gm9 over both bars.
  await focusLane(page, 'Chords');
  await rollNotes(page).first().click({ button: 'right' });
  await expect(rollNotes(page)).toHaveCount(7);
  await enterChord(page, 0, 8, 8, 'Gm9');
  await expect(rollNotes(page)).toHaveCount(7);
  await expect(page.locator('.chord-strip')).toContainText('Gm9');
  await step('chord-changed-keeping-stabs');
});
