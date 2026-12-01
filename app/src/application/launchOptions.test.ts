import { describe, expect, it } from 'vitest';
import { STATE_KEY, TEST_STATE_KEY, parseLaunchOptions, searchWithoutReset } from './launchOptions';

describe('parseLaunchOptions', () => {
  it('ohne Parameter: echter Betrieb', () => {
    expect(parseLaunchOptions('')).toEqual({
      testDay: null,
      dev: false,
      theme: null,
      reset: false,
      storageKey: STATE_KEY,
    });
  });

  it('?test=N simuliert einen Tag und nutzt eigenen Speicher', () => {
    expect(parseLaunchOptions('?test=7')).toMatchObject({ testDay: 7, storageKey: TEST_STATE_KEY });
  });

  it.each([
    ['?test=', 0],
    ['?test=abc', 0],
    ['?test=-3', 0],
    ['?test=99', 24],
  ])('%s → Tag %i', (search, day) => {
    expect(parseLaunchOptions(search).testDay).toBe(day);
  });

  it('?dev=1 aktiviert das Vorschau-Panel im Testspeicher', () => {
    expect(parseLaunchOptions('?dev=1')).toMatchObject({ dev: true, storageKey: TEST_STATE_KEY });
  });

  it('?theme= nur für bekannte Themes', () => {
    expect(parseLaunchOptions('?theme=mint').theme).toBe('mint');
    expect(parseLaunchOptions('?theme=pink').theme).toBeNull();
  });

  it('?reset=1 wird erkannt', () => {
    expect(parseLaunchOptions('?reset=1').reset).toBe(true);
  });
});

describe('searchWithoutReset', () => {
  it('entfernt nur reset', () => {
    expect(searchWithoutReset('?test=3&reset=1')).toBe('?test=3');
    expect(searchWithoutReset('?reset=1')).toBe('');
  });
});
