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
      use: {
        ...devices['Desktop Firefox'],
        // Silent: the tests still play everything, but at zero volume, so you hear nothing.
        launchOptions: { firefoxUserPrefs: { 'media.volume_scale': '0.0' } },
      },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url,
    reuseExistingServer: true,
  },
});
