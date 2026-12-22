import { expect, test } from '@playwright/test';
import { addLane, enterChord, freshStart, ideasPanel, openIdeas, pickIdea, showLanes, showSong } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S26, scenes in a row (07, Flow 7): three scenes made on the Lanes screen, put into the song on the Song screen, repeated, reordered, played
 * through to the end, looped, cued, and a scene deleted that the song uses. Tempo 240 makes a bar last
 * a second, with one-bar lanes.
 */
test('S26: a song from scenes', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's26-song-mode');
  await freshStart(page);
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'Techno' });
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am');
  await page.getByRole('radio', { name: '1', exact: true }).click(); // one bar
  await addLane(page, 'Drums');
  await page.getByLabel('Tempo', { exact: true }).fill('240');

  const chip = (name: string) => page.locator(`.scene-chip[data-scene="${name}"]`); // the Lanes screen
  const card = (name: string) => page.locator(`.scene-card[data-scene="${name}"]`); // the Song screen
  const block = (name: string) => page.locator(`.song-block[data-scene="${name}"]`);
  const order = () => page.locator('.song-block').evaluateAll((els) => els.map((e) => `${e.getAttribute('data-scene')}x${e.getAttribute('data-repeats')}`));
  const mute = (lane: string) => page.getByRole('button', { name: `Mute ${lane}`, exact: true });

  // Step 1: three scenes. Scene 2 without the drums, scene 3 starts empty and gets only the drums.
  await page.getByRole('button', { name: 'Clone scene' }).click();
  await mute('Drums').click();
  await page.getByRole('button', { name: 'New scene' }).click();
  await mute('Drums').click(); // un-mute: the new scene started empty
  await step('three-scenes');
  await showSong(page);
  await expect(card('Scene 3')).toBeVisible();
  await step('song-screen-empty');

  // Step 2: blocks, added with +, and a scene chip dragged in.
  await expect(page.locator('.song-block')).toHaveCount(0);
  await page.getByRole('button', { name: 'Add a block' }).click();
  await page.getByRole('menuitem', { name: 'Scene 1', exact: true }).click();
  await card('Scene 2').dragTo(page.locator('.song-blocks'));
  await page.getByRole('button', { name: 'Add a block' }).click();
  await page.getByRole('menuitem', { name: 'Scene 3', exact: true }).click();
  expect(await order()).toEqual(['Scene 1x1', 'Scene 2x1', 'Scene 3x1']);
  await step('blocks-added');

  // Width is time: a block is bars x repeats at one fixed width per bar, tiled by its repeats, however many blocks there are.
  const barPx = await page.locator('.song-timeline').evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--song-bar-px')));
  const widthOf = async (name: string) => (await block(name).boundingBox())!.width;
  expect(await widthOf('Scene 1')).toBeCloseTo(barPx, 0); // a one-bar scene, once
  expect(await widthOf('Scene 3')).toBeCloseTo(barPx, 0);

  // Step 3: repeats, by button, by key, by typing; reordering by key; copy and remove.
  await block('Scene 1').click();
  await page.getByRole('button', { name: 'More repeats of Scene 1' }).click();
  await expect(block('Scene 1')).toHaveAttribute('data-repeats', '2');
  expect(await widthOf('Scene 1')).toBeCloseTo(2 * barPx, 0);
  await expect(block('Scene 1').locator('.block-tiles i')).toHaveCount(2);
  await block('Scene 3').click();
  await page.keyboard.press('+');
  await page.keyboard.press('+');
  await expect(block('Scene 3')).toHaveAttribute('data-repeats', '3');
  await page.keyboard.press('1');
  await expect(block('Scene 3')).toHaveAttribute('data-repeats', '1');
  await block('Scene 2').click();
  await block('Scene 2').getByRole('button', { name: /^Repeats/ }).click();
  await page.getByLabel('Repeats', { exact: true }).fill('3');
  await page.keyboard.press('Enter');
  await expect(block('Scene 2')).toHaveAttribute('data-repeats', '3');
  await block('Scene 3').click();
  await page.keyboard.press('Shift+ArrowLeft');
  expect(await order()).toEqual(['Scene 1x2', 'Scene 3x1', 'Scene 2x3']);
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('d');
  expect(await order()).toEqual(['Scene 1x2', 'Scene 2x3', 'Scene 3x1', 'Scene 3x1']);
  await page.keyboard.press('Delete');
  expect(await order()).toEqual(['Scene 1x2', 'Scene 2x3', 'Scene 3x1']);
  await block('Scene 2').click();
  await page.keyboard.press('2');
  await expect(block('Scene 2')).toHaveAttribute('data-repeats', '2');
  // Dragging: the right edge changes the repeats (one step per cycle width), a block dragged onto another reorders.
  const edge = (await block('Scene 2').locator('.block-edge').boundingBox())!;
  const unit = (await block('Scene 2').boundingBox())!.width / 2;
  await page.mouse.move(edge.x + 3, edge.y + 10);
  await page.mouse.down();
  await page.mouse.move(edge.x + 3 + unit, edge.y + 10, { steps: 6 });
  await page.mouse.up();
  await expect(block('Scene 2')).toHaveAttribute('data-repeats', '3');
  await block('Scene 2').click();
  await page.keyboard.press('2');
  await block('Scene 3').dragTo(block('Scene 1'), { targetPosition: { x: 4, y: 20 } });
  expect(await order()).toEqual(['Scene 3x1', 'Scene 1x2', 'Scene 2x2']);
  const wide = (await block('Scene 2').boundingBox())!.width;
  await block('Scene 3').dragTo(block('Scene 2'), { targetPosition: { x: wide - 14, y: 20 } }); // the right half: after it
  expect(await order()).toEqual(['Scene 1x2', 'Scene 2x2', 'Scene 3x1']);
  await expect(page.locator('.song-length')).toHaveText('5 bars · 0:05');
  await step('arranged');

  // Step 4: Song mode, played through. The playing block moves on, and it stops by itself at the end.
  await page.getByRole('button', { name: 'Song', exact: true }).click();
  await block('Scene 1').click(); // Play starts from the selected block
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(block('Scene 1')).toHaveAttribute('data-state', 'playing');
  await expect(block('Scene 1').locator('.block-pass')).toContainText('pass');
  await step('playing-scene-1');
  await expect(block('Scene 2')).toHaveAttribute('data-state', 'playing', { timeout: 4000 });
  // Clicking a scene while the song plays edits it and doesn't change what you hear.
  await card('Scene 3').click();
  await expect(block('Scene 2')).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('.scene-card[data-current="true"]')).toHaveAttribute('data-scene', 'Scene 3');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible({ timeout: 6000 });
  await expect(page.locator('.song-block[data-state="playing"]')).toHaveCount(0);
  await step('ended');

  // Step 5: Loop wraps to the top.
  await page.getByRole('button', { name: /Loop/ }).click();
  await block('Scene 3').click();
  await page.getByRole('button', { name: /From here/ }).click();
  await expect(block('Scene 3')).toHaveAttribute('data-state', 'playing');
  await expect(block('Scene 1')).toHaveAttribute('data-state', 'playing', { timeout: 3000 });
  await step('looped');

  // Step 6: a cue. Double-click a later block: it blinks, then comes in when this one ends, skipping the one between.
  await block('Scene 3').dblclick();
  await expect(block('Scene 3')).toHaveAttribute('data-state', 'cued');
  await step('cued');
  await expect(block('Scene 3')).toHaveAttribute('data-state', 'playing', { timeout: 4000 });
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await page.getByRole('button', { name: /Loop/ }).click();

  // Step 6b: Follow makes the lanes show the scene that sounds. An idea previewed in song mode says where it is heard.
  await page.getByRole('button', { name: 'Follow' }).click();
  await block('Scene 1').click();
  await page.getByRole('button', { name: /From here/ }).click();
  await expect(page.locator('.scene-card[data-current="true"]')).toHaveAttribute('data-scene', 'Scene 1');
  await expect(page.locator('.scene-card[data-current="true"]')).toHaveAttribute('data-scene', 'Scene 2', { timeout: 4000 });
  await step('following');
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await page.getByRole('button', { name: 'Follow' }).click();
  // Edit in Lanes: the scene picked in the library comes to the Lanes screen.
  await card('Scene 3').click();
  await card('Scene 3').getByRole('button', { name: 'Edit in Lanes' }).click();
  await expect(page.locator('.lanes-view')).toBeVisible();
  await expect(page.locator('.scene-chip[data-current="true"]')).toHaveAttribute('data-scene', 'Scene 3');
  await openIdeas(page, 'Drums');
  await pickIdea(page, 'Grooves', 'Busy hats');
  await expect(ideasPanel(page).getByTestId('heard-where')).toContainText('Heard where pattern 1 plays in the song: Scene 1, Scene 3');
  await step('heard-where');
  await page.keyboard.press('Escape');

  // Step 7: delete a scene the song uses. The confirm says so, and its block goes with it.
  await chip('Scene 2').click();
  let asked = '';
  page.once('dialog', (dialog) => {
    asked = dialog.message();
    void dialog.accept();
  });
  await page.getByRole('button', { name: 'Delete scene' }).click();
  expect(asked).toContain('used once in the song');
  await showSong(page);
  expect(await order()).toEqual(['Scene 1x2', 'Scene 3x1']);
  await step('scene-deleted');

  // Step 8: everything is still there after a reload.
  await page.waitForTimeout(600);
  await page.reload();
  expect(await order()).toEqual(['Scene 1x2', 'Scene 3x1']);
  await expect(page.getByRole('tab', { name: 'Song', exact: true })).toHaveAttribute('aria-selected', 'true'); // the screen is remembered
  await expect(page.getByRole('button', { name: 'Song', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await showLanes(page);
  await expect(page.locator('[data-lane="Chords"]')).toBeVisible();
  await step('after-reload');
});

/**
 * S26b, a long song (07, Flow 7): nine four-bar blocks, one of them x4, 48 bars in all, on the Song screen. Width is time, so
 * the song is wider than the screen and scrolls, and it follows the playhead while it plays; a one-block song
 * leaves the rest empty. Space plays and Escape lets go on this screen too.
 */
test('S26b: a long song scrolls, and widths are bars', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's26b-long-song');
  await page.setViewportSize({ width: 1280, height: 800 });
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am');
  for (let i = 0; i < 7; i++) await page.getByRole('button', { name: 'Clone scene' }).click();
  await showSong(page);
  await page.getByRole('button', { name: 'Add a block' }).click();
  await page.getByRole('menuitem', { name: 'Scene 1', exact: true }).click();
  await step('one-block');
  const barPx = await page.locator('.song-timeline').evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--song-bar-px')));
  const block = (name: string) => page.locator(`.song-block[data-scene="${name}"]`);
  expect((await block('Scene 1').boundingBox())!.width).toBeCloseTo(4 * barPx, 0); // 4 bars, however short the song
  await page.getByRole('button', { name: 'Add a block' }).click();
  await page.getByRole('menuitem', { name: 'All scenes, in order' }).click();
  await block('Scene 2').first().click();
  await page.keyboard.press('4');
  await expect(page.locator('.song-length')).toContainText('48 bars');
  expect((await block('Scene 2').boundingBox())!.width).toBeCloseTo(16 * barPx, 0);
  await expect(block('Scene 2').locator('.block-tiles i')).toHaveCount(4);
  const scroll = page.locator('.song-timeline');
  expect(await scroll.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await step('long-song');

  // Space plays from the top on this screen too, and the timeline follows it.
  await page.getByLabel('Tempo', { exact: true }).fill('300');
  await page.getByRole('button', { name: 'Song', exact: true }).click();
  await block('Scene 3').click();
  await page.locator('.song-timeline').evaluate((el) => (el.scrollLeft = 0));
  await page.keyboard.press('Escape');
  await page.mouse.click(5, 790);
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Stop', exact: true })).toBeVisible();
  await expect.poll(() => scroll.evaluate((el) => el.scrollLeft), { timeout: 15000 }).toBeGreaterThan(0);
  await step('following-the-playhead');
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
});
