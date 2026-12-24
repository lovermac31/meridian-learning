import { defineConfig } from '@playwright/test';
// Offline: every request that is not this preview server is fulfilled by the spec or aborted. Run `npm run build` first.
export default defineConfig({
  testDir: './tests/browser', testMatch: 'digital-delivery.spec.ts', workers: 2, reporter: 'list', timeout: 45_000,
  use: { extraHTTPHeaders: { 'x-je-automation': 'playwright' }, baseURL: 'http://127.0.0.1:4179', browserName: 'chromium', headless: true, launchOptions: { args: ['--mute-audio'] } },
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 4179 --strictPort', url: 'http://127.0.0.1:4179', reuseExistingServer: false, timeout: 60_000 },
});
