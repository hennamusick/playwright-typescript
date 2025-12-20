import { defineConfig } from '@playwright/test';
import baseConfig from './playwright.config';

export default defineConfig({
  ...baseConfig,
  grep: /@regression/,
  reporter: baseConfig.reporter ?? 'html',
});
