import { expect, test, type Page } from '@playwright/test';
import { days, openApp, seedState, windowButton } from './helpers';

/** Feste Uhrzeit, reduzierte Bewegung → deterministische Bilder (kein Schnee, kein Funkeln). */
test.use({ reducedMotion: 'reduce' });

async function settle(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1_800);
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-07T09:00:00+01:00'));
});

test('Begrüßung', async ({ page }) => {
  await openApp(page, '?test=7');
  await settle(page);
  await expect(page).toHaveScreenshot('begruessung.png');
});

test('Zug am 7. Dezember', async ({ page }) => {
  await seedState(page, { visited: true, opened: days(1, 6), finished: days(1, 3) });
  await openApp(page, '?test=7');
  await page.waitForTimeout(5_500); // Gruß ausblenden lassen
  await settle(page);
  await expect(page).toHaveScreenshot('zug-tag-7.png');
});

test('Fahrkarte', async ({ page }) => {
  await seedState(page, { visited: true, opened: days(1, 3), positions: { 3: 15 } });
  await openApp(page, '?test=3');
  await windowButton(page, 3).click();
  await settle(page);
  await expect(page).toHaveScreenshot('fahrkarte.png');
});

test('Countdown', async ({ page }) => {
  await seedState(page, { visited: true });
  await openApp(page, '?test=0');
  await page.waitForTimeout(5_500);
  await settle(page);
  await expect(page).toHaveScreenshot('countdown.png');
});

test('Finale', async ({ page }) => {
  await seedState(page, { visited: true, opened: days(1, 23), finished: days(1, 23) });
  await openApp(page, '?test=24&theme=weihnacht');
  await windowButton(page, 24).click();
  await expect(page.getByRole('button', { name: 'Geschichte 24 hören' })).toBeInViewport({
    timeout: 12_000,
  });
  await settle(page);
  await expect(page).toHaveScreenshot('finale.png');
});
