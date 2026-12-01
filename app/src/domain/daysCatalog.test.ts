import { describe, expect, it } from 'vitest';
import { episodeOf, parseDaysFile, validateDaysFile } from './daysCatalog';

const entry = (day: number, extra: Record<string, unknown> = {}) => ({
  day,
  title: `Titel ${day}`,
  chapter: `Halt ${day}`,
  teaser: `Teaser ${day}`,
  duration: 600,
  audio: `audio/${String(day).padStart(2, '0')}.mp3`,
  ...extra,
});

describe('parseDaysFile', () => {
  it('liest das Format { days: [...] }', () => {
    const catalog = parseDaysFile({ _hinweis: 'x', days: [entry(1), entry(2)] });
    expect(episodeOf(catalog, 1)).toEqual({
      day: 1,
      title: 'Titel 1',
      chapter: 'Halt 1',
      teaser: 'Teaser 1',
      duration: 600,
      audio: 'audio/01.mp3',
    });
    expect(episodeOf(catalog, 3)).toBeNull();
  });

  it('liest auch eine reine Liste', () => {
    expect(episodeOf(parseDaysFile([entry(5)]), 5)?.title).toBe('Titel 5');
  });

  it('ergänzt fehlende Felder mit Standardwerten', () => {
    const catalog = parseDaysFile({ days: [{ day: 7 }] });
    expect(episodeOf(catalog, 7)).toEqual({
      day: 7,
      title: 'Fenster 7',
      chapter: '',
      teaser: '',
      duration: 0,
      audio: null,
    });
  });

  it('überspringt ungültige Einträge statt abzustürzen', () => {
    const catalog = parseDaysFile({
      days: [null, 'x', { day: 0 }, { day: 25 }, { day: 2.5 }, entry(4)],
    });
    expect(Object.keys(catalog)).toEqual(['4']);
  });

  it('liefert für Unsinn einen leeren Katalog', () => {
    expect(parseDaysFile(42)).toEqual({});
    expect(parseDaysFile({ days: 'nein' })).toEqual({});
  });
});

describe('validateDaysFile', () => {
  const full = { days: Array.from({ length: 24 }, (_, i) => entry(i + 1)) };

  it('akzeptiert einen vollständigen Kalender', () => {
    expect(validateDaysFile(full)).toEqual({ errors: [], warnings: [] });
  });

  it('meldet Strukturfehler', () => {
    expect(validateDaysFile('x').errors).toEqual([
      'days.json muss eine Liste oder { "days": [...] } enthalten.',
    ]);
  });

  it('meldet doppelte und ungültige Tage', () => {
    const { errors } = validateDaysFile({ days: [entry(1), entry(1), { day: 30, title: 'x' }] });
    expect(errors).toContain('Tag 1 ist doppelt eingetragen.');
    expect(errors).toContain('Eintrag 3: „day“ muss eine ganze Zahl von 1 bis 24 sein.');
  });

  it('meldet fehlende Titel, falsche Dauer und unsichere Audio-Pfade', () => {
    const { errors } = validateDaysFile({
      days: [
        entry(1, { title: '  ' }),
        entry(2, { duration: -1 }),
        entry(3, { audio: '/audio/03.mp3' }),
        entry(4, { audio: '../geheim.mp3' }),
        entry(5, { audio: 'https://example.org/05.mp3' }),
      ],
    });
    expect(errors).toEqual([
      'Tag 1: „title“ fehlt.',
      'Tag 2: „duration“ muss eine Zahl ≥ 0 sein (Sekunden).',
      'Tag 3: „audio“ muss ein relativer Pfad wie „audio/03.mp3“ sein.',
      'Tag 4: „audio“ muss ein relativer Pfad wie „audio/04.mp3“ sein.',
      'Tag 5: „audio“ muss ein relativer Pfad wie „audio/05.mp3“ sein.',
    ]);
  });

  it('warnt bei fehlenden Tagen und fehlenden Aufnahmen', () => {
    const days = full.days
      .filter((d) => d.day !== 9)
      .map((d) => (d.day === 10 ? { ...d, audio: null } : d));
    expect(validateDaysFile({ days }).warnings).toEqual([
      'Tag 9 fehlt – das Fenster zeigt „wartet noch auf seine Geschichte“.',
      'Tag 10 hat noch keine Aufnahme (audio: null).',
    ]);
  });
});
