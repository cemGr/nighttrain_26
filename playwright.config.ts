import { defineConfig } from '@playwright/test';

/**
 * Zwei Projekte, eine Suite:
 *   legacy – die alte Version (site/) als Referenz („so verhält es sich heute“)
 *   app    – die neue Version; muss dieselben Tests bestehen (Abnahmekriterium)
 * Screenshots werden projektübergreifend geteilt, damit die neue App gegen die alte Optik geprüft wird.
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
    { name: 'legacy', use: { baseURL: process.env.LEGACY_URL ?? 'http://localhost:8081' } },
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
