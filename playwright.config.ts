import { defineConfig, devices } from '@playwright/test';
import config from './src/main/config/config';

export default defineConfig({
  testDir: './src/test/specs',
  timeout: config.timeouts.defaultTimeout,
  expect: {
    timeout: config.timeouts.shortTimeout,
  },
  reporter: [['html', { open: 'never' }]],
  use: {
    baseURL: config.urls.baseUrl,
    headless: process.env.HEADED !== 'true',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    viewport: config.viewports.desktop,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});