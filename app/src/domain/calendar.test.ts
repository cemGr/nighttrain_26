import { describe, expect, it } from 'vitest';
import {
  addDays,
  calendarDay,
  daysBetween,
  greeting,
  hourIn,
  parseIsoDate,
  simulatedDate,
  wagonOfDay,
  windowState,
  zonedDate,
} from './calendar';
import { emptyProgress, markFinished, markOpened } from './progress';

const start = parseIsoDate('2026-12-01');

describe('parseIsoDate', () => {
  it('liest JJJJ-MM-TT', () => {
    expect(parseIsoDate('2026-12-01')).toEqual({ year: 2026, month: 12, day: 1 });
  });

  it.each(['01.12.2026', '2026-13-01', '2026-02-30', ''])('lehnt %j ab', (text) => {
    expect(() => parseIsoDate(text)).toThrow(/Datum/);
  });
});

describe('zonedDate', () => {
  it('nimmt das Kalenderdatum in der gewünschten Zeitzone', () => {
    const lateEvening = new Date('2026-12-04T23:30:00Z'); // in Berlin schon der 5.
    expect(zonedDate(lateEvening, 'Europe/Berlin')).toEqual({ year: 2026, month: 12, day: 5 });
    expect(zonedDate(lateEvening, 'America/New_York')).toEqual({ year: 2026, month: 12, day: 4 });
  });
});

describe('daysBetween / addDays', () => {
  it('rechnet über Monats- und Jahresgrenzen', () => {
    expect(daysBetween(start, { year: 2027, month: 1, day: 1 })).toBe(31);
    expect(addDays(start, -3)).toEqual({ year: 2026, month: 11, day: 28 });
    expect(addDays(start, 31)).toEqual({ year: 2027, month: 1, day: 1 });
  });
});

describe('calendarDay', () => {
  it('ist 0 vor dem Start', () => {
    expect(calendarDay({ year: 2026, month: 11, day: 30 }, start)).toBe(0);
  });

  it('zählt ab dem Starttag von 1 bis 24', () => {
    expect(calendarDay(start, start)).toBe(1);
    expect(calendarDay({ year: 2026, month: 12, day: 24 }, start)).toBe(24);
  });

  it('bleibt nach dem 24. auf 24', () => {
    expect(calendarDay({ year: 2027, month: 1, day: 6 }, start)).toBe(24);
  });
});

describe('windowState', () => {
  const progress = markFinished(markOpened(markOpened(emptyProgress(), 1), 2), 1);

  it.each([
    [1, 'finished'],
    [2, 'opened'],
    [3, 'available'],
    [4, 'today'],
    [5, 'locked'],
  ] as const)('Fenster %i am 4. Dezember ist %s', (day, state) => {
    expect(windowState(day, 4, progress)).toBe(state);
  });

  it('ein geöffnetes Fenster in der Zukunft (Testmodus zurückgedreht) ist gesperrt', () => {
    expect(windowState(2, 1, progress)).toBe('locked');
  });
});

describe('wagonOfDay', () => {
  it.each([
    [0, -1],
    [1, 0],
    [6, 0],
    [7, 1],
    [24, 3],
  ])('Tag %i → Waggon %i', (day, wagon) => {
    expect(wagonOfDay(day)).toBe(wagon);
  });
});

describe('greeting', () => {
  it.each([
    [6, 'Guten Morgen, Mara'],
    [11, 'Guten Tag, Mara'],
    [17, 'Guten Abend, Mara'],
    [22, 'Gute Nacht, Mara'],
    [2, 'Guten Morgen, Mara'],
  ])('%i Uhr → %s', (hour, text) => {
    expect(greeting(hour, 'Mara')).toBe(text);
  });
});

describe('simulatedDate', () => {
  it('Tag N liegt N-1 Tage nach dem Start', () => {
    expect(simulatedDate(1, start)).toEqual(start);
    expect(simulatedDate(24, start)).toEqual({ year: 2026, month: 12, day: 24 });
  });

  it('Tag 0 liegt drei Tage vor dem Start (Countdown sichtbar)', () => {
    expect(simulatedDate(0, start)).toEqual({ year: 2026, month: 11, day: 28 });
  });
});

describe('hourIn', () => {
  it('liefert die Stunde in der Zeitzone', () => {
    expect(hourIn(new Date('2026-12-04T23:30:00Z'), 'Europe/Berlin')).toBe(0);
    expect(hourIn(new Date('2026-12-04T19:30:00Z'), 'Europe/Berlin')).toBe(20);
  });
});
