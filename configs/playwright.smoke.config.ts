import { defineConfig } from '@playwright/test';
import baseConfig from './playwright.config';

export default defineConfig({
  ...baseConfig,
  grep: /@smoke/,
  reporter: baseConfig.reporter ?? 'html',
});
