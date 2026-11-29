import { test } from '@playwright/test';

test('debug: check console for clerk errors', async ({ page }) => {
  const errors: string[] = [];
  const logs: string[] = [];
  
  page.on('console', msg => {
    const text = msg.text();
    logs.push(text);
    if (msg.type() === 'error') errors.push(text);
  });
  
  page.on('pageerror', error => {
    errors.push(error.message);
  });
  
  console.log('Going to homepage...');
  await page.goto('http://localhost:4321', { waitUntil: 'domcontentloaded' });
  console.log('Page loaded');
  
  // Wait for scripts to load
  await page.waitForTimeout(15000);
  
  console.log('=== CONSOLE LOGS ===');
  logs.forEach(l => console.log(l));
  
  console.log('=== ERRORS ===');
  errors.forEach(e => console.log(e));
  
  // Check for Clerk window object
  const clerkInfo = await page.evaluate(() => {
    return {
      Clerk: typeof window.Clerk,
      crystalicaClerk: typeof window.__crystalicaClerk,
      crystalicaClerkStatus: window.__crystalicaClerkStatus,
      crystalicaClerkReady: typeof window.__crystalicaClerkReady,
      hasUser: window.__crystalicaClerk?.user ? 'yes' : 'no',
    };
  });
  console.log('Clerk info:', clerkInfo);
});