/**
 * Fortschritt der Hörerin/des Hörers: geöffnete und gehörte Fenster, Hörpositionen.
 * Das JSON-Format ist identisch mit dem der ersten Version (localStorage „nachtzug-state-v1“).
 */
import { isDayNumber } from './days';
import { isNonNegativeNumber, isRecord } from './guards';

export type DayFlags = Readonly<Record<number, true>>;

export type Progress = Readonly<{
  opened: DayFlags;
  finished: DayFlags;
  positions: Readonly<Record<number, number>>;
  visited: boolean;
  finaleSeen: boolean;
}>;

export function emptyProgress(): Progress {
  return { opened: {}, finished: {}, positions: {}, visited: false, finaleSeen: false };
}

function restoreFlags(raw: unknown): DayFlags {
  if (!isRecord(raw)) return {};
  const flags: Record<number, true> = {};
  for (const [key, value] of Object.entries(raw)) {
    const day = Number(key);
    if (isDayNumber(day) && value === true) flags[day] = true;
  }
  return flags;
}

function restorePositions(raw: unknown): Record<number, number> {
  if (!isRecord(raw)) return {};
  const positions: Record<number, number> = {};
  for (const [key, value] of Object.entries(raw)) {
    const day = Number(key);
    if (isDayNumber(day) && isNonNegativeNumber(value)) {
      positions[day] = value;
    }
  }
  return positions;
}

/** Liest gespeicherten Fortschritt nachsichtig ein: Ungültiges wird verworfen, nie ein Fehler geworfen. */
export function restoreProgress(raw: unknown): Progress {
  if (!isRecord(raw)) return emptyProgress();
  return {
    opened: restoreFlags(raw.opened),
    finished: restoreFlags(raw.finished),
    positions: restorePositions(raw.positions),
    visited: raw.visited === true,
    finaleSeen: raw.finaleSeen === true,
  };
}

export const isOpened = (progress: Progress, day: number): boolean => progress.opened[day] === true;
export const isFinished = (progress: Progress, day: number): boolean =>
  progress.finished[day] === true;
export const positionOf = (progress: Progress, day: number): number => progress.positions[day] ?? 0;
export const openedCount = (progress: Progress): number => Object.keys(progress.opened).length;

export function markOpened(progress: Progress, day: number): Progress {
  return isOpened(progress, day)
    ? progress
    : { ...progress, opened: { ...progress.opened, [day]: true } };
}

export function markFinished(progress: Progress, day: number): Progress {
  return isFinished(progress, day)
    ? progress
    : { ...progress, finished: { ...progress.finished, [day]: true } };
}

export function withPosition(progress: Progress, day: number, seconds: number): Progress {
  return { ...progress, positions: { ...progress.positions, [day]: seconds } };
}

export const markVisited = (progress: Progress): Progress =>
  progress.visited ? progress : { ...progress, visited: true };

export const markFinaleSeen = (progress: Progress): Progress =>
  progress.finaleSeen ? progress : { ...progress, finaleSeen: true };
