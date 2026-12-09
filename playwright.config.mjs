import { defineConfig, devices } from '@playwright/test';

const engines = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
};

// The baseline spec records tracked JSON files named after the project, so it
// runs in the JavaScript-on projects only. A normal run compares the result
// with the tracked file and fails on a difference. A run with
// ALLOY_WRITE_BASELINE=1 writes the file.
const writesFixtures = ['**/baseline.spec.mjs'];

export default defineConfig({
  testDir: 'test/e2e',
  fullyParallel: true,
  reporter: 'list',
  projects: [
    ...Object.entries(engines).map(([name, device]) => ({ name, use: { ...device } })),
    ...Object.entries(engines).map(([name, device]) => ({
      name: `${name}-nojs`,
      use: { ...device, javaScriptEnabled: false },
      testIgnore: writesFixtures,
    })),
  ],
});
