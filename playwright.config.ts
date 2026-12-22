import { defineConfig, devices } from '@playwright/test';

const url = `http://localhost:${process.env.PORT ?? 5310}`;

// Scenario tests (04, last section): one test per scenario, a screenshot per step.
// Run with PORT=5320 to test next to a server you're using.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: url,
  },
  projects: [
    {
      name: 'firefox',
      testIgnore: /chromium/,
      use: {
        ...devices['Desktop Firefox'],
        // Silent: the tests still play everything, but at zero volume, so you hear nothing.
        launchOptions: { firefoxUserPrefs: { 'media.volume_scale': '0.0' } },
      },
    },
    // Chromium can pause an offline render (Firefox can't), so the windowed export is checked there; only when
    // CHROMIUM_PATH names a Chromium: CHROMIUM_PATH=~/.cache/ms-playwright/chromium-1194/chrome-linux/chrome pnpm e2e e2e/chromium
    ...(process.env.CHROMIUM_PATH
      ? [{ name: 'chromium', testMatch: /chromium/, use: { ...devices['Desktop Chrome'], launchOptions: { executablePath: process.env.CHROMIUM_PATH, args: ['--autoplay-policy=no-user-gesture-required'] } } }]
      : []),
  ],
  webServer: {
    command: 'pnpm dev',
    url,
    reuseExistingServer: true,
  },
});
