import { expect, test } from '@playwright/test';
import { addLane, enterChord, freshStart, showLanes, showSong } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S26, scenes in a row (07, Flow 7): three scenes made on the Scene tab, put into the song on the Song tab, added twice, reordered, dragged out, played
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

  const chip = (name: string) => page.locator(`.scene-chip[data-scene="${name}"]`); // the Scene tab
  const card = (name: string) => page.locator(`.scene-card[data-scene="${name}"]`); // the Song tab
  const block = (name: string) => page.locator(`.song-block[data-scene="${name}"]`);
  const order = () => page.locator('.song-block').evaluateAll((els) => els.map((e) => e.getAttribute('data-scene')));
  const mute = (lane: string) => page.getByRole('button', { name: `Mute ${lane}`, exact: true });
  const addBlock = async (scene: string) => {
    await page.getByRole('button', { name: 'Add a block' }).click();
    await page.getByRole('menuitem', { name: scene, exact: true }).click();
  };

  // Step 1: three scenes. Scene 2 without the drums, scene 3 starts empty and gets only the drums.
  await page.getByRole('button', { name: 'Clone scene' }).click();
  await mute('Drums').click();
  await page.getByRole('button', { name: 'New scene' }).click();
  await mute('Drums').click(); // un-mute: the new scene started empty
  await step('three-scenes');
  await showSong(page);
  await expect(card('Scene 3')).toBeVisible();
  await step('song-screen-empty');

  // Step 2: blocks, added with +, and a card dragged in.
  await expect(page.locator('.song-block')).toHaveCount(0);
  await addBlock('Scene 1');
  await card('Scene 2').dragTo(page.locator('.song-blocks'));
  await addBlock('Scene 3');
  expect(await order()).toEqual(['Scene 1', 'Scene 2', 'Scene 3']);
  await step('blocks-added');

  // Width is time: a block is its scene's bars at one fixed width per bar, however many blocks there are.
  const barPx = await page.locator('.song-timeline').evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--song-bar-px')));
  const widthOf = async (name: string) => (await block(name).first().boundingBox())!.width;
  expect(await widthOf('Scene 1')).toBeCloseTo(barPx, 0); // a one-bar scene
  expect(await widthOf('Scene 3')).toBeCloseTo(barPx, 0);

  // Step 3: a scene twice is two blocks (there are no repeats); copy with D, remove with Delete, move with Shift+arrows.
  await addBlock('Scene 2');
  expect(await order()).toEqual(['Scene 1', 'Scene 2', 'Scene 3', 'Scene 2']);
  await expect(page.getByRole('button', { name: /repeat/i })).toHaveCount(0);
  await block('Scene 3').click();
  await page.keyboard.press('Shift+ArrowLeft');
  expect(await order()).toEqual(['Scene 1', 'Scene 3', 'Scene 2', 'Scene 2']);
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('d');
  expect(await order()).toEqual(['Scene 1', 'Scene 2', 'Scene 3', 'Scene 3', 'Scene 2']);
  await page.keyboard.press('Delete');
  expect(await order()).toEqual(['Scene 1', 'Scene 2', 'Scene 3', 'Scene 2']);
  await expect(page.locator('.song-block.selected')).toHaveCount(1); // the neighbour took over the selection
  // Dragging: a block dropped on the left half of another goes before it, on the right half after it.
  await block('Scene 3').dragTo(block('Scene 1'), { targetPosition: { x: 4, y: 40 } });
  expect(await order()).toEqual(['Scene 3', 'Scene 1', 'Scene 2', 'Scene 2']);
  const wide = (await block('Scene 1').boundingBox())!.width;
  await block('Scene 3').dragTo(block('Scene 1'), { targetPosition: { x: wide - 10, y: 40 } });
  expect(await order()).toEqual(['Scene 1', 'Scene 3', 'Scene 2', 'Scene 2']);
  // Dragging one onto the library takes it out; the drop zone says so while dragging.
  await block('Scene 3').dragTo(page.locator('.scene-library'));
  expect(await order()).toEqual(['Scene 1', 'Scene 2', 'Scene 2']);
  await expect(page.locator('.song-length')).toHaveText('3 bars · 0:03');
  await step('arranged');

  // Step 4: the Song tab plays the song. The playing block moves on, and it stops by itself at the end.
  await block('Scene 1').click(); // Play starts from the selected block
  await expect(block('Scene 1').locator('.block-start')).toBeVisible();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(block('Scene 1')).toHaveAttribute('data-state', 'playing');
  await step('playing-scene-1');
  await expect(block('Scene 2').first()).toHaveAttribute('data-state', 'playing', { timeout: 4000 });
  // Clicking a scene while the song plays edits it and doesn't change what you hear.
  await card('Scene 3').click();
  await expect(block('Scene 2').first()).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('.scene-card[data-current="true"]')).toHaveAttribute('data-scene', 'Scene 3');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible({ timeout: 6000 });
  await expect(page.locator('.song-block[data-state="playing"]')).toHaveCount(0);
  await step('ended');

  // Step 5: Loop wraps to the top.
  await page.getByRole('button', { name: /Loop/ }).click();
  await block('Scene 2').last().click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(block('Scene 2').last()).toHaveAttribute('data-state', 'playing');
  await expect(block('Scene 1')).toHaveAttribute('data-state', 'playing', { timeout: 3000 });
  await step('looped');

  // Step 6: a cue. Double-click a later block while playing: it blinks, then comes in when this one ends.
  await block('Scene 2').first().dblclick();
  await expect(block('Scene 2').first()).toHaveAttribute('data-state', 'cued');
  await step('cued');
  await expect(block('Scene 2').first()).toHaveAttribute('data-state', 'playing', { timeout: 4000 });
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await page.getByRole('button', { name: /Loop/ }).click();

  // Step 6b: Follow makes the edited scene go along with the block that sounds.
  await page.getByRole('button', { name: 'Follow' }).click();
  await block('Scene 1').click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.locator('.scene-card[data-current="true"]')).toHaveAttribute('data-scene', 'Scene 1');
  await expect(page.locator('.scene-card[data-current="true"]')).toHaveAttribute('data-scene', 'Scene 2', { timeout: 4000 });
  await step('following');
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await page.getByRole('button', { name: 'Follow' }).click();

  // Step 7: selecting a block picks its scene for the Scene tab; there is no "Edit in Lanes" any more.
  await block('Scene 1').click();
  await expect(page.getByRole('button', { name: /Edit in/ })).toHaveCount(0);
  await showLanes(page);
  await expect(page.locator('.scene-chip[data-current="true"]')).toHaveAttribute('data-scene', 'Scene 1');
  await step('scene-tab');

  // Step 8: delete a scene the song uses. The confirm says so, and its blocks go with it.
  await chip('Scene 2').click();
  let asked = '';
  page.once('dialog', (dialog) => {
    asked = dialog.message();
    void dialog.accept();
  });
  await page.getByRole('button', { name: 'Delete scene' }).click();
  expect(asked).toContain('used 2 times in the song');
  await showSong(page);
  expect(await order()).toEqual(['Scene 1']);
  await step('scene-deleted');

  // Step 9: everything is still there after a reload, and the tab is remembered.
  await page.waitForTimeout(600);
  await page.reload();
  expect(await order()).toEqual(['Scene 1']);
  await expect(page.getByRole('tab', { name: 'Song', exact: true })).toHaveAttribute('aria-selected', 'true');
  await showLanes(page);
  await expect(page.locator('[data-lane="Chords"]')).toBeVisible();
  await step('after-reload');
});

/**
 * S26b, a long song (07, Flow 7): seventeen four-bar blocks, 68 bars in all, on the Song tab. Width is time, so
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
  expect((await block('Scene 1').first().boundingBox())!.width).toBeCloseTo(4 * barPx, 0); // 4 bars, however short the song
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Add a block' }).click();
    await page.getByRole('menuitem', { name: 'All scenes, in order' }).click();
  }
  await expect(page.locator('.song-block')).toHaveCount(17);
  await expect(page.locator('.song-length')).toContainText('68 bars');
  expect((await block('Scene 2').first().boundingBox())!.width).toBeCloseTo(4 * barPx, 0);
  const scroll = page.locator('.song-timeline');
  expect(await scroll.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await step('long-song');

  // Space plays from the top on this screen too, and the timeline follows it.
  await page.getByLabel('Tempo', { exact: true }).fill('300');
  await block('Scene 3').first().click();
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
