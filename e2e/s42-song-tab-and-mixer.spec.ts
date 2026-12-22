import { expect, test, type Page } from '@playwright/test';
import { addLane, addNote, enterChord, forget, freshStart, mockOpxy, sentWith, showLanes, showSong } from './helpers.ts';
import { stepRecorder } from './steps.ts';

const NOTE_ON = { chords: 0x93, bass: 0x92 }; // the OP-XY channels the lanes take (song.ts OPXY_CHANNELS)

/** A song of one-bar scenes at 240 bpm (a bar lasts a second): Scene 1 with chords and bass, Scene 2 with chords only. */
async function setUp(page: Page) {
  await mockOpxy(page);
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am');
  await page.getByRole('radio', { name: '1', exact: true }).click(); // one bar
  await addLane(page, 'Bass');
  await addNote(page, 36, 0, 16);
  await page.getByRole('radio', { name: '1', exact: true }).click();
  await page.getByLabel('Tempo', { exact: true }).fill('240');
  await page.getByRole('button', { name: 'Clone scene' }).click();
  await page.getByRole('button', { name: 'Mute Bass', exact: true }).click(); // Scene 2: no bass
  await page.getByRole('button', { name: 'Scene 1', exact: true }).click(); // back to editing Scene 1
  await page.getByLabel('Output').selectOption('connect');
  await expect(page.getByLabel('Output')).toHaveValue('out-1');
}

const play = (page: Page) => page.getByRole('button', { name: 'Play', exact: true }).click();
const stopped = (page: Page, timeout = 8000) => expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible({ timeout });
const playingNow = (page: Page) => expect(page.getByRole('button', { name: 'Stop', exact: true })).toBeVisible();
const block = (page: Page, name: string) => page.locator(`.song-block[data-scene="${name}"]`);
const notes = async (page: Page, which: keyof typeof NOTE_ON) => (await sentWith(page, NOTE_ON[which])).length;

/**
 * S42, the tab is the mode (07, Flow 7, D81): the Scene tab edits one scene and plays it on a loop, the Song tab edits the
 * song and plays it from the first block to the end. Switching the tab while it plays does not stop it: the other mode
 * takes over when the pass ends.
 */
test('S42: the Scene | Song tab is what Play does', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's42-tab-is-mode');
  await setUp(page);
  await showSong(page);
  await page.getByRole('button', { name: 'Add a block' }).click();
  await page.getByRole('menuitem', { name: 'All scenes, in order' }).click();
  await block(page, 'Scene 1').click();
  await step('song');

  // The Scene tab: Play loops the edited scene, which never ends by itself.
  await showLanes(page);
  await page.getByRole('button', { name: 'Scene 2', exact: true }).click();
  await forget(page);
  await play(page);
  await expect(page.locator('.scene-chip[data-scene="Scene 2"]')).toHaveAttribute('data-state', 'playing');
  await page.waitForTimeout(3200);
  await playingNow(page); // longer than the whole song
  expect(await notes(page, 'chords')).toBeGreaterThan(2);
  expect(await notes(page, 'bass')).toBe(0); // scene 2 has no bass
  await step('scene-loop');

  // Switching to the Song tab: Play goes on, and the song takes over at the end of the pass, then ends by itself.
  await showSong(page);
  await playingNow(page);
  await expect(page.locator('.song-block[data-state="playing"]')).toHaveCount(1, { timeout: 3000 });
  await stopped(page);
  await step('song-took-over');

  // The Song tab: Play plays the blocks, scene 1 (with the bass) then scene 2, and stops at the end.
  await block(page, 'Scene 1').click();
  await forget(page);
  await play(page);
  await expect(block(page, 'Scene 1')).toHaveAttribute('data-state', 'playing');
  await expect(block(page, 'Scene 2')).toHaveAttribute('data-state', 'playing', { timeout: 3000 });
  await stopped(page, 4000);
  expect(await notes(page, 'bass')).toBeGreaterThan(0); // from scene 1
  const bassNotes = await notes(page, 'bass');
  await step('song-played');

  // Switching to the Scene tab while the song plays: it goes on past the song's end, as a loop of the scene.
  await forget(page);
  await play(page);
  await showLanes(page);
  await page.waitForTimeout(3300);
  await playingNow(page);
  expect(bassNotes).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();

  // No "Scene loop | Song" switch on the Song tab, and the tab is remembered.
  await showSong(page);
  await expect(page.getByRole('button', { name: 'Scene loop' })).toHaveCount(0);
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Song', exact: true })).toHaveAttribute('aria-selected', 'true');
});

/**
 * S43, the mixer (07, Flow 7, D81): a vertical strip per lane with a fader, M and S. The fader is the lane's own volume, so the
 * Scene tab's slider follows it; M and S are for listening to the whole song and are not saved.
 */
test('S43: the mixer sets volume, and mutes and solos for listening', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's43-mixer');
  await setUp(page);
  await showSong(page);
  await page.getByRole('button', { name: 'Add a block' }).click();
  await page.getByRole('menuitem', { name: 'Scene 1', exact: true }).click();
  await expect(page.locator('.strip')).toHaveCount(2);
  await step('mixer');

  // The fader is the lane's volume: the same value on the Scene tab, both ways, and double-click puts it back.
  const fader = page.locator('.strip[data-lane="Chords"]').getByRole('slider', { name: 'Volume for Chords' });
  const start = await fader.inputValue();
  await fader.fill('50');
  await expect(fader).toHaveAttribute('aria-valuetext', '-20.0 dB');
  await expect(page.locator('.strip[data-lane="Chords"] .lane-volume-db')).toHaveText('-20.0 dB');
  await showLanes(page);
  const header = page.getByRole('slider', { name: 'Volume for Chords' });
  await expect(header).toHaveValue('50');
  await header.fill('30');
  await showSong(page);
  await expect(fader).toHaveValue('30');
  await fader.dblclick();
  await expect(fader).toHaveValue(start);
  await fader.fill('100');
  await step('faders');

  // M on a strip: Chords is not heard, while Bass is; it is not the scene's own mute.
  await page.getByRole('button', { name: 'Mute Chords in the mix' }).click();
  await expect(page.locator('.mixer-listening')).toContainText('Listening');
  await forget(page);
  await block(page, 'Scene 1').click();
  await play(page);
  await stopped(page, 4000);
  expect(await notes(page, 'chords')).toBe(0);
  expect(await notes(page, 'bass')).toBeGreaterThan(0);
  await step('chords-muted');

  // S on Bass while M is on Chords: solo wins, then Clear hears everything again.
  await page.getByRole('button', { name: 'Solo Bass in the mix' }).click();
  await page.getByRole('button', { name: 'Mute Chords in the mix' }).click(); // M off
  await forget(page);
  await block(page, 'Scene 1').click();
  await play(page);
  await stopped(page, 4000);
  expect(await notes(page, 'chords')).toBe(0);
  expect(await notes(page, 'bass')).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Clear mute and solo' }).click();
  await expect(page.locator('.mixer-listening')).toHaveCount(0);
  await forget(page);
  await block(page, 'Scene 1').click();
  await play(page);
  await stopped(page, 4000);
  expect(await notes(page, 'chords')).toBeGreaterThan(0);

  // Not saved, and not the scene's mute: after a reload nothing is muted, and the Scene tab's M was never on.
  await page.getByRole('button', { name: 'Mute Bass in the mix' }).click();
  await showLanes(page);
  await expect(page.getByRole('button', { name: 'Mute Bass', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await page.waitForTimeout(600);
  await page.reload();
  await showSong(page);
  await expect(page.getByRole('button', { name: 'Mute Bass in the mix' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.mixer-listening')).toHaveCount(0);
});

/**
 * S44, the Song tab's layout (07, Flow 7, D81): eight scenes and eight lanes fit the window with no scrolling of the page; the
 * + after the last block is a small square whose popover takes no room; a scene's lanes are a vertical column that is as
 * big on a short block as on a long one; the selected block's ring is not a scene colour.
 */
test('S44: eight scenes and eight lanes, a popover that moves nothing', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's44-song-layout');
  await page.setViewportSize({ width: 1280, height: 720 });
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am');
  for (let i = 0; i < 7; i++) await addLane(page, ['Bass', 'Lead', 'Drums'][i % 3] as 'Bass');
  await step('eight-lanes');
  for (let i = 0; i < 7; i++) await page.getByRole('button', { name: 'Clone scene' }).click();
  await page.getByRole('button', { name: 'Mute Bass', exact: true }).first().click(); // scene 8 differs from the others
  await showSong(page);
  await expect(page.locator('.scene-card')).toHaveCount(8);
  await expect(page.locator('.strip')).toHaveCount(8);
  await page.getByRole('button', { name: 'Add a block' }).click();
  await page.getByRole('menuitem', { name: 'All scenes, in order' }).click();
  await block(page, 'Scene 2').click();
  await step('eight-scenes-eight-lanes');

  const heights = () => page.evaluate(() => ({ page: document.documentElement.scrollHeight, window: window.innerHeight, timeline: document.querySelector('.song-timeline')!.getBoundingClientRect().height, mixer: document.querySelector('.mixer')!.getBoundingClientRect().height, top: document.querySelector('.song-main')!.getBoundingClientRect().height }));
  const before = await heights();
  expect(before.page).toBeLessThanOrEqual(before.window); // the page does not scroll
  expect(Math.abs(before.mixer - before.top)).toBeLessThan(60); // about half and half
  expect(before.mixer).toBeGreaterThan(200);

  // The + is a compact square, not as tall as the timeline.
  const plus = page.getByRole('button', { name: 'Add a block' });
  const box = (await plus.boundingBox())!;
  expect(box.width).toBeLessThan(44);
  expect(Math.abs(box.width - box.height)).toBeLessThan(4);
  expect(box.height).toBeLessThan(before.timeline / 2);
  await plus.scrollIntoViewIfNeeded();
  await plus.click();
  const menu = page.getByRole('menu', { name: 'Scenes to add' });
  await expect(menu).toBeVisible();
  const after = await heights();
  expect(after).toEqual(before); // nothing moved or grew
  const m = (await menu.boundingBox())!;
  const vp = page.viewportSize()!;
  expect(m.x).toBeGreaterThanOrEqual(0);
  expect(m.y).toBeGreaterThanOrEqual(0);
  expect(m.x + m.width).toBeLessThanOrEqual(vp.width);
  expect(m.y + m.height).toBeLessThanOrEqual(vp.height);
  await step('popover-open');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await plus.click();
  await expect(menu).toBeVisible();
  await page.mouse.click(640, 150); // outside
  await expect(menu).toHaveCount(0);
  await plus.click();
  await menu.getByRole('menuitem', { name: 'Scene 4', exact: true }).click();
  await expect(page.locator('.song-block')).toHaveCount(9);
  expect(await heights()).toEqual(before);

  // The lane cells: a column, one per lane, the same size on every block and at every zoom.
  const cells = async (name: string) => block(page, name).first().locator('.scene-lanes').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), n: el.querySelectorAll('i').length, lit: el.querySelectorAll('i:not([data-muted="true"])').length };
  });
  const one = await cells('Scene 1');
  expect(one.n).toBe(8);
  expect(one.h).toBeGreaterThan(one.w * 4); // vertical
  expect(await cells('Scene 8')).toMatchObject({ w: one.w, h: one.h, lit: one.lit - 1 }); // scene 8: one lane fewer lit
  const wide = (await block(page, 'Scene 1').first().boundingBox())!.width;
  await page.getByRole('button', { name: 'Zoom in' }).click();
  expect((await block(page, 'Scene 1').first().boundingBox())!.width).toBeGreaterThan(wide);
  expect(await cells('Scene 1')).toMatchObject({ w: one.w, h: one.h });
  const card = await page.locator('.scene-card[data-scene="Scene 1"] .scene-lanes').evaluate((el) => ({ w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) }));
  expect(card).toEqual({ w: one.w, h: one.h });

  // The ring on the selected block is not the colour of any scene.
  const colours = await page.evaluate(() => {
    const ring = getComputedStyle(document.querySelector('.song-block.selected')!).outlineColor;
    const scenes = [...document.querySelectorAll('.scene-card')].map((c) => getComputedStyle(c).borderLeftColor);
    const playing = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    return { ring, scenes, playing };
  });
  expect(colours.scenes).not.toContain(colours.ring);
  await step('selected-ring');
  expect(await heights()).toMatchObject({ page: before.page });
});
