import { defineConfig } from '@playwright/test';

/**
 * Browser-Tests gegen das Produktions-Image (Apache + Basic Auth, Test-Inhalte aus app/tests/fixtures).
 * Entstanden als Charakterisierungstests gegen den Design-Export (Git-Tag v0-design-export):
 * Die Screenshot-Referenzen stammen von dort und sichern die unveränderte Optik.
 */
export default defineConfig({
  testDir: 'app/tests/e2e',
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}{ext}',
  timeout: 45_000,
  expect: {
    timeout: 8_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled', caret: 'hide' },
  },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    viewport: { width: 360, height: 800 },
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
    acceptDownloads: true,
    trace: 'retain-on-failure',
    launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] },
  },
  projects: [
    {
      name: 'app',
      use: {
        baseURL: process.env.APP_URL ?? 'http://localhost:8080',
        httpCredentials: {
          username: process.env.E2E_USER ?? 'e2e',
          password: process.env.E2E_PASSWORD ?? 'e2e-passwort',
        },
      },
    },
  ],
});
