import { defineConfig, devices } from '@playwright/test';

// Scenario tests (04, last section): one test per scenario, a screenshot per step.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5310',
  },
  projects: [{ name: 'firefox', use: { ...devices['Desktop Firefox'] } }],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5310',
    reuseExistingServer: true,
  },
});
