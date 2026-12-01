import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** Inhalts-Ordner: Argument → CONTENT_DIR → content/ */
export function contentDirFrom(argv: string[]): string {
  const dir = argv[2] ?? process.env.CONTENT_DIR ?? 'content';
  const absolute = resolve(dir);
  if (!existsSync(absolute)) {
    throw new Error(`Inhalts-Ordner ${absolute} fehlt. Tipp: cp -r content.example content`);
  }
  return absolute;
}

/** JSON einlesen; undefined, wenn die Datei fehlt oder kaputt ist. */
export function readJson(dir: string, name: string): unknown {
  try {
    return JSON.parse(readFileSync(join(dir, name), 'utf8'));
  } catch {
    return undefined;
  }
}
