// tests/playwright/games.spec.ts
import { test, expect, type Page } from '@playwright/test';

// The games are public, so they only need one browser project.
test.beforeEach(async ({}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'chromium-unauth',
    'Public games run in the unauthenticated project only',
  );
});

async function openGame(page: Page, slug: 'quiz' | 'rebus' | 'integrame') {
  await page.goto(`/jocuri/${slug}`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.game-setup')).toBeVisible();
}

async function pickDifficulty(page: Page, label: RegExp) {
  await page.getByRole('radio', { name: label }).click();
}

test.describe('Games landing page', () => {
  test('displays the three game cards', async ({ page }) => {
    await page.goto('/jocuri', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: /test grilă/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^rebus$/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /integrame/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /joacă acum/i })).toHaveCount(3);
  });

  test('navigates to each game', async ({ page }) => {
    await page.goto('/jocuri', { waitUntil: 'domcontentloaded' });

    await page.locator('a:has-text("Joacă acum")').nth(1).click();
    await expect(page).toHaveURL(/\/jocuri\/rebus/);
    await expect(page.getByRole('heading', { name: /^rebus$/i })).toBeVisible();

    await page.goto('/jocuri', { waitUntil: 'domcontentloaded' });
    await page.locator('a:has-text("Joacă acum")').nth(2).click();
    await expect(page).toHaveURL(/\/jocuri\/integrame/);
    await expect(page.getByRole('heading', { name: /integrame/i })).toBeVisible();
  });
});

test.describe('Quiz game', () => {
  test('offers three difficulties and starts the right question count', async ({ page }) => {
    for (const [difficulty, count] of [
      [/ușor/i, 10],
      [/mediu/i, 15],
      [/greu/i, 20],
    ] as const) {
      await openGame(page, 'quiz');
      await pickDifficulty(page, difficulty);
      await page.getByRole('button', { name: /începe quiz-ul/i }).click();

      await expect(page.locator('.quiz-counter')).toContainText(`din ${count}`);
      await expect(page.locator('.quiz-option')).toHaveCount(4);
      await expect(page.locator('.game-hud')).toContainText('Timp');
      await expect(page.locator('.game-progress')).toHaveAttribute(
        'aria-valuenow',
        String(Math.round(100 / count)),
      );
    }
  });

  test('plays a full easy game and shows the result', async ({ page }) => {
    await openGame(page, 'quiz');
    await pickDifficulty(page, /ușor/i);
    await page.getByRole('button', { name: /începe quiz-ul/i }).click();

    for (let index = 0; index < 10; index += 1) {
      await page.locator('.quiz-option').first().click();
      await page
        .getByRole('button', { name: /următoarea|finalizează/i })
        .click();
    }

    await expect(page.locator('.game-result')).toBeVisible();
    await expect(page.locator('.game-result')).toContainText('/ 10');
    await expect(page.getByRole('button', { name: /joacă din nou/i })).toBeVisible();
  });
});

test.describe('Rebus game', () => {
  test('builds a crossword with the right number of clues per difficulty', async ({ page }) => {
    for (const [difficulty, min, max] of [
      [/ușor/i, 8, 10],
      [/mediu/i, 11, 13],
      [/greu/i, 14, 15],
    ] as const) {
      await openGame(page, 'rebus');
      await pickDifficulty(page, difficulty);
      await page.getByRole('button', { name: /începe rebusul/i }).click();

      await expect(page.locator('.crossword-board')).toBeVisible();
      const words = await page.locator('.clue-item').count();
      expect(words).toBeGreaterThanOrEqual(min);
      expect(words).toBeLessThanOrEqual(max);

      const letters = await page.locator('.crossword-cell--letter').count();
      expect(letters).toBeGreaterThan(0);
      await expect(page.locator('.crossword-cell--block').first()).toBeVisible();
      await expect(page.locator('.game-hud')).toContainText('Cuvinte');
    }
  });

  test('accepts letters, checks progress and reveals the solution', async ({ page }) => {
    await openGame(page, 'rebus');
    await page.getByRole('button', { name: /începe rebusul/i }).click();

    const firstInput = page.locator('.crossword-cell--letter input').first();
    await firstInput.click();
    await firstInput.fill('X');
    await expect(firstInput).toHaveValue('X');

    await page.getByRole('button', { name: /^verifică$/i }).click();
    await expect(page.locator('.game-status')).toContainText(/ai completat corect/i);

    await page.getByRole('button', { name: /arată soluția/i }).click();
    await expect(page.locator('.game-result')).toBeVisible();
    await expect(page.locator('.game-result')).toContainText('Felicitări');
    await expect(page.getByRole('button', { name: /joacă din nou/i })).toBeVisible();
  });

  test('selects a word from the clue list and reveals a letter', async ({ page }) => {
    await openGame(page, 'rebus');
    await page.getByRole('button', { name: /începe rebusul/i }).click();

    const clue = page.locator('.clue-item').first();
    await clue.click();
    await expect(page.locator('.clue-item.is-active')).toHaveCount(1);

    await page.getByRole('button', { name: /dezvăluie o literă/i }).click();
    await expect(page.locator('.game-status')).toContainText(/ai dezvăluit/i);
    await expect(page.locator('.crossword-cell.is-selected input')).not.toHaveValue('');
  });
});

test.describe('Integrame game', () => {
  test('uses the exact grid dimensions for each difficulty', async ({ page }) => {
    for (const [difficulty, width, height] of [
      [/ușor/i, 10, 10],
      [/mediu/i, 15, 20],
      [/greu/i, 20, 30],
    ] as const) {
      await openGame(page, 'integrame');
      await pickDifficulty(page, difficulty);
      await page.getByRole('button', { name: /începe integrama/i }).click();

      const board = page.locator('.crossword-board');
      await expect(board).toBeVisible();
      await expect(board).toHaveAttribute('data-width', String(width));
      await expect(board).toHaveAttribute('data-height', String(height));

      await expect(page.locator('.crossword-cell--clue').first()).toBeVisible();
      await expect(page.locator('.clue-panel--compact')).toBeVisible();
      await expect(page.locator('.game-hud')).toContainText('Cuvinte');
    }
  });

  test('links in-grid definitions to words and solves the puzzle', async ({ page }) => {
    await openGame(page, 'integrame');
    await page.getByRole('button', { name: /începe integrama/i }).click();

    const clueButton = page.locator('.crossword-clue-button').first();
    await clueButton.click();
    await expect(page.locator('.clue-item.is-active')).toHaveCount(1);

    await page.getByRole('button', { name: /arată soluția/i }).click();
    await expect(page.locator('.game-result')).toBeVisible();
    await expect(page.locator('.game-result')).toContainText('Felicitări');
    await expect(page.getByRole('button', { name: /joacă din nou/i })).toBeVisible();
  });

  test('reveals a letter from the current word', async ({ page }) => {
    await openGame(page, 'integrame');
    await page.getByRole('button', { name: /începe integrama/i }).click();

    await page.locator('.crossword-cell--letter input').first().click();
    await page.getByRole('button', { name: /dezvăluie o literă/i }).click();

    await expect(page.locator('.game-status')).toContainText(/ai dezvăluit/i);
    await expect(page.locator('.crossword-cell.is-selected input')).not.toHaveValue('');
  });
});
