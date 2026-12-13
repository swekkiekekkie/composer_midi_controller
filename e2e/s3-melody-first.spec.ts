import { expect, test } from '@playwright/test';
import { addLane, addNote, focusLane, freshStart, ideasPanel, impliedChords, openIdeas, rollNotes, toggleNoteColours } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S3, melody first (04). Covers what M2 supports: the melody entered by hand (capture is Core),
 * an empty chords lane showing what it adds up to (P3: "melody first needs no special case"), the
 * idea of playing those chords, and note colours. Key reading, harmonise routes and the per-note chord list come later.
 */
test('S3: melody first', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's3-melody-first');
  await freshStart(page);
  await addLane(page, 'Lead');

  // Step 1, entered by hand: | D F A | G E | F E D | C♯ ... |
  const melody: [pitch: number, beat: number, length: number][] = [
    [74, 0, 1], [77, 1, 1], [81, 2, 2],
    [79, 4, 2], [76, 6, 2],
    [77, 8, 1], [76, 9, 1], [74, 10, 2],
    [73, 12, 4],
  ];
  for (const [pitch, beat, length] of melody) await addNote(page, pitch, beat, 16, length);
  await expect(rollNotes(page)).toHaveCount(9);
  await step('melody');

  // An empty chords lane shows what the melody implies, faintly: bar 1 outlines D minor. Nothing
  // is put in it.
  await addLane(page, 'Chords');
  await expect(impliedChords(page).first()).toHaveText('Dm');
  await expect(rollNotes(page)).toHaveCount(0);
  await step('implied-chords');
  // Playing those chords out loud is one of the ideas.
  await openIdeas(page, 'Chords');
  await ideasPanel(page).getByRole('group', { name: 'From what is playing' }).locator('.idea').click();
  await expect(page.locator('.strip-span.ghost').first()).toHaveText('Dm');
  await step('implied-chords-previewed');
  await page.keyboard.press('Escape');
  await expect(rollNotes(page)).toHaveCount(0);

  await focusLane(page, 'Lead');
  await toggleNoteColours(page);
  // Notes are coloured by how they fit, and no note moved. The last C♯ stands alone in its bar,
  // with no chord under it yet, so it has no colour (harmonise, step 4, comes later).
  await expect(page.locator('.piano-roll .roll-note[class*="fit-"]')).toHaveCount(8);
  await expect(rollNotes(page)).toHaveCount(9);
  await step('read-from-melody');
});
