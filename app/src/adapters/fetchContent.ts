import type { ContentSource } from '../ports';

/** Lädt die Inhaltsdateien relativ zur Seite – funktioniert damit auch in einem Unterordner des Webspace. */
export class FetchContent implements ContentSource {
  constructor(private readonly fetchFn: typeof fetch) {}

  private async json(url: string): Promise<unknown> {
    const response = await this.fetchFn(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`${url} ${response.status}`);
    return response.json();
  }

  loadConfig(): Promise<unknown> {
    return this.json('config.json');
  }

  loadDays(): Promise<unknown> {
    return this.json('days.json');
  }

  loadConstellation(): Promise<unknown> {
    return this.json('constellation.json');
  }

  async probe(url: string): Promise<{ exists: boolean; bytes: number | null }> {
    try {
      const response = await this.fetchFn(url, { method: 'HEAD', cache: 'no-cache' });
      if (!response.ok) return { exists: false, bytes: null };
      const bytes = Number(response.headers.get('content-length'));
      return { exists: true, bytes: bytes > 0 ? bytes : null };
    } catch {
      // Offline o. Ä.: lieber versuchen abzuspielen als fälschlich „fehlt“ anzeigen.
      return { exists: true, bytes: null };
    }
  }
}
