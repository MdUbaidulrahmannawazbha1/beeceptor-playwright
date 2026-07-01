import { defineConfig, devices } from '@playwright/test';

import { runtimeConfig } from './utils/config.js';

export default defineConfig({
  testDir: './tests',
  timeout: runtimeConfig.timeoutMs,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['list'],
    [
      'html',
      {
        open: 'never',
      },
    ],
  ],
  use: {
    baseURL: runtimeConfig.appBaseUrl,
    actionTimeout: runtimeConfig.actionTimeoutMs,
    navigationTimeout: runtimeConfig.navigationTimeoutMs,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        headless: process.env.HEADED !== 'true',
      },
    },
  ],
  outputDir: 'test-results',
});
