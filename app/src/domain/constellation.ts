/** Sternbild über dem Zug: ein Stern pro Tag, Linien verbinden Tage. Koordinaten in Pixeln der 360×800-Bühne. */
import { DAY_COUNT, isDayNumber } from './days';
import { isRecord } from './guards';

export type Point = readonly [x: number, y: number];
export type Line = readonly [from: number, to: number];
export type Constellation = Readonly<{ stars: readonly Point[]; lines: readonly Line[] }>;

export const DEFAULT_CONSTELLATION: Constellation = {
  stars: [
    [158, 314],
    [182, 314],
    [158, 282],
    [182, 282],
    [70, 282],
    [270, 282],
    [128, 210],
    [212, 210],
    [98, 210],
    [242, 210],
    [140, 138],
    [200, 138],
    [116, 138],
    [224, 138],
    [112, 262],
    [170, 250],
    [228, 264],
    [132, 182],
    [208, 178],
    [148, 112],
    [194, 106],
    [170, 190],
    [171, 118],
    [170, 52],
  ],
  lines: [
    [1, 2],
    [1, 3],
    [2, 4],
    [3, 4],
    [3, 5],
    [4, 6],
    [5, 7],
    [7, 9],
    [9, 11],
    [11, 13],
    [13, 24],
    [6, 8],
    [8, 10],
    [10, 12],
    [12, 14],
    [14, 24],
    [15, 16],
    [16, 17],
    [18, 22],
    [22, 19],
    [20, 23],
    [23, 21],
  ],
};

type StarEntry = { day: number; x: number; y: number };

const isStarEntry = (value: unknown): value is StarEntry =>
  isRecord(value) &&
  typeof value.day === 'number' &&
  typeof value.x === 'number' &&
  typeof value.y === 'number';

const isLine = (value: unknown): value is Line =>
  Array.isArray(value) &&
  value.length === 2 &&
  value.every((day) => typeof day === 'number' && isDayNumber(day));

export function parseConstellation(raw: unknown): Constellation {
  if (!isRecord(raw)) return DEFAULT_CONSTELLATION;

  const starEntries = Array.isArray(raw.stars) ? raw.stars.filter(isStarEntry) : [];
  const stars =
    starEntries.length === DAY_COUNT
      ? [...starEntries].sort((a, b) => a.day - b.day).map((s): Point => [s.x, s.y])
      : DEFAULT_CONSTELLATION.stars;

  const lines = Array.isArray(raw.lines) ? raw.lines.filter(isLine) : DEFAULT_CONSTELLATION.lines;
  return { stars, lines };
}
