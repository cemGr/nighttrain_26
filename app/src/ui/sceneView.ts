/**
 * View-Model der Szene: übersetzt den Anwendungszustand in die Werte, die die (1:1 aus dem Design
 * übernommenen) Komponenten anzeigen. Rein und getestet – die Komponenten enthalten keine Logik.
 */
import { activeView, countOpened, isLit, windowView } from '../application/selectors';
import type { AppState } from '../application/state';
import { daysBetween } from '../domain/calendar';
import type { Theme } from '../domain/config';
import { ALL_DAYS } from '../domain/days';
import { formatTime, pad2 } from '../domain/format';
import { sleepInfo, type SleepMode } from '../domain/playback';
import {
  CLEAR,
  DUST,
  EVENODD,
  FIGS,
  FLAKES,
  FLAKES2,
  LANDMARKS,
  LM_BY_DAY,
  MOTIFS,
  PASS,
  ROMAN,
  TWINKLE,
  UMB,
} from './art/artwork';

export type SceneActions = {
  tapWindow(day: number): void;
  goToWagon(wagon: number): void;
  openActive(): void;
  togglePlay(): void;
  closeSheet(): void;
  skip(seconds: number): void;
  setSleep(mode: SleepMode): void;
  download(): void;
  enter(): void;
  finaleListen(): void;
  finaleClose(): void;
  toggleDev(): void;
  setTheme(theme: Theme): void;
  setToday(day: number): void;
  setVisited(visited: boolean): void;
  setReduced(reduced: boolean): void;
  reset(): void;
};

export type SceneContext = { greetingText: string; testMode: boolean; devMode: boolean };

const WAGONS = [0, 1, 2, 3];
const SLEEP_OPTIONS: [SleepMode, string][] = [
  ['off', 'Aus'],
  ['15', '15 min'],
  ['30', '30 min'],
  ['end', 'Ende'],
];
const SEEK_KEYS: Record<string, number> = {
  ArrowRight: 5,
  ArrowUp: 5,
  ArrowLeft: -5,
  ArrowDown: -5,
  PageUp: 60,
  PageDown: -60,
  Home: -1e9,
  End: 1e9,
};
/** Breite der Fortschrittsleiste auf der Fahrkarte (px). */
const TRACK_WIDTH = 316;

type Rule = 'evenodd' | 'nonzero';
type AriaBool = 'true' | 'false';
const ariaBool = (value: boolean): AriaBool => (value ? 'true' : 'false');

const opt = (label: string, on: boolean, onClick: () => void) => ({
  label,
  onClick,
  bg: on ? '#3a3a3a' : '#1b1b1b',
});

function windows(state: AppState, actions: SceneActions, wagon: number) {
  const { reducedMotion: red, playback, ui } = state;
  const mode = state.config.windowMotif;
  const dozing = playback.playing && playback.sleep !== 'off';
  return ALL_DAYS.slice(wagon * 6, wagon * 6 + 6).map((d) => {
    const { state: st, label } = windowView(state, d);
    const open = st === 'opened' || st === 'finished';
    const evenOdd = EVENODD.includes(d);
    const figAnim =
      !open || red || mode === 'motive'
        ? 'none'
        : dozing
          ? `nzNod ${6 + (d % 3)}s ease-in-out ${-(d % 5)}s infinite`
          : d % 4 === 1
            ? `nzSway ${9 + (d % 4)}s ease-in-out ${-(d % 7)}s infinite`
            : 'none';
    return {
      d,
      label,
      onTap: () => actions.tapWindow(d),
      motif: MOTIFS[d - 1] ?? '',
      rule: (evenOdd ? 'evenodd' : 'nonzero') as Rule,
      motifOp: open && mode === 'motive' ? 1 : 0,
      fig: (mode === 'figuren' ? FIGS[d - 1] : PASS[(d * 5) % 6]) ?? '',
      figRule: (mode === 'figuren' && evenOdd ? 'evenodd' : 'nonzero') as Rule,
      figOp: open && mode !== 'motive' ? 1 : 0,
      figAnim,
      frostOp: d === 11 && open ? 1 : 0,
      flicker: d === 18 && open && !red ? 'nzFlicker 3.2s ease-in-out infinite' : 'none',
      lightOp: open ? 1 : 0,
      blindT: open && !red ? 'scaleY(0.16)' : 'scaleY(1)',
      blindOp: open && red ? 0 : 1,
      haloOp: st === 'today' ? (red ? 0.7 : 1) : 0,
      pulse: st === 'today' && !red ? 'nzPulse 4.8s ease-in-out infinite' : 'none',
      numColor: open ? 'var(--ink)' : 'var(--text)',
      numOp: st === 'locked' ? 0.55 : 1,
      badgeOp: st === 'finished' ? 1 : 0,
      badgeS: st === 'finished' ? 'scale(1)' : 'scale(.4)',
      shake: ui.shakingDay === d && !red ? 'nzWiggle 600ms ease-in-out' : 'none',
      flareOp: ui.finale.active && ui.finale.step >= d - 1 ? 1 : 0,
      cursor: st === 'locked' ? 'default' : 'pointer',
    };
  });
}

