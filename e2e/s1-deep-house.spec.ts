/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, analysedNames, enterChord, focusLane, openTools, rollNotes, rollOnsets, rollPitches, showAnalysis, steps } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S1, deep house stab loop (04). Covers steps 1–3 (lens, lanes, Am9 as a rootless voicing in the
 * lens's offbeat stab rhythm, its two readings, re-rolls and dragging a stab late) and step 6
 * (a bass built against the stabs, filling the gaps on the roots). Steps 4–5 join with M4.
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
  await showAnalysis(page);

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

  // The rootless deep house voicing, C E G B, already in the lens's offbeat stab rhythm
  // (step 3, R2): four stabs a bar.
  await expect(strip).toContainText('Am9');
  await expect(notes).toHaveCount(32);
  expect(await rollOnsets(page)).toEqual(steps(2, 6, 10, 14, 18, 22, 26, 30));
  expect(await rollPitches(page)).toEqual([60, 64, 67, 71]);
  // Entering a chord plays its voicing.
  expect(await soundsStarted()).toBeGreaterThan(beforeChord);
  // The analysed chords lane reads it as typed, with the stab's other reading (S1: C E G B is
  // Cmaj7 on its own).
  await expect(page.locator('.analysed-span:not(.empty) .analysed-name')).toHaveText(['Am9']);
  await expect(page.locator('.analysed-span:not(.empty) .analysed-alt')).toContainText('Cmaj7');
  await step('am9-entered-as-offbeat-stabs');

  // Step 3: audition a few stab rhythms. Each re-roll keeps the pitches (P2) and adds a chip to
  // the lane's recent rolls (FR-T3).
  await page.keyboard.press('Escape');
  await openTools(page, 'Chords');
  const reroll = page.getByRole('button', { name: 'Re-roll Chords' });
  for (let i = 0; i < 3; i++) await reroll.click();
  const chips = page.getByRole('group', { name: 'Chords recent rolls' }).getByRole('button');
  await expect(chips).toHaveCount(3);
  await expect(chips.nth(2)).toHaveAttribute('aria-pressed', 'true');
  expect(await rollPitches(page)).toEqual([60, 64, 67, 71]);
  await step('three-rolls');
  await chips.nth(0).click();
  await expect(chips.nth(0)).toHaveAttribute('aria-pressed', 'true');
  // None beats the offbeat one: undo all the way back to it (rolls are undoable, F9).
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Undo in Chords' }).click();
  expect(await rollOnsets(page)).toEqual(steps(2, 6, 10, 14, 18, 22, 26, 30));
  await expect(chips).toHaveCount(3);

  // Drag one stab late in bar 2: a double-click selects the whole stab (D29).
  const stab = page.locator(`.piano-roll .roll-note[data-start="${26 * 24}"]`);
  await stab.first().dblclick();
  await expect(page.locator('.piano-roll .roll-note.selected')).toHaveCount(4);
  const rollBox0 = (await page.locator('.roll-svg').boundingBox())!;
  const stepWidth = rollBox0.width / 32;
  const stabBox = (await stab.first().boundingBox())!;
  await page.mouse.move(stabBox.x + 3, stabBox.y + stabBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(stabBox.x + 3 + stepWidth, stabBox.y + stabBox.height / 2, { steps: 4 });
  await page.mouse.up();
  await page.keyboard.press('Escape');
  expect(await rollOnsets(page)).toEqual(steps(2, 6, 10, 14, 18, 22, 27, 30));
  await step('stab-dragged-late');

  // Note editing: click one note selects only that note; right-click deletes it.
  const first = notes.first();
  await first.click();
  await expect(page.locator('.piano-roll .roll-note.selected')).toHaveCount(1);
  await first.click({ button: 'right' });
  await expect(notes).toHaveCount(31);
  // Drag-select the first half of bar 1 (two stabs, one note short), copy, and paste into bar 2.
  const roll = page.locator('.roll-svg');
  const rollBox = (await roll.boundingBox())!;
  const scroll = (await page.locator('.roll-scroll').boundingBox())!;
  await page.mouse.move(rollBox.x + 4, scroll.y + 4);
  await page.mouse.down();
  await page.mouse.move(rollBox.x + rollBox.width / 4 - 2, scroll.y + scroll.height - 4, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator('.piano-roll .roll-note.selected')).toHaveCount(7);
  await page.keyboard.press('Control+c');
  await page.mouse.move(rollBox.x + rollBox.width / 2 + 2, scroll.y + scroll.height / 2);
  await page.keyboard.press('Control+v');
  await expect(notes).toHaveCount(38);
  await step('edited-and-pasted');

  // Undo the paste, the delete and the drag, in this lane only (F17).
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Undo in Chords' }).click();
  await expect(notes).toHaveCount(32);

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
  await expect(notes).toHaveCount(32);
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
  await expect(page.locator('.piano-roll .roll-note.repeat')).toHaveCount(16);
  await step('chords-one-bar');

  // ×2 doubles the pattern and repeats its contents into the new bar: Am9 now plays twice.
  await page.getByRole('button', { name: 'Double Chords pattern' }).click();
  await expect(page.getByLabel('Chords pattern length').getByRole('radio', { name: '2' })).toHaveAttribute('aria-checked', 'true');
  await expect(notes).toHaveCount(32);
  await expect(page.locator('.piano-roll .roll-note.repeat')).toHaveCount(0);
  await expect(strip).toContainText('Am9Am9');
  await step('chords-doubled');

  // Step 6: a bass lane. The stab hits show faintly above its roll (FR-T4), and its rhythm is
  // built against them: fill the gaps, on the roots (R10).
  await page.getByRole('button', { name: 'Mute Drums' }).click();
  await addLane(page, 'Bass');
  await openTools(page, 'Bass');
  await expect(page.locator('.roll-context rect')).not.toHaveCount(0);
  await page.getByLabel('Bass rhythm').selectOption({ label: 'against Chords' });
  await page.getByLabel('Bass build against mode').getByRole('radio', { name: 'fill gaps' }).click();
  await expect(page.locator('.roll-context rect.ref')).toHaveCount(8);
  await page.getByRole('button', { name: 'Re-roll Bass' }).click();
  expect(await rollPitches(page)).toEqual([45]);
  const bassOnsets = await rollOnsets(page);
  expect(bassOnsets.length).toBeGreaterThan(0);
  for (const at of bassOnsets) expect(steps(2, 6, 10, 14, 18, 22, 26, 30)).not.toContain(at);
  // Now the stab reads firmly as Am9: Cmaj7 drops out, though no stab note changed.
  await expect(analysedNames(page)).toHaveText(['Am9']);
  await expect(page.locator('.analysed-span:not(.empty) .analysed-alt')).not.toContainText('Cmaj7');
  await step('bass-fills-the-gaps');

  // Changing the chord over stabs that are already there keeps each stab's note count and the
  // top line (D35): drop a note from the first stab, then enter Gm9 over both bars.
  await focusLane(page, 'Chords');
  await rollNotes(page).first().click({ button: 'right' });
  await expect(rollNotes(page)).toHaveCount(31);
  await enterChord(page, 0, 8, 8, 'Gm9');
  await expect(rollNotes(page)).toHaveCount(31);
  await expect(page.locator('.chord-strip')).toContainText('Gm9');
  await step('chord-changed-keeping-stabs');
});
