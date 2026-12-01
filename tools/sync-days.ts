/**
 * Trägt Länge und Pfad der vorhandenen Aufnahmen in days.json ein.
 *   docker compose run --rm tools npx tsx tools/sync-days.ts [inhalts-ordner]
 */
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { contentDirFrom, readJson } from './content/contentDir';
import { probeAudio } from './content/ffprobe';
import { syncDays } from './content/syncDays';

try {
  const dir = contentDirFrom(process.argv);
  const { days, changes } = syncDays(readJson(dir, 'days.json'), (path) => {
    const file = join(dir, path);
    if (!existsSync(file)) return null;
    const { duration } = probeAudio(file);
    return duration === null ? null : { duration };
  });
  writeFileSync(join(dir, 'days.json'), JSON.stringify(days, null, 2) + '\n');
  console.log(changes.length ? changes.join('\n') : 'days.json ist bereits aktuell.');
} catch (error) {
  console.error(`Fehler: ${(error as Error).message}`);
  process.exit(1);
}
