/** Liest technische Daten einer Audiodatei mit ffprobe (im tools-Container vorhanden). */
import { spawnSync } from 'node:child_process';

export type AudioMetadata = {
  duration: number | null;
  bitRate: number | null;
  channels: number | null;
};

const toNumber = (value: unknown): number | null => {
  const number = Number(value);
  return value !== undefined && value !== '' && Number.isFinite(number) ? number : null;
};

export function parseFfprobe(output: string): AudioMetadata {
  try {
    const data = JSON.parse(output) as {
      streams?: { channels?: unknown }[];
      format?: { duration?: unknown; bit_rate?: unknown };
    };
    return {
      duration: toNumber(data.format?.duration),
      bitRate: toNumber(data.format?.bit_rate),
      channels: toNumber(data.streams?.[0]?.channels),
    };
  } catch {
    return { duration: null, bitRate: null, channels: null };
  }
}

export function probeAudio(file: string): AudioMetadata {
  const result = spawnSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-select_streams',
      'a:0',
      '-show_entries',
      'format=duration,bit_rate:stream=channels',
      '-of',
      'json',
      file,
    ],
    { encoding: 'utf8' },
  );
  if (result.error)
    throw new Error(
      'ffprobe nicht gefunden – bitte im tools-Container ausführen (siehe docs/AUFNAHME.md).',
    );
  return parseFfprobe(result.stdout);
}
