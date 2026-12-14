import { expect, test } from '@playwright/test';
import { addLane, freshStart, ideasPanel, openIdeas, pickIdea } from './helpers.ts';
import { stepRecorder } from './steps.ts';

/**
 * S16, looking something up while you work (04): a word in a description, a word in its explanation,
 * the list of words, and the page about the genre. The song and what you're trying stay as they are.
 */
test('S16: looking something up while you work', async ({ page }, testInfo) => {
  const step = stepRecorder(page, testInfo, 's16-look-it-up');
  await freshStart(page);
  await page.getByLabel('Genre', { exact: true }).selectOption({ label: 'Breakbeat' });
  await addLane(page, 'Drums');
  await openIdeas(page, 'Drums');
  await pickIdea(page, 'Grooves', 'With quiet snares');
  const status = ideasPanel(page).getByRole('status');

  // Step 1: a word in the description you don't know.
  await expect(page.getByRole('dialog')).toHaveCount(0); // nothing explains itself
  await status.getByRole('button', { name: 'soft snares' }).click();
  const card = page.getByRole('dialog', { name: 'Ghost note' });
  await expect(card).toContainText('so quiet that you feel it more than you hear it');
  await expect(card).toContainText('under Ideas for drums: “With quiet snares”');
  await step('a-word');

  // Step 2: from there to another word, and back to what you were doing.
  await card.getByRole('button', { name: 'Swing', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Swing' })).toContainText('long-short');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(ideasPanel(page).locator('.idea.active')).toHaveText('With quiet snares'); // still trying it

  // Step 3: the page about the genre, next to the music.
  await page.getByRole('button', { name: 'Words and genres' }).click();
  const reader = page.getByRole('complementary', { name: 'Words and genres' });
  await expect(reader.getByRole('heading', { name: 'Breaks' })).toBeVisible();
  await expect(reader).toContainText('At 1:26');
  await step('the-genre');
  await reader.getByLabel('Genre page').selectOption({ label: 'House' });
  await expect(reader.getByRole('heading', { name: 'House', exact: true })).toBeVisible();

  // Step 4: all the words, and finding one.
  await reader.getByRole('tab', { name: 'Words' }).click();
  await reader.getByLabel('Find a word').fill('early');
  await expect(reader.getByRole('heading', { name: 'Push' })).toBeVisible();
  await step('finding-a-word');
  await reader.getByRole('button', { name: 'Close reader' }).click();
  await expect(reader).toHaveCount(0);
  await expect(ideasPanel(page).locator('.idea.active')).toHaveText('With quiet snares');
});
