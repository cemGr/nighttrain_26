import { expect, test } from '@playwright/test';
import { openApp, openTicket, position, seedState, slider, ticket } from './helpers';

test.beforeEach(async ({ page }) => {
  await seedState(page, { visited: true });
  await openApp(page, '?test=3');
});

test('Abspielen und Pausieren', async ({ page }) => {
  const sheet = await openTicket(page, 3);
  await sheet.getByRole('button', { name: 'Abspielen' }).click();
  await expect(sheet.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect.poll(() => position(sheet), { timeout: 6_000 }).toBeGreaterThanOrEqual(1);

  await sheet.getByRole('button', { name: 'Pause' }).click();
  await expect(sheet.getByRole('button', { name: 'Abspielen' })).toBeVisible();
  const paused = await position(sheet);
  await page.waitForTimeout(1_500);
  expect(await position(sheet)).toBe(paused);
});

test('15 Sekunden vor und zurück', async ({ page }) => {
  const sheet = await openTicket(page, 3);
  await sheet.getByRole('button', { name: '15 Sekunden vor' }).click();
  await sheet.getByRole('button', { name: '15 Sekunden vor' }).click();
  await expect.poll(() => position(sheet)).toBe(30);
  await expect(sheet.getByText('0:30', { exact: true })).toBeVisible();
  await expect(sheet.getByText('−0:30', { exact: true })).toBeVisible();

  await sheet.getByRole('button', { name: '15 Sekunden zurück' }).click();
  await expect.poll(() => position(sheet)).toBe(15);
});

test('der Regler lässt sich mit der Tastatur bedienen', async ({ page }) => {
  const sheet = await openTicket(page, 3);
  await slider(sheet).focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => position(sheet)).toBe(5);
  await page.keyboard.press('End');
  await expect.poll(() => position(sheet)).toBe(60);
  await page.keyboard.press('Home');
  await expect.poll(() => position(sheet)).toBe(0);
});

test('die Hörposition bleibt nach dem Neuladen erhalten', async ({ page }) => {
  const sheet = await openTicket(page, 3);
  await sheet.getByRole('button', { name: '15 Sekunden vor' }).click();
  await expect.poll(() => position(sheet)).toBe(15);

  await page.reload();
  const again = await openTicket(page, 3);
  await expect.poll(() => position(again)).toBe(15);
});

test('der Schlaf-Timer lässt sich wählen', async ({ page }) => {
  const sheet = await openTicket(page, 3);
  const timer = sheet.getByRole('radiogroup', { name: 'Schlaf-Timer' });
  await expect(timer.getByRole('radio', { name: 'Aus' })).toHaveAttribute('aria-checked', 'true');

  await timer.getByRole('radio', { name: '15 min' }).click();
  await expect(timer.getByRole('radio', { name: '15 min' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(sheet.getByText('Schlaf-Timer: noch 15:00')).toBeVisible();

  await timer.getByRole('radio', { name: 'Ende' }).click();
  await expect(sheet.getByText('Stoppt sanft am Ende der Geschichte')).toBeVisible();
});

test('Herunterladen speichert die Datei mit sprechendem Namen', async ({ page }) => {
  const sheet = await openTicket(page, 3);
  const download = page.waitForEvent('download');
  await sheet.getByRole('button', { name: /Herunterladen/ }).click();
  expect((await download).suggestedFilename()).toBe(
    'Tuerchen-03_Die-Blumen-der-kleinen-Ida_Der-Schlossgarten.mp3',
  );
  await expect(page.getByRole('status')).toHaveText(
    '„Die Blumen der kleinen Ida“ wird heruntergeladen.',
  );
});

test('der Mini-Player erscheint nach dem Schließen und öffnet die Fahrkarte wieder', async ({
  page,
}) => {
  const sheet = await openTicket(page, 3);
  await sheet.getByRole('button', { name: 'Abspielen' }).click();
  await sheet.getByRole('button', { name: 'Fahrkarte schließen' }).click();

  const mini = page.getByRole('button', { name: 'Fahrkarte Nr. 03 öffnen' });
  await expect(mini).toBeInViewport();
  await expect(mini.getByText('Nr. 03 · Die Blumen der kleinen Ida')).toBeVisible();

  await mini.getByRole('button', { name: 'Pause' }).click();
  await expect(mini.getByRole('button', { name: 'Abspielen' })).toBeVisible();

  await mini.click({ position: { x: 60, y: 20 } });
  await expect(ticket(page, 3)).toBeInViewport();
});
