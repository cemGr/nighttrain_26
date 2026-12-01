import { describe, expect, it } from 'vitest';
import {
  emptyProgress,
  isFinished,
  isOpened,
  markFinaleSeen,
  markFinished,
  markOpened,
  markVisited,
  openedCount,
  positionOf,
  restoreProgress,
  withPosition,
} from './progress';

describe('restoreProgress', () => {
  it('liefert einen leeren Fortschritt für nichts oder Unsinn', () => {
    expect(restoreProgress(null)).toEqual(emptyProgress());
    expect(restoreProgress('kaputt')).toEqual(emptyProgress());
    expect(restoreProgress([1, 2])).toEqual(emptyProgress());
  });

  it('übernimmt das Format der ersten Version (nachtzug-state-v1)', () => {
    const v1 = {
      opened: { '1': true, '2': true },
      finished: { '1': true },
      positions: { '2': 372.4 },
      visited: true,
      finaleSeen: false,
    };
    const progress = restoreProgress(v1);
    expect(isOpened(progress, 2)).toBe(true);
    expect(isFinished(progress, 1)).toBe(true);
    expect(positionOf(progress, 2)).toBe(372.4);
    expect(progress.visited).toBe(true);
  });

  it('verkraftet fehlende oder falsch typisierte Unterobjekte', () => {
    expect(restoreProgress({ opened: [1, 2], positions: 'x' })).toEqual(emptyProgress());
  });

  it('verwirft ungültige Tage und Werte', () => {
    const progress = restoreProgress({
      opened: { '0': true, '25': true, '3': 'ja', '4': true, x: true },
      positions: { '4': -5, '5': 'NaN', '6': 12 },
      visited: 'yes',
    });
    expect(progress.opened).toEqual({ 4: true });
    expect(progress.positions).toEqual({ 6: 12 });
    expect(progress.visited).toBe(false);
  });
});

describe('Änderungen', () => {
  it('sind unveränderlich', () => {
    const before = emptyProgress();
    const after = markOpened(before, 3);
    expect(before.opened).toEqual({});
    expect(isOpened(after, 3)).toBe(true);
  });

  it('merken geöffnete, gehörte Fenster und Positionen', () => {
    let p = emptyProgress();
    p = markOpened(p, 1);
    p = markOpened(p, 2);
    p = markFinished(p, 1);
    p = withPosition(p, 2, 61.5);
    p = markVisited(p);
    p = markFinaleSeen(p);
    expect(openedCount(p)).toBe(2);
    expect(isFinished(p, 1)).toBe(true);
    expect(isFinished(p, 2)).toBe(false);
    expect(positionOf(p, 2)).toBe(61.5);
    expect(positionOf(p, 3)).toBe(0);
    expect(p.visited && p.finaleSeen).toBe(true);
  });

  it('geben dasselbe Objekt zurück, wenn sich nichts ändert', () => {
    const p = markOpened(emptyProgress(), 1);
    expect(markOpened(p, 1)).toBe(p);
    const seen = markFinaleSeen(markVisited(p));
    expect(markVisited(seen)).toBe(seen);
    expect(markFinaleSeen(seen)).toBe(seen);
    expect(markFinished(markFinished(p, 1), 1)).toEqual(markFinished(p, 1));
  });

  it('lassen sich als JSON im alten Format speichern', () => {
    const p = withPosition(markOpened(emptyProgress(), 7), 7, 12);
    expect(JSON.parse(JSON.stringify(p))).toEqual({
      opened: { '7': true },
      finished: {},
      positions: { '7': 12 },
      visited: false,
      finaleSeen: false,
    });
  });
});
