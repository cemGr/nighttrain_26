/** Ein Adventskalender hat 24 Fenster. */
export const DAY_COUNT = 24;

export const isDayNumber = (value: number): boolean =>
  Number.isInteger(value) && value >= 1 && value <= DAY_COUNT;

/** 1 … 24 */
export const ALL_DAYS: readonly number[] = Array.from({ length: DAY_COUNT }, (_, i) => i + 1);
