import { defineConfig, devices } from '@playwright/test';

import { env } from './src/env';

export default defineConfig({
  // Every test shares one small environment and its tenants, so run one at a time
  workers: 1,
  fullyParallel: false,
  forbidOnly: env.isCI,
  retries: env.isCI ? 1 : 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: env.isCI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: env.baseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    // Creates the tenants every other project uses, then removes them at the end
    {
      name: 'setup',
      testDir: './specs/setup',
      testMatch: '**/*.setup.ts',
      teardown: 'cleanup',
    },
    {
      name: 'cleanup',
      testDir: './specs/setup',
      testMatch: '**/*.teardown.ts',
    },
    {
      name: 'smoke',
      testDir: './specs/smoke',
      dependencies: ['setup'],
    },
  ],
});
