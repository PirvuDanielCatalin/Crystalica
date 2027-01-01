import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:4321';

test.describe('Crystals Listing & Detail', () => {
  test.describe.configure({ retries: 0 });

  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/cristale`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.waitForLoadState('domcontentloaded');
  });

  test('crystals listing page loads with heading', async ({ page }) => {
    await expect(page).toHaveTitle(/Toate Cristalele/);
    await expect(page.locator('h1').first()).toContainText('Toate Cristalele');
  });

  test('crystals listing shows crystal count', async ({ page }) => {
    await expect(page.locator('text=cristale, organizate alfabetic')).toBeVisible();
  });

  test('crystals listing has A-Z navigation', async ({ page }) => {
    await expect(page.locator('.az-letter').first()).toContainText('A');
    await expect(page.locator('.az-letter').last()).toContainText('Z');
  });

  test('crystals listing shows at least one crystal card', async ({ page }) => {
    const cards = page.locator('.az-grid a, [data-crystal-card], .crystal-card');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('clicking a crystal navigates to its detail page', async ({ page }) => {
    const cards = page.locator('.az-grid a, [data-crystal-card], .crystal-card');
    const cardCount = await cards.count();
    if (cardCount === 0) {
      test.skip(true, 'No crystal cards found on listing page');
      return;
    }
    await cards.first().click();
    await page.waitForLoadState('domcontentloaded');
    await expect(page.url()).toContain('/cristale/');
  });

  test('crystal detail page shows crystal name', async ({ page }) => {
    await page.goto(`${BASE_URL}/cristale/ametist`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.locator('h1').first()).toContainText('Ametist');
  });

  test('crystal detail page has navigation arrows', async ({ page }) => {
    await page.goto(`${BASE_URL}/cristale/ametist`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const prevBtn = page.locator('.crystal-nav-prev, [aria-label="Cristalul anterior"]');
    const nextBtn = page.locator('.crystal-nav-next, [aria-label="Cristalul următor"]');
    const hasPrev = await prevBtn.count() > 0;
    const hasNext = await nextBtn.count() > 0;
    expect(hasPrev || hasNext).toBe(true);
  });

  test('crystals listing filters by chakra and resets', async ({ page }) => {
    const cards = page.locator('[data-crystal-card]');
    const total = await cards.count();
    expect(total).toBeGreaterThan(0);

    await page.locator('[data-filters-toggle]').click();
    await expect(page.locator('[data-filters-panel]')).toBeVisible();

    await page.locator('label.filter-chip:has(input[data-filter-category="chakra"][data-filter-value="Chakra Inimii"])').click();
    await expect(page.locator('[data-filters-badge]')).toHaveText('1');
    const visibleCount = await page.locator('[data-crystal-card]:visible').count();
    expect(visibleCount).toBeGreaterThan(0);
    expect(visibleCount).toBeLessThan(total);
    await expect(page.locator('[data-crystals-count]')).toContainText('cristale găsite');

    await page.locator('[data-filters-reset]').click();
    await expect(page.locator('[data-filters-badge]')).toBeHidden();
    await expect(page.locator('[data-crystal-card]:visible')).toHaveCount(total);
    await expect(page.locator('[data-crystals-count]')).toContainText('cristale, organizate alfabetic');
  });

  test('crystals listing search works with filters', async ({ page }) => {
    const search = page.locator('.search-page .search-field');
    await search.fill('ametist');

    const visibleNames = await page.locator('[data-crystal-card]:visible').evaluateAll((elements) =>
      elements.map((element) => (element as HTMLElement).dataset.name?.toLowerCase() || ''),
    );
    expect(visibleNames.length).toBeGreaterThan(0);
    expect(visibleNames.every((name) => name.includes('ametist'))).toBe(true);

    await page.locator('.search-page .search-clear').click();
    await expect(page.locator('[data-crystal-card]').first()).toBeVisible();
  });

  test('scroll-to-top button appears on cristale page when scrolled', async ({ page }) => {
    const btn = page.locator('#scroll-to-top');
    await expect(btn).toBeHidden();

    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(300);

    await expect(btn).toBeVisible();

    const box = await btn.boundingBox();
    if (box) {
      expect(box.x).toBeLessThan(page.viewportSize()!.width / 2);
    }
  });

  test('scroll-to-top button scrolls to top when clicked', async ({ page }) => {
    const btn = page.locator('#scroll-to-top');

    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(300);
    await expect(btn).toBeVisible();

    await btn.click();
    await page.waitForTimeout(800);

    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeLessThan(100);
  });
});
