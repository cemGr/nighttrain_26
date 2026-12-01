import { describe, expect, it } from 'vitest';
import {
  IDLE_PLAYBACK,
  clampPosition,
  onEnded,
  resumePosition,
  selectEpisode,
  setSleep,
  sleepInfo,
  tick,
  type Playback,
} from './playback';

const playing = (extra: Partial<Playback> = {}): Playback => ({
  ...IDLE_PLAYBACK,
  day: 3,
  playing: true,
  ...extra,
});

describe('selectEpisode', () => {
  it('wechselt die Geschichte und setzt Wiedergabe und Schlaf-Timer zurück', () => {
    const next = selectEpisode(playing({ sleep: '15', sleepLeft: 300 }), 5);
    expect(next).toEqual({ ...IDLE_PLAYBACK, day: 5 });
  });

  it('lässt die laufende Geschichte unverändert', () => {
    const current = playing();
    expect(selectEpisode(current, 3)).toBe(current);
  });
});

describe('resumePosition', () => {
  it('setzt am Ende wieder auf den Anfang', () => {
    expect(resumePosition(59.6, 60)).toBe(0);
    expect(resumePosition(42, 60)).toBe(42);
  });
});

describe('clampPosition', () => {
  it('hält die Position innerhalb der Geschichte', () => {
    expect(clampPosition(-5, 60)).toBe(0);
    expect(clampPosition(75, 60)).toBe(60);
    expect(clampPosition(12, 60)).toBe(12);
  });
});

describe('setSleep', () => {
  it.each([
    ['15', 900],
    ['30', 1800],
    ['end', 0],
    ['off', 0],
  ] as const)('%s → %i Sekunden', (mode, seconds) => {
    expect(setSleep(playing({ fading: true }), mode)).toEqual(
      playing({ sleep: mode, sleepLeft: seconds }),
    );
  });
});

describe('tick', () => {
  it('übernimmt die Position aus dem Player bei voller Lautstärke', () => {
    const result = tick(playing(), { elapsed: 0.25, position: 12, duration: 60 });
    expect(result).toMatchObject({
      position: 12,
      volume: 1,
      stopped: false,
      finished: false,
      message: null,
    });
  });

  it('zählt den Schlaf-Timer herunter und blendet in den letzten 10 Sekunden aus', () => {
    const counting = tick(playing({ sleep: '15', sleepLeft: 100 }), {
      elapsed: 1,
      position: 1,
      duration: 600,
    });
    expect(counting.playback.sleepLeft).toBe(99);
    expect(counting.volume).toBe(1);

    const fading = tick(playing({ sleep: '15', sleepLeft: 6 }), {
      elapsed: 1,
      position: 1,
      duration: 600,
    });
    expect(fading.playback).toMatchObject({ sleepLeft: 5, fading: true });
    expect(fading.volume).toBeCloseTo(0.5);
  });

  it('stoppt, wenn der Schlaf-Timer abgelaufen ist', () => {
    const result = tick(playing({ sleep: '30', sleepLeft: 0.5 }), {
      elapsed: 1,
      position: 1,
      duration: 600,
    });
    expect(result.stopped).toBe(true);
    expect(result.playback).toMatchObject({
      playing: false,
      sleep: 'off',
      fading: false,
      sleepLeft: 0,
    });
    expect(result.message).toBe('Schlaf-Timer beendet. Gute Nacht.');
  });

  it('blendet bei „Ende“ in den letzten 10 Sekunden der Geschichte aus', () => {
    const result = tick(playing({ sleep: 'end' }), { elapsed: 0.25, position: 56, duration: 60 });
    expect(result.playback.fading).toBe(true);
    expect(result.volume).toBeCloseTo(0.4);
  });

  it('markiert die Geschichte als gehört, sobald mehr als 95 % gelaufen sind', () => {
    expect(tick(playing(), { elapsed: 0.25, position: 57.1, duration: 60 }).finished).toBe(true);
    expect(tick(playing(), { elapsed: 0.25, position: 57, duration: 60 }).finished).toBe(false);
  });

  it('ändert nichts, solange nichts läuft', () => {
    const idle = { ...IDLE_PLAYBACK, day: 3 };
    expect(tick(idle, { elapsed: 1, position: 10, duration: 60 })).toEqual({
      playback: idle,
      position: 10,
      volume: 1,
      stopped: false,
      finished: false,
      message: null,
    });
  });
});

describe('onEnded', () => {
  it('stoppt und springt ans Ende', () => {
    expect(onEnded(playing(), 60)).toEqual({
      playback: playing({ playing: false }),
      position: 60,
      finished: true,
      message: null,
    });
  });

  it('beendet den Modus „Ende“ mit einem Gute-Nacht-Gruß', () => {
    const result = onEnded(playing({ sleep: 'end', fading: true }), 60);
    expect(result.playback).toMatchObject({ playing: false, sleep: 'off', fading: false });
    expect(result.message).toBe('Geschichte zu Ende. Gute Nacht.');
  });
});

describe('sleepInfo', () => {
  it.each([
    [{ sleep: 'off' }, ''],
    [{ sleep: '15', sleepLeft: 900 }, 'Schlaf-Timer: noch 15:00'],
    [{ sleep: '30', sleepLeft: 61 }, 'Schlaf-Timer: noch 1:01'],
    [{ sleep: 'end' }, 'Stoppt sanft am Ende der Geschichte'],
    [{ sleep: '15', fading: true }, 'Wird sanft ausgeblendet …'],
  ] as const)('%j → %s', (extra, text) => {
    expect(sleepInfo({ ...IDLE_PLAYBACK, ...extra })).toBe(text);
  });
});
