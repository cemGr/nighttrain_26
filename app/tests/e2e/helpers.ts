import { expect, type Locator, type Page } from '@playwright/test';

/** Speicher-Schlüssel – müssen in alter und neuer Version identisch sein (Fortschritt bleibt erhalten). */
export const STATE_KEY = 'nachtzug-state-v1';
export const TEST_STATE_KEY = 'nachtzug-test-v1';

export type StoredState = {
  opened?: Record<number, boolean>;
  finished?: Record<number, boolean>;
  positions?: Record<number, number>;
  visited?: boolean;
  finaleSeen?: boolean;
};

export const days = (from: number, to: number): Record<number, boolean> =>
  Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [from + i, true]));

/** Legt einen gespeicherten Zustand an, bevor die Seite lädt (nur beim ersten Laden des Tests). */
export async function seedState(
  page: Page,
  state: StoredState,
  key = TEST_STATE_KEY,
): Promise<void> {
  await page.addInitScript(
    ([k, v]) => {
      if (sessionStorage.getItem('__seeded')) return;
      sessionStorage.setItem('__seeded', '1');
      localStorage.setItem(k, v);
    },
    [key, JSON.stringify(state)] as const,
  );
}

export const windowButton = (page: Page, day: number): Locator =>
  page.getByRole('button', { name: new RegExp(`^Fenster ${day},`) });

export const ticket = (page: Page, day: number): Locator =>
  page.getByRole('dialog', { name: `Fahrkarte Nr. ${String(day).padStart(2, '0')}` });

/** Öffnet die App und wartet, bis der Zug mit seinen 24 Fenstern steht. */
export async function openApp(page: Page, query = ''): Promise<void> {
  await page.goto('/' + query);
  await expect(windowButton(page, 24)).toBeAttached();
}

/** Tippt ein Fenster an und wartet, bis die Fahrkarte (das Sheet) im Bild ist. */
export async function openTicket(page: Page, day: number): Promise<Locator> {
  await windowButton(page, day).click();
  const sheet = ticket(page, day);
  await expect(sheet).toBeInViewport({ timeout: 6_000 });
  return sheet;
}

export const slider = (sheet: Locator): Locator =>
  sheet.getByRole('slider', { name: 'Hörposition' });

export async function position(sheet: Locator): Promise<number> {
  return Number(await slider(sheet).getAttribute('aria-valuenow'));
}
