import { test, expect } from '@playwright/test';
import { gotoProfile, waitForClerkReady } from './helpers/clerk';

// Existing second account in the Clerk dev instance.
const OTHER_USER = 'danielcatalinpirvu';

test.describe('Profile - Unauthenticated', () => {
  test.describe.configure({ retries: 0 });

  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'chromium-unauth',
      'Requires unauthenticated project (chromium-unauth)',
    );
    await page.goto('http://localhost:4321', { waitUntil: 'domcontentloaded', timeout: 60000 });
  });

  /** Navigates to the other user's profile and waits for the page to settle without a session. */
  async function gotoOtherProfile(page: import('@playwright/test').Page) {
    await gotoProfile(page, OTHER_USER);
    await waitForClerkReady(page);
    await expect(page.locator('[data-portfolio-page]')).toBeVisible({ timeout: 15000 });
    // The profile script returns early when there is no user; give it a beat to finish.
    await page.waitForTimeout(500);
  }

  test('unauthenticated: follow button is hidden on another profile', async ({ page }) => {
    await gotoOtherProfile(page);

    await expect(page.locator('[data-follow-btn]')).toBeHidden();
  });

  test('unauthenticated: move/remove actions are hidden', async ({ page }, testInfo) => {
    await gotoOtherProfile(page);

    const actions = page.locator('.portfolio-item-actions-owner');
    const count = await actions.count();
    if (count === 0) {
      testInfo.skip('Profile has no crystals');
      return;
    }

    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(actions.nth(i)).toBeHidden();
    }
  });

  test('unauthenticated: Community/Settings tabs are hidden', async ({ page }) => {
    await gotoOtherProfile(page);

    await expect(page.locator('[data-nav-tab="community"]')).toBeHidden();
    await expect(page.locator('[data-nav-tab="settings"]')).toBeHidden();
    await expect(page.locator('[data-nav-tab="portfolio"]')).toBeVisible();
  });

  test('unauthenticated: header shows portfolio, wishlist, following and follower stats', async ({ page }) => {
    await gotoOtherProfile(page);

    await expect(page.locator('[data-portfolio-count]').first()).toBeVisible();
    await expect(page.locator('[data-wishlist-count]').first()).toBeVisible();
    await expect(page.locator('[data-following-count]').first()).toBeVisible();
    await expect(page.locator('[data-followers-count]').first()).toBeVisible();
  });
});
