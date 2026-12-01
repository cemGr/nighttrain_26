import { describe, expect, it, vi } from 'vitest';
import type { AudioEvent } from '../ports';
import { HtmlAudioPlayer, type MediaElement } from './htmlAudioPlayer';

/** Minimaler Ersatz für HTMLAudioElement (jsdom kann kein Audio abspielen). */
class FakeElement extends EventTarget implements MediaElement {
  src = '';
  currentTime = 0;
  duration = Number.NaN;
  paused = true;
  ended = false;
  volume = 1;
  readyState = 0;
  preload: MediaElement['preload'] = '';
  playResult: Promise<void> = Promise.resolve();
  load = vi.fn();
  play = vi.fn(() => {
    this.paused = false;
    return this.playResult;
  });
  pause = vi.fn(() => {
    this.paused = true;
  });
  removeAttribute = vi.fn((name: string) => {
    if (name === 'src') this.src = '';
  });
  getAttribute = (name: string) => (name === 'src' && this.src ? this.src : null);
  fire(type: string) {
    this.dispatchEvent(new Event(type));
  }
}

function setup() {
  const element = new FakeElement();
  const player = new HtmlAudioPlayer(element);
  const events: AudioEvent[] = [];
  player.subscribe((event) => events.push(event));
  return { element, player, events };
}

describe('HtmlAudioPlayer', () => {
  it('lädt nur Metadaten vorab', () => {
    expect(setup().element.preload).toBe('metadata');
  });

  it('springt nach dem Laden der Metadaten an die Startposition', () => {
    const { element, player, events } = setup();
    player.load('audio/03.mp3', 42);
    expect(element.src).toBe('audio/03.mp3');
    expect(player.source).toBe('audio/03.mp3');
    expect(element.load).toHaveBeenCalled();

    element.duration = 60;
    element.readyState = 1;
    element.fire('loadedmetadata');
    expect(element.currentTime).toBe(42);
    expect(events).toEqual([{ type: 'metadata', duration: 60 }]);
  });

  it('merkt sich Sprünge vor den Metadaten', () => {
    const { element, player } = setup();
    player.load('audio/03.mp3', 0);
    player.seek(15);
    expect(element.currentTime).toBe(0);
    element.readyState = 1;
    element.fire('loadedmetadata');
    expect(element.currentTime).toBe(15);
  });

  it('springt sofort, wenn die Metadaten schon da sind', () => {
    const { element, player } = setup();
    element.readyState = 1;
    player.seek(20);
    expect(element.currentTime).toBe(20);
  });

  it('meldet unbrauchbare Längen nicht', () => {
    const { element, player, events } = setup();
    player.load('audio/03.mp3', 0);
    element.duration = Number.POSITIVE_INFINITY;
    element.fire('loadedmetadata');
    expect(events).toEqual([]);
  });

  it('übersetzt Abspielergebnisse', async () => {
    const { element, player } = setup();
    await expect(player.play()).resolves.toBe('playing');

    element.playResult = Promise.reject(
      new DOMException('Benutzer muss tippen', 'NotAllowedError'),
    );
    await expect(player.play()).resolves.toBe('blocked');

    element.playResult = Promise.reject(new DOMException('abgebrochen', 'AbortError'));
    await expect(player.play()).resolves.toBe('playing');

    element.playResult = Promise.reject(new DOMException('kaputt', 'NotSupportedError'));
    await expect(player.play()).resolves.toBe('failed');
  });

  it('meldet Wiedergabe-Ereignisse', () => {
    const { element, events } = setup();
    element.fire('playing');
    element.fire('pause');
    element.ended = true;
    element.fire('pause');
    element.fire('ended');
    expect(events).toEqual([{ type: 'playing' }, { type: 'paused' }, { type: 'ended' }]);
  });

  it('meldet Fehler nur bei gesetzter Quelle', () => {
    const { element, player, events } = setup();
    element.fire('error');
    player.load('audio/03.mp3', 0);
    element.fire('error');
    expect(events).toEqual([{ type: 'error' }]);
  });

  it('entlädt die Quelle', () => {
    const { element, player } = setup();
    player.load('audio/03.mp3', 0);
    player.unload();
    expect(element.src).toBe('');
    expect(player.source).toBeNull();
  });

  it('reicht Lautstärke, Pause und Zeit durch', () => {
    const { element, player } = setup();
    player.setVolume(1.7);
    expect(element.volume).toBe(1);
    player.setVolume(0.4);
    expect(element.volume).toBe(0.4);
    element.currentTime = 9;
    expect(player.currentTime).toBe(9);
    player.pause();
    expect(element.pause).toHaveBeenCalled();
    expect(player.paused).toBe(true);
  });

  it('Abmelden beendet die Benachrichtigung', () => {
    const { element, player } = setup();
    const listener = vi.fn();
    const unsubscribe = player.subscribe(listener);
    unsubscribe();
    element.fire('playing');
    expect(listener).not.toHaveBeenCalled();
  });
});
