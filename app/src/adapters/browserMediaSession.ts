import type {
  MediaMetadataInfo,
  MediaSession as MediaSessionPort,
  MediaSessionHandlers,
} from '../ports';

const ARTWORK = [
  { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
  { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
];

/** Sperrbildschirm- und Kopfhörersteuerung über die Media Session API (wo vorhanden). */
export class BrowserMediaSession implements MediaSessionPort {
  constructor(
    private readonly session: MediaSession | undefined,
    private readonly Metadata: typeof MediaMetadata | undefined,
  ) {}

  setHandlers(handlers: MediaSessionHandlers): void {
    const set = (action: MediaSessionAction, handler: MediaSessionActionHandler) => {
      try {
        this.session?.setActionHandler(action, handler);
      } catch {
        // Aktion wird von diesem Browser nicht unterstützt.
      }
    };
    set('play', () => handlers.play());
    set('pause', () => handlers.pause());
    set('seekbackward', () => handlers.seekBy(-15));
    set('seekforward', () => handlers.seekBy(15));
    set('seekto', (details) => {
      if (details.seekTime !== undefined) handlers.seekTo(details.seekTime);
    });
  }

  setMetadata(info: MediaMetadataInfo): void {
    if (!this.session || !this.Metadata) return;
    this.session.metadata = new this.Metadata({ ...info, artwork: ARTWORK });
  }

  setPlaying(playing: boolean): void {
    if (this.session) this.session.playbackState = playing ? 'playing' : 'paused';
  }
}
