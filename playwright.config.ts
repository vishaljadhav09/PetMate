import { defineConfig } from '@playwright/test';

/**
 * Browser tests against a web build with a fake backend. Build it first with
 * `npm run test:e2e:build`; no server is needed because the tests serve the files themselves.
 */
export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [['list']],
  use: {
    channel: 'chrome',
    // A missing button should fail quickly instead of using up the whole test.
    actionTimeout: 8_000,
    baseURL: 'https://kinly.test',
    viewport: { width: 390, height: 844 },
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    geolocation: { latitude: 18.52, longitude: 73.85 },
    permissions: ['geolocation'],
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'functional', testMatch: /.*\.spec\.ts/, testIgnore: /a11y/ },
    { name: 'accessibility', testMatch: /a11y.*\.spec\.ts/ },
  ],
});
