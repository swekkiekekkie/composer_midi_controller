/// <reference lib="dom" />
/**
 * Shared steps for the scenario tests: a clean start, lanes, chords and notes entered the way
 * you would with the mouse.
 */

import { expect, type Page } from '@playwright/test';

const ROW_HEIGHT = 10; // PianoRoll.tsx
const TOP_PITCH = 108; // FULL_RANGE.high in registers.ts
const VIEW_HEIGHT = 240; // PianoRoll.tsx

/** Open the app with an empty library. */
export async function freshStart(page: Page): Promise<void> {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

export async function addLane(page: Page, fn: 'Chords' | 'Bass' | 'Lead' | 'Drums'): Promise<void> {
  await page.getByRole('button', { name: '+ Add lane' }).click();
  await page.getByRole('button', { name: fn, exact: true }).click();
}

/** Focus a lane by clicking its thin strip (it must not be focused already). */
export async function focusLane(page: Page, name: string): Promise<void> {
  await page.locator(`[data-lane="${name}"] .lane-strip`).click();
}

/**
 * In the focused chords lane, select beats [fromBeat, toBeat) in the chord strip and enter a
 * chord. `beats` is how many beats the strip shows (the song's longest pattern).
 */
export async function enterChord(page: Page, fromBeat: number, toBeat: number, beats: number, symbol: string): Promise<void> {
  const box = (await page.locator('.lane-row.focused .chord-strip').boundingBox())!;
  const x = (beat: number) => box.x + ((beat + 0.5) / beats) * box.width;
  await page.mouse.move(x(fromBeat), box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(x(toBeat - 1), box.y + box.height / 2, { steps: 3 });
  await page.mouse.up();
  const input = page.getByLabel('Chord', { exact: true });
  await input.fill(symbol);
  await input.press('Enter');
  await page.keyboard.press('Escape');
}

/**
 * Click a note into the focused piano roll at `pitch`, starting at `beat` (of `beats` shown),
 * then drag its right edge so it lasts `lengthBeats`. Scrolls the pitch into view first.
 */
export async function addNote(page: Page, pitch: number, beat: number, beats: number, lengthBeats = 0.25): Promise<void> {
  const rowTop = (TOP_PITCH - pitch) * ROW_HEIGHT;
  await page.locator('.roll-scroll').evaluate((el, top) => (el.scrollTop = Math.max(0, top - (el.clientHeight || 240) / 2)), rowTop);
  const svg = (await page.locator('.roll-svg').boundingBox())!;
  const scroll = (await page.locator('.roll-scroll').boundingBox())!;
  const y = svg.y + rowTop + ROW_HEIGHT / 2;
  expect(y > scroll.y && y < scroll.y + Math.min(scroll.height, VIEW_HEIGHT)).toBe(true);
  const xAt = (b: number) => svg.x + (b / beats) * svg.width;
  await page.mouse.click(xAt(beat) + 2, y);
  if (lengthBeats > 0.25) {
    const edge = xAt(beat + 0.25) - 2;
    await page.mouse.move(edge, y);
    await page.mouse.down();
    await page.mouse.move(xAt(beat + lengthBeats) - 1, y, { steps: 4 });
    await page.mouse.up();
  }
  await page.keyboard.press('Escape');
}

/** What the chord strips say sounds different from what's typed, like "sounds like G7". */
export function soundsLike(page: Page) {
  return page.locator('.strip-mark:not(.repeat)');
}

/** The faint chords in a strip where none is typed. */
export function impliedChords(page: Page) {
  return page.locator('.strip-implied:not(.repeat)');
}

/** Notes in the focused piano roll (not the faint repeats). */
export function rollNotes(page: Page) {
  return page.locator('.piano-roll .roll-note:not(.repeat)');
}

/** The onset ticks of the focused piano roll's notes, sorted, without duplicates. */
export async function rollOnsets(page: Page): Promise<number[]> {
  const starts = await rollNotes(page).evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-start'))));
  return [...new Set(starts)].sort((a, b) => a - b);
}

/** The pitches in the focused piano roll, sorted, without duplicates. */
export async function rollPitches(page: Page): Promise<number[]> {
  const pitches = await rollNotes(page).evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-pitch'))));
  return [...new Set(pitches)].sort((a, b) => a - b);
}

/** Steps (16ths) to ticks. */
export const steps = (...s: number[]) => s.map((n) => n * 24);

/** The steps (1-based, as labelled) where a drum row has a hit. */
export async function drumRow(page: Page, row: string): Promise<number[]> {
  const labels = await page
    .locator(`[role="gridcell"][aria-pressed="true"]`)
    .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));
  return labels
    .filter((l) => l.startsWith(`${row} step `) && !l.includes('(repeat)'))
    .map((l) => Number(/step (\d+)/.exec(l)![1]))
    .sort((a, b) => a - b);
}

/** Every hit in the drum grid, as "Row step N" labels: a fingerprint of the groove. */
export async function drumHits(page: Page): Promise<string[]> {
  const labels = await page
    .locator(`[role="gridcell"][aria-pressed="true"]`)
    .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));
  return labels.filter((l) => !l.includes('(repeat)'));
}

/** Switch note colours on or off in the view options. */
export async function toggleNoteColours(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'View options' }).click();
  await page.getByLabel('Note colours').click();
  await page.keyboard.press('Escape');
}

/** The Ideas panel. */
export function ideasPanel(page: Page) {
  return page.getByRole('region', { name: 'Ideas' });
}

/** Open the Ideas panel for a focused lane. */
/** Open Ideas for a lane (or what's selected in it) from the bottom bar's *All ideas* (P11). */
export async function openIdeas(page: Page, lane: string): Promise<void> {
  const strip = page.locator(`[data-lane="${lane}"] .lane-strip`);
  if (await strip.count()) await strip.click(); // focus it first if it isn't
  await page.getByRole('toolbar').getByRole('button', { name: /^All ideas/ }).click();
  await expect(ideasPanel(page)).toBeVisible();
}

/** Preview one of its options, in whichever half of the panel it is. */
export async function pickIdea(page: Page, family: string, name: string): Promise<void> {
  const group = ideasPanel(page).getByRole('group', { name: family, exact: true });
  if ((await group.count()) === 0) await ideasPanel(page).locator('.ideas-sections button[aria-pressed="false"]').click();
  const option = ideasPanel(page).getByRole('group', { name: family, exact: true }).locator('.idea').filter({ has: page.locator(`span:text-is("${name}")`) });
  await option.click();
  await expect(option).toHaveAttribute('aria-pressed', 'true');
}

export async function keepIdea(page: Page): Promise<void> {
  await ideasPanel(page).getByRole('button', { name: 'Keep', exact: true }).click();
  await expect(ideasPanel(page)).toHaveCount(0);
}

/** The pattern a lane plays in each scene, read from the scene bar's chips: "1", "2", or "–" for a muted lane. */
export async function sceneGrid(page: Page): Promise<string[]> {
  return page.locator('.scene-chip').evaluateAll((chips) =>
    chips.map((chip) =>
      [...chip.querySelectorAll('.scene-lanes i')].map((i) => (i.getAttribute('data-muted') === 'true' ? '–' : i.getAttribute('data-pattern'))).join(' '),
    ),
  );
}

/** Drag across the ruler of a focused bass, lead or drums lane to select beats [from, to). With `add`, hold Shift. */
export async function selectBeats(page: Page, from: number, to: number, beats: number, add = false): Promise<void> {
  const box = (await page.locator('.bar-ruler').boundingBox())!;
  const x = (beat: number) => box.x + ((beat + 0.5) / beats) * box.width;
  await page.mouse.move(x(from), box.y + box.height / 2);
  if (add) await page.keyboard.down('Shift');
  await page.mouse.down();
  await page.mouse.move(x(to - 1), box.y + box.height / 2, { steps: 3 });
  await page.mouse.up();
  if (add) await page.keyboard.up('Shift');
}

/**
 * A pretend OP-XY: an output that records every message with its timestamp, and an input the test
 * can send Start and Stop from (the device in tests, 08).
 */
export async function mockOpxy(page: Page): Promise<void> {
  await page.addInitScript(() => {
    type Sent = { data: number[]; at: number };
    const sent: Sent[] = [];
    let busy = false;
    const input = { id: 'in-1', name: 'OP-XY', state: 'connected', onmidimessage: null as null | ((e: { data: Uint8Array }) => void) };
    const output = {
      id: 'out-1',
      name: 'OP-XY',
      state: 'connected',
      send(data: number[], at?: number) {
        if (busy) throw new DOMException('Port is in use', 'InvalidAccessError');
        sent.push({ data: [...data], at: at ?? performance.now() });
      },
      clear() {},
    };
    const access = {
      inputs: new Map([[input.id, input]]),
      outputs: new Map([[output.id, output]]),
      onstatechange: null as null | ((e: { port: unknown }) => void),
    };
    Object.defineProperty(navigator, 'requestMIDIAccess', { value: async () => access, configurable: true });
    // Firefox remembers the MIDI permission once given: the pretend browser has given it.
    const query = navigator.permissions.query.bind(navigator.permissions);
    navigator.permissions.query = ((d: { name: string }) =>
      d.name === 'midi' ? Promise.resolve({ state: 'granted' } as PermissionStatus) : query(d as PermissionDescriptor)) as typeof navigator.permissions.query;
    // Unplugged, Firefox keeps the port in the list, marked disconnected, and says the state changed.
    const plug = (state: string) => {
      output.state = state;
      input.state = state;
      access.onstatechange?.({ port: output });
    };
    (window as unknown as { opxy: unknown }).opxy = {
      sent,
      busy(on: boolean) {
        busy = on;
      },
      unplug: () => plug('disconnected'),
      plugIn: () => plug('connected'),
      press(data: number | number[]) {
        input.onmidimessage?.({ data: new Uint8Array(typeof data === 'number' ? [data] : data) });
      },
    };
  });
}

type Opxy = { sent: { data: number[]; at: number }[]; press(data: number | number[]): void; busy(on: boolean): void; unplug(): void; plugIn(): void };

/** Pull the pretend OP-XY's cable, or plug it back in. */
export const unplug = (page: Page) => page.evaluate(() => (window as unknown as { opxy: Opxy }).opxy.unplug());
export const plugIn = (page: Page) => page.evaluate(() => (window as unknown as { opxy: Opxy }).opxy.plugIn());

/** Make the pretend OP-XY refuse what it's sent, as a port another program holds does. */
export const makeBusy = (page: Page, on: boolean) => page.evaluate((b) => (window as unknown as { opxy: Opxy }).opxy.busy(b), on);

/** Messages the app sent with this first byte, by timestamp. */
export const sentWith = (page: Page, byte: number) =>
  page.evaluate((b) => (window as unknown as { opxy: Opxy }).opxy.sent.filter((m) => m.data[0] === b).map((m) => m.at), byte);
export const press = (page: Page, byte: number) => page.evaluate((b) => (window as unknown as { opxy: Opxy }).opxy.press(b), byte);
export const forget = (page: Page) => page.evaluate(() => ((window as unknown as { opxy: Opxy }).opxy.sent.length = 0));

/** A key pressed on the pretend OP-XY: a note-on on its drum track (channel 1). */
export const pressKey = (page: Page, note: number) =>
  page.evaluate((n) => (window as unknown as { opxy: Opxy }).opxy.press([0x90, n, 100]), note);

/** The pitches of the notes the app sent with this first byte (note-on and channel). */
export const sentPitches = (page: Page, status: number) =>
  page.evaluate((b) => (window as unknown as { opxy: Opxy }).opxy.sent.filter((m) => m.data[0] === b).map((m) => m.data[1]!), status);

/** The two screens, from the top bar. */
export async function showSong(page: Page): Promise<void> {
  await page.getByRole('tab', { name: 'Song', exact: true }).click();
  await expect(page.locator('.song-screen')).toBeVisible();
}

export async function showLanes(page: Page): Promise<void> {
  await page.getByRole('tab', { name: 'Scene', exact: true }).click();
  await expect(page.locator('.lanes-view')).toBeVisible();
}
