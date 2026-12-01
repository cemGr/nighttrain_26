/**
 * Prüft Inhalte und Aufnahmen vor dem Upload. Exit-Code 1 bei Fehlern, Warnungen nur als Hinweis.
 *   docker compose run --rm tools npx tsx tools/check-content.ts [inhalts-ordner]
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { checkContent } from './content/checkContent';
import { contentDirFrom, readJson } from './content/contentDir';
import { probeAudio } from './content/ffprobe';

try {
  const dir = contentDirFrom(process.argv);
  const { errors, warnings } = checkContent({
    config: readJson(dir, 'config.json'),
    days: readJson(dir, 'days.json'),
    constellation: readJson(dir, 'constellation.json'),
    audio: (path) => {
      const file = join(dir, path);
      if (!existsSync(file))
        return { path, exists: false, channels: null, bitRate: null, duration: null };
      return { path, exists: true, ...probeAudio(file) };
    },
  });
  console.log(`Prüfe ${dir}`);
  warnings.forEach((warning) => console.log(`  Hinweis: ${warning}`));
  errors.forEach((error) => console.log(`  FEHLER:  ${error}`));
  console.log(errors.length ? `${errors.length} Fehler – bitte beheben.` : 'Alles in Ordnung.');
  process.exit(errors.length ? 1 : 0);
} catch (error) {
  console.error(`Fehler: ${(error as Error).message}`);
  process.exit(1);
}
