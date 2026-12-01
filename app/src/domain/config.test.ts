import { describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG, parseConfig } from './config';

describe('parseConfig', () => {
  it('liest eine vollständige Konfiguration', () => {
    const { config, problems } = parseConfig({
      name: 'Mara',
      dedication: 'Für dich.',
      finalText: 'Schlaf gut.',
      startDate: '2027-12-01',
      timeZone: 'Europe/Vienna',
      theme: 'mint',
      windowMotif: 'motive',
      snow: false,
    });
    expect(problems).toEqual([]);
    expect(config).toEqual({
      name: 'Mara',
      dedication: 'Für dich.',
      finalText: 'Schlaf gut.',
      startDate: { year: 2027, month: 12, day: 1 },
      timeZone: 'Europe/Vienna',
      theme: 'mint',
      windowMotif: 'motive',
      snow: false,
    });
  });

  it('nutzt Standardwerte für fehlende Felder', () => {
    expect(parseConfig({}).config).toEqual(DEFAULT_CONFIG);
    expect(parseConfig(null).config).toEqual(DEFAULT_CONFIG);
  });

  it('meldet ungültige Werte und fällt auf den Standard zurück', () => {
    const { config, problems } = parseConfig({
      startDate: '1.12.2026',
      timeZone: 'Mond/Basis',
      theme: 'pink',
      windowMotif: 'tiere',
      snow: 'ja',
      name: 42,
    });
    expect(config).toEqual(DEFAULT_CONFIG);
    expect(problems).toEqual([
      'config.json: „name“ muss ein Text sein.',
      'config.json: „startDate“ – Ungültiges Datum „1.12.2026“ – erwartet wird JJJJ-MM-TT.',
      'config.json: „timeZone“ „Mond/Basis“ ist keine gültige Zeitzone.',
      'config.json: „theme“ muss lila, mint oder weihnacht sein.',
      'config.json: „windowMotif“ muss figuren, passagiere oder motive sein.',
      'config.json: „snow“ muss true oder false sein.',
    ]);
  });
});
