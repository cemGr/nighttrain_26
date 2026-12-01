/** URL-Parameter beim Start: ?test=N, ?dev=1, ?theme=…, ?reset=1 (wie in der ersten Version). */
import { isTheme, type Theme } from '../domain/config';
import { DAY_COUNT } from '../domain/days';

export const STATE_KEY = 'nachtzug-state-v1';
/** Test- und Dev-Modus speichern getrennt, damit der echte Fortschritt unberührt bleibt. */
export const TEST_STATE_KEY = 'nachtzug-test-v1';

export type LaunchOptions = Readonly<{
  /** Simulierter Kalendertag 0–24, null im echten Betrieb. */
  testDay: number | null;
  dev: boolean;
  theme: Theme | null;
  reset: boolean;
  storageKey: string;
}>;

function parseTestDay(params: URLSearchParams): number | null {
  if (!params.has('test')) return null;
  const day = Number.parseInt(params.get('test') ?? '', 10);
  return Number.isNaN(day) ? 0 : Math.max(0, Math.min(DAY_COUNT, day));
}

export function parseLaunchOptions(search: string): LaunchOptions {
  const params = new URLSearchParams(search);
  const testDay = parseTestDay(params);
  const dev = params.has('dev');
  const theme = params.get('theme');
  return {
    testDay,
    dev,
    theme: isTheme(theme) ? theme : null,
    reset: params.has('reset'),
    storageKey: testDay !== null || dev ? TEST_STATE_KEY : STATE_KEY,
  };
}

export function searchWithoutReset(search: string): string {
  const params = new URLSearchParams(search);
  params.delete('reset');
  const rest = params.toString();
  return rest ? `?${rest}` : '';
}
