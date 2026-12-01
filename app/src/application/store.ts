/**
 * Der Store verbindet Domain-Regeln mit den Ports: Er hält den Zustand (als Preact-Signal),
 * führt Abläufe aus (Zeremonie, Wiedergabe, Finale) und meldet visuelle Effekte an die UI.
 */
import { batch, signal, type ReadonlySignal } from '@preact/signals';
import {
  greeting as greetingText,
  hourIn,
  simulatedDate,
  wagonOfDay,
  windowState,
  zonedDate,
} from '../domain/calendar';
import type { Theme } from '../domain/config';
import { parseConfig } from '../domain/config';
import { parseConstellation } from '../domain/constellation';
import { parseDaysFile } from '../domain/daysCatalog';
import { DAY_COUNT } from '../domain/days';
import { downloadFileName, pad2 } from '../domain/format';
import {
  IDLE_PLAYBACK,
  clampPosition,
  onEnded,
  resumePosition,
  selectEpisode,
  setSleep as withSleep,
  tick as playbackTick,
  type Playback,
  type SleepMode,
} from '../domain/playback';
import {
  emptyProgress,
  markFinaleSeen,
  markFinished,
  markOpened,
  markVisited,
  positionOf,
  withPosition,
  type Progress,
} from '../domain/progress';
import type {
  AudioEvent,
  AudioPlayer,
  Cancel,
  Clock,
  ContentSource,
  Downloader,
  MediaSession,
  ProgressRepository,
  Scheduler,
} from '../ports';
import type { LaunchOptions } from './launchOptions';
import { durationOf, episodeFor, isMissing } from './selectors';
import { NO_FINALE, initialState, initialUi, todayFor, type AppState, type UiState } from './state';

export type Effect =
  | { type: 'glide'; wagon: number; duration: number }
  | { type: 'bell'; day: number }
  | { type: 'particle'; day: number }
  | { type: 'flare'; day: number };

export type StoreDependencies = {
  clock: Clock;
  scheduler: Scheduler;
  progressRepository: ProgressRepository;
  content: ContentSource;
  player: AudioPlayer;
  mediaSession: MediaSession;
  downloader: Downloader;
  launch: LaunchOptions;
  prefersReducedMotion: boolean;
  warn: (message: string) => void;
};

export type Store = ReturnType<typeof createStore>;

/** Zeitabläufe der Zeremonie in Millisekunden (aus dem Design übernommen). */
const TIMING = {
  tick: 250,
  dayCheck: 60_000,
  toast: 2_800,
  shake: 650,
  welcomeFade: 1_250,
  welcomeGlide: 900,
  startGlide: 600,
  greetOn: 400,
  greetOff: 4_800,
  bell: 120,
  particle: 650,
  reveal: { normal: 1_600, reduced: 900 },
  sheet: { normal: 2_700, reduced: 2_000 },
  finaleStep: 130,
  finaleGlow: 400,
  finaleCard: 2_400,
  finaleListen: 600,
  /** Alle n Takte wird die Hörposition gesichert. */
  saveEveryTicks: 20,
} as const;

