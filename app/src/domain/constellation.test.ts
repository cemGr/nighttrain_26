import { describe, expect, it } from 'vitest';
import { DEFAULT_CONSTELLATION, parseConstellation } from './constellation';

const stars = Array.from({ length: 24 }, (_, i) => ({ day: 24 - i, x: (24 - i) * 10, y: 5 }));

describe('parseConstellation', () => {
  it('sortiert 24 Sterne nach Tag', () => {
    const result = parseConstellation({ stars, lines: [[1, 2]] });
    expect(result.stars[0]).toEqual([10, 5]);
    expect(result.stars[23]).toEqual([240, 5]);
    expect(result.lines).toEqual([[1, 2]]);
  });

  it('behält die Standard-Sterne, wenn nicht genau 24 angegeben sind', () => {
    const result = parseConstellation({ stars: stars.slice(1), lines: [[3, 4]] });
    expect(result.stars).toEqual(DEFAULT_CONSTELLATION.stars);
    expect(result.lines).toEqual([[3, 4]]);
  });

  it('filtert ungültige Linien', () => {
    const result = parseConstellation({
      lines: [[1, 2], [0, 3], [4], [5, 'x'], 'kaputt', [24, 23]],
    });
    expect(result.lines).toEqual([
      [1, 2],
      [24, 23],
    ]);
  });

  it('liefert für Unsinn das Standard-Sternbild', () => {
    expect(parseConstellation(undefined)).toEqual(DEFAULT_CONSTELLATION);
    expect(parseConstellation({ stars: 'x', lines: 'y' })).toEqual(DEFAULT_CONSTELLATION);
  });

  it('das Standard-Sternbild hat 24 Sterne', () => {
    expect(DEFAULT_CONSTELLATION.stars).toHaveLength(24);
  });
});
