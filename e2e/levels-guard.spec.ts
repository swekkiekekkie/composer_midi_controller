/// <reference lib="dom" />
import { expect, test } from '@playwright/test';

/**
 * Loudness checks (audio/measure.ts, audio/master.ts), run in the browser because they need
 * OfflineAudioContext. No sound is played. They check numbers, so they stand in for ears only
 * as far as peaks and levels go: how it sounds is for you to tune by ear.
 */

test('the master keeps a loud full mix under the ceiling', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const load = (path: string): Promise<any> => import(/* @vite-ignore */ path);
    const { phrase, db, rmsAndPeak, RATE, SECONDS } = await load('/src/audio/measure.ts');
    const { buildMaster } = await load('/src/audio/master.ts');
    const { patchOf } = await load('/src/audio/patches/index.ts');
    const { settingsOf } = await load('/src/engine/sound/families.ts');
    // The worst case a song can ask for: a lane of each role at full fader, every note at velocity 127
    // (playback scales a recording made at 100 by up to 1.3), all of it on the same beats.
    const lanes: [string, 'chords' | 'bass' | 'lead' | 'drums'][] = [['organ', 'chords'], ['epiano', 'chords'], ['sub', 'bass'], ['bell', 'lead'], ['kit808', 'drums']];
    const run = async (withMaster: boolean | 'old') => {
      const ctx = new OfflineAudioContext(1, SECONDS * RATE, RATE);
      let input: AudioNode = ctx.destination;
      if (withMaster === true) input = buildMaster(ctx).input;
      if (withMaster === 'old') {
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -12;
        compressor.ratio.value = 4;
        const gain = ctx.createGain();
        gain.gain.value = 0.7;
        gain.connect(compressor).connect(ctx.destination);
        input = gain;
      }
      for (const [id, role] of lanes) {
        const patch = patchOf(id);
        const env = ctx.createGain();
        env.gain.value = 1.27;
        env.connect(input);
        for (const hit of phrase(role)) patch.build(ctx, env, hit.pitch, hit.at, hit.length, 100, settingsOf(id, undefined));
      }
      const data = (await ctx.startRendering()).getChannelData(0);
      const { rms, peak } = rmsAndPeak(data);
      return { rmsDb: db(rms), peakDb: db(peak) };
    };
    return { dry: await run(false), old: await run('old'), master: await run(true) };
  });
  console.log(`worst-case mix: raw sum ${JSON.stringify(result.dry)}, old master ${JSON.stringify(result.old)}, new master ${JSON.stringify(result.master)}`);
  expect(result.master.peakDb).toBeLessThanOrEqual(-0.5);
});

test('the default volumes still balance every family', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const load = (path: string): Promise<any> => import(/* @vite-ignore */ path);
    const { measureFamilies } = await load('/src/audio/measure.ts');
    const { FAMILY_VOLUME } = await load('/src/engine/sound/volumeDefaults.ts');
    const { dbOf } = await load('/src/engine/sound/mix.ts');
    const levels = await measureFamilies();
    return Object.entries(levels).map(([id, l]) => ({ id, db: (l as { rmsDb: number }).rmsDb + dbOf(FAMILY_VOLUME[id]) }));
  });
  const values = result.map((r) => r.db);
  const spread = Math.max(...values) - Math.min(...values);
  console.log(`families after their default volumes: ${Math.min(...values).toFixed(1)} to ${Math.max(...values).toFixed(1)} dBFS (spread ${spread.toFixed(2)} dB)`);
  // The fader moves in 0.4 dB steps, so each family is within 0.2 dB of the target.
  expect(spread).toBeLessThanOrEqual(0.5);
});

test('a typical mix at the default volumes is loud enough and clean', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const load = (path: string): Promise<any> => import(/* @vite-ignore */ path);
    const { phrase, db, rmsAndPeak, RATE, SECONDS } = await load('/src/audio/measure.ts');
    const { buildMaster } = await load('/src/audio/master.ts');
    const { patchOf } = await load('/src/audio/patches/index.ts');
    const { settingsOf } = await load('/src/engine/sound/families.ts');
    const { FAMILY_VOLUME } = await load('/src/engine/sound/volumeDefaults.ts');
    const { gainOf } = await load('/src/engine/sound/mix.ts');
    // House: chords, bass, a lead and a kit, as a song would start with them.
    const lanes: [string, string][] = [['epiano', 'chords'], ['synthBass', 'bass'], ['pluck', 'lead'], ['kit', 'drums']];
    const ctx = new OfflineAudioContext(1, SECONDS * RATE, RATE);
    const master = buildMaster(ctx);
    for (const [id, role] of lanes) {
      const fader = ctx.createGain();
      fader.gain.value = gainOf(FAMILY_VOLUME[id]);
      fader.connect(master.input);
      for (const hit of phrase(role)) patchOf(id).build(ctx, fader, hit.pitch, hit.at, hit.length, 100, settingsOf(id, undefined));
    }
    const { rms, peak } = rmsAndPeak((await ctx.startRendering()).getChannelData(0));
    return { rmsDb: db(rms), peakDb: db(peak) };
  });
  console.log(`typical mix at the default volumes: ${JSON.stringify(result)}`);
  expect(result.peakDb).toBeLessThanOrEqual(-0.5);
  expect(result.rmsDb).toBeGreaterThan(-17); // about as loud as before (-14.8 with the old master), not left needing the system volume at the top
  expect(result.rmsDb).toBeLessThan(-13);
});
