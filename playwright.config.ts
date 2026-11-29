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
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  timeout: 120 * 1000,
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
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
        command: 'npm run dev',
        url: 'http://localhost:4321',
        reuseExistingServer: !process.env.CI,
        timeout: 120 * 1000,
      },
});
