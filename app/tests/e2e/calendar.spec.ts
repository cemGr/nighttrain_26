import { expect, test } from '@playwright/test';
import { STATE_KEY, days, openApp, openTicket, seedState, ticket, windowButton } from './helpers';

test.describe('Begrüßung', () => {
  test('erster Besuch zeigt die Widmung, Einsteigen führt zum Zug', async ({ page }) => {
    await openApp(page, '?test=3');
    await expect(page.getByText('Ein Adventskalender')).toBeVisible();
    await expect(page.getByText('Für Mara')).toBeVisible();
    await expect(page.getByText('Für jede Nacht im Advent eine Geschichte.')).toBeVisible();

    await page.getByRole('button', { name: 'Einsteigen' }).click();
    await expect(page.getByText('Für Mara')).toBeHidden({ timeout: 3_000 });
    await expect(page.getByText('0 von 24 Fenstern geöffnet')).toBeVisible();
  });

  test('späterer Besuch überspringt die Begrüßung', async ({ page }) => {
    await seedState(page, { visited: true });
    await openApp(page, '?test=3');
    await expect(page.getByText('Für Mara')).toBeHidden();
  });

  test('?reset=1 löscht den gespeicherten Zustand und entfernt den Parameter', async ({ page }) => {
    await seedState(page, { visited: true, opened: days(1, 2) });
    await openApp(page, '?test=3&reset=1');
    await expect(page.getByText('Für Mara')).toBeVisible();
    await expect(page).toHaveURL(/\?test=3$/);
  });
});

test.describe('Datum', () => {
  test('vor dem Start zeigt der Countdown die verbleibenden Tage', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-11-28T18:00:00+01:00'));
    await seedState(page, { visited: true }, STATE_KEY);
    await openApp(page);
    const countdown = page.getByText('Tage bis zur Abfahrt').locator('..');
    await expect(countdown).toContainText(/Noch\s*3\s*Tage bis zur Abfahrt/);
    await expect(page.getByText('Noch kein Fenster geöffnet')).toBeVisible();
    await expect(windowButton(page, 1)).toHaveAccessibleName(
      'Fenster 1, gesperrt, öffnet am 1. Dezember',
    );
  });

  test('ohne Testmodus gilt das Datum in Europe/Berlin', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-05T20:30:00+01:00'));
    await seedState(page, { visited: true }, STATE_KEY);
    await openApp(page);
    await expect(windowButton(page, 5)).toHaveAccessibleName('Fenster 5, heute verfügbar');
    await expect(windowButton(page, 6)).toHaveAccessibleName(
      'Fenster 6, gesperrt, öffnet am 6. Dezember',
    );
    await expect(page.getByText('Guten Abend, Mara')).toBeVisible();
    await expect(page.getByText(/^Testmodus/)).toHaveCount(0);
  });

  test('nach dem 24. bleibt der Kalender auf Tag 24', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-10T10:00:00+01:00'));
    await seedState(page, { visited: true }, STATE_KEY);
    await openApp(page);
    await expect(windowButton(page, 24)).toHaveAccessibleName('Fenster 24, heute verfügbar');
  });

  test('der Testmodus simuliert einen Tag und zeigt ein Badge', async ({ page }) => {
    await seedState(page, { visited: true });
    await openApp(page, '?test=3');
    await expect(page.getByText('Testmodus · 3. Dezember')).toBeVisible();
    await expect(windowButton(page, 1)).toHaveAccessibleName(
      'Fenster 1, verfügbar, noch nicht geöffnet',
    );
    await expect(windowButton(page, 3)).toHaveAccessibleName('Fenster 3, heute verfügbar');
    await expect(windowButton(page, 4)).toHaveAccessibleName(
      'Fenster 4, gesperrt, öffnet am 4. Dezember',
    );
  });
});

