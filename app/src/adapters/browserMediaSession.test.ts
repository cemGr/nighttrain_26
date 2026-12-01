import { describe, expect, it, vi } from 'vitest';
import { BrowserMediaSession } from './browserMediaSession';

function fakeSession(unsupported: string[] = []) {
  const handlers = new Map<string, ((details: { seekTime?: number }) => void) | null>();
  return {
    handlers,
    metadata: null as unknown,
    playbackState: 'none',
    setActionHandler: vi.fn(
      (action: string, handler: ((details: { seekTime?: number }) => void) | null) => {
        if (unsupported.includes(action)) throw new Error('nicht unterstützt');
        handlers.set(action, handler);
      },
    ),
  };
}

class FakeMetadata {
  constructor(public init: unknown) {}
}

describe('BrowserMediaSession', () => {
  it('verbindet die Sperrbildschirm-Tasten', () => {
    const session = fakeSession();
    const media = new BrowserMediaSession(
      session as unknown as MediaSession,
      FakeMetadata as never,
    );
    const play = vi.fn();
    const pause = vi.fn();
    const seekBy = vi.fn();
    const seekTo = vi.fn();
    media.setHandlers({ play, pause, seekBy, seekTo });

    session.handlers.get('play')?.({});
    session.handlers.get('pause')?.({});
    session.handlers.get('seekbackward')?.({});
    session.handlers.get('seekforward')?.({});
    session.handlers.get('seekto')?.({ seekTime: 30 });
    session.handlers.get('seekto')?.({});
    expect(play).toHaveBeenCalled();
    expect(pause).toHaveBeenCalled();
    expect(seekBy.mock.calls).toEqual([[-15], [15]]);
    expect(seekTo.mock.calls).toEqual([[30]]);
  });

  it('überspringt Aktionen, die der Browser nicht kennt', () => {
    const session = fakeSession(['seekto']);
    const media = new BrowserMediaSession(
      session as unknown as MediaSession,
      FakeMetadata as never,
    );
    media.setHandlers({ play: vi.fn(), pause: vi.fn(), seekBy: vi.fn(), seekTo: vi.fn() });
    expect([...session.handlers.keys()]).toEqual(['play', 'pause', 'seekbackward', 'seekforward']);
  });

  it('setzt Titel, Bild und Status', () => {
    const session = fakeSession();
    const media = new BrowserMediaSession(
      session as unknown as MediaSession,
      FakeMetadata as never,
    );
    media.setMetadata({ title: 'T', artist: 'A', album: 'B' });
    expect((session.metadata as FakeMetadata).init).toMatchObject({
      title: 'T',
      artist: 'A',
      album: 'B',
    });
    media.setPlaying(true);
    expect(session.playbackState).toBe('playing');
    media.setPlaying(false);
    expect(session.playbackState).toBe('paused');
  });

  it('tut nichts, wenn der Browser keine Media Session kennt', () => {
    const media = new BrowserMediaSession(undefined, undefined);
    expect(() => {
      media.setHandlers({ play() {}, pause() {}, seekBy() {}, seekTo() {} });
      media.setMetadata({ title: '', artist: '', album: '' });
      media.setPlaying(true);
    }).not.toThrow();
  });
});
