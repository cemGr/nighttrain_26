import { restoreProgress, emptyProgress, type Progress } from '../domain/progress';
import type { ProgressRepository } from '../ports';

/** Fortschritt im localStorage. Ist der Speicher gesperrt (privater Modus), läuft die App ohne Gedächtnis weiter. */
export class LocalStorageProgress implements ProgressRepository {
  constructor(
    private readonly storage: Storage,
    private readonly key: string,
  ) {}

  load(): Progress {
    try {
      return restoreProgress(JSON.parse(this.storage.getItem(this.key) ?? 'null'));
    } catch {
      return emptyProgress();
    }
  }

  save(progress: Progress): void {
    try {
      this.storage.setItem(this.key, JSON.stringify(progress));
    } catch {
      // Speicher voll oder gesperrt – nicht kritisch.
    }
  }

  clear(): void {
    try {
      this.storage.removeItem(this.key);
    } catch {
      // siehe save()
    }
  }
}
