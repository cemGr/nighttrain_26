/** Test-Doubles für alle Ports – deterministisch und von Hand steuerbar. */
import { emptyProgress, type Progress } from '../domain/progress';
import type {
  AudioEvent,
  AudioPlayer,
  Cancel,
  Clock,
  ContentSource,
  Downloader,
  MediaMetadataInfo,
  MediaSession,
  MediaSessionHandlers,
  PlayOutcome,
  ProgressRepository,
  Scheduler,
} from '../ports';

export class FakeClock implements Clock {
  constructor(private current: Date) {}
  now(): Date {
    return new Date(this.current);
  }
  set(date: Date): void {
    this.current = date;
  }
}

type Task = { at: number; task: () => void; every?: number; id: number };

/** Virtuelle Zeit: Aufgaben laufen erst bei advance(). */
export class FakeScheduler implements Scheduler {
  private time = 0;
  private nextId = 0;
  private tasks: Task[] = [];

  after(ms: number, task: () => void): Cancel {
    return this.add({ at: this.time + ms, task, id: this.nextId++ });
  }

  every(ms: number, task: () => void): Cancel {
    return this.add({ at: this.time + ms, task, every: ms, id: this.nextId++ });
  }

  private add(entry: Task): Cancel {
    this.tasks.push(entry);
    return () => {
      this.tasks = this.tasks.filter((t) => t !== entry);
    };
  }

  advance(ms: number): void {
    const end = this.time + ms;
    for (;;) {
      const due = this.tasks
        .filter((t) => t.at <= end)
        .sort((a, b) => a.at - b.at || a.id - b.id)[0];
      if (!due) break;
      this.time = due.at;
      if (due.every) due.at += due.every;
      else this.tasks = this.tasks.filter((t) => t !== due);
      due.task();
    }
    this.time = end;
  }

  monotonicNow(): number {
    return this.time;
  }

  get pending(): number {
    return this.tasks.length;
  }
}

export class InMemoryProgress implements ProgressRepository {
  saved: Progress;
  saves = 0;
  constructor(initial: Progress = emptyProgress()) {
    this.saved = initial;
  }
  load(): Progress {
    return this.saved;
  }
  save(progress: Progress): void {
    this.saved = progress;
    this.saves++;
  }
  clear(): void {
    this.saved = emptyProgress();
  }
}

export class FakeContent implements ContentSource {
  config: unknown = {};
  days: unknown = { days: [] };
  constellation: unknown = {};
  files: Record<string, number> = {};
  failing = new Set<'config' | 'days' | 'constellation'>();

  private respond(kind: 'config' | 'days' | 'constellation', value: unknown): Promise<unknown> {
    return this.failing.has(kind)
      ? Promise.reject(new Error(`${kind} 404`))
      : Promise.resolve(value);
  }
  loadConfig(): Promise<unknown> {
    return this.respond('config', this.config);
  }
  loadDays(): Promise<unknown> {
    return this.respond('days', this.days);
  }
  loadConstellation(): Promise<unknown> {
    return this.respond('constellation', this.constellation);
  }
  probe(url: string): Promise<{ exists: boolean; bytes: number | null }> {
    const bytes = this.files[url];
    return Promise.resolve(
      bytes === undefined ? { exists: false, bytes: null } : { exists: true, bytes },
    );
  }
}

export class FakePlayer implements AudioPlayer {
  source: string | null = null;
  currentTime = 0;
  paused = true;
  volume = 1;
  startAt = 0;
  nextPlay: PlayOutcome = 'playing';
  private listeners = new Set<(event: AudioEvent) => void>();

  load(url: string, startAt: number): void {
    this.source = url;
    this.startAt = startAt;
    this.currentTime = startAt;
  }
  unload(): void {
    this.source = null;
  }
  play(): Promise<PlayOutcome> {
    if (this.nextPlay === 'playing') this.paused = false;
    return Promise.resolve(this.nextPlay);
  }
  pause(): void {
    if (this.paused) return;
    this.paused = true;
    this.emit({ type: 'paused' });
  }
  seek(seconds: number): void {
    this.currentTime = seconds;
  }
  setVolume(volume: number): void {
    this.volume = volume;
  }
  subscribe(listener: (event: AudioEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  emit(event: AudioEvent): void {
    this.listeners.forEach((listener) => listener(event));
  }
}

export class FakeMediaSession implements MediaSession {
  handlers: MediaSessionHandlers | null = null;
  metadata: MediaMetadataInfo | null = null;
  playing = false;
  setHandlers(handlers: MediaSessionHandlers): void {
    this.handlers = handlers;
  }
  setMetadata(info: MediaMetadataInfo): void {
    this.metadata = info;
  }
  setPlaying(playing: boolean): void {
    this.playing = playing;
  }
}

export class FakeDownloader implements Downloader {
  downloads: { url: string; fileName: string }[] = [];
  download(url: string, fileName: string): void {
    this.downloads.push({ url, fileName });
  }
}

/** Wartet, bis alle anstehenden Promises abgearbeitet sind. */
export const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
