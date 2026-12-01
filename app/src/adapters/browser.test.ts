import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnchorDownloader, SystemClock, WindowScheduler } from './browser';

afterEach(() => vi.useRealTimers());

describe('WindowScheduler', () => {
  it('führt einmalige und wiederkehrende Aufgaben aus und lässt sich abbrechen', () => {
    vi.useFakeTimers();
    const scheduler = new WindowScheduler();
    const once = vi.fn();
    const repeated = vi.fn();
    scheduler.after(100, once);
    const cancel = scheduler.every(50, repeated);
    vi.advanceTimersByTime(120);
    expect(once).toHaveBeenCalledTimes(1);
    expect(repeated).toHaveBeenCalledTimes(2);
    cancel();
    vi.advanceTimersByTime(200);
    expect(repeated).toHaveBeenCalledTimes(2);

    const cancelled = vi.fn();
    scheduler.after(10, cancelled)();
    vi.advanceTimersByTime(20);
    expect(cancelled).not.toHaveBeenCalled();
    expect(typeof scheduler.monotonicNow()).toBe('number');
  });
});

describe('SystemClock', () => {
  it('liefert die aktuelle Zeit', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-05T10:00:00Z'));
    expect(new SystemClock().now().toISOString()).toBe('2026-12-05T10:00:00.000Z');
  });
});

describe('AnchorDownloader', () => {
  it('lädt über einen temporären Link mit Dateinamen herunter', () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    new AnchorDownloader(document).download('audio/03.mp3', 'Tuerchen-03.mp3');
    const anchor = click.mock.contexts[0] as HTMLAnchorElement;
    expect(anchor.getAttribute('href')).toBe('audio/03.mp3');
    expect(anchor.download).toBe('Tuerchen-03.mp3');
    expect(document.body.contains(anchor)).toBe(false);
  });
});
