// tests/playwright/games.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Games Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/jocuri');
  });

  test('displays three game cards', async ({ page }) => {
    // Check headings are visible
    await expect(page.getByRole('heading', { name: /test grilă/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /rebus/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /integrame/i })).toBeVisible();
    // Check buttons/links
    await expect(page.getByRole('link', { name: /joacă acum/i })).toHaveCount(3);
  });

  test('navigates to quiz game', async ({ page }) => {
    // Click the first "Joacă acum" link (for Quiz)
    await page.locator('a:has-text("Joacă acum")').first().click();
    await expect(page).toHaveURL(/\/jocuri\/quiz/);
    await expect(page.getByRole('heading', { name: /test grilă/i })).toBeVisible();
  });

  test('navigates to rebus game', async ({ page }) => {
    // Click the second "Joacă acum" link (for Rebus)
    await page.locator('a:has-text("Joacă acum")').nth(1).click();
    await expect(page).toHaveURL(/\/jocuri\/rebus/);
    await expect(page.getByRole('heading', { name: /rebus/i })).toBeVisible();
  });

  test('navigates to integrame game', async ({ page }) => {
    // Click the third "Joacă acum" link (for Integrame)
    await page.locator('a:has-text("Joacă acum")').nth(2).click();
    await expect(page).toHaveURL(/\/jocuri\/integrame/);
    await expect(page.getByRole('heading', { name: /integrame/i })).toBeVisible();
  });
});

test.describe('Quiz Game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/jocuri/quiz');
  });

  test('shows difficulty selector', async ({ page }) => {
    await expect(page.getByRole('combobox')).toBeVisible();
  });

  test('shows difficulty options', async ({ page }) => {
    const select = page.getByRole('combobox');
    await expect(select).toBeVisible();
    // Check options are present
    await expect(page.locator('option[value="easy"]')).toHaveText(/ușor/i);
    await expect(page.locator('option[value="medium"]')).toHaveText(/mediu/i);
    await expect(page.locator('option[value="hard"]')).toHaveText(/greu/i);
  });
});

test.describe('Rebus Game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/jocuri/rebus');
  });

  test('shows difficulty selector', async ({ page }) => {
    await expect(page.getByRole('combobox')).toBeVisible();
  });

  test('shows difficulty options', async ({ page }) => {
    const select = page.getByRole('combobox');
    await expect(select).toBeVisible();
    // Check options are present
    await expect(page.locator('option[value="easy"]')).toHaveText(/ușor/i);
    await expect(page.locator('option[value="medium"]')).toHaveText(/mediu/i);
    await expect(page.locator('option[value="hard"]')).toHaveText(/greu/i);
  });
});

test.describe('Integrame Game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/jocuri/integrame');
  });

  test('shows difficulty selector', async ({ page }) => {
    await expect(page.getByRole('combobox')).toBeVisible();
  });

  test('shows difficulty options', async ({ page }) => {
    const select = page.getByRole('combobox');
    await expect(select).toBeVisible();
    // Check options are present
    await expect(page.locator('option[value="easy"]')).toHaveText(/ușor/i);
    await expect(page.locator('option[value="medium"]')).toHaveText(/mediu/i);
    await expect(page.locator('option[value="hard"]')).toHaveText(/greu/i);
  });
});