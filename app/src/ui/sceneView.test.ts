import { describe, expect, it, vi } from 'vitest';
import { initialState, type AppState } from '../application/state';
import { parseDaysFile } from '../domain/daysCatalog';
import {
  emptyProgress,
  markFinished,
  markOpened,
  markVisited,
  withPosition,
  type Progress,
} from '../domain/progress';
import { buildSceneView, type SceneActions, type SceneContext } from './sceneView';

const actions = (): SceneActions => ({
  tapWindow: vi.fn(),
  goToWagon: vi.fn(),
  openActive: vi.fn(),
  togglePlay: vi.fn(),
  closeSheet: vi.fn(),
  skip: vi.fn(),
  setSleep: vi.fn(),
  download: vi.fn(),
  enter: vi.fn(),
  finaleListen: vi.fn(),
  finaleClose: vi.fn(),
  setToday: vi.fn(),
  toggleDev: vi.fn(),
  setTheme: vi.fn(),
  setVisited: vi.fn(),
  setReduced: vi.fn(),
  reset: vi.fn(),
});

const context: SceneContext = {
  greetingText: 'Guten Abend, Mara',
  testMode: false,
  devMode: false,
};

function state(patch: Partial<AppState> = {}, progress: Progress = emptyProgress()): AppState {
  const base = initialState({
    progress: markVisited(progress),
    now: { year: 2026, month: 12, day: 7 },
    testDay: null,
    theme: null,
    reducedMotion: false,
    devOpen: true,
  });
  return {
    ...base,
    loaded: true,
    catalog: parseDaysFile({
      days: [
        {
          day: 3,
          title: 'Ida',
          chapter: 'Schlossgarten',
          teaser: 'Blumen',
          duration: 60,
          audio: 'audio/03.mp3',
        },
        { day: 18, title: 'Licht', duration: 60, audio: null },
      ],
    }),
    ...patch,
  };
}

const view = (s: AppState, a = actions(), c = context) => buildSceneView(s, a, c);

describe('Fenster', () => {
  it('ordnet 24 Fenster auf 4 Waggons mit römischen Nummern', () => {
    const v = view(state());
    expect(v.wagons.map((w) => w.roman)).toEqual(['I', 'II', 'III', 'IV']);
    expect(v.wagons.map((w) => w.windows.length)).toEqual([6, 6, 6, 6]);
    expect(v.wagons[3]?.tree).toBe(true);
  });

  it('beschreibt Zustand und Optik eines Fensters', () => {
    const progress = markFinished(markOpened(markOpened(emptyProgress(), 1), 2), 1);
    const [w1, w2, , , , ,] = view(state({}, progress)).wagons[0]?.windows ?? [];
    const w7 = view(state({}, progress)).wagons[1]?.windows[0];
    expect(w1).toMatchObject({
      d: 1,
      label: 'Fenster 1, geöffnet, fertig gehört',
      lightOp: 1,
      badgeOp: 1,
    });
    expect(w2).toMatchObject({ d: 2, blindT: 'scaleY(0.16)', numColor: 'var(--ink)', badgeOp: 0 });
    expect(w7).toMatchObject({
      d: 7,
      label: 'Fenster 7, heute verfügbar',
      haloOp: 1,
      pulse: 'nzPulse 4.8s ease-in-out infinite',
    });
  });

  it('gesperrte Fenster sind blasser und ohne Zeiger', () => {
    const w8 = view(state()).wagons[1]?.windows[1];
    expect(w8).toMatchObject({ numOp: 0.55, cursor: 'default', lightOp: 0 });
  });

  it('ein Tipp ruft die Aktion mit dem Tag auf', () => {
    const a = actions();
    view(state(), a).wagons[0]?.windows[2]?.onTap();
    expect(a.tapWindow).toHaveBeenCalledWith(3);
  });

  it('bei reduzierter Bewegung gibt es kein Pulsieren und keine Jalousie-Animation', () => {
    const v = view(state({ reducedMotion: true }, markOpened(emptyProgress(), 1)));
    expect(v.wagons[0]?.windows[0]).toMatchObject({ blindT: 'scaleY(1)', blindOp: 0 });
    expect(v.wagons[1]?.windows[0]).toMatchObject({ haloOp: 0.7, pulse: 'none' });
  });
});

describe('Status und Countdown', () => {
  it('zählt geöffnete Fenster bzw. Lichter', () => {
    const progress = markOpened(markOpened(emptyProgress(), 1), 2);
    expect(view(state({}, progress)).statusText).toBe('2 von 24 Fenstern geöffnet');
    expect(view(state({ theme: 'weihnacht' }, progress)).statusText).toBe(
      '2 von 24 Lichtern entzündet',
    );
  });

  it('zeigt vor dem Start die verbleibenden Tage', () => {
    const v = view(state({ today: 0, todayDate: { year: 2026, month: 11, day: 28 } }));
    expect(v).toMatchObject({
      isCountdown: true,
      cdDays: 3,
      cdUnit: 'Tage',
      statusText: 'Noch kein Fenster geöffnet',
    });
    const festive = view(
      state({ today: 0, theme: 'weihnacht', todayDate: { year: 2026, month: 11, day: 30 } }),
    );
    expect(festive).toMatchObject({
      cdDays: 1,
      cdUnit: 'Nacht',
      statusText: 'Noch kein Licht entzündet',
    });
  });

  it('die Waggon-Punkte zeigen den sichtbaren Waggon', () => {
    const a = actions();
    const s = state();
    const v = view({ ...s, ui: { ...s.ui, activeWagon: 1 } }, a);
    expect(v.dots.map((d) => d.current)).toEqual(['false', 'true', 'false', 'false']);
    v.dots[2]?.onClick();
    expect(a.goToWagon).toHaveBeenCalledWith(2);
  });
});

describe('Fahrkarte und Player', () => {
  const playing = (patch: Partial<AppState> = {}) =>
    state(
      {
        playback: { day: 3, playing: true, sleep: 'off', sleepLeft: 0, fading: false },
        sizes: { 3: 9_437_184 },
        ...patch,
      },
      withPosition(markOpened(emptyProgress(), 3), 3, 15),
    );

  it('füllt die Fahrkarte', () => {
    const v = view(playing());
    expect(v).toMatchObject({
      nn: '03',
      sheetAria: 'Fahrkarte Nr. 03',
      dateStr: '3. Dezember',
      bookTitle: 'Ida',
      chapter: 'Schlossgarten',
      durStr: '1:00 Min.',
      fileInfo: 'MP3 · 9 MB',
      timeCur: '0:15',
      timeRem: '−0:45',
      posInt: 15,
      durInt: 60,
      ratio: 0.25,
      thumbX: '79.0',
      playAria: 'Pause',
      missing: false,
    });
  });

  it('zeigt den Mini-Player nur bei geschlossener Fahrkarte', () => {
    expect(view(playing())).toMatchObject({
      miniOp: 1,
      miniTitle: 'Nr. 03 · Ida',
      miniSub: 'Schlossgarten · 0:15 / 1:00',
    });
    const s = playing();
    expect(view({ ...s, ui: { ...s.ui, sheetOpen: true } }).miniOp).toBe(0);
  });

  it('markiert den gewählten Schlaf-Timer', () => {
    const a = actions();
    const v = view(
      playing({ playback: { day: 3, playing: true, sleep: '30', sleepLeft: 1800, fading: false } }),
      a,
    );
    expect(v.sleepOpts.map((o) => o.on)).toEqual(['false', 'false', 'true', 'false']);
    expect(v.sleepInfo).toBe('Schlaf-Timer: noch 30:00');
    v.sleepOpts[3]?.onClick();
    expect(a.setSleep).toHaveBeenCalledWith('end');
  });

  it('Tasten am Regler springen in Sekunden', () => {
    const a = actions();
    const v = view(playing(), a);
    const press = (key: string) =>
      v.seekKey({ key, preventDefault: vi.fn() } as unknown as KeyboardEvent);
    press('ArrowRight');
    press('PageDown');
    press('Home');
    press('End');
    press('x');
    expect(a.skip).toHaveBeenNthCalledWith(1, 5);
    expect(a.skip).toHaveBeenNthCalledWith(2, -60);
    expect(a.skip).toHaveBeenNthCalledWith(3, -1e9);
    expect(a.skip).toHaveBeenNthCalledWith(4, 1e9);
    expect(a.skip).toHaveBeenCalledTimes(4);
  });

  it('der Mini-Player reagiert auf Enter und Leertaste', () => {
    const a = actions();
    const v = view(playing(), a);
    v.miniKey({ key: 'Enter', preventDefault: vi.fn() } as unknown as KeyboardEvent);
    v.miniKey({ key: 'a', preventDefault: vi.fn() } as unknown as KeyboardEvent);
    expect(a.openActive).toHaveBeenCalledTimes(1);
    const stop = vi.fn();
    v.miniToggle({ stopPropagation: stop } as unknown as MouseEvent);
    expect(stop).toHaveBeenCalled();
    expect(a.togglePlay).toHaveBeenCalled();
  });

  it('ohne Aufnahme ist der Player gedimmt und Download wirkungslos', () => {
    const a = actions();
    const v = view(
      state({ playback: { day: 18, playing: false, sleep: 'off', sleepLeft: 0, fading: false } }),
      a,
    );
    expect(v).toMatchObject({ missing: true, playerOp: 0.4, playerPE: 'none', fileInfo: '' });
    v.download();
    expect(a.download).not.toHaveBeenCalled();
  });
});

