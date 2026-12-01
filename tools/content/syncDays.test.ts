import { describe, expect, it } from 'vitest';
import { syncDays, type AudioInfo } from './syncDays';

const files: Record<string, AudioInfo> = {
  'audio/01.mp3': { duration: 721.4 },
  'audio/03.m4a': { duration: 960 },
};
const probe = (path: string): AudioInfo | null => files[path] ?? null;

describe('syncDays', () => {
  it('trägt Länge und Pfad vorhandener Aufnahmen ein', () => {
    const { days, changes } = syncDays(
      { _hinweis: 'bleibt', days: [{ day: 1, title: 'Eins', duration: 0, audio: null }] },
      probe,
    );
    expect(days).toEqual({
      _hinweis: 'bleibt',
      days: [{ day: 1, title: 'Eins', duration: 721, audio: 'audio/01.mp3' }],
    });
    expect(changes).toEqual(['Tag 1: Aufnahme audio/01.mp3 (12:01) eingetragen.']);
  });

  it('findet auch andere Formate', () => {
    const { days } = syncDays({ days: [{ day: 3, title: 'Drei', audio: null }] }, probe);
    expect(days.days[0]).toMatchObject({ audio: 'audio/03.m4a', duration: 960 });
  });

  it('setzt audio auf null, wenn die Datei fehlt', () => {
    const { days, changes } = syncDays(
      { days: [{ day: 2, title: 'Zwei', duration: 600, audio: 'audio/02.mp3' }] },
      probe,
    );
    expect(days.days[0]).toMatchObject({ audio: null, duration: 600 });
    expect(changes).toEqual(['Tag 2: audio/02.mp3 fehlt – audio auf null gesetzt.']);
  });

  it('meldet nichts, wenn schon alles stimmt', () => {
    const { changes } = syncDays(
      { days: [{ day: 1, title: 'Eins', duration: 721, audio: 'audio/01.mp3' }] },
      probe,
    );
    expect(changes).toEqual([]);
  });

  it('lässt Einträge ohne gültigen Tag unverändert', () => {
    const { days } = syncDays({ days: [{ title: 'ohne Tag' }] }, probe);
    expect(days.days).toEqual([{ title: 'ohne Tag' }]);
  });

  it('akzeptiert auch eine reine Liste und lehnt Unsinn ab', () => {
    expect(syncDays([{ day: 1, title: 'Eins' }], probe).days.days[0]).toMatchObject({
      audio: 'audio/01.mp3',
    });
    expect(() => syncDays('kaputt', probe)).toThrow('days.json');
  });
});
