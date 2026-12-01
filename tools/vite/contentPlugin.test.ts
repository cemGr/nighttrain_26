import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contentTypeFor, parseRange, resolveContentDir, resolveRequestPath } from './contentPlugin';

describe('resolveContentDir', () => {
  const root = mkdtempSync(join(tmpdir(), 'nz-content-'));
  mkdirSync(join(root, 'content.example'));

  it('nimmt CONTENT_DIR, wenn gesetzt', () => {
    expect(resolveContentDir(root, '/srv/inhalte')).toBe('/srv/inhalte');
  });

  it('löst relative CONTENT_DIR-Pfade gegen das Projekt auf', () => {
    expect(resolveContentDir(root, 'mein-inhalt')).toBe(join(root, 'mein-inhalt'));
  });

  it('fällt auf content.example zurück, solange es kein content/ gibt', () => {
    expect(resolveContentDir(root, undefined)).toBe(join(root, 'content.example'));
  });

  it('bevorzugt content/, sobald es existiert', () => {
    mkdirSync(join(root, 'content'));
    expect(resolveContentDir(root, undefined)).toBe(join(root, 'content'));
  });
});

describe('resolveRequestPath', () => {
  const dir = mkdtempSync(join(tmpdir(), 'nz-serve-'));
  mkdirSync(join(dir, 'audio'));
  writeFileSync(join(dir, 'days.json'), '{}');
  writeFileSync(join(dir, 'audio', '01.mp3'), 'x');

  it('findet Dateien im Content-Ordner', () => {
    expect(resolveRequestPath(dir, '/days.json?t=1')).toBe(join(dir, 'days.json'));
    expect(resolveRequestPath(dir, '/audio/01.mp3')).toBe(join(dir, 'audio', '01.mp3'));
  });

  it('respektiert einen base-Pfad', () => {
    expect(resolveRequestPath(dir, '/kalender/days.json', '/kalender/')).toBe(
      join(dir, 'days.json'),
    );
  });

  it('dekodiert URL-Kodierung', () => {
    writeFileSync(join(dir, 'mit leerzeichen.json'), '{}');
    expect(resolveRequestPath(dir, '/mit%20leerzeichen.json')).toBe(
      join(dir, 'mit leerzeichen.json'),
    );
  });

  it('liefert null für fehlende Dateien und Ordner', () => {
    expect(resolveRequestPath(dir, '/fehlt.json')).toBeNull();
    expect(resolveRequestPath(dir, '/audio')).toBeNull();
  });

  it('verhindert Path-Traversal', () => {
    expect(resolveRequestPath(dir, '/../package.json')).toBeNull();
    expect(resolveRequestPath(dir, '/audio/%2e%2e/%2e%2e/etc/passwd')).toBeNull();
  });
});

describe('parseRange', () => {
  it('liest einen geschlossenen Bereich', () => {
    expect(parseRange('bytes=0-99', 1000)).toEqual({ start: 0, end: 99 });
  });

  it('liest einen offenen Bereich bis zum Dateiende', () => {
    expect(parseRange('bytes=500-', 1000)).toEqual({ start: 500, end: 999 });
  });

  it('liest einen Suffix-Bereich', () => {
    expect(parseRange('bytes=-100', 1000)).toEqual({ start: 900, end: 999 });
  });

  it('kappt das Ende auf die Dateigröße', () => {
    expect(parseRange('bytes=900-5000', 1000)).toEqual({ start: 900, end: 999 });
  });

  it('meldet unerfüllbare oder kaputte Bereiche', () => {
    expect(parseRange('bytes=1000-', 1000)).toBe('unsatisfiable');
    expect(parseRange('bytes=50-10', 1000)).toBe('unsatisfiable');
    expect(parseRange('items=0-1', 1000)).toBe('unsatisfiable');
  });

  it('ignoriert fehlende Header', () => {
    expect(parseRange(undefined, 1000)).toBeNull();
  });
});

describe('contentTypeFor', () => {
  it.each([
    ['a.json', 'application/json; charset=utf-8'],
    ['a.mp3', 'audio/mpeg'],
    ['a.m4a', 'audio/mp4'],
    ['a.png', 'image/png'],
    ['a.bin', 'application/octet-stream'],
  ])('%s → %s', (file, type) => {
    expect(contentTypeFor(file)).toBe(type);
  });
});
