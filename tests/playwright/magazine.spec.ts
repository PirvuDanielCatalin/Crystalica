// tests/playwright/magazine.spec.ts
// Public Magazine section + shop promotional pages. Runs in chromium-unauth only.
import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'http://localhost:4321';

const SHOPS = [
  {
    slug: 'stonemania',
    name: 'StoneMania',
    otherSlug: 'universul-cristalelor',
    otherName: 'Universul Cristalelor',
    website: 'https://www.stonemania.ro/',
    phoneHref: 'tel:+40766613696',
    phoneLabel: '0766 613 696',
    address: 'Bd. I.C. Brătianu 12',
    mapsHost: 'google.com/maps',
    sourceHost: 'stonemania.ro',
  },
  {
    slug: 'universul-cristalelor',
    name: 'Universul Cristalelor',
    otherSlug: 'stonemania',
    otherName: 'StoneMania',
    website: 'https://universulcristalelor.ro/',
    phoneHref: 'tel:+40799879911',
    phoneLabel: '0799 879 911',
    address: 'Bd. I.C. Brătianu 5',
    mapsHost: 'google.com/maps',
    sourceHost: 'universulcristalelor.ro',
  },
] as const;

test.beforeEach(async ({}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'chromium-unauth',
    'Public Magazine pages run in the unauthenticated project only',
  );
});

