import { describe, expect, it, vi } from 'vitest';
import { FetchContent } from './fetchContent';

const respond = (body: unknown, init: ResponseInit & { headers?: Record<string, string> } = {}) =>
  new Response(body === null ? null : JSON.stringify(body), init);

describe('FetchContent', () => {
  it('lädt die drei Inhaltsdateien relativ zur Seite und ohne veralteten Cache', async () => {
    const fetchFn = vi.fn((url: string) => Promise.resolve(respond({ url })));
    const content = new FetchContent(fetchFn as unknown as typeof fetch);
    await expect(content.loadConfig()).resolves.toEqual({ url: 'config.json' });
    await expect(content.loadDays()).resolves.toEqual({ url: 'days.json' });
    await expect(content.loadConstellation()).resolves.toEqual({ url: 'constellation.json' });
    expect(fetchFn).toHaveBeenCalledWith('days.json', { cache: 'no-cache' });
  });

  it('meldet HTTP-Fehler mit Dateiname und Status', async () => {
    const content = new FetchContent((() =>
      Promise.resolve(respond(null, { status: 404 }))) as unknown as typeof fetch);
    await expect(content.loadDays()).rejects.toThrow('days.json 404');
  });

  it('prüft Audiodateien per HEAD und liest die Größe', async () => {
    const fetchFn = vi.fn(() =>
      Promise.resolve(new Response(null, { status: 200, headers: { 'content-length': '240471' } })),
    );
    const content = new FetchContent(fetchFn as unknown as typeof fetch);
    await expect(content.probe('audio/01.mp3')).resolves.toEqual({ exists: true, bytes: 240_471 });
    expect(fetchFn).toHaveBeenCalledWith('audio/01.mp3', { method: 'HEAD', cache: 'no-cache' });
  });

  it('eine fehlende Datei existiert nicht, ein Netzwerkfehler gilt als unbekannt', async () => {
    const missing = new FetchContent((() =>
      Promise.resolve(new Response(null, { status: 404 }))) as unknown as typeof fetch);
    await expect(missing.probe('audio/02.mp3')).resolves.toEqual({ exists: false, bytes: null });

    const offline = new FetchContent((() =>
      Promise.reject(new TypeError('offline'))) as unknown as typeof fetch);
    await expect(offline.probe('audio/02.mp3')).resolves.toEqual({ exists: true, bytes: null });
  });
});
