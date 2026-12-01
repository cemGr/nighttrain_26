/** Der gesamte Anwendungszustand – unveränderlich, wird nur vom Store ersetzt. */
import {
  calendarDay,
  simulatedDate,
  type CalendarDate,
  type CalendarDay,
} from '../domain/calendar';
import { DEFAULT_CONFIG, type AppConfig, type Theme } from '../domain/config';
import { DEFAULT_CONSTELLATION, type Constellation } from '../domain/constellation';
import type { Catalog } from '../domain/daysCatalog';
import { IDLE_PLAYBACK, type Playback } from '../domain/playback';
import type { DayFlags, Progress } from '../domain/progress';

export type Toast = Readonly<{ text: string; visible: boolean }>;

export type Finale = Readonly<{
  active: boolean;
  /** Wie viele Lichter (0-basiert) schon brennen; -1 = noch keins. */
  step: number;
  glow: boolean;
  card: boolean;
}>;

export const NO_FINALE: Finale = { active: false, step: -1, glow: false, card: false };

export type UiState = Readonly<{
  showWelcome: boolean;
  welcomeFading: boolean;
  greeting: boolean;
  sheetOpen: boolean;
  /** Während der Öffnungszeremonie sind weitere Fenster gesperrt. */
  busy: boolean;
  shakingDay: number | null;
  toast: Toast;
  /** Sterne, die nach der Zeremonie leuchten. */
  revealed: DayFlags;
  finale: Finale;
  activeWagon: number;
  devOpen: boolean;
}>;

export type AppState = Readonly<{
  loaded: boolean;
  config: AppConfig;
  catalog: Catalog;
  constellation: Constellation;
  todayDate: CalendarDate;
  today: CalendarDay;
  theme: Theme;
  reducedMotion: boolean;
  progress: Progress;
  playback: Playback;
  /** Echte Längen aus den Audio-Metadaten. */
  durations: Readonly<Record<number, number>>;
  /** Dateigrößen in Bytes (null = wird ermittelt). */
  sizes: Readonly<Record<number, number | null>>;
  /** Aufnahmen, die nicht geladen werden konnten. */
  failed: DayFlags;
  ui: UiState;
}>;

export type InitialStateInput = {
  progress: Progress;
  now: CalendarDate;
  testDay: number | null;
  theme: Theme | null;
  reducedMotion: boolean;
  devOpen: boolean;
};

export function todayFor(
  config: AppConfig,
  now: CalendarDate,
  testDay: number | null,
): { todayDate: CalendarDate; today: CalendarDay } {
  const todayDate = testDay === null ? now : simulatedDate(testDay, config.startDate);
  return { todayDate, today: calendarDay(todayDate, config.startDate) };
}

export function initialUi(progress: Progress, devOpen: boolean): UiState {
  return {
    showWelcome: !progress.visited,
    welcomeFading: false,
    greeting: false,
    sheetOpen: false,
    busy: false,
    shakingDay: null,
    toast: { text: '', visible: false },
    revealed: { ...progress.opened },
    finale: NO_FINALE,
    activeWagon: -1,
    devOpen,
  };
}

export function initialState(input: InitialStateInput): AppState {
  const config = DEFAULT_CONFIG;
  return {
    loaded: false,
    config,
    catalog: {},
    constellation: DEFAULT_CONSTELLATION,
    ...todayFor(config, input.now, input.testDay),
    theme: input.theme ?? config.theme,
    reducedMotion: input.reducedMotion,
    progress: input.progress,
    playback: IDLE_PLAYBACK,
    durations: {},
    sizes: {},
    failed: {},
    ui: initialUi(input.progress, input.devOpen),
  };
}
