import { defineConfig } from '@playwright/test';

// Home page, 28 Dec 2026: the two rows that phones open, the oval that opens the Interactive Library (29 Dec), and the free
// sample pack form (nothing is ever sent: every answer is made in the test). BASE_URL points it at a server that is running already.
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4176';
export default defineConfig({
  testDir: './tests/browser',
  testMatch: ['home-phone-rows.spec.ts', 'sample-pack-form.spec.ts', 'home-library-oval.spec.ts'],
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  timeout: 120_000,
  use: {
    // Every request from a test run carries this header: api/go/zalo.ts then redirects but never counts it as a click.
    extraHTTPHeaders: { 'x-je-automation': 'playwright' }, baseURL, browserName: 'chromium', headless: true, launchOptions: { args: ['--mute-audio'] } },
  webServer: { command: 'npm run dev -- --host 127.0.0.1 --port 4176 --strictPort', url: baseURL, reuseExistingServer: !process.env.CI, timeout: 60_000 },
});
