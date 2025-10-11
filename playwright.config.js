// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const config = require('./config/config');

module.exports = defineConfig({
  testDir: './tests/specs',
  timeout: config.timeouts.defaultTimeout,
  expect: {
    timeout: config.timeouts.shortTimeout
  },
  reporter: 'html',
  use: {
    baseURL: config.urls.baseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    viewport: config.viewports.desktop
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