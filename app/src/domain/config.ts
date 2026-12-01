/** Einstellungen aus content/config.json – zur Laufzeit geladen, damit Texte ohne neuen Build änderbar sind. */
import { parseIsoDate, type CalendarDate } from './calendar';
import { isRecord } from './guards';

export const THEMES = ['lila', 'mint', 'weihnacht'] as const;
export type Theme = (typeof THEMES)[number];

/** Was hinter einem geöffneten Fenster zu sehen ist. */
export const WINDOW_MOTIFS = ['figuren', 'passagiere', 'motive'] as const;
export type WindowMotif = (typeof WINDOW_MOTIFS)[number];

export type AppConfig = Readonly<{
  name: string;
  dedication: string;
  finalText: string;
  startDate: CalendarDate;
  timeZone: string;
  theme: Theme;
  windowMotif: WindowMotif;
  snow: boolean;
}>;

export const DEFAULT_CONFIG: AppConfig = {
  name: '[NAME]',
  dedication: '[WIDMUNGSTEXT]',
  finalText:
    'Ole Luköie spannt zum Abschied seinen bunten Schirm über dir auf. Vierundzwanzig Lichter brennen – schlaf gut.',
  startDate: { year: 2026, month: 12, day: 1 },
  timeZone: 'Europe/Berlin',
  theme: 'lila',
  windowMotif: 'figuren',
  snow: true,
};

export const isTheme = (value: unknown): value is Theme => THEMES.includes(value as Theme);
const isWindowMotif = (value: unknown): value is WindowMotif =>
  WINDOW_MOTIFS.includes(value as WindowMotif);

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('de-DE', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export function parseConfig(raw: unknown): { config: AppConfig; problems: string[] } {
  const input = isRecord(raw) ? raw : {};
  const problems: string[] = [];
  const problem = (message: string) => problems.push(`config.json: ${message}`);
  const config = { ...DEFAULT_CONFIG } as { -readonly [K in keyof AppConfig]: AppConfig[K] };

  for (const key of ['name', 'dedication', 'finalText'] as const) {
    const value = input[key];
    if (value === undefined) continue;
    if (typeof value === 'string') config[key] = value;
    else problem(`„${key}“ muss ein Text sein.`);
  }

  if (input.startDate !== undefined) {
    try {
      config.startDate = parseIsoDate(String(input.startDate));
    } catch (error) {
      problem(`„startDate“ – ${(error as Error).message}`);
    }
  }

  if (input.timeZone !== undefined) {
    const zone = String(input.timeZone);
    if (isTimeZone(zone)) config.timeZone = zone;
    else problem(`„timeZone“ „${zone}“ ist keine gültige Zeitzone.`);
  }

  if (input.theme !== undefined) {
    if (isTheme(input.theme)) config.theme = input.theme;
    else problem(`„theme“ muss ${THEMES.join(', ').replace(/, ([^,]*)$/, ' oder $1')} sein.`);
  }

  if (input.windowMotif !== undefined) {
    if (isWindowMotif(input.windowMotif)) config.windowMotif = input.windowMotif;
    else
      problem(
        `„windowMotif“ muss ${WINDOW_MOTIFS.join(', ').replace(/, ([^,]*)$/, ' oder $1')} sein.`,
      );
  }

  if (input.snow !== undefined) {
    if (typeof input.snow === 'boolean') config.snow = input.snow;
    else problem('„snow“ muss true oder false sein.');
  }

  return { config, problems };
}
