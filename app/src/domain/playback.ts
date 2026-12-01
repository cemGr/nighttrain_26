/**
 * Wiedergabe-Logik als reine Funktionen: Schlaf-Timer, sanftes Ausblenden, „gehört“-Erkennung.
 * Die Position selbst kommt vom Audio-Player; hier wird nur entschieden, was daraus folgt.
 */
import { formatTime } from './format';

export type SleepMode = 'off' | '15' | '30' | 'end';

export type Playback = Readonly<{
  day: number | null;
  playing: boolean;
  sleep: SleepMode;
  /** Restzeit des Schlaf-Timers in Sekunden (nur bei 15/30). */
  sleepLeft: number;
  fading: boolean;
}>;

export const IDLE_PLAYBACK: Playback = {
  day: null,
  playing: false,
  sleep: 'off',
  sleepLeft: 0,
  fading: false,
};

/** Ab diesem Anteil gilt eine Geschichte als gehört. */
export const FINISHED_RATIO = 0.95;
/** So lange wird vor dem Stopp ausgeblendet. */
export const FADE_SECONDS = 10;

const SLEEP_SECONDS: Record<SleepMode, number> = { off: 0, '15': 900, '30': 1800, end: 0 };

export const MESSAGE_SLEEP_OVER = 'Schlaf-Timer beendet. Gute Nacht.';
export const MESSAGE_STORY_OVER = 'Geschichte zu Ende. Gute Nacht.';

export function selectEpisode(playback: Playback, day: number): Playback {
  return playback.day === day ? playback : { ...IDLE_PLAYBACK, day };
}

/** Wer am Ende auf Abspielen drückt, beginnt von vorn. */
export const resumePosition = (position: number, duration: number): number =>
  position >= duration - 0.5 ? 0 : position;

export const clampPosition = (position: number, duration: number): number =>
  Math.max(0, Math.min(duration, position));

export function setSleep(playback: Playback, sleep: SleepMode): Playback {
  return { ...playback, sleep, sleepLeft: SLEEP_SECONDS[sleep], fading: false };
}

export type TickInput = Readonly<{ elapsed: number; position: number; duration: number }>;

export type TickResult = Readonly<{
  playback: Playback;
  position: number;
  volume: number;
  stopped: boolean;
  finished: boolean;
  message: string | null;
}>;

const hasCountdown = (sleep: SleepMode): boolean => sleep === '15' || sleep === '30';

/** Ein Takt während der Wiedergabe (alle ~250 ms). */
export function tick(playback: Playback, { elapsed, position, duration }: TickInput): TickResult {
  const idle: TickResult = {
    playback,
    position,
    volume: 1,
    stopped: false,
    finished: false,
    message: null,
  };
  if (!playback.playing) return idle;

  let next: Playback = playback;
  let volume = 1;
  let fading = false;
  let stopped = false;
  let message: string | null = null;

  if (hasCountdown(playback.sleep)) {
    const sleepLeft = Math.max(0, playback.sleepLeft - elapsed);
    next = { ...next, sleepLeft };
    if (sleepLeft <= FADE_SECONDS) {
      fading = true;
      volume = sleepLeft / FADE_SECONDS;
    }
    if (sleepLeft <= 0) {
      stopped = true;
      next = { ...next, sleep: 'off' };
      message = MESSAGE_SLEEP_OVER;
    }
  }

  const remaining = duration - position;
  if (playback.sleep === 'end' && remaining <= FADE_SECONDS) {
    fading = true;
    volume = Math.min(volume, Math.max(0, remaining / FADE_SECONDS));
  }

  if (stopped) {
    next = { ...next, playing: false };
    fading = false;
  }
  return {
    playback: { ...next, fading },
    position,
    volume: Math.max(0, Math.min(1, volume)),
    stopped,
    finished: duration > 0 && position / duration > FINISHED_RATIO,
    message,
  };
}

export function onEnded(
  playback: Playback,
  duration: number,
): { playback: Playback; position: number; finished: true; message: string | null } {
  const endOfStory = playback.sleep === 'end';
  return {
    playback: {
      ...playback,
      playing: false,
      fading: false,
      ...(endOfStory ? { sleep: 'off' as const } : {}),
    },
    position: duration,
    finished: true,
    message: endOfStory ? MESSAGE_STORY_OVER : null,
  };
}

export function sleepInfo(playback: Playback): string {
  if (playback.fading) return 'Wird sanft ausgeblendet …';
  if (hasCountdown(playback.sleep)) return `Schlaf-Timer: noch ${formatTime(playback.sleepLeft)}`;
  if (playback.sleep === 'end') return 'Stoppt sanft am Ende der Geschichte';
  return '';
}
