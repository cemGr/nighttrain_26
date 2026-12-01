import { describe, expect, it } from 'vitest';
import { easeInOutCubic, scrollTargetFor, stageScale, wagonAtScroll } from './geometry';

describe('stageScale', () => {
  it('füllt Handys randlos aus', () => {
    expect(stageScale(390, 844)).toEqual({ scale: 1.055, radius: 0 });
  });

  it('vergrößert auf großen Bildschirmen nicht über 100 % und rundet die Ecken', () => {
    expect(stageScale(1920, 1080)).toEqual({ scale: 1, radius: 22 });
    expect(stageScale(1024, 600)).toEqual({ scale: 0.75, radius: 22 });
  });
});

describe('wagonAtScroll', () => {
  it.each([
    [0, -1],
    [97, -1],
    [98, 0],
    [196, 0],
    [522, 1],
    [1500, 3],
  ])('Scroll %i → Waggon %i', (x, wagon) => {
    expect(wagonAtScroll(x)).toBe(wagon);
  });
});

describe('scrollTargetFor', () => {
  it('Lok links, Waggons in festen Schritten, begrenzt auf die Scrollbreite', () => {
    expect(scrollTargetFor(-1, 1000)).toBe(0);
    expect(scrollTargetFor(0, 1000)).toBe(196);
    expect(scrollTargetFor(2, 1000)).toBe(848);
    expect(scrollTargetFor(3, 1000)).toBe(1000);
  });
});

describe('easeInOutCubic', () => {
  it('beginnt und endet sanft', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBe(0.5);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0.25)).toBeCloseTo(0.0625);
  });
});
