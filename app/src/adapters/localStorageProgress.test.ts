import { beforeEach, describe, expect, it } from 'vitest';
import { emptyProgress, markOpened } from '../domain/progress';
import { LocalStorageProgress } from './localStorageProgress';

describe('LocalStorageProgress', () => {
  beforeEach(() => localStorage.clear());

  it('speichert und lädt im Format der ersten Version', () => {
    const repository = new LocalStorageProgress(localStorage, 'nachtzug-state-v1');
    repository.save(markOpened(emptyProgress(), 4));
    expect(JSON.parse(localStorage.getItem('nachtzug-state-v1') ?? '')).toMatchObject({
      opened: { 4: true },
    });
    expect(repository.load().opened).toEqual({ 4: true });
  });

  it('liest vorhandenen Fortschritt der alten Version', () => {
    localStorage.setItem('nachtzug-state-v1', '{"opened":{"1":true},"visited":true}');
    const progress = new LocalStorageProgress(localStorage, 'nachtzug-state-v1').load();
    expect(progress.opened).toEqual({ 1: true });
    expect(progress.visited).toBe(true);
  });

  it('übersteht kaputtes JSON', () => {
    localStorage.setItem('k', '{kaputt');
    expect(new LocalStorageProgress(localStorage, 'k').load()).toEqual(emptyProgress());
  });

  it('löscht nur den eigenen Schlüssel', () => {
    localStorage.setItem('k', '{}');
    localStorage.setItem('anderer', 'x');
    new LocalStorageProgress(localStorage, 'k').clear();
    expect(localStorage.getItem('k')).toBeNull();
    expect(localStorage.getItem('anderer')).toBe('x');
  });

  it('funktioniert auch ohne nutzbaren Speicher (privater Modus)', () => {
    const broken = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {
        throw new Error('SecurityError');
      },
    } as unknown as Storage;
    const repository = new LocalStorageProgress(broken, 'k');
    expect(repository.load()).toEqual(emptyProgress());
    expect(() => repository.save(emptyProgress())).not.toThrow();
    expect(() => repository.clear()).not.toThrow();
  });
});
