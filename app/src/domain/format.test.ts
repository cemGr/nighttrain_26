import { describe, expect, it } from 'vitest';
import { downloadFileName, fileExtension, formatMegabytes, formatTime, pad2, slug } from './format';

describe('formatTime', () => {
  it.each([
    [0, '0:00'],
    [5, '0:05'],
    [59.6, '1:00'],
    [75, '1:15'],
    [1320, '22:00'],
    [-3, '0:00'],
  ])('%s s → %s', (seconds, text) => {
    expect(formatTime(seconds)).toBe(text);
  });
});

describe('pad2', () => {
  it('füllt einstellige Zahlen auf', () => {
    expect(pad2(3)).toBe('03');
    expect(pad2(24)).toBe('24');
  });
});

describe('slug', () => {
  it('ersetzt Umlaute und ß', () => {
    expect(slug('Äpfel, Öfen & Über-Größe')).toBe('Aepfel-Oefen-Ueber-Groesse');
  });

  it('entfernt Akzente und Satzzeichen', () => {
    expect(slug('  Ole Luköie – Café!  ')).toBe('Ole-Lukoeie-Cafe');
  });

  it('kommt mit leeren Werten zurecht', () => {
    expect(slug('')).toBe('');
  });
});

describe('fileExtension', () => {
  it.each([
    ['audio/03.mp3', 'mp3'],
    ['audio/03.M4A?v=2', 'm4a'],
    ['audio/03.ogg#t=1', 'ogg'],
    ['audio/ohne-endung', 'mp3'],
    [null, 'mp3'],
  ])('%s → %s', (url, ext) => {
    expect(fileExtension(url)).toBe(ext);
  });
});

describe('downloadFileName', () => {
  it('setzt Tag, Titel und Kapitel zusammen', () => {
    expect(
      downloadFileName(3, 'Die Blumen der kleinen Ida', 'Der Schlossgarten', 'audio/03.mp3'),
    ).toBe('Tuerchen-03_Die-Blumen-der-kleinen-Ida_Der-Schlossgarten.mp3');
  });

  it('lässt ein leeres Kapitel weg', () => {
    expect(downloadFileName(12, 'Schneekönigin', '', 'audio/12.m4a')).toBe(
      'Tuerchen-12_Schneekoenigin.m4a',
    );
  });
});

describe('formatMegabytes', () => {
  it('rundet auf eine Nachkommastelle mit deutschem Komma', () => {
    expect(formatMegabytes(240_471)).toBe('0,2 MB');
    expect(formatMegabytes(9_437_184)).toBe('9 MB');
    expect(formatMegabytes(13_000_000)).toBe('12,4 MB');
  });
});
