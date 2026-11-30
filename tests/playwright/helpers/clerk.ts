import type { Page } from '@playwright/test';

export const BASE_URL = 'http://localhost:4321';

declare global {
  interface Window {
    __crystalicaClerk?: any;
    __crystalicaClerkStatus?: string;
    Clerk?: any;
  }
}

/**
 * Waits until the client-side Clerk instance finished loading.
 * Works for both authenticated and unauthenticated sessions.
 */
export async function waitForClerkReady(page: Page, timeout = 60000): Promise<void> {
  await page.waitForFunction(
    () => window.__crystalicaClerkStatus === 'ready',
    undefined,
    { timeout },
  );
}

/**
 * Returns the authenticated user's username, or '' when no session exists.
 * Waits (bounded) for Clerk to hydrate the user from the storage state.
 */
export async function getCurrentUsername(page: Page, timeout = 15000): Promise<string> {
  await waitForClerkReady(page, 60000);

  try {
    await page.waitForFunction(
      () => {
        const clerk = window.__crystalicaClerk || window.Clerk;
        return !!clerk?.user?.username;
      },
      undefined,
      { timeout },
    );
  } catch {
    return '';
  }

  return page.evaluate(() => {
    const clerk = window.__crystalicaClerk || window.Clerk;
    return String(clerk?.user?.username || '');
  });
}

/** Navigates to a public profile page and waits for its document. */
export async function gotoProfile(page: Page, username: string): Promise<void> {
  await page.goto(`${BASE_URL}/@${username}`, {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
}

/** True when the profile page rendered (not the not-found / error page). */
export async function isProfilePageLoaded(page: Page): Promise<boolean> {
  const errorCount = await page
    .locator('h1:has-text("Profil negăsit"), h1:has-text("Internal Server Error")')
    .count();
  if (errorCount > 0) return false;
  return (await page.locator('[data-portfolio-page]').count()) > 0;
}