test.describe('Fenster', () => {
  test.beforeEach(async ({ page }) => {
    await seedState(page, { visited: true });
  });

  test('ein gesperrtes Fenster bleibt zu und erklärt warum', async ({ page }) => {
    await openApp(page, '?test=3');
    await windowButton(page, 5).click();
    await expect(page.getByRole('status')).toHaveText('Dieses Fenster öffnet sich am 5. Dezember.');
    await expect(ticket(page, 5)).not.toBeInViewport();
  });

  test('das heutige Fenster öffnet sich und zeigt die Fahrkarte', async ({ page }) => {
    await openApp(page, '?test=3');
    const sheet = await openTicket(page, 3);
    await expect(sheet.getByText('Fahrkarte Nr. 03 · 3. Dezember')).toBeVisible();
    await expect(sheet.getByText('Die Blumen der kleinen Ida')).toBeVisible();
    await expect(sheet.getByText('Der Schlossgarten')).toBeVisible();
    await expect(sheet.getByText('1:00 Min.')).toBeVisible();

    await sheet.getByRole('button', { name: 'Fahrkarte schließen' }).click();
    await expect(sheet).not.toBeInViewport();
    await expect(windowButton(page, 3)).toHaveAccessibleName('Fenster 3, geöffnet');
    await expect(page.getByText('1 von 24 Fenstern geöffnet')).toBeVisible();
  });

  test('Escape schließt die Fahrkarte', async ({ page }) => {
    await openApp(page, '?test=3');
    const sheet = await openTicket(page, 3);
    await page.keyboard.press('Escape');
    await expect(sheet).not.toBeInViewport();
  });

  test('geöffnete Fenster bleiben nach dem Neuladen offen', async ({ page }) => {
    await openApp(page, '?test=3');
    await openTicket(page, 1);
    await page.reload();
    await expect(windowButton(page, 1)).toHaveAccessibleName('Fenster 1, geöffnet');
  });

  test('ein Fenster ohne Aufnahme wartet noch auf seine Geschichte', async ({ page }) => {
    await openApp(page, '?test=3');
    const sheet = await openTicket(page, 2);
    await expect(sheet.getByText('Dieses Fenster wartet noch auf seine Geschichte')).toBeVisible();
    await expect(sheet.getByRole('button', { name: 'Abspielen' })).toBeDisabled();
    await expect(sheet.getByRole('button', { name: /Herunterladen/ })).toBeDisabled();
  });

  test('die Waggon-Punkte springen zum jeweiligen Waggon', async ({ page }) => {
    await openApp(page, '?test=3');
    // Erst die Einfahrt zum heutigen Waggon abwarten, sonst überholt sie den Klick
    await expect(page.getByRole('button', { name: 'Waggon 1' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await page.waitForTimeout(2_200);
    await page.getByRole('button', { name: 'Waggon 3' }).click();
    await expect(page.getByRole('button', { name: 'Waggon 3' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });
});

test.describe('Finale', () => {
  test('Fenster 24 entzündet alle Lichter und zeigt den Abschiedstext', async ({ page }) => {
    await seedState(page, { visited: true, opened: days(1, 23), finished: days(1, 23) });
    await openApp(page, '?test=24');
    await windowButton(page, 24).click();
    const listen = page.getByRole('button', { name: 'Geschichte 24 hören' });
    await expect(listen).toBeInViewport({ timeout: 12_000 });
    await expect(page.getByText(/Vierundzwanzig Lichter brennen/)).toBeVisible();

    await listen.click();
    await expect(ticket(page, 24)).toBeInViewport();
  });
});

test.describe('Themes', () => {
  test('?theme= wechselt die Farbwelt', async ({ page }) => {
    await seedState(page, { visited: true });
    await openApp(page, '?test=3&theme=mint');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(18, 35, 33)');
  });

  test('das Weihnachts-Theme zählt Lichter statt Fenster', async ({ page }) => {
    await seedState(page, { visited: true, opened: days(1, 2) });
    await openApp(page, '?test=3&theme=weihnacht');
    await expect(page.getByText('2 von 24 Lichtern entzündet')).toBeVisible();
  });
});

test.describe('Robustheit', () => {
  test('keine Fehler in der Konsole beim Öffnen und Abspielen', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await seedState(page, { visited: true });
    await openApp(page, '?test=3');
    const sheet = await openTicket(page, 3);
    await sheet.getByRole('button', { name: 'Abspielen' }).click();
    await expect(sheet.getByRole('button', { name: 'Pause' })).toBeVisible();
    expect(errors).toEqual([]);
  });
});