export function createStore(deps: StoreDependencies) {
  const {
    clock,
    scheduler,
    progressRepository,
    content,
    player,
    mediaSession,
    downloader,
    launch,
  } = deps;

  const state = signal<AppState>(
    initialState({
      progress: progressRepository.load(),
      now: zonedDate(clock.now(), 'Europe/Berlin'),
      testDay: launch.testDay,
      theme: launch.theme,
      reducedMotion: deps.prefersReducedMotion,
      devOpen: true,
    }),
  );

  const effectListeners = new Set<(effect: Effect) => void>();
  const emit = (effect: Effect) => effectListeners.forEach((listener) => listener(effect));

  let sequence: Cancel[] = [];
  let intervals: Cancel[] = [];
  let toastTimer: Cancel | null = null;
  let shakeTimer: Cancel | null = null;
  let finaleTimer: Cancel | null = null;
  let loadedDay: number | null = null;
  let lastTick = scheduler.monotonicNow();
  let tickCount = 0;
  let unsubscribePlayer: (() => void) | null = null;

  // ---------- Zustand ändern ----------
  const get = () => state.value;
  const update = (patch: Partial<AppState>) => {
    state.value = { ...state.value, ...patch };
  };
  const updateUi = (patch: Partial<UiState>) => update({ ui: { ...get().ui, ...patch } });
  const updatePlayback = (playback: Playback) => {
    const wasPlaying = get().playback.playing;
    update({ playback });
    if (wasPlaying !== playback.playing) mediaSession.setPlaying(playback.playing);
  };
  const updateProgress = (change: (progress: Progress) => Progress, save = false) => {
    update({ progress: change(get().progress) });
    if (save) progressRepository.save(get().progress);
  };
  const later = (ms: number, task: () => void) => sequence.push(scheduler.after(ms, task));
  const reduced = () => get().reducedMotion;

  function showToast(text: string) {
    toastTimer?.();
    updateUi({ toast: { text, visible: true } });
    toastTimer = scheduler.after(TIMING.toast, () =>
      updateUi({ toast: { ...get().ui.toast, visible: false } }),
    );
  }

  // ---------- Kalender ----------
  function refreshToday() {
    const { config } = get();
    update(todayFor(config, zonedDate(clock.now(), config.timeZone), launch.testDay));
  }

  const todayWagon = () => wagonOfDay(get().today);

  function greet() {
    later(TIMING.greetOn, () => updateUi({ greeting: true }));
    later(TIMING.greetOff, () => updateUi({ greeting: false }));
  }

  // ---------- Inhalte ----------
  async function loadContent() {
    const settle = <T>(promise: Promise<T>, label: string): Promise<T | undefined> =>
      promise.catch((error: unknown) => {
        deps.warn(`[nachtzug] ${label}: ${(error as Error).message}`);
        return undefined;
      });
    const [rawConfig, rawDays, rawConstellation] = await Promise.all([
      settle(content.loadConfig(), 'config.json'),
      settle(content.loadDays(), 'days.json'),
      settle(content.loadConstellation(), 'constellation.json'),
    ]);
    const { config, problems } = parseConfig(rawConfig);
    problems.forEach((problem) => deps.warn(problem));
    batch(() => {
      update({
        loaded: true,
        config,
        theme: launch.theme ?? config.theme,
        catalog: parseDaysFile(rawDays),
        constellation: parseConstellation(rawConstellation),
      });
      refreshToday();
    });
  }

  async function probe(day: number) {
    const episode = episodeFor(get(), day);
    if (!episode?.audio || get().sizes[day] !== undefined) return;
    update({ sizes: { ...get().sizes, [day]: null } });
    const { exists, bytes } = await content.probe(episode.audio);
    if (!exists) markFailed(day);
    else if (bytes) update({ sizes: { ...get().sizes, [day]: bytes } });
  }

  function markFailed(day: number) {
    if (!get().failed[day]) update({ failed: { ...get().failed, [day]: true } });
  }

  // ---------- Audio ----------
  function currentPosition(day: number): number {
    return loadedDay === day && player.currentTime > 0
      ? player.currentTime
      : positionOf(get().progress, day);
  }

  function persist() {
    const { playback } = get();
    if (playback.day !== null && loadedDay === playback.day && player.currentTime > 0) {
      updateProgress((p) => withPosition(p, playback.day as number, player.currentTime));
    }
    progressRepository.save(get().progress);
  }

  function loadAudio(day: number) {
    const episode = episodeFor(get(), day);
    if (!episode?.audio || loadedDay === day) return;
    loadedDay = day;
    player.load(episode.audio, positionOf(get().progress, day));
  }

  function stopAudio() {
    player.pause();
    player.setVolume(1);
  }

  function onAudioEvent(event: AudioEvent) {
    const day = loadedDay;
    if (day === null) return;
    const { playback } = get();
    switch (event.type) {
      case 'metadata':
        update({ durations: { ...get().durations, [day]: event.duration } });
        break;
      case 'playing':
        if (playback.day === day && !playback.playing)
          updatePlayback({ ...playback, playing: true });
        break;
      case 'paused':
        if (playback.day === day && playback.playing) {
          updatePlayback({ ...playback, playing: false, fading: false });
          persist();
        }
        break;
      case 'ended': {
        if (playback.day !== day) break;
        const result = onEnded(playback, durationOf(get(), day));
        player.setVolume(1);
        batch(() => {
          updatePlayback(result.playback);
          updateProgress((p) => markFinished(withPosition(p, day, result.position), day), true);
        });
        if (result.message) showToast(result.message);
        break;
      }
      case 'error':
        deps.warn(`[nachtzug] Audio für Tag ${day} konnte nicht geladen werden.`);
        loadedDay = null;
        player.unload();
        markFailed(day);
        if (playback.day === day) {
          updatePlayback({ ...playback, playing: false, fading: false });
          showToast('Die Aufnahme konnte nicht geladen werden.');
        }
        break;
    }
  }

  function onTick() {
    const now = scheduler.monotonicNow();
    const elapsed = Math.min(2, (now - lastTick) / 1000);
    lastTick = now;

    const { playback } = get();
    const day = playback.day;
    if (!playback.playing || day === null) return;
    if (isMissing(get(), day)) {
      updatePlayback({ ...playback, playing: false });
      return;
    }
    if (loadedDay !== day) return;

    const result = playbackTick(playback, {
      elapsed,
      position: player.currentTime,
      duration: durationOf(get(), day),
    });
    player.setVolume(result.volume);
    if (result.stopped) {
      player.pause();
      player.setVolume(1);
    }
    tickCount++;
    batch(() => {
      updatePlayback(result.playback);
      updateProgress((p) => {
        const moved = withPosition(p, day, result.position);
        return result.finished ? markFinished(moved, day) : moved;
      });
    });
    if (result.stopped || tickCount % TIMING.saveEveryTicks === 0)
      progressRepository.save(get().progress);
    if (result.message) showToast(result.message);
  }

  // ---------- Fahrkarte ----------
  function openSheet(day: number) {
    const { playback } = get();
    if (playback.day !== day) {
      if (playback.playing) persist();
      stopAudio();
      updatePlayback(selectEpisode(playback, day));
    }
    updateUi({ sheetOpen: true });
    void probe(day);
    if (!isMissing(get(), day)) loadAudio(day);
  }

  function closeSheet() {
    if (get().ui.sheetOpen) updateUi({ sheetOpen: false });
  }

  function openActive() {
    const day = get().playback.day;
    if (day !== null) openSheet(day);
  }

  async function togglePlay() {
    const { playback } = get();
    const day = playback.day;
    if (day === null || isMissing(get(), day)) return;

    if (playback.playing) {
      player.pause();
      updatePlayback({ ...get().playback, playing: false, fading: false });
      persist();
      return;
    }

    const episode = episodeFor(get(), day);
    if (!episode) return;
    const position = resumePosition(positionOf(get().progress, day), durationOf(get(), day));
    mediaSession.setMetadata({
      title: episode.title,
      artist: `Fahrkarte Nr. ${pad2(day)} · ${episode.chapter}`,
      album: 'Der Nachtzug',
    });
    loadAudio(day);
    player.setVolume(1);
    player.seek(position);
    batch(() => {
      updatePlayback({ ...get().playback, playing: true });
      updateProgress((p) => withPosition(p, day, position));
    });
    lastTick = scheduler.monotonicNow();

    const outcome = await player.play();
    if (outcome === 'blocked') {
      updatePlayback({ ...get().playback, playing: false });
      showToast('Bitte noch einmal auf Abspielen tippen.');
    } else if (outcome === 'failed') {
      onAudioEvent({ type: 'error' });
    }
  }

  function seekTo(day: number, position: number) {
    if (loadedDay === day) player.seek(position);
    updateProgress((p) => withPosition(p, day, position));
  }

  function skip(seconds: number) {
    const day = get().playback.day;
    if (day === null || isMissing(get(), day)) return;
    const position = clampPosition(currentPosition(day) + seconds, durationOf(get(), day));
    seekTo(day, position);
    progressRepository.save(get().progress);
  }

  function seek(position: number, options: { commit?: boolean } = {}) {
    const day = get().playback.day;
    if (day === null || isMissing(get(), day)) return;
    seekTo(day, clampPosition(position, durationOf(get(), day)));
    if (options.commit) progressRepository.save(get().progress);
  }

  function setSleep(mode: SleepMode) {
    player.setVolume(1);
    updatePlayback(withSleep(get().playback, mode));
  }

  function download() {
    const day = get().playback.day;
    if (day === null) return;
    const episode = episodeFor(get(), day);
    if (!episode?.audio || isMissing(get(), day)) {
      showToast('Für dieses Fenster gibt es noch keine Aufnahme zum Herunterladen.');
      return;
    }
    downloader.download(
      episode.audio,
      downloadFileName(day, episode.title, episode.chapter, episode.audio),
    );
    showToast(`„${episode.title}“ wird heruntergeladen.`);
  }

  // ---------- Fenster, Zeremonie, Finale ----------
  function startFinale() {
    updateUi({ finale: { active: true, step: -1, glow: false, card: false } });
    let step = -1;
    finaleTimer?.();
    finaleTimer = scheduler.every(TIMING.finaleStep, () => {
      step++;
      updateUi({ finale: { ...get().ui.finale, step } });
      if (step < DAY_COUNT - 1) return;
      finaleTimer?.();
      finaleTimer = null;
      later(TIMING.finaleGlow, () => updateUi({ finale: { ...get().ui.finale, glow: true } }));
      later(TIMING.finaleCard, () => {
        updateUi({ finale: { ...get().ui.finale, card: true } });
        updateProgress(markFinaleSeen, true);
      });
    });
  }

  function ceremony(day: number) {
    const timing = reduced() ? 'reduced' : 'normal';
    updateUi({ busy: true });
    updateProgress((p) => markOpened(p, day), true);
    later(TIMING.bell, () => emit({ type: 'bell', day }));
    if (!reduced()) later(TIMING.particle, () => emit({ type: 'particle', day }));
    later(TIMING.reveal[timing], () => {
      updateUi({ revealed: { ...get().ui.revealed, [day]: true } });
      if (!reduced()) emit({ type: 'flare', day });
    });
    later(TIMING.sheet[timing], () => {
      updateUi({ busy: false });
      if (day === DAY_COUNT && !get().progress.finaleSeen) startFinale();
      else openSheet(day);
    });
  }

  function tapWindow(day: number) {
    const { ui, today, progress } = get();
    if (ui.busy || ui.showWelcome || ui.finale.card) return;
    const current = windowState(day, today, progress);
    if (current === 'locked') {
      updateUi({ shakingDay: day });
      shakeTimer?.();
      shakeTimer = scheduler.after(TIMING.shake, () => updateUi({ shakingDay: null }));
      showToast(`Dieses Fenster öffnet sich am ${day}. Dezember.`);
    } else if (current === 'opened' || current === 'finished') {
      openSheet(day);
    } else {
      ceremony(day);
    }
  }

  function finaleListen() {
    updateUi({ finale: NO_FINALE });
    later(TIMING.finaleListen, () => openSheet(DAY_COUNT));
  }

  function finaleClose() {
    updateUi({ finale: NO_FINALE });
  }

  function enter() {
    updateUi({ welcomeFading: true });
    updateProgress(markVisited, true);
    later(TIMING.welcomeFade, () => updateUi({ showWelcome: false, welcomeFading: false }));
    later(TIMING.welcomeGlide, () => emit({ type: 'glide', wagon: todayWagon(), duration: 1500 }));
  }

  // ---------- Lebenszyklus ----------
  async function start() {
    unsubscribePlayer = player.subscribe(onAudioEvent);
    mediaSession.setHandlers({
      play: () => {
        if (!get().playback.playing) void togglePlay();
      },
      pause: () => {
        if (get().playback.playing) void togglePlay();
      },
      seekBy: skip,
      seekTo: (seconds) => seek(seconds, { commit: true }),
    });
    intervals.push(scheduler.every(TIMING.tick, onTick));
    if (launch.testDay === null && !launch.dev)
      intervals.push(scheduler.every(TIMING.dayCheck, refreshToday));

    await loadContent();

    emit({ type: 'glide', wagon: -1, duration: 0 });
    if (!get().ui.showWelcome) {
      later(TIMING.startGlide, () => emit({ type: 'glide', wagon: todayWagon(), duration: 1500 }));
      greet();
    }
  }

  function stop() {
    [...intervals, ...sequence].forEach((cancel) => cancel());
    intervals = [];
    sequence = [];
    toastTimer?.();
    shakeTimer?.();
    finaleTimer?.();
    unsubscribePlayer?.();
  }

  // ---------- Vorschau-Panel (?dev=1) ----------
  const dev = {
    toggle: () => updateUi({ devOpen: !get().ui.devOpen }),
    setTheme: (theme: Theme) => update({ theme }),
    setToday: (day: number) => {
      const todayDate = simulatedDate(day, get().config.startDate);
      update({ todayDate, today: day });
      emit({ type: 'glide', wagon: wagonOfDay(day), duration: 900 });
    },
    setVisited: (visited: boolean) => {
      updateProgress((p) => ({ ...p, visited }), true);
      updateUi({ showWelcome: !visited, welcomeFading: false, sheetOpen: false });
      if (visited) {
        greet();
        later(TIMING.startGlide, () =>
          emit({ type: 'glide', wagon: todayWagon(), duration: 1500 }),
        );
      }
    },
    setReduced: (reducedMotion: boolean) => update({ reducedMotion }),
    reset: () => {
      stopAudio();
      loadedDay = null;
      player.unload();
      sequence.forEach((cancel) => cancel());
      sequence = [];
      finaleTimer?.();
      progressRepository.clear();
      const progress = emptyProgress();
      update({ progress, playback: IDLE_PLAYBACK, ui: initialUi(progress, get().ui.devOpen) });
      emit({ type: 'glide', wagon: -1, duration: 0 });
    },
  };

  return {
    state: state as ReadonlySignal<AppState>,
    effects: {
      subscribe(listener: (effect: Effect) => void): Cancel {
        effectListeners.add(listener);
        return () => effectListeners.delete(listener);
      },
    },
    start,
    stop,
    enter,
    tapWindow,
    openActive,
    closeSheet,
    togglePlay,
    skip,
    seek,
    setSleep,
    download,
    finaleListen,
    finaleClose,
    persist,
    greetingText: () => greetingText(hourIn(clock.now(), get().config.timeZone), get().config.name),
    setActiveWagon: (wagon: number) => {
      if (wagon !== get().ui.activeWagon) updateUi({ activeWagon: wagon });
    },
    goToWagon: (wagon: number) => emit({ type: 'glide', wagon, duration: 900 }),
    setReducedMotion: (reducedMotion: boolean) => {
      if (!launch.dev) update({ reducedMotion });
    },
    dev,
  };
}