async function gotoMagazine(page: Page, path = '/magazine') {
  await page.goto(`${BASE_URL}${path}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
}

async function expectNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
  }));
  expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.innerWidth);
  expect(metrics.bodyWidth).toBeLessThanOrEqual(metrics.innerWidth);
}

test.describe('Primary navigation — Magazine entry', () => {
  test('desktop nav lists Cristale, Jocuri and Magazine in order and highlights Magazine', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await gotoMagazine(page);

    const navLinks = page.locator('.header-nav .nav-link');
    await expect(navLinks).toHaveText(['Cristale', 'Jocuri', 'Magazine']);
    await expect(page.locator('.header-nav a[href="/cristale"]')).toBeVisible();
    await expect(page.locator('.header-nav a[href="/jocuri"]')).toBeVisible();
    await expect(page.locator('.header-nav a[href="/magazine"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.locator('[data-nav-toggle]')).toBeHidden();
    await expect(page.locator('[data-nav-panel]')).toBeHidden();
  });

  test('navigating from the nav bar opens Magazine and then a shop page', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await gotoMagazine(page, '/');

    await page.locator('.header-nav a[href="/magazine"]').click();
    await expect(page).toHaveURL(/\/magazine\/?$/);
    await expect(page.locator('h1')).toContainText('Magazine de cristale');

    await page.locator('.mag-panel a[href="/magazine/stonemania"]').click();
    await expect(page).toHaveURL(/\/magazine\/stonemania\/?$/);
    await expect(page.locator('h1')).toHaveText('StoneMania');
    await expect(page.locator('.header-nav a[href="/magazine"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});

test.describe('Magazine landing page', () => {
  test('presents two promotional shop panels with working links and images', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await gotoMagazine(page);

    await expect(page).toHaveTitle(/Magazine.*Crystalica/);
    await expect(page.locator('h1')).toContainText('Magazine de cristale');
    await expect(page.locator('.magazine-eyebrow')).toContainText('Ghid promotional');

    const panels = page.locator('.mag-panel');
    await expect(panels).toHaveCount(2);

    await expect(panels.nth(0)).toContainText('StoneMania');
    await expect(panels.nth(0)).toContainText('Bd. I.C. Brătianu 12');
    await expect(panels.nth(0)).toContainText('09:00–20:00');
    await expect(panels.nth(1)).toContainText('Universul Cristalelor');
    await expect(panels.nth(1)).toContainText('Bd. I.C. Brătianu 5');
    await expect(panels.nth(1)).toContainText('10:00–19:00');

    // Each panel has its own shop-page CTA and an external official-site CTA.
    for (const shop of SHOPS) {
      const panel = page.locator(`.mag-panel[data-shop="${shop.slug}"]`);
      await expect(panel).toHaveCount(1);
      await expect(panel.locator(`a[href="/magazine/${shop.slug}"]`)).toBeVisible();
      const siteLink = panel.locator(`a[href="${shop.website}"]`);
      await expect(siteLink).toBeVisible();
      await expect(siteLink).toHaveAttribute('target', '_blank');
      await expect(siteLink).toHaveAttribute('rel', /noopener/);
    }

    // Official shop images are present and served by the site.
    const imageSources = await page
      .locator('.mag-panel img')
      .evaluateAll((images) =>
        Array.from(new Set(images.map((image) => image.getAttribute('src')).filter(Boolean))),
      );
    expect(imageSources.length).toBeGreaterThanOrEqual(4);
    for (const src of imageSources) {
      const response = await page.request.get(`${BASE_URL}${src}`);
      expect(response.status(), src!).toBe(200);
      expect(response.headers()['content-type']).toMatch(/^image\//);
    }
  });

  test('shows the shared boulevard route and promotional disclosure', async ({ page }) => {
    await gotoMagazine(page);

    const route = page.locator('.magazine-route');
    await expect(route).toContainText('Două opriri, un singur bulevard');
    await expect(route.locator('a[href="/magazine/universul-cristalelor"]').first()).toBeVisible();
    await expect(route.locator('a[href="/magazine/stonemania"]').first()).toBeVisible();

    const disclosure = page.locator('.magazine-disclosure');
    await expect(disclosure).toContainText('Despre acest ghid');
    await expect(disclosure).toContainText('secțiuni promoționale');
    await expect(disclosure.locator('a[href="https://www.stonemania.ro/"]')).toHaveAttribute(
      'target',
      '_blank',
    );
    await expect(
      disclosure.locator('a[href="https://universulcristalelor.ro/"]'),
    ).toBeVisible();
  });
});

test.describe('Dedicated shop promotional pages', () => {
  for (const shop of SHOPS) {
    test(`${shop.name} page is branded, complete and links to ${shop.otherName}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await gotoMagazine(page, `/magazine/${shop.slug}`);

      await expect(page).toHaveTitle(new RegExp(`${shop.name}.*Crystalica`));
      await expect(page.locator('h1')).toHaveText(shop.name);

      // Promotional labels.
      await expect(page.locator('.shop-badge--promo')).toContainText('Prezentare promoțională');
      await expect(page.locator('.shop-badge--partner')).toContainText('Magazin partener');

      // Core shop facts.
      await expect(page.locator('.shop-hero')).toContainText(shop.address);
      await expect(page.locator('.shop-quickbar')).toContainText(shop.address);
      await expect(page.locator('.shop-quickbar')).toContainText(shop.phoneLabel);

      // Phone, website, map and email links.
      await expect(page.locator(`.shop-page a[href="${shop.phoneHref}"]`).first()).toBeVisible();
      const siteLinks = page.locator(`.shop-page a[href="${shop.website}"]`);
      expect(await siteLinks.count()).toBeGreaterThanOrEqual(2);
      for (let index = 0; index < (await siteLinks.count()); index += 1) {
        await expect(siteLinks.nth(index)).toHaveAttribute('target', '_blank');
        await expect(siteLinks.nth(index)).toHaveAttribute('rel', /noopener/);
      }
      await expect(page.locator(`.shop-page a[href*="${shop.mapsHost}"]`).first()).toBeVisible();
      await expect(page.locator('.shop-page a[href^="mailto:"]').first()).toBeVisible();

      // Editorial sections.
      await expect(page.locator('.shop-story')).toContainText('Povestea magazinului');
      await expect(page.locator('.shop-categories .shop-category')).toHaveCount(4);
      await expect(page.locator('.shop-highlights .shop-highlight')).toHaveCount(4);
      await expect(page.locator('#vizita')).toContainText('Program de vizită');

      // Sources + disclosure.
      const disclosure = page.locator('.shop-disclosure');
      await expect(disclosure).toContainText('Informații verificate înainte de vizită');
      await expect(disclosure).toContainText(shop.name);
      const sourceLinks = disclosure.locator('.shop-disclosure-sources a');
      expect(await sourceLinks.count()).toBeGreaterThanOrEqual(2);
      const hrefs = await sourceLinks.evaluateAll((links) =>
        links.map((link) => link.getAttribute('href') || ''),
      );
      expect(hrefs.some((href) => href.includes(shop.sourceHost))).toBe(true);

      // Cross-link to the other shop, both in the access card and the community panel.
      const otherLinks = page.locator(`.shop-page a[href="/magazine/${shop.otherSlug}"]`);
      expect(await otherLinks.count()).toBeGreaterThanOrEqual(2);
      await expect(page.locator('.shop-other')).toContainText(shop.otherName);

      // Gallery images are real assets served by the site.
      const imageSources = await page
        .locator('.shop-page img')
        .evaluateAll((images) =>
          Array.from(new Set(images.map((image) => image.getAttribute('src')).filter(Boolean))),
        );
      expect(imageSources.length).toBeGreaterThanOrEqual(4);
      for (const src of imageSources) {
        const response = await page.request.get(`${BASE_URL}${src}`);
        expect(response.status(), src!).toBe(200);
        expect(response.headers()['content-type']).toMatch(/^image\//);
      }
    });

    test(`${shop.name} cross-link navigates to the other shop page`, async ({ page }) => {
      await gotoMagazine(page, `/magazine/${shop.slug}`);

      await page.locator(`.shop-bottom-next[href="/magazine/${shop.otherSlug}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/magazine/${shop.otherSlug}/?$`));
      await expect(page.locator('h1')).toHaveText(shop.otherName);
    });
  }
});

