import { describe, expect, it } from 'vitest';
import { parseDaysFile } from '../domain/daysCatalog';
import { emptyProgress, markFinaleSeen, markOpened, withPosition } from '../domain/progress';
import {
  FALLBACK_DURATION,
  activeView,
  countOpened,
  durationOf,
  isLit,
  isMissing,
} from './selectors';
import { initialState, type AppState } from './state';

const base = (patch: Partial<AppState> = {}): AppState => ({
  ...initialState({
    progress: emptyProgress(),
    now: { year: 2026, month: 12, day: 5 },
    testDay: null,
    theme: null,
    reducedMotion: false,
    devOpen: false,
  }),
  catalog: parseDaysFile({
    days: [
      { day: 1, title: 'Eins', chapter: 'A', duration: 120, audio: 'audio/01.m4a' },
      { day: 2, title: 'Zwei', audio: null },
    ],
  }),
  ...patch,
});

describe('durationOf', () => {
  it('bevorzugt die echte Länge, dann days.json, dann einen Platzhalter', () => {
    expect(durationOf(base({ durations: { 1: 118.4 } }), 1)).toBe(118.4);
    expect(durationOf(base(), 1)).toBe(120);
    expect(durationOf(base(), 2)).toBe(FALLBACK_DURATION);
  });
});

describe('isMissing', () => {
  it('fehlt ohne Eintrag, ohne Audio oder nach einem Ladefehler', () => {
    expect(isMissing(base(), 1)).toBe(false);
    expect(isMissing(base(), 2)).toBe(true);
    expect(isMissing(base(), 3)).toBe(true);
    expect(isMissing(base({ failed: { 1: true } }), 1)).toBe(true);
  });
});

describe('isLit', () => {
  it('leuchtet nach der Zeremonie, im Finale oder wenn das Finale gesehen wurde', () => {
    const state = base();
    expect(isLit(state, 4)).toBe(false);
    expect(isLit({ ...state, ui: { ...state.ui, revealed: { 4: true } } }, 4)).toBe(true);
    expect(
      isLit(
        {
          ...state,
          ui: { ...state.ui, finale: { active: true, step: 3, glow: false, card: false } },
        },
        4,
      ),
    ).toBe(true);
    expect(
      isLit(
        {
          ...state,
          ui: { ...state.ui, finale: { active: true, step: 2, glow: false, card: false } },
        },
        4,
      ),
    ).toBe(false);
    expect(isLit({ ...state, progress: markFinaleSeen(state.progress) }, 4)).toBe(true);
  });
});

describe('countOpened', () => {
  it('zählt geöffnete Fenster', () => {
    expect(countOpened(base({ progress: markOpened(markOpened(emptyProgress(), 1), 2) }))).toBe(2);
  });
});

describe('activeView', () => {
  it('beschreibt die gewählte Geschichte samt Dateiinfo', () => {
    const state = base({
      playback: { day: 1, playing: true, sleep: 'off', sleepLeft: 0, fading: false },
      progress: withPosition(emptyProgress(), 1, 30),
      sizes: { 1: 2_097_152 },
    });
    expect(activeView(state)).toMatchObject({
      day: 1,
      missing: false,
      duration: 120,
      position: 30,
      ratio: 0.25,
      playing: true,
      fileInfo: 'M4A · 2 MB',
    });
  });

  it('zeigt ohne Größe nur das Format und ohne Aufnahme nichts', () => {
    const one = base({
      playback: { day: 1, playing: false, sleep: 'off', sleepLeft: 0, fading: false },
    });
    expect(activeView(one).fileInfo).toBe('M4A');
    const two = base({
      playback: { day: 2, playing: false, sleep: 'off', sleepLeft: 0, fading: false },
    });
    expect(activeView(two).fileInfo).toBe('');
  });

  it('fällt ohne Auswahl auf Tag 1 und ohne Eintrag auf einen Platzhalter zurück', () => {
    expect(activeView(base({ catalog: {} })).episode).toEqual({
      day: 1,
      title: 'Fenster 1',
      chapter: '',
      teaser: '',
      duration: 0,
      audio: null,
    });
  });
});
