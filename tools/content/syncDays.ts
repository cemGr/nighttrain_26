/**
 * Gleicht days.json mit den vorhandenen Audiodateien ab: Pfad und Länge eintragen,
 * fehlende Aufnahmen auf null setzen. Titel und Texte bleiben unangetastet.
 */
import { isDayNumber } from '../../app/src/domain/days';
import { formatTime, pad2 } from '../../app/src/domain/format';
import { isRecord } from '../../app/src/domain/guards';

export type AudioInfo = { duration: number };
type Entry = Record<string, unknown>;
export type DaysDocument = Record<string, unknown> & { days: unknown[] };

const EXTENSIONS = ['mp3', 'm4a', 'ogg'];

function candidates(day: number, current: unknown): string[] {
  const defaults = EXTENSIONS.map((ext) => `audio/${pad2(day)}.${ext}`);
  return typeof current === 'string' && current ? [current, ...defaults] : defaults;
}

function syncEntry(
  entry: Entry,
  probe: (path: string) => AudioInfo | null,
  changes: string[],
): Entry {
  const day = entry.day;
  if (typeof day !== 'number' || !isDayNumber(day)) return entry;

  for (const path of candidates(day, entry.audio)) {
    const info = probe(path);
    if (!info) continue;
    const duration = Math.round(info.duration);
    if (entry.audio !== path) {
      changes.push(`Tag ${day}: Aufnahme ${path} (${formatTime(duration)}) eingetragen.`);
    } else if (entry.duration !== duration) {
      changes.push(`Tag ${day}: Länge von ${path} auf ${formatTime(duration)} aktualisiert.`);
    }
    return { ...entry, duration, audio: path };
  }

  if (entry.audio)
    changes.push(`Tag ${day}: ${String(entry.audio)} fehlt – audio auf null gesetzt.`);
  return { ...entry, audio: null };
}

export function syncDays(
  raw: unknown,
  probe: (path: string) => AudioInfo | null,
): { days: DaysDocument; changes: string[] } {
  const document: DaysDocument | null = Array.isArray(raw)
    ? { days: raw }
    : isRecord(raw) && Array.isArray(raw.days)
      ? (raw as DaysDocument)
      : null;
  if (!document) throw new Error('days.json muss eine Liste oder { "days": [...] } enthalten.');

  const changes: string[] = [];
  const days = document.days.map((entry) =>
    isRecord(entry) ? syncEntry(entry, probe, changes) : entry,
  );
  return { days: { ...document, days }, changes };
}