describe('Szene', () => {
  it('Wetter und Kulisse hängen vom gewählten Tag ab', () => {
    const on = (day: number) =>
      view(state({ playback: { day, playing: false, sleep: 'off', sleepLeft: 0, fading: false } }));
    expect(on(18)).toMatchObject({ clearOp: 1, snowOp: 0 });
    expect(on(11)).toMatchObject({ heavyOp: 1, snowOp: 1 });
    expect(on(10)).toMatchObject({ fogOp: 1, fogAnim: 'nzFog 18s ease-in-out infinite alternate' });
    expect(on(3).landmarks.find((l) => l.op > 0)?.op).toBe(0.5);
  });

  it('ohne Schnee in der Konfiguration oder bei reduzierter Bewegung schneit es nicht', () => {
    expect(view(state({ reducedMotion: true })).snowOp).toBe(0);
    const s = state();
    expect(view({ ...s, config: { ...s.config, snow: false } }).snowOp).toBe(0);
  });

  it('der Mond nimmt mit geöffneten Fenstern zu', () => {
    expect(view(state()).moonLabel).toBe('Mond, 7 % beleuchtet');
    let progress = emptyProgress();
    for (let d = 1; d <= 12; d++) progress = markOpened(progress, d);
    expect(view(state({}, progress)).moonLabel).toBe('Mond, 50 % beleuchtet');
  });

  it('Sterne leuchten nach dem Öffnen und Linien verbinden leuchtende Sterne', () => {
    const s = state({}, markOpened(markOpened(emptyProgress(), 1), 2));
    const v = view(s);
    expect(v.stars[0]).toMatchObject({ d: 1, coreOp: 1, haloOp: 0.85 });
    expect(v.stars[3]).toMatchObject({ d: 4, coreOp: 0.42, coreS: 0.5 });
    expect(v.lines[0]).toMatchObject({ sx: 1, op: 0.55 });
    expect(v.lines[1]).toMatchObject({ sx: 0, op: 0 });
  });

  it('Begrüßung und Testmodus-Badge', () => {
    const s = state();
    const v = view({ ...s, ui: { ...s.ui, greeting: true } }, actions(), {
      ...context,
      testMode: true,
    });
    expect(v).toMatchObject({
      greetOp: 1,
      greetText: 'Guten Abend, Mara',
      testMode: true,
      testLabel: '7. Dezember',
    });
  });
});

describe('Dev-Panel', () => {
  it('bietet Theme, Besuch und Bewegung zur Auswahl', () => {
    const a = actions();
    const v = view(state(), a, { ...context, devMode: true });
    expect(v.showDev).toBe(true);
    expect(v.themeOpts.map((o) => o.label)).toEqual(['Lila', 'Mint', 'Weihnacht']);
    v.themeOpts[1]?.onClick();
    v.visitOpts[0]?.onClick();
    v.motionOpts[1]?.onClick();
    v.onToday({ currentTarget: { value: '12' } } as unknown as Event);
    expect(a.setTheme).toHaveBeenCalledWith('mint');
    expect(a.setVisited).toHaveBeenCalledWith(false);
    expect(a.setReduced).toHaveBeenCalledWith(true);
    expect(a.setToday).toHaveBeenCalledWith(12);
  });
});