test.describe('Mobile header collapse and menu', () => {
  for (const width of [320, 360, 390]) {
    test(`collapses cleanly without horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await gotoMagazine(page);

      await expect(page.locator('[data-nav-toggle]')).toBeVisible();
      await expect(page.locator('.header-nav')).toBeHidden();
      await expect(page.locator('.header-primary .logo')).toBeVisible();

      // The menu toggle stays visibly separated from the Clerk profile button.
      const profileBox = await page.locator('[data-profile-trigger]').boundingBox();
      const toggleBox = await page.locator('[data-nav-toggle]').boundingBox();
      expect(profileBox).not.toBeNull();
      expect(toggleBox).not.toBeNull();
      expect(toggleBox!.x - (profileBox!.x + profileBox!.width)).toBeGreaterThanOrEqual(4);

      // Secondary bar keeps only its full-width search trigger on phones.
      await expect(page.locator('[data-secondary-search-input]')).toBeVisible();
      await expect(page.locator('[data-secondary-auth]')).toBeHidden();

      await expectNoHorizontalOverflow(page);

      // Opening the menu also fits inside the viewport.
      await page.locator('[data-nav-toggle]').click();
      const panel = page.locator('[data-nav-panel]');
      await expect(panel).toBeVisible();
      const box = await panel.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      await expectNoHorizontalOverflow(page);
    });
  }

  test('menu opens with all sections and shortcuts, closes on Escape and backdrop', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await gotoMagazine(page);

    const toggle = page.locator('[data-nav-toggle]');
    const panel = page.locator('[data-nav-panel]');
    const backdrop = page.locator('[data-nav-backdrop]');

    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
    await expect(backdrop).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveAttribute('aria-label', 'Închide meniul');
    await expect(panel).toBeVisible();
    await expect(backdrop).toBeVisible();

    const mobileLinks = panel.locator('.mobile-nav-link');
    await expect(mobileLinks).toHaveCount(3);
    await expect(mobileLinks.locator('strong')).toHaveText(['Cristale', 'Jocuri', 'Magazine']);
    await expect(panel.locator('.mobile-nav-link[href="/magazine"]')).toHaveClass(/is-active/);
    await expect(panel.locator('.mobile-nav-action')).toHaveCount(2);
    await expect(panel.locator('[data-mobile-account]')).toContainText('Conectare');

    // Escape closes and returns focus to the toggle.
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(backdrop).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();

    // Backdrop click closes.
    await toggle.click();
    await expect(panel).toBeVisible();
    await backdrop.click({ position: { x: 8, y: 300 } });
    await expect(panel).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  test('mobile menu links navigate and the search shortcut opens the overlay', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await gotoMagazine(page, '/magazine/stonemania');

    // Search shortcut in the menu closes the menu and opens the search overlay.
    await page.locator('[data-nav-toggle]').click();
    const panel = page.locator('[data-nav-panel]');
    await expect(panel).toBeVisible();
    await panel.locator('[data-search-trigger]').click();
    await expect(panel).toBeHidden();
    await expect(page.locator('[data-search-overlay]')).toBeVisible();
    await page.locator('[data-search-overlay-close]').click();
    await expect(page.locator('[data-search-overlay]')).toBeHidden();

    // Navigating via a menu link works and leaves the menu closed.
    await page.locator('[data-nav-toggle]').click();
    await expect(panel).toBeVisible();
    await panel.locator('a[href="/magazine"]').click();
    await expect(page).toHaveURL(/\/magazine\/?$/);
    await expect(page.locator('h1')).toContainText('Magazine de cristale');
    await expect(page.locator('[data-nav-panel]')).toBeHidden();
    await expect(page.locator('[data-nav-toggle]')).toHaveAttribute('aria-expanded', 'false');

    // No horizontal overflow on the shop page at phone width either.
    await gotoMagazine(page, '/magazine/universul-cristalelor');
    await expectNoHorizontalOverflow(page);
    await expect(page.locator('[data-nav-toggle]')).toBeVisible();
    await expect(page.locator('[data-secondary-auth]')).toBeHidden();
  });
});
