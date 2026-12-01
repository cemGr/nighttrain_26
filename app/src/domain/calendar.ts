/**
 * Kalenderlogik: Welcher Adventstag ist heute, welches Fenster ist offen?
 * Rein und deterministisch – die aktuelle Zeit kommt immer von außen.
 */
import { DAY_COUNT } from './days';
import { isFinished, isOpened, type Progress } from './progress';

export type CalendarDate = Readonly<{ year: number; month: number; day: number }>;

/** 0 = vor dem Start, 1 … 24 = Adventstag (danach bleibt es bei 24). */
export type CalendarDay = number;

export type WindowState = 'locked' | 'today' | 'available' | 'opened' | 'finished';

const MS_PER_DAY = 86_400_000;
const toEpochDay = (date: CalendarDate): number =>
  Date.UTC(date.year, date.month - 1, date.day) / MS_PER_DAY;
const fromEpochDay = (epochDay: number): CalendarDate => {
  const d = new Date(epochDay * MS_PER_DAY);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
};

export function parseIsoDate(text: string): CalendarDate {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (match) {
    const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
    const roundTrip = fromEpochDay(toEpochDay(date));
    if (roundTrip.month === date.month && roundTrip.day === date.day) return date;
  }
  throw new Error(`Ungültiges Datum „${text}“ – erwartet wird JJJJ-MM-TT.`);
}

/** Kalenderdatum eines Zeitpunkts in einer IANA-Zeitzone (z. B. „Europe/Berlin“). */
export function zonedDate(instant: Date, timeZone: string): CalendarDate {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((p) => p.type === type)?.value);
  return { year: part('year'), month: part('month'), day: part('day') };
}

export const daysBetween = (from: CalendarDate, to: CalendarDate): number =>
  toEpochDay(to) - toEpochDay(from);

export const addDays = (date: CalendarDate, days: number): CalendarDate =>
  fromEpochDay(toEpochDay(date) + days);

export function calendarDay(today: CalendarDate, start: CalendarDate): CalendarDay {
  const offset = daysBetween(start, today);
  return offset < 0 ? 0 : Math.min(DAY_COUNT, offset + 1);
}

export function windowState(day: number, today: CalendarDay, progress: Progress): WindowState {
  if (day > today) return 'locked';
  if (isOpened(progress, day)) return isFinished(progress, day) ? 'finished' : 'opened';
  return day === today ? 'today' : 'available';
}

/** Jeder Waggon hat 6 Fenster; -1 steht für die Lok (vor dem Start). */
export const wagonOfDay = (day: CalendarDay): number => (day <= 0 ? -1 : Math.floor((day - 1) / 6));

export function greeting(hour: number, name: string): string {
  const salutation =
    hour < 11 ? 'Guten Morgen' : hour < 17 ? 'Guten Tag' : hour < 22 ? 'Guten Abend' : 'Gute Nacht';
  return `${salutation}, ${name}`;
}

/** Datum, das ein simulierter Kalendertag (Testmodus) darstellt; Tag 0 = drei Tage vor dem Start. */
export const simulatedDate = (day: CalendarDay, start: CalendarDate): CalendarDate =>
  addDays(start, day <= 0 ? -3 : Math.min(DAY_COUNT, day) - 1);

/** Stunde (0–23) eines Zeitpunkts in einer Zeitzone. */
export function hourIn(instant: Date, timeZone: string): number {
  const hour = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', hourCycle: 'h23' })
    .formatToParts(instant)
    .find((part) => part.type === 'hour')?.value;
  return Number(hour);
}
