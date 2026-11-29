import { test as setup } from '@playwright/test';

const BASE_URL = 'http://localhost:4321';
const STORAGE_STATE = 'tests/playwright/.auth/user.json';
const TEST_EMAIL = 'danut_pirvu2008@yahoo.com';
const TEST_PASSWORD = 'SmecherSmecher!132';

/**
 * Auth setup for Clerk authentication.
 * Runs in headed mode locally to authenticate with real credentials.
 * In CI/headless, marks test as skipped with clear reason.
 */
setup('authenticate as @test', async ({ page }, testInfo) => {
  // In CI/headless, skip with clear annotation (Clerk blocks headless)
  const isCI = !!process.env.CI;
  const isHeadless = !process.env.HEADED;
  
  if (isCI || isHeadless) {
    console.log('⚠️  Skipping Clerk auth in CI/headless (Clerk blocks headless browsers)');
    testInfo.annotations.push({ type: 'issue', description: 'Clerk auth requires headed mode - run locally with HEADED=1' });
    await testInfo.skip('Clerk authentication requires headed browser (blocked in headless/CI)');
    return;
  }

  console.log('🔐 Starting Clerk authentication in headed mode...');
  
  // Go to homepage and wait for Clerk SDK to fully initialize
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  
  // Wait for Clerk to be ready - check for the Clerk object or user
  await page.waitForFunction(
    () => window.Clerk !== undefined || window.__crystalicaClerk !== undefined,
    { timeout: 60000 }
  ).catch(() => console.log('Clerk object not exposed, continuing...'));
  
  await page.waitForTimeout(3000); // Extra time for SDK hydration
  
  // Click profile button to trigger sign-in modal
  await page.click('[data-profile-trigger]');
  console.log('Clicked profile trigger, waiting for Clerk modal...');
  
  // Clerk modal often loads in an iframe or as a portal - wait for it
  await page.waitForTimeout(5000);
  
  // Try multiple strategies to find the sign-in form
  const formSelectors = [
    '.cl-form',
    '[data-cl-form]',
    '.cl-signIn',
    '.cl-signUp',
    '[data-testid="sign-in-form"]',
    'form[action*="sign-in"]'
  ];
  
  let formFound = false;
  let formElement = null;
  
  for (const selector of formSelectors) {
    try {
      formElement = page.locator(selector).first();
      await formElement.waitFor({ state: 'visible', timeout: 20000 });
      formFound = true;
      console.log(`✅ Found Clerk form with selector: ${selector}`);
      break;
    } catch {
      // Try next selector
    }
  }
  
  // If still not found, try looking inside iframes (Clerk sometimes uses iframes)
  if (!formFound) {
    console.log('🔍 Checking iframes for Clerk form...');
    const frames = page.frames();
    for (const frame of frames) {
      if (frame.url().includes('clerk') || frame.url().includes('accounts')) {
        for (const selector of formSelectors) {
          try {
            formElement = frame.locator(selector).first();
            await formElement.waitFor({ state: 'visible', timeout: 10000 });
            formFound = true;
            console.log(`✅ Found Clerk form in iframe with: ${selector}`);
            break;
          } catch {}
        }
        if (formFound) break;
      }
    }
  }
  
  if (!formFound) {
    // Take debug screenshot
    await page.screenshot({ path: 'test-results/clerk-debug.png', fullPage: true });
    console.log('📸 Debug screenshot saved to test-results/clerk-debug.png');
    throw new Error('Clerk sign-in form not found. Check test-results/clerk-debug.png');
  }
  
  // Fill email
  console.log('📧 Filling email...');
  const emailInput = formElement.locator('input[name="identifier"], input[type="email"], input[autocomplete="email"]').first();
  await emailInput.waitFor({ state: 'visible', timeout: 15000 });
  await emailInput.fill(TEST_EMAIL);
  await emailInput.press('Enter');
  
  // Wait for password step
  console.log('🔑 Waiting for password step...');
  await page.waitForTimeout(4000);
  
  // Fill password
  const passwordInput = formElement.locator('input[name="password"], input[type="password"]').first();
  await passwordInput.waitFor({ state: 'visible', timeout: 20000 });
  await passwordInput.fill(TEST_PASSWORD);
  await passwordInput.press('Enter');
  
  console.log('⏳ Waiting for authentication to complete...');
  
  // Wait for successful auth - check multiple indicators
  await page.waitForFunction(
    () => {
      const clerk = window.Clerk || window.__crystalicaClerk;
      return clerk?.user !== null && clerk?.user !== undefined;
    },
    { timeout: 90000 }
  );
  
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
  
  // Verify login
  const user = await page.evaluate(() => {
    const clerk = window.Clerk || window.__crystalicaClerk;
    return clerk?.user ? {
      id: clerk.user.id,
      username: clerk.user.username,
      email: clerk.user.primaryEmailAddress?.emailAddress
    } : null;
  });
  
  console.log('✅ Authenticated user:', user);
  
  if (!user) {
    throw new Error('Authentication failed - no user found after sign-in');
  }
  
  // Save storage state for authenticated tests
  await page.context().storageState({ path: STORAGE_STATE });
  console.log('💾 Storage state saved to', STORAGE_STATE);
});