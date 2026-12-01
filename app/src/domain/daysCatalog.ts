/**
 * Katalog der 24 Geschichten aus days.json.
 * parseDaysFile ist nachsichtig (Laufzeit im Browser), validateDaysFile ist streng (Prüfung vor dem Upload).
 */
import { ALL_DAYS, isDayNumber } from './days';
import { isNonNegativeNumber, isRecord } from './guards';

export type Episode = Readonly<{
  day: number;
  title: string;
  chapter: string;
  teaser: string;
  /** Länge in Sekunden laut days.json; 0 = unbekannt (wird beim Laden der Datei ermittelt). */
  duration: number;
  /** Pfad relativ zur Seite, null solange die Aufnahme fehlt. */
  audio: string | null;
}>;

export type Catalog = Readonly<Record<number, Episode>>;

export type Validation = { errors: string[]; warnings: string[] };

const entriesOf = (raw: unknown): unknown[] | null => {
  if (Array.isArray(raw)) return raw;
  if (isRecord(raw) && Array.isArray(raw.days)) return raw.days;
  return null;
};

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

export function parseDaysFile(raw: unknown): Catalog {
  const catalog: Record<number, Episode> = {};
  for (const entry of entriesOf(raw) ?? []) {
    if (!isRecord(entry) || typeof entry.day !== 'number' || !isDayNumber(entry.day)) continue;
    const day = entry.day;
    catalog[day] = {
      day,
      title: text(entry.title) || `Fenster ${day}`,
      chapter: text(entry.chapter),
      teaser: text(entry.teaser),
      duration: isNonNegativeNumber(entry.duration) ? entry.duration : 0,
      audio: text(entry.audio) || null,
    };
  }
  return catalog;
}

export const episodeOf = (catalog: Catalog, day: number): Episode | null => catalog[day] ?? null;

/** Nur relative Pfade innerhalb der Seite – kein „/…“, kein „..“, keine fremden Hosts. */
export const isSafeRelativePath = (path: string): boolean =>
  path.trim() !== '' &&
  !path.startsWith('/') &&
  !/^[a-z][a-z0-9+.-]*:/i.test(path) &&
  !path.split(/[\\/]/).includes('..');

function validateEntry(entry: unknown, index: number, seen: Set<number>, result: Validation): void {
  if (!isRecord(entry) || typeof entry.day !== 'number' || !isDayNumber(entry.day)) {
    result.errors.push(`Eintrag ${index + 1}: „day“ muss eine ganze Zahl von 1 bis 24 sein.`);
    return;
  }
  const day = entry.day;
  if (seen.has(day)) {
    result.errors.push(`Tag ${day} ist doppelt eingetragen.`);
    return;
  }
  seen.add(day);

  if (text(entry.title).trim() === '') result.errors.push(`Tag ${day}: „title“ fehlt.`);
  if (entry.duration !== undefined && !isNonNegativeNumber(entry.duration)) {
    result.errors.push(`Tag ${day}: „duration“ muss eine Zahl ≥ 0 sein (Sekunden).`);
  }
  if (entry.audio === null || entry.audio === undefined) {
    result.warnings.push(`Tag ${day} hat noch keine Aufnahme (audio: null).`);
  } else if (typeof entry.audio !== 'string' || !isSafeRelativePath(entry.audio)) {
    const example = `audio/${String(day).padStart(2, '0')}.mp3`;
    result.errors.push(`Tag ${day}: „audio“ muss ein relativer Pfad wie „${example}“ sein.`);
  }
}

export function validateDaysFile(raw: unknown): Validation {
  const result: Validation = { errors: [], warnings: [] };
  const entries = entriesOf(raw);
  if (!entries) {
    result.errors.push('days.json muss eine Liste oder { "days": [...] } enthalten.');
    return result;
  }
  const seen = new Set<number>();
  entries.forEach((entry, index) => validateEntry(entry, index, seen, result));

  const missing = ALL_DAYS.filter((day) => !seen.has(day)).map(
    (day) => `Tag ${day} fehlt – das Fenster zeigt „wartet noch auf seine Geschichte“.`,
  );
  result.warnings.unshift(...missing);
  return result;
}
