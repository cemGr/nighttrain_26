/** Prüft den Inhalts-Ordner vor dem Upload – mit denselben Parsern, die auch die App benutzt. */
import { parseConfig } from '../../app/src/domain/config';
import {
  isSafeRelativePath,
  validateDaysFile,
  type Validation,
} from '../../app/src/domain/daysCatalog';
import { isDayNumber } from '../../app/src/domain/days';
import { isRecord } from '../../app/src/domain/guards';

export type AudioFacts = {
  path: string;
  exists: boolean;
  channels: number | null;
  /** Bit pro Sekunde */
  bitRate: number | null;
  /** Sekunden */
  duration: number | null;
};

/** Bereits eingelesene Dateien; undefined = fehlt oder kein gültiges JSON. */
export type ContentFiles = {
  config: unknown;
  days: unknown;
  constellation: unknown;
  audio: (path: string) => AudioFacts;
};

const MAX_SPEECH_BITRATE = 128_000;
const DURATION_TOLERANCE = 2;
const PLACEHOLDERS = { name: '[NAME]', dedication: '[WIDMUNGSTEXT]' } as const;

function checkConfig(raw: unknown, result: Validation): void {
  if (raw === undefined) {
    result.errors.push('config.json fehlt oder ist kein gültiges JSON.');
    return;
  }
  const { config, problems } = parseConfig(raw);
  result.errors.push(...problems);
  for (const [key, placeholder] of Object.entries(PLACEHOLDERS)) {
    if (config[key as keyof typeof PLACEHOLDERS] === placeholder) {
      result.warnings.push(`config.json: „${key}“ ist noch der Platzhalter ${placeholder}.`);
    }
  }
}

function checkAudio(raw: unknown, audio: ContentFiles['audio'], result: Validation): void {
  const entries = Array.isArray(raw)
    ? raw
    : isRecord(raw) && Array.isArray(raw.days)
      ? raw.days
      : [];
  for (const entry of entries) {
    if (!isRecord(entry) || typeof entry.day !== 'number' || !isDayNumber(entry.day)) continue;
    if (typeof entry.audio !== 'string' || !isSafeRelativePath(entry.audio)) continue;
    const day = entry.day;
    const facts = audio(entry.audio);
    if (!facts.exists) {
      result.errors.push(`Tag ${day}: ${facts.path} existiert nicht.`);
      continue;
    }
    if (facts.channels !== null && facts.channels > 1) {
      result.warnings.push(
        `Tag ${day}: ${facts.path} ist Stereo – mono halbiert die Dateigröße (tools/encode-audio.sh).`,
      );
    }
    if (facts.bitRate !== null && facts.bitRate > MAX_SPEECH_BITRATE) {
      result.warnings.push(
        `Tag ${day}: ${facts.path} hat ${Math.round(facts.bitRate / 1000)} kbit/s – für Sprache reichen 64–96 kbit/s.`,
      );
    }
    const listed = typeof entry.duration === 'number' ? entry.duration : 0;
    if (
      facts.duration !== null &&
      listed > 0 &&
      Math.abs(listed - facts.duration) > DURATION_TOLERANCE
    ) {
      result.warnings.push(
        `Tag ${day}: duration in days.json (${listed} s) weicht von der Datei ab (${Math.round(facts.duration)} s) – tools/sync-days aktualisiert das.`,
      );
    }
  }
}

function checkConstellation(raw: unknown, result: Validation): void {
  if (
    !isRecord(raw) ||
    !Array.isArray(raw.stars) ||
    raw.stars.length === 0 ||
    raw.stars.length === 24
  )
    return;
  result.warnings.push(
    `constellation.json: ${raw.stars.length} statt 24 Sterne – es wird das Standard-Sternbild genutzt.`,
  );
}

export function checkContent(files: ContentFiles): Validation {
  const result: Validation = { errors: [], warnings: [] };
  checkConfig(files.config, result);
  if (files.days === undefined) {
    result.errors.push('days.json fehlt oder ist kein gültiges JSON.');
  } else {
    const days = validateDaysFile(files.days);
    result.errors.push(...days.errors);
    result.warnings.push(...days.warnings);
    checkAudio(files.days, files.audio, result);
  }
  checkConstellation(files.constellation, result);
  return result;
}
