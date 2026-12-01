/**
 * Ports: Was die Anwendung von der Außenwelt braucht – als Interfaces.
 * Browser-Implementierungen liegen in adapters/, Test-Doubles in test/fakes.ts.
 */
import type { Progress } from '../domain/progress';

/** Aktuelle Zeit. Im Testmodus um ganze Tage verschoben. */
export interface Clock {
  now(): Date;
}

export interface ProgressRepository {
  load(): Progress;
  save(progress: Progress): void;
  clear(): void;
}

/** Rohdaten der Inhaltsdateien; geparst wird in der Anwendung. Fehler werden als Promise-Rejection gemeldet. */
export interface ContentSource {
  loadConfig(): Promise<unknown>;
  loadDays(): Promise<unknown>;
  loadConstellation(): Promise<unknown>;
  /** Existiert die Datei? Wenn ja, wie groß ist sie (Bytes, null = unbekannt)? */
  probe(url: string): Promise<{ exists: boolean; bytes: number | null }>;
}

export type AudioEvent =
  | { type: 'metadata'; duration: number }
  | { type: 'playing' }
  | { type: 'paused' }
  | { type: 'ended' }
  | { type: 'error' };

export type PlayOutcome = 'playing' | 'blocked' | 'failed';

export interface AudioPlayer {
  /** Lädt eine Datei; die Startposition wird angewendet, sobald die Metadaten da sind. */
  load(url: string, startAt: number): void;
  unload(): void;
  play(): Promise<PlayOutcome>;
  pause(): void;
  seek(seconds: number): void;
  setVolume(volume: number): void;
  readonly source: string | null;
  readonly currentTime: number;
  readonly paused: boolean;
  subscribe(listener: (event: AudioEvent) => void): () => void;
}

export type MediaMetadataInfo = { title: string; artist: string; album: string };

export type MediaSessionHandlers = {
  play(): void;
  pause(): void;
  seekBy(seconds: number): void;
  seekTo(seconds: number): void;
};

/** Steuerung über Sperrbildschirm/Kopfhörer. */
export interface MediaSession {
  setHandlers(handlers: MediaSessionHandlers): void;
  setMetadata(info: MediaMetadataInfo): void;
  setPlaying(playing: boolean): void;
}

export type Cancel = () => void;

export interface Scheduler {
  after(ms: number, task: () => void): Cancel;
  every(ms: number, task: () => void): Cancel;
  /** Monotone Zeit in Millisekunden (für Takt-Abstände, unabhängig von der Uhrzeit). */
  monotonicNow(): number;
}

export interface Downloader {
  download(url: string, fileName: string): void;
}
