import { describe, expect, it } from 'vitest';
import { checkContent, type ContentFiles } from './checkContent';

const fullDays = {
  days: Array.from({ length: 24 }, (_, i) => ({
    day: i + 1,
    title: `Titel ${i + 1}`,
    duration: 600,
    audio: `audio/${String(i + 1).padStart(2, '0')}.mp3`,
  })),
};

const files = (overrides: Partial<ContentFiles> = {}): ContentFiles => ({
  config: { name: 'Mara', dedication: 'Für dich' },
  days: fullDays,
  constellation: { stars: [], lines: [] },
  audio: (path) => ({ exists: true, channels: 1, bitRate: 80_000, duration: 600, path }),
  ...overrides,
});

describe('checkContent', () => {
  it('ist zufrieden mit vollständigen Inhalten', () => {
    expect(checkContent(files())).toEqual({ errors: [], warnings: [] });
  });

  it('meldet Platzhalter und Fehler in der Konfiguration', () => {
    const { errors, warnings } = checkContent(files({ config: { name: '[NAME]', theme: 'pink' } }));
    expect(errors).toContain('config.json: „theme“ muss lila, mint oder weihnacht sein.');
    expect(warnings).toContain('config.json: „name“ ist noch der Platzhalter [NAME].');
    expect(warnings).toContain(
      'config.json: „dedication“ ist noch der Platzhalter [WIDMUNGSTEXT].',
    );
  });

  it('meldet fehlende Dateien und unlesbares JSON', () => {
    const { errors } = checkContent(files({ config: undefined, days: undefined }));
    expect(errors).toEqual([
      'config.json fehlt oder ist kein gültiges JSON.',
      'days.json fehlt oder ist kein gültiges JSON.',
    ]);
  });

  it('prüft, ob eingetragene Aufnahmen existieren', () => {
    const { errors } = checkContent(
      files({
        audio: (path) => ({
          exists: path !== 'audio/05.mp3',
          channels: 1,
          bitRate: 80_000,
          duration: 600,
          path,
        }),
      }),
    );
    expect(errors).toEqual(['Tag 5: audio/05.mp3 existiert nicht.']);
  });

  it('warnt bei Stereo, hoher Bitrate und abweichender Länge', () => {
    const { warnings } = checkContent(
      files({
        audio: (path) =>
          path === 'audio/07.mp3'
            ? { exists: true, channels: 2, bitRate: 320_000, duration: 300, path }
            : { exists: true, channels: 1, bitRate: 80_000, duration: 600, path },
      }),
    );
    expect(warnings).toEqual([
      'Tag 7: audio/07.mp3 ist Stereo – mono halbiert die Dateigröße (tools/encode-audio.sh).',
      'Tag 7: audio/07.mp3 hat 320 kbit/s – für Sprache reichen 64–96 kbit/s.',
      'Tag 7: duration in days.json (600 s) weicht von der Datei ab (300 s) – tools/sync-days aktualisiert das.',
    ]);
  });

  it('warnt, wenn das Sternbild nicht genau 24 Sterne hat', () => {
    const { warnings } = checkContent(
      files({ constellation: { stars: [{ day: 1, x: 1, y: 1 }] } }),
    );
    expect(warnings).toContain(
      'constellation.json: 1 statt 24 Sterne – es wird das Standard-Sternbild genutzt.',
    );
  });
});
