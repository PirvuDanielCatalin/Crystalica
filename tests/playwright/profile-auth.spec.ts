import { test, expect } from '@playwright/test';
import { BASE_URL, gotoProfile, getCurrentUsername, isProfilePageLoaded } from './helpers/clerk';

// Existing second account in the Clerk dev instance. Used for "other profile" flows.
const OTHER_USER = 'danielcatalinpirvu';

test.describe('Profile Authentication & Actions', () => {
  test.describe.configure({ retries: 0 });

  let currentUsername = '';

  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'chromium-auth',
      'Requires authenticated project (chromium-auth)',
    );

    // Load the homepage once to hydrate Clerk from the saved storage state.
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    currentUsername = await getCurrentUsername(page);

    test.skip(
      !currentUsername,
      'No authenticated Clerk user (auth setup skipped in CI/headless)',
    );
  });

  /** Navigates to the logged-in user's profile and waits for owner mode. */
  async function gotoOwnProfile(page: import('@playwright/test').Page) {
    await gotoProfile(page, currentUsername);
    await expect(page.locator('[data-portfolio-page]')).toBeVisible({ timeout: 30000 });
    // Community/Settings tabs are only revealed by activateOwnerMode().
    await expect(page.locator('[data-nav-tab="community"]')).toBeVisible({ timeout: 30000 });
  }

  /** Navigates to the other user's profile and waits until Clerk wires the follow button. */
  async function gotoOtherProfile(page: import('@playwright/test').Page) {
    await gotoProfile(page, OTHER_USER);
    await expect(page.locator('[data-follow-btn]')).toBeVisible({ timeout: 30000 });
  }

  test('other profile: follow button is actually VISIBLE', async ({ page }) => {
    test.skip(currentUsername.toLowerCase() === OTHER_USER, 'Logged in as the viewed user');

    await gotoOtherProfile(page);

    expect(await isProfilePageLoaded(page)).toBe(true);
    await expect(page.locator('[data-follow-btn]')).toBeVisible();
  });

  test('own profile: follow button is actually HIDDEN', async ({ page }) => {
    await gotoOwnProfile(page);

    await expect(page.locator('[data-follow-btn]')).toBeHidden();
  });

  test('own profile: Community and Settings tabs are visible', async ({ page }) => {
    await gotoOwnProfile(page);

    await expect(page.locator('[data-nav-tab="community"]')).toBeVisible();
    await expect(page.locator('[data-nav-tab="settings"]')).toBeVisible();
  });

  test('other profile: only Portfolio tab is visible', async ({ page }) => {
    await gotoOtherProfile(page);

    await expect(page.locator('[data-nav-tab="portfolio"]')).toBeVisible();
    await expect(page.locator('[data-nav-tab="community"]')).toBeHidden();
    await expect(page.locator('[data-nav-tab="settings"]')).toBeHidden();
  });

  test('other profile: move/remove actions are NOT visible', async ({ page }, testInfo) => {
    await gotoOtherProfile(page);

    const actions = page.locator('.portfolio-item-actions-owner');
    const count = await actions.count();
    if (count === 0) {
      testInfo.skip('Other profile has no crystals');
      return;
    }

    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(actions.nth(i)).toBeHidden();
    }
  });

  test('other profile: hovering a crystal does not reveal move/remove', async ({ page }, testInfo) => {
    await gotoOtherProfile(page);

    const firstCard = page.locator('.portfolio-item').first();
    if ((await firstCard.count()) === 0) {
      testInfo.skip('Other profile has no crystals');
      return;
    }

    await firstCard.hover();
    await expect(page.locator('.portfolio-item-actions-owner').first()).toBeHidden();
  });

  test('own profile: Portfolio tab is active and visible', async ({ page }) => {
    await gotoOwnProfile(page);

    await expect(page.locator('[data-nav-tab="portfolio"]')).toHaveClass(/portfolio-nav-active/);
    await expect(page.locator('[data-tab="portfolio"]')).toBeVisible();
  });

  test('own profile: move/remove actions ARE visible', async ({ page }, testInfo) => {
    await gotoOwnProfile(page);

    const actions = page.locator('.portfolio-item-actions-owner');
    const count = await actions.count();
    if (count === 0) {
      testInfo.skip('Own profile has no crystals');
      return;
    }

    await expect(actions.first()).toBeVisible();
  });

  test('other profile: follow toggle works', async ({ page }) => {
    test.skip(currentUsername.toLowerCase() === OTHER_USER, 'Logged in as the viewed user');

    await gotoOtherProfile(page);

    const followBtn = page.locator('[data-follow-btn]');
    const isInitiallyFollowing = (await followBtn.getAttribute('class'))?.includes('is-following');

    if (!isInitiallyFollowing) {
      await followBtn.click();
      await expect(followBtn).toHaveClass(/is-following/);
      await expect(followBtn.locator('.follow-btn-text')).toHaveText('Deja urmăresc');
    } else {
      await expect(followBtn).toHaveClass(/is-following/);
      await expect(followBtn.locator('.follow-btn-text')).toHaveText('Deja urmăresc');
    }

    // Let the metadata update settle before the test ends.
    await page.waitForTimeout(1500);
  });

  test('other profile: following hover shows "Nu mai urmări"', async ({ page }) => {
    test.skip(currentUsername.toLowerCase() === OTHER_USER, 'Logged in as the viewed user');

    await gotoOtherProfile(page);

    const followBtn = page.locator('[data-follow-btn]');
    if (!(await followBtn.getAttribute('class'))?.includes('is-following')) {
      await followBtn.click();
      await expect(followBtn).toHaveClass(/is-following/);
    }

    await followBtn.hover();
    await expect(followBtn.locator('.follow-btn-text')).toHaveText('Nu mai urmări');
    await expect(followBtn).toHaveCSS('border-color', 'rgb(0, 0, 0)');

    await page.waitForTimeout(1500);
  });
});
