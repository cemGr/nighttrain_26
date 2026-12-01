import type { AudioEvent, AudioPlayer, PlayOutcome } from '../ports';

/** Der Teil von HTMLAudioElement, den wir brauchen – so lässt sich der Adapter ohne Browser testen. */
export type MediaElement = Pick<
  HTMLAudioElement,
  | 'currentTime'
  | 'duration'
  | 'paused'
  | 'ended'
  | 'volume'
  | 'readyState'
  | 'preload'
  | 'src'
  | 'load'
  | 'play'
  | 'pause'
  | 'removeAttribute'
  | 'getAttribute'
  | 'addEventListener'
>;

const HAVE_METADATA = 1;

export class HtmlAudioPlayer implements AudioPlayer {
  private readonly listeners = new Set<(event: AudioEvent) => void>();
  private pendingSeek: number | null = null;
  private currentSource: string | null = null;

  constructor(private readonly element: MediaElement) {
    element.preload = 'metadata';
    element.addEventListener('loadedmetadata', () => this.onMetadata());
    element.addEventListener('playing', () => this.emit({ type: 'playing' }));
    element.addEventListener('pause', () => {
      if (!element.ended) this.emit({ type: 'paused' });
    });
    element.addEventListener('ended', () => this.emit({ type: 'ended' }));
    element.addEventListener('error', () => {
      if (element.getAttribute('src')) this.emit({ type: 'error' });
    });
  }

  get source(): string | null {
    return this.currentSource;
  }

  get currentTime(): number {
    return this.element.currentTime;
  }

  get paused(): boolean {
    return this.element.paused;
  }

  load(url: string, startAt: number): void {
    this.currentSource = url;
    this.pendingSeek = startAt;
    this.element.src = url;
    this.element.load();
  }

  unload(): void {
    this.currentSource = null;
    this.pendingSeek = null;
    this.element.removeAttribute('src');
    this.element.load();
  }

  async play(): Promise<PlayOutcome> {
    try {
      await this.element.play();
      return 'playing';
    } catch (error) {
      const name = (error as DOMException).name;
      if (name === 'NotAllowedError') return 'blocked';
      // AbortError: ein neues load()/pause() hat das Abspielen unterbrochen – kein Fehler.
      return name === 'AbortError' ? 'playing' : 'failed';
    }
  }

  pause(): void {
    this.element.pause();
  }

  seek(seconds: number): void {
    if (this.element.readyState >= HAVE_METADATA) this.element.currentTime = seconds;
    else this.pendingSeek = seconds;
  }

  setVolume(volume: number): void {
    this.element.volume = Math.max(0, Math.min(1, volume));
  }

  subscribe(listener: (event: AudioEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private onMetadata(): void {
    const { duration } = this.element;
    if (Number.isFinite(duration) && duration > 0) this.emit({ type: 'metadata', duration });
    if (this.pendingSeek !== null) {
      this.element.currentTime = this.pendingSeek;
      this.pendingSeek = null;
    }
  }

  private emit(event: AudioEvent): void {
    this.listeners.forEach((listener) => listener(event));
  }
}
