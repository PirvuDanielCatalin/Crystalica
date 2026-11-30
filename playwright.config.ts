import { defineConfig, devices } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORAGE_STATE = path.join(__dirname, 'tests/playwright/.auth/user.json');

// Detect if dev server is already running externally (e.g., via HEADED=1 manual start)
const reuseServer = process.env.REUSE_SERVER === 'true' || !process.env.CI;

export default defineConfig({
  testDir: './tests/playwright',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 180 * 1000,
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    navigationTimeout: 180 * 1000,
    actionTimeout: 60 * 1000,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      timeout: 180 * 1000, // 3 minutes for Clerk auth
      use: {
        storageState: { cookies: [], origins: [] },
      },
    },
    {
      name: 'chromium-auth',
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'chromium-unauth',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: reuseServer
    ? undefined // Don't start webServer if reusing external server
    : {
        // In CI the site is already built, so serve the production output;
        // locally without REUSE_SERVER use the dev server.
        command: process.env.CI ? 'npm run preview -- --port 4321' : 'npm run dev',
        // Astro auto-backgrounds when it detects an agent environment; these
        // flags force a foreground server so Playwright can manage its lifetime.
        env: {
          ...(process.env as Record<string, string>),
          ASTRO_DEV_BACKGROUND: '1',
          ASTRO_PREVIEW_BACKGROUND: '1',
        },
        url: 'http://localhost:4321',
        reuseExistingServer: !process.env.CI,
        timeout: 120 * 1000,
      },
});
