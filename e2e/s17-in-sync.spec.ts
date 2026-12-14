/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { addLane, enterChord, freshStart } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * A pretend OP-XY: an output that records every message with its timestamp, and an input the test
 * can send Start and Stop from (the device in tests, 08).
 */
async function mockOpxy(page: Page): Promise<void> {
  await page.addInitScript(() => {
    type Sent = { data: number[]; at: number };
    const sent: Sent[] = [];
    const input = { id: 'in-1', name: 'OP-XY', onmidimessage: null as null | ((e: { data: Uint8Array }) => void) };
    const output = {
      id: 'out-1',
      name: 'OP-XY',
      send(data: number[], at?: number) {
        sent.push({ data: [...data], at: at ?? performance.now() });
      },
      clear() {},
    };
    const access = {
      inputs: new Map([[input.id, input]]),
      outputs: new Map([[output.id, output]]),
      onstatechange: null,
    };
    Object.defineProperty(navigator, 'requestMIDIAccess', { value: async () => access, configurable: true });
    (window as unknown as { opxy: unknown }).opxy = {
      sent,
      press(byte: number) {
        input.onmidimessage?.({ data: new Uint8Array([byte]) });
      },
    };
  });
}

type Opxy = { sent: { data: number[]; at: number }[]; press(byte: number): void };

/** Messages the app sent with this first byte, by timestamp. */
const sentWith = (page: Page, byte: number) =>
  page.evaluate((b) => (window as unknown as { opxy: Opxy }).opxy.sent.filter((m) => m.data[0] === b).map((m) => m.at), byte);
const press = (page: Page, byte: number) => page.evaluate((b) => (window as unknown as { opxy: Opxy }).opxy.press(b), byte);
const forget = (page: Page) => page.evaluate(() => ((window as unknown as { opxy: Opxy }).opxy.sent.length = 0));

const CLOCK = 0xf8;
const START = 0xfa;
const STOP = 0xfc;

/** S17, recording into the OP-XY in sync (04): the app leads, the device follows (D50). */
test('S17: recording into the OP-XY in sync', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's17-in-sync');
  await mockOpxy(page);
  await freshStart(page);
  await addLane(page, 'Chords');
  await enterChord(page, 0, 15, 16, 'Am7');

  // Step 1: connect. The OP-XY is picked, and Sync is on.
  await page.getByLabel('Output').selectOption('connect');
  await expect(page.getByLabel('Output')).toHaveValue('out-1');
  await expect(page.getByLabel('Sync')).toBeChecked();
  await step('connected');

  // Step 2: clock goes out while stopped, at the app's tempo (120: a pulse every 20.8 ms).
  await page.waitForTimeout(600);
  const idle = await sentWith(page, CLOCK);
  expect(idle.length).toBeGreaterThan(15);
  const gaps = idle.slice(1).map((t, i) => t - idle[i]);
  for (const gap of gaps) expect(gap).toBeCloseTo(500 / 24, 0);

  // Step 3: Play sends Start just before a pulse, and the first notes fall on that pulse.
  await forget(page);
  await page.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(400);
  const starts = await sentWith(page, START);
  expect(starts).toHaveLength(1);
  const pulses = await sentWith(page, CLOCK);
  const firstAfter = pulses.find((t) => t > starts[0])!;
  expect(firstAfter - starts[0]).toBeLessThan(2);
  const noteOns = await sentWith(page, 0x90);
  expect(noteOns.length).toBeGreaterThan(0);
  expect(Math.abs(noteOns[0] - firstAfter)).toBeLessThan(1);
  await step('playing');

  // Step 4: Stop sends Stop.
  await page.getByRole('button', { name: 'Stop' }).click();
  expect(await sentWith(page, STOP)).toHaveLength(1);

  // Step 5: Start and Stop on the device start and stop the app, and aren't sent back.
  await page.waitForTimeout(400);
  await forget(page);
  await press(page, START);
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await step('started-by-device');
  await page.waitForTimeout(300);
  await press(page, STOP);
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  expect(await sentWith(page, START)).toHaveLength(0);
  expect(await sentWith(page, STOP)).toHaveLength(0);

  // Step 6: Sync off: notes only, no clock, and the device's Start does nothing.
  await page.getByLabel('Sync').uncheck();
  await page.waitForTimeout(100);
  await forget(page);
  await page.waitForTimeout(300);
  expect(await sentWith(page, CLOCK)).toHaveLength(0);
  await press(page, START);
  await page.waitForTimeout(100);
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await step('sync-off');
});