function sky(state: AppState) {
  const red = state.reducedMotion;
  const lit = (d: number) => isLit(state, d);
  const idle = TWINKLE.filter(lit).slice(0, 4);
  const stars = state.constellation.stars.map(([x, y], i) => {
    const d = i + 1;
    const on = lit(d);
    const twinkle = on && !red && (state.playback.playing || idle.includes(d));
    return {
      d,
      x,
      y,
      coreS: on ? (d === 24 ? 1.9 : 1) : 0.5,
      coreOp: on ? 1 : 0.42,
      haloOp: on ? 0.85 : 0,
      anim: twinkle
        ? `nzTwinkle ${5 + (d % 4)}s ease-in-out ${((d * 0.37) % 3).toFixed(2)}s infinite`
        : 'none',
    };
  });
  const point = (d: number) => state.constellation.stars[d - 1] ?? [0, 0];
  const lines = state.constellation.lines.map(([a, b]) => {
    const [from, to] = a > b ? [a, b] : [b, a];
    const [x1, y1] = point(from);
    const [x2, y2] = point(to);
    const on = lit(a) && lit(b);
    return {
      x: x1,
      y: y1,
      len: Math.hypot(x2 - x1, y2 - y1).toFixed(1),
      ang: ((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI).toFixed(2),
      sx: red || on ? 1 : 0,
      op: on ? 0.55 : 0,
    };
  });

  const opened = countOpened(state);
  const { finale } = state.ui;
  const moonFill =
    finale.active || (state.progress.finaleSeen && opened === 24) ? 1 : Math.max(0.07, opened / 24);
  const moonRx = (18 * Math.abs(1 - 2 * moonFill)).toFixed(2);
  return {
    stars,
    lines,
    moonD: `M18 0A18 18 0 0 1 18 36A${moonRx} 18 0 0 ${moonFill < 0.5 ? 0 : 1} 18 0Z`,
    moonHalo: Number((0.35 + 0.65 * moonFill).toFixed(2)),
    moonLabel: `Mond, ${Math.round(moonFill * 100)} % beleuchtet`,
    umbPanels: UMB,
    umbOp: finale.glow ? 1 : 0,
    umbT: finale.glow || red ? 'scale(1)' : 'scale(.2,.06)',
    finaleGlow: finale.glow ? 1 : 0,
    dust: DUST,
    clearStars: CLEAR,
  };
}

function weather(state: AppState) {
  const red = state.reducedMotion;
  const day = state.playback.day;
  const snowPossible = state.config.snow && !red;
  const clear = day === 18;
  const heavyDay = (d: number | null) => d === 11 || d === 16;
  const heavy = snowPossible && !clear && (heavyDay(day) || heavyDay(state.today));
  const snowOn = snowPossible && !clear;
  const fog = day === 10 || day === 17;
  const landmarkKey = day ? LM_BY_DAY[day - 1] : null;
  const flakes = (list: typeof FLAKES, on: boolean) =>
    list.map((f) => ({
      x: f.x,
      size: f.size,
      op: f.op,
      anim: on ? `nzSnow ${f.dur}s linear ${f.delay}s infinite` : 'none',
    }));
  return {
    clearOp: clear ? 1 : 0,
    fogOp: fog ? 1 : 0,
    fogAnim: fog && !red ? 'nzFog 18s ease-in-out infinite alternate' : 'none',
    snowOp: snowOn ? 1 : 0,
    heavyOp: heavy ? 1 : 0,
    flakes: flakes(FLAKES, snowOn),
    heavyFlakes: flakes(FLAKES2, heavy),
    landmarks: Object.entries(LANDMARKS).map(([key, mark]) => ({
      ...mark,
      op: key === landmarkKey ? (key === 'eis' ? 0.8 : 0.5) : 0,
      y: key === landmarkKey ? 0 : 10,
    })),
  };
}

function train(state: AppState, actions: SceneActions) {
  const red = state.reducedMotion;
  const festive = state.theme === 'weihnacht';
  const opened = countOpened(state);
  const { ui, today } = state;
  const countdown = daysBetween(state.todayDate, state.config.startDate);
  return {
    wagons: WAGONS.map((k) => ({
      roman: ROMAN[k] ?? '',
      tree: k === 3,
      treeGlow: isLit(state, 19) ? 1 : 0,
      windows: windows(state, actions, k),
    })),
    dots: WAGONS.map((k) => ({
      label: `Waggon ${k + 1}`,
      current: ariaBool(ui.activeWagon === k),
      onClick: () => actions.goToWagon(k),
      op: ui.activeWagon === k ? 1 : 0.35,
      s: ui.activeWagon === k ? 1.25 : 1,
    })),
    isCountdown: today === 0,
    cdDays: countdown,
    cdUnit: festive ? (countdown === 1 ? 'Nacht' : 'Nächte') : countdown === 1 ? 'Tag' : 'Tage',
    trainGlow: ui.finale.active ? 1 : Number(((opened / 24) * 0.9).toFixed(3)),
    smokeOp: state.playback.playing && !red ? 1 : 0,
    statusText:
      today === 0
        ? festive
          ? 'Noch kein Licht entzündet'
          : 'Noch kein Fenster geöffnet'
        : festive
          ? `${opened} von 24 Lichtern entzündet`
          : `${opened} von 24 Fenstern geöffnet`,
    statusOp: ui.finale.card ? 0 : 1,
    festiveOp: festive ? 1 : 0,
    vl0: opened >= 4 ? 1 : 0,
    vl1: opened >= 8 ? 1 : 0,
    vl2: opened >= 12 ? 1 : 0,
    vl3: opened >= 16 ? 1 : 0,
    vl4: opened >= 20 ? 1 : 0,
    enterLabel: festive ? 'Einsteigen, bitte' : 'Einsteigen',
  };
}

function ticket(state: AppState, actions: SceneActions) {
  const red = state.reducedMotion;
  const { ui } = state;
  const active = activeView(state);
  const { day: d, episode, missing, duration, position, ratio } = active;
  const nn = pad2(d);
  const miniShow =
    !ui.sheetOpen &&
    state.playback.day !== null &&
    !missing &&
    (active.playing || position > 0) &&
    !ui.finale.card &&
    !ui.showWelcome;
  return {
    nn,
    sheetAria: `Fahrkarte Nr. ${nn}`,
    dateStr: `${d}. Dezember`,
    bookTitle: episode.title,
    teaser: episode.teaser,
    chapter: episode.chapter,
    durStr: `${formatTime(duration)} Min.`,
    fileInfo: active.fileInfo,
    missing,
    playerOp: missing ? 0.4 : 1,
    playerPE: missing ? 'none' : 'auto',
    durInt: Math.round(duration),
    posInt: Math.round(position),
    timeCur: formatTime(position),
    timeRem: `−${formatTime(duration - position)}`,
    thumbX: (ratio * TRACK_WIDTH).toFixed(1),
    ratio,
    isPlaying: active.playing,
    notPlaying: !active.playing,
    playAria: active.playing ? 'Pause' : 'Abspielen',
    sleepInfo: sleepInfo(state.playback),
    sleepOpts: SLEEP_OPTIONS.map(([mode, label]) => {
      const on = state.playback.sleep === mode;
      return {
        label,
        on: ariaBool(on),
        onClick: () => actions.setSleep(mode),
        bg: on ? 'var(--light)' : 'var(--chip)',
        color: on ? 'var(--ink)' : 'var(--text)',
      };
    }),
    backOp: ui.sheetOpen ? 1 : 0,
    backPE: ui.sheetOpen ? 'auto' : 'none',
    sheetT: ui.sheetOpen ? 'translateY(0)' : 'translateY(104%)',
    miniY: miniShow ? 0 : 90,
    miniOp: miniShow ? 1 : 0,
    miniPE: miniShow ? 'auto' : 'none',
    miniAria: `Fahrkarte Nr. ${nn} öffnen`,
    miniTitle: `Nr. ${nn} · ${episode.title}`,
    miniSub: `${episode.chapter} · ${formatTime(position)} / ${formatTime(duration)}`,
    toast: ui.toast.text,
    toastOp: ui.toast.visible ? 1 : 0,
    toastY: ui.toast.visible || red ? 0 : 8,
    toastTop: ui.sheetOpen ? 84 : 676,
    togglePlay: () => actions.togglePlay(),
    back15: () => actions.skip(-15),
    fwd15: () => actions.skip(15),
    download: () => {
      if (!missing) actions.download();
    },
    closeSheet: () => actions.closeSheet(),
    openActive: () => actions.openActive(),
    miniKey: (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      actions.openActive();
    },
    miniToggle: (event: MouseEvent) => {
      event.stopPropagation();
      actions.togglePlay();
    },
    seekKey: (event: KeyboardEvent) => {
      const seconds = SEEK_KEYS[event.key];
      if (seconds === undefined) return;
      event.preventDefault();
      actions.skip(seconds);
    },
  };
}

function overlays(state: AppState, actions: SceneActions, context: SceneContext) {
  const red = state.reducedMotion;
  const { ui, config, today } = state;
  const todayLabel = today === 0 ? 'vor Dezember' : `${today}. Dezember`;
  return {
    greetOp: ui.greeting && !ui.showWelcome ? 1 : 0,
    greetText: context.greetingText,
    showWelcome: ui.showWelcome,
    welcomeOp: ui.welcomeFading ? 0 : 1,
    name: config.name,
    dedication: config.dedication,
    enter: () => actions.enter(),
    finalText: config.finalText,
    finalOp: ui.finale.card ? 1 : 0,
    finalY: ui.finale.card || red ? 0 : 14,
    finalPE: ui.finale.card ? 'auto' : 'none',
    finaleListen: () => actions.finaleListen(),
    finaleClose: () => actions.finaleClose(),
    testMode: context.testMode || context.devMode,
    testLabel: todayLabel,
    showDev: context.devMode,
    devOpen: ui.devOpen,
    devCaret: ui.devOpen ? '–' : '+',
    toggleDev: () => actions.toggleDev(),
    themeOpts: [
      opt('Lila', state.theme === 'lila', () => actions.setTheme('lila')),
      opt('Mint', state.theme === 'mint', () => actions.setTheme('mint')),
      opt('Weihnacht', state.theme === 'weihnacht', () => actions.setTheme('weihnacht')),
    ],
    today,
    todayLabel,
    onToday: (event: Event) =>
      actions.setToday(Number((event.currentTarget as HTMLInputElement).value)),
    visitOpts: [
      opt('erster', !state.progress.visited, () => actions.setVisited(false)),
      opt('späterer', state.progress.visited, () => actions.setVisited(true)),
    ],
    motionOpts: [
      opt('aus', !red, () => actions.setReduced(false)),
      opt('an', red, () => actions.setReduced(true)),
    ],
    reset: () => actions.reset(),
  };
}

export function buildSceneView(state: AppState, actions: SceneActions, context: SceneContext) {
  return {
    ...sky(state),
    ...weather(state),
    ...train(state, actions),
    ...ticket(state, actions),
    ...overlays(state, actions, context),
  };
}

export type SceneView = ReturnType<typeof buildSceneView>;
