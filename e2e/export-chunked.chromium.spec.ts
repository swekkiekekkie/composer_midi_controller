/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { addLane, enterChord, freshStart } from './helpers.ts';

/**
 * Rendering an export in 8 s windows (OfflineAudioContext.suspend, which Firefox lacks), checked in
 * Chromium: the same samples as the one-go render, a progress that climbs, a cancel that stops it.
 * Runs only when CHROMIUM_PATH is set (playwright.config.ts).
 */
async function lanesWithMusic(page: Page) {
  await freshStart(page);
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'House' });
  await addLane(page, 'Chords');
  await enterChord(page, 0, 7, 16, 'Am7');
  await addLane(page, 'Drums');
}

test('chunked and one-go renders are the same samples', async ({ page }) => {
  test.setTimeout(180_000);
  await lanesWithMusic(page);
  const result = await page.evaluate(async () => {
    const { getAppStore } = await import('/src/state/store.ts' as string);
    const { renderExport, canChunk } = await import('/src/audio/exportRender.ts' as string);
    const song = getAppStore().getState().song;
    const sceneId = (song.scenes.find((s: { id: string }) => s.id === song.currentSceneId) ?? song.scenes[0]!).id;
    const out: Record<string, unknown> = { canChunk: canChunk() };
    for (const [name, scope] of [
      ['scene x5', { kind: 'scene' as const, sceneId, loops: 5 }],
      ['lane x5', { kind: 'lane' as const, sceneId, laneId: song.lanes[0]!.id, loops: 5 }],
    ] as [string, object][]) {
      const marks: number[] = [];
      const a = await renderExport(song, scope, (p: string, d: number) => p === 'rendering' && marks.push(d));
      const b = await renderExport(song, scope, undefined, undefined, { chunked: false });
      let worst = 0;
      for (let c = 0; c < 2; c++) for (let i = 0; i < a.channels[c]!.length; i++) worst = Math.max(worst, Math.abs(a.channels[c]![i]! - b.channels[c]![i]!));
      out[name] = { frames: [a.channels[0]!.length, b.channels[0]!.length], worst, peak: a.peak, marks };
    }
    return out;
  });
  console.log(JSON.stringify(result));
  expect(result.canChunk).toBe(true);
  for (const k of ['scene x5', 'lane x5']) {
    const r = result[k] as { frames: number[]; worst: number; peak: number; marks: number[] };
    expect(r.frames[0]).toBe(r.frames[1]);
    expect(r.peak).toBeGreaterThan(0.01);
    expect(r.worst).toBeLessThan(1e-5); // the same samples, to well under one step of a 16-bit file (3e-5)
    expect(r.marks.length).toBeGreaterThan(3); // 40 s: a pause every 8 s
    expect(r.marks.slice(1)).toEqual([...r.marks.slice(1)].sort((x, y) => x - y)); // climbing
  }
});

test('cancel stops a chunked render', async ({ page }) => {
  test.setTimeout(120_000);
  await lanesWithMusic(page);
  const result = await page.evaluate(async () => {
    const { getAppStore } = await import('/src/state/store.ts' as string);
    const { renderExport, ExportCancelled } = await import('/src/audio/exportRender.ts' as string);
    const song = getAppStore().getState().song;
    const sceneId = (song.scenes.find((s: { id: string }) => s.id === song.currentSceneId) ?? song.scenes[0]!).id;
    const control = new AbortController();
    const marks: number[] = [];
    let outcome = 'finished';
    try {
      await renderExport(song, { kind: 'scene', sceneId, loops: 20 }, (p: string, d: number) => {
        if (p !== 'rendering') return;
        marks.push(d);
        if (d > 0.1 && !control.signal.aborted) control.abort();
      }, control.signal);
    } catch (e) {
      outcome = e instanceof ExportCancelled ? 'cancelled' : String(e);
    }
    await new Promise((r) => setTimeout(r, 1500)); // it must not carry on after the cancel
    return { outcome, marks, after: marks.length };
  });
  console.log(JSON.stringify(result));
  expect(result.outcome).toBe('cancelled');
  expect(result.marks.at(-1)).toBeLessThan(0.5);
});

test('the dialog shows a percentage while rendering, and Cancel stops it', async ({ page }) => {
  test.setTimeout(120_000);
  await lanesWithMusic(page);
  await page.getByRole('button', { name: 'Song menu' }).click();
  await page.getByRole('menuitem', { name: 'Export…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Export' });
  await dialog.getByRole('radio', { name: 'WAV' }).click();
  await dialog.getByLabel('Loops').fill('40');
  await expect(dialog).not.toContainText("can’t report progress"); // Chromium can
  let downloads = 0;
  page.on('download', () => downloads++);
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(dialog.getByRole('status')).toContainText(/Rendering \d+%/, { timeout: 30_000 });
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toHaveCount(0);
  await page.waitForTimeout(3000);
  expect(downloads).toBe(0);
});
