/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { addLane, enterChord, focusLane, ideasPanel, keepIdea, openIdeas, pickIdea, rollNotes, rollOnsets, rollPitches, soundsLike } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S1, deep house stab loop (04). Covers steps 1–3 (lens, lanes, Am9 as a rootless voicing and
 * its strip staying quiet, then stab rhythms previewed and kept in the Ideas panel, and a stab
 * dragged late), step 4
 * (the same shape moved down in bar 2: Gm9), step 5 (the last stab before it already plays Gm9) and
 * step 6 (a bass that fills the gaps of the stabs, on the roots).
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
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'Deep house' });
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

  // The rootless deep house voicing: four notes, C E G B, held over the span (D38: no rhythm
  // until you ask for one).
  await expect(strip).toContainText('Am9');
  await expect(notes).toHaveCount(4);
  // Entering a chord plays its voicing.
  expect(await soundsStarted()).toBeGreaterThan(beforeChord);
  // It sounds like what was typed, so the strip has nothing to add.
  await expect(soundsLike(page)).toHaveCount(0);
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

  // Undo the paste and the delete: the last edits, from Undo in the top bar (D61).
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(notes).toHaveCount(4);

  // One more undo removes the chord, and the drums stay as they are.
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(notes).toHaveCount(0);
  await step('undone');

  // Muting a lane is a switch, not an edit: it doesn't touch the notes or the undo history.
  const mute = page.getByRole('button', { name: 'Mute Drums' });
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
  await step('drums-muted');

  // Autosave: the song survives a reload.
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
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
  await page.getByLabel('Chords pattern length').getByRole('radio', { name: '1', exact: true }).click();
  await expect(page.locator('.piano-roll .roll-note.repeat')).toHaveCount(4);
  await step('chords-one-bar');

  // ×2 doubles the pattern and repeats its contents into the new bar: Am9 now plays twice.
  await page.getByRole('button', { name: 'Double Chords pattern' }).click();
  await expect(page.getByLabel('Chords pattern length').getByRole('radio', { name: '2' })).toHaveAttribute('aria-checked', 'true');
  await expect(notes).toHaveCount(8);
  await expect(page.locator('.piano-roll .roll-note.repeat')).toHaveCount(0);
  await expect(strip).toContainText('Am9Am9');
  await step('chords-doubled');

  // Step 3: stab rhythms, by name. Choosing one only shows ghost notes (R1): your own notes stay,
  // and nothing sounds, because the song isn't playing.
  await openIdeas(page, 'Chords');
  const quiet = await soundsStarted();
  await pickIdea(page, 'Stabs', 'Threes, an 8th late');
  await expect(page.locator('.roll-ghost')).not.toHaveCount(0);
  expect(await rollOnsets(page)).toEqual([0, 16 * 24]);
  await step('stabs-previewed');
  // "More like this" adds close variations below it, and they stay in the list.
  await ideasPanel(page).getByRole('button', { name: 'More like this' }).click();
  await expect(ideasPanel(page).locator('.idea.variation')).toHaveCount(3);
  await step('more-like-this');
  // Walk back up with the arrow key, and keep the first one with Enter. Each chord keeps its
  // pitches (P2).
  await page.keyboard.press('ArrowUp');
  await expect(ideasPanel(page).getByRole('status')).toContainText('every three 16ths');
  expect(await soundsStarted()).toBe(quiet);
  await page.keyboard.press('Enter');
  await expect(ideasPanel(page)).toHaveCount(0);
  expect(await rollPitches(page)).toEqual([60, 64, 67, 71]);
  expect(await rollOnsets(page)).toEqual([2, 5, 8, 11, 14, 18, 21, 24, 27, 30].map((n) => n * 24));
  await step('stabs-kept');

  // Drag the first stab of bar 2 a 16th later: a double-click selects the whole stab (D29).
  const firstInBar2 = (await rollOnsets(page)).find((t) => t >= 16 * 24)!;
  const stab = page.locator(`.piano-roll .roll-note[data-start="${firstInBar2}"]`);
  await stab.first().dblclick();
  const stabSize = await page.locator('.piano-roll .roll-note.selected').count();
  expect(stabSize).toBe(4);
  const stepWidth = (await page.locator('.roll-svg').boundingBox())!.width / 32;
  const stabBox = (await stab.first().boundingBox())!;
  await page.mouse.move(stabBox.x + 3, stabBox.y + stabBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(stabBox.x + 3 + stepWidth, stabBox.y + stabBox.height / 2, { steps: 4 });
  await page.mouse.up();
  const moved = await page.locator('.piano-roll .roll-note.selected').evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-start'))));
  expect(moved).toEqual([firstInBar2 + 24, firstInBar2 + 24, firstInBar2 + 24, firstInBar2 + 24]);
  await page.keyboard.press('Escape');
  await step('stab-dragged-late');

  // Step 4: select bar 2 in the chord strip and move the shape. Every note goes down by 2.
  const bar2 = (await strip.boundingBox())!;
  await page.mouse.click(bar2.x + bar2.width * 0.75, bar2.y + bar2.height / 2);
  await page.getByRole('button', { name: /^All ideas/ }).click();
  await expect(ideasPanel(page).getByRole('button', { name: 'Chords', exact: true })).toHaveAttribute('aria-pressed', 'true');
  for (const name of ['Down 5: Em9', 'Up 3: Cm9', 'Down 2: Gm9']) await pickIdea(page, 'Move the shape', name);
  await step('shape-moved');
  await ideasPanel(page).getByRole('button', { name: 'Why?' }).click();
  await expect(ideasPanel(page).getByRole('status')).toContainText('same sound at another height');
  await step('why-move-the-shape');
  await keepIdea(page);
  await expect(page.locator('.strip-span')).toHaveText(['Am9', 'Gm9']);
  expect(await rollPitches(page)).toEqual([58, 60, 62, 64, 65, 67, 69, 71]);
  await page.keyboard.press('Escape');

  // Step 5: the last stab of bar 1 already plays Gm9. The chord stays on the bar line.
  const rhythm = await rollOnsets(page);
  await openIdeas(page, 'Chords');
  await pickIdea(page, 'Push into the next chord', 'The last one already');
  await keepIdea(page);
  expect(await rollOnsets(page)).toEqual(rhythm);
  await expect(page.locator('.strip-span')).toHaveText(['Am9', 'Gm9']);
  const pushed = await page.locator(`.piano-roll .roll-note[data-start="${14 * 24}"]`).evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-pitch'))).sort((a, b) => a - b));
  expect(pushed).toEqual([58, 62, 65, 69]);
  await step('pushed-into-gm9');

  // Step 6: a bass lane that fills the gaps of the stabs, on the roots (R10). The stabs' hits show
  // as faint columns while it previews.
  const stabOnsets = await rollOnsets(page);
  await addLane(page, 'Bass');
  await openIdeas(page, 'Bass');
  await pickIdea(page, 'With the other lanes', 'Fill the gaps of Chords');
  await expect(page.locator('.roll-against')).toHaveCount(stabOnsets.length);
  await step('bass-previewed');
  await keepIdea(page);
  expect(await rollPitches(page)).toEqual([43, 45]); // G and A
  const bassOnsets = await rollOnsets(page);
  expect(bassOnsets.length).toBeGreaterThan(0);
  for (const at of bassOnsets) expect(stabOnsets).not.toContain(at);
  await expect(soundsLike(page)).toHaveCount(0);
  await step('bass-fills-the-gaps');

  // Changing the chord over stabs that are already there keeps each stab's note count and the
  // top line (D35): drop a note from the first stab, then enter Dm9 over both bars.
  await focusLane(page, 'Chords');
  const count = await rollNotes(page).count();
  await rollNotes(page).first().click({ button: 'right' });
  await expect(rollNotes(page)).toHaveCount(count - 1);
  await enterChord(page, 0, 8, 8, 'Dm9');
  await expect(rollNotes(page)).toHaveCount(count - 1);
  await expect(page.locator('.chord-strip')).toContainText('Dm9');
  await step('chord-changed-keeping-stabs');
});
