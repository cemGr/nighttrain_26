/** Abgeleitete Sichten auf den Zustand – rein, damit UI-Komponenten nichts selbst berechnen müssen. */
import { windowState, type WindowState } from '../domain/calendar';
import { episodeOf, type Episode } from '../domain/daysCatalog';
import { fileExtension, formatMegabytes } from '../domain/format';
import { openedCount, positionOf } from '../domain/progress';
import type { AppState } from './state';

/** Angezeigte Länge, solange weder Metadaten noch days.json eine kennen. */
export const FALLBACK_DURATION = 1110;

export const episodeFor = (state: AppState, day: number): Episode | null =>
  episodeOf(state.catalog, day);

export function durationOf(state: AppState, day: number): number {
  return state.durations[day] || episodeFor(state, day)?.duration || FALLBACK_DURATION;
}

export function isMissing(state: AppState, day: number): boolean {
  const episode = episodeFor(state, day);
  return !episode?.audio || state.failed[day] === true;
}

/** Leuchtet der Stern dieses Tages? */
export function isLit(state: AppState, day: number): boolean {
  const { revealed, finale } = state.ui;
  return (
    revealed[day] === true || state.progress.finaleSeen || (finale.active && finale.step >= day - 1)
  );
}

export const countOpened = (state: AppState): number => openedCount(state.progress);

const LABELS: Record<WindowState, (day: number) => string> = {
  locked: (day) => `Fenster ${day}, gesperrt, öffnet am ${day}. Dezember`,
  available: (day) => `Fenster ${day}, verfügbar, noch nicht geöffnet`,
  today: (day) => `Fenster ${day}, heute verfügbar`,
  opened: (day) => `Fenster ${day}, geöffnet`,
  finished: (day) => `Fenster ${day}, geöffnet, fertig gehört`,
};

export function windowView(
  state: AppState,
  day: number,
): { day: number; state: WindowState; label: string } {
  const current = windowState(day, state.today, state.progress);
  return { day, state: current, label: LABELS[current](day) };
}

export type ActiveView = Readonly<{
  day: number;
  episode: Episode;
  missing: boolean;
  duration: number;
  position: number;
  ratio: number;
  playing: boolean;
  fileInfo: string;
}>;

/** Die Geschichte auf der Fahrkarte bzw. im Mini-Player (Tag 1, solange keine gewählt ist). */
export function activeView(state: AppState): ActiveView {
  const day = state.playback.day ?? 1;
  const episode = episodeFor(state, day) ?? {
    day,
    title: `Fenster ${day}`,
    chapter: '',
    teaser: '',
    duration: 0,
    audio: null,
  };
  const duration = durationOf(state, day);
  const position = Math.min(duration, positionOf(state.progress, day));
  const missing = isMissing(state, day);
  const bytes = state.sizes[day];
  const fileInfo = missing
    ? ''
    : fileExtension(episode.audio).toUpperCase() + (bytes ? ` · ${formatMegabytes(bytes)}` : '');
  return {
    day,
    episode,
    missing,
    duration,
    position,
    ratio: Number((position / duration).toFixed(4)),
    playing: state.playback.playing,
    fileInfo,
  };
}
