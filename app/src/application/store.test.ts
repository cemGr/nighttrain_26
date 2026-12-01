import { describe, expect, it, vi } from 'vitest';
import {
  emptyProgress,
  markFinished,
  markOpened,
  markVisited,
  withPosition,
  type Progress,
} from '../domain/progress';
import {
  FakeClock,
  FakeContent,
  FakeDownloader,
  FakeMediaSession,
  FakePlayer,
  FakeScheduler,
  InMemoryProgress,
  flush,
} from '../test/fakes';
import { parseLaunchOptions } from './launchOptions';
import { activeView, windowView } from './selectors';
import { createStore, type Effect } from './store';

const episode = (
  day: number,
  audio: string | null = `audio/${String(day).padStart(2, '0')}.mp3`,
) => ({
  day,
  title: `Geschichte ${day}`,
  chapter: `Halt ${day}`,
  teaser: `Teaser ${day}`,
  duration: 60,
  audio,
});

type Options = {
  config?: Record<string, unknown>;
  progress?: Progress;
  search?: string;
  now?: string;
  reducedMotion?: boolean;
};

async function setup(options: Options = {}) {
  const clock = new FakeClock(new Date(options.now ?? '2026-12-03T19:00:00+01:00'));
  const scheduler = new FakeScheduler();
  const repository = new InMemoryProgress(options.progress ?? markVisited(emptyProgress()));
  const content = new FakeContent();
  const player = new FakePlayer();
  const mediaSession = new FakeMediaSession();
  const downloader = new FakeDownloader();
  const warn = vi.fn();

  content.config = {
    name: 'Mara',
    dedication: 'Für dich',
    startDate: '2026-12-01',
    ...options.config,
  };
  content.days = {
    days: Array.from({ length: 24 }, (_, i) =>
      episode(i + 1, [2, 24].includes(i + 1) ? null : undefined),
    ),
  };
  content.files = { 'audio/01.mp3': 240_471, 'audio/03.mp3': 9_437_184 };

  const store = createStore({
    clock,
    scheduler,
    progressRepository: repository,
    content,
    player,
    mediaSession,
    downloader,
    launch: parseLaunchOptions(options.search ?? ''),
    prefersReducedMotion: options.reducedMotion ?? false,
    warn,
  });
  const effects: Effect[] = [];
  store.effects.subscribe((effect) => effects.push(effect));
  await store.start();

  const state = () => store.state.value;
  return {
    store,
    state,
    clock,
    scheduler,
    repository,
    content,
    player,
    mediaSession,
    downloader,
    effects,
    warn,
  };
}

/** Öffnet ein Fenster per Zeremonie und wartet, bis die Fahrkarte offen ist. */
async function openViaCeremony(env: Awaited<ReturnType<typeof setup>>, day: number) {
  env.store.tapWindow(day);
  env.scheduler.advance(2_700);
  await flush();
}

describe('Start', () => {
  it('lädt Inhalte und bestimmt den heutigen Tag', async () => {
    const { state } = await setup();
    expect(state().loaded).toBe(true);
    expect(state().config.name).toBe('Mara');
    expect(state().today).toBe(3);
    expect(state().catalog[3]?.title).toBe('Geschichte 3');
  });

  it('nutzt im Testmodus den simulierten Tag', async () => {
    const { state } = await setup({ search: '?test=7' });
    expect(state().today).toBe(7);
  });

  it('meldet Probleme in der Konfiguration, läuft aber weiter', async () => {
    const { state, warn } = await setup({ config: { theme: 'pink' } });
    expect(warn).toHaveBeenCalledWith('config.json: „theme“ muss lila, mint oder weihnacht sein.');
    expect(state().theme).toBe('lila');
  });

  it('läuft auch, wenn Inhaltsdateien fehlen', async () => {
    const clock = new FakeClock(new Date('2026-12-03T19:00:00+01:00'));
    const content = new FakeContent();
    content.failing.add('days');
    content.failing.add('config');
    const warn = vi.fn();
    const store = createStore({
      clock,
      scheduler: new FakeScheduler(),
      progressRepository: new InMemoryProgress(),
      content,
      player: new FakePlayer(),
      mediaSession: new FakeMediaSession(),
      downloader: new FakeDownloader(),
      launch: parseLaunchOptions(''),
      prefersReducedMotion: false,
      warn,
    });
    await store.start();
    expect(store.state.value.loaded).toBe(true);
    expect(store.state.value.catalog).toEqual({});
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('days'));
  });

  it('übernimmt das Theme aus ?theme=', async () => {
    const { state } = await setup({ search: '?theme=weihnacht' });
    expect(state().theme).toBe('weihnacht');
  });

  it('fährt beim späteren Besuch zum heutigen Waggon und grüßt', async () => {
    const { state, scheduler, effects } = await setup({ search: '?test=8' });
    expect(effects).toEqual([{ type: 'glide', wagon: -1, duration: 0 }]);
    scheduler.advance(600);
    expect(effects).toContainEqual({ type: 'glide', wagon: 1, duration: 1500 });
    expect(state().ui.greeting).toBe(true);
    scheduler.advance(4_400);
    expect(state().ui.greeting).toBe(false);
  });

  it('wechselt um Mitternacht auf den nächsten Tag', async () => {
    const { state, clock, scheduler } = await setup();
    clock.set(new Date('2026-12-04T00:00:30+01:00'));
    scheduler.advance(60_000);
    expect(state().today).toBe(4);
  });
});

describe('Begrüßung', () => {
  it('zeigt beim ersten Besuch die Begrüßung, Einsteigen merkt sich den Besuch', async () => {
    const { store, state, scheduler, repository, effects } = await setup({
      progress: emptyProgress(),
    });
    expect(state().ui.showWelcome).toBe(true);

    store.enter();
    expect(repository.saved.visited).toBe(true);
    expect(state().ui.welcomeFading).toBe(true);
    scheduler.advance(900);
    expect(effects).toContainEqual({ type: 'glide', wagon: 0, duration: 1500 });
    scheduler.advance(350);
    expect(state().ui.showWelcome).toBe(false);
  });
});

describe('Fenster antippen', () => {
  it('ein gesperrtes Fenster wackelt und erklärt sich', async () => {
    const { store, state, scheduler } = await setup();
    store.tapWindow(5);
    expect(state().ui.shakingDay).toBe(5);
    expect(state().ui.toast).toEqual({
      text: 'Dieses Fenster öffnet sich am 5. Dezember.',
      visible: true,
    });
    scheduler.advance(650);
    expect(state().ui.shakingDay).toBeNull();
    scheduler.advance(2_200);
    expect(state().ui.toast.visible).toBe(false);
  });

  it('das heutige Fenster öffnet sich mit Zeremonie', async () => {
    const env = await setup();
    env.store.tapWindow(3);
    expect(env.repository.saved.opened[3]).toBe(true);
    expect(env.state().ui.busy).toBe(true);

    env.scheduler.advance(120);
    expect(env.effects).toContainEqual({ type: 'bell', day: 3 });
    env.scheduler.advance(530);
    expect(env.effects).toContainEqual({ type: 'particle', day: 3 });
    env.scheduler.advance(950);
    expect(env.state().ui.revealed[3]).toBe(true);
    expect(env.effects).toContainEqual({ type: 'flare', day: 3 });
    env.scheduler.advance(1_100);
    await flush();

    expect(env.state().ui.busy).toBe(false);
    expect(env.state().ui.sheetOpen).toBe(true);
    expect(env.state().playback.day).toBe(3);
    expect(env.player.source).toBe('audio/03.mp3');
    expect(env.state().sizes[3]).toBe(9_437_184);
  });

  it('bei reduzierter Bewegung ist die Zeremonie kürzer und ohne Funken', async () => {
    const env = await setup({ reducedMotion: true });
    env.store.tapWindow(3);
    env.scheduler.advance(2_000);
    expect(env.effects.some((e) => e.type === 'particle' || e.type === 'flare')).toBe(false);
    expect(env.state().ui.sheetOpen).toBe(true);
  });

  it('während der Zeremonie werden weitere Fenster ignoriert', async () => {
    const env = await setup();
    env.store.tapWindow(3);
    env.store.tapWindow(1);
    expect(env.repository.saved.opened[1]).toBeUndefined();
  });

  it('ein schon geöffnetes Fenster zeigt sofort die Fahrkarte an der gemerkten Stelle', async () => {
    const env = await setup({
      progress: withPosition(markOpened(markVisited(emptyProgress()), 1), 1, 42),
    });
    env.store.tapWindow(1);
    expect(env.state().ui.sheetOpen).toBe(true);
    expect(env.player.startAt).toBe(42);
  });

  it('ohne Aufnahme lädt nichts und zeigt die Fahrkarte als fehlend', async () => {
    const env = await setup();
    await openViaCeremony(env, 2);
    expect(env.player.source).toBeNull();
    expect(activeView(env.state()).missing).toBe(true);
  });

  it('eine nicht erreichbare Datei gilt als fehlend', async () => {
    const env = await setup();
    env.content.files = {};
    await openViaCeremony(env, 3);
    expect(env.state().failed[3]).toBe(true);
    expect(activeView(env.state()).missing).toBe(true);
  });
});

describe('Fensteransicht', () => {
  it('beschreibt Zustand und Beschriftung', async () => {
    const { state } = await setup({
      progress: markFinished(markOpened(markOpened(markVisited(emptyProgress()), 1), 2), 1),
    });
    expect(windowView(state(), 1)).toMatchObject({
      state: 'finished',
      label: 'Fenster 1, geöffnet, fertig gehört',
    });
    expect(windowView(state(), 2)).toMatchObject({ state: 'opened', label: 'Fenster 2, geöffnet' });
    expect(windowView(state(), 3)).toMatchObject({
      state: 'today',
      label: 'Fenster 3, heute verfügbar',
    });
    expect(windowView(state(), 4)).toMatchObject({
      state: 'locked',
      label: 'Fenster 4, gesperrt, öffnet am 4. Dezember',
    });
  });
});

describe('Finale', () => {
  it('Fenster 24 entzündet nacheinander alle Lichter und zeigt dann die Abschiedskarte', async () => {
    let progress = markVisited(emptyProgress());
    for (let day = 1; day <= 23; day++) progress = markOpened(progress, day);
    const env = await setup({ progress, search: '?test=24' });

    env.store.tapWindow(24);
    env.scheduler.advance(2_700);
    expect(env.state().ui.finale.active).toBe(true);
    expect(env.state().ui.sheetOpen).toBe(false);

    env.scheduler.advance(130 * 24);
    expect(env.state().ui.finale.step).toBe(23);
    env.scheduler.advance(400);
    expect(env.state().ui.finale.glow).toBe(true);
    env.scheduler.advance(2_000);
    expect(env.state().ui.finale.card).toBe(true);
    expect(env.repository.saved.finaleSeen).toBe(true);

    env.store.finaleListen();
    expect(env.state().ui.finale).toEqual({ active: false, step: -1, glow: false, card: false });
    env.scheduler.advance(600);
    await flush();
    expect(env.state().ui.sheetOpen).toBe(true);
    expect(env.state().playback.day).toBe(24);
  });
});

describe('Wiedergabe', () => {
  it('spielt ab, pausiert und merkt sich die Stelle', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);

    await env.store.togglePlay();
    expect(env.state().playback.playing).toBe(true);
    expect(env.mediaSession.metadata).toEqual({
      title: 'Geschichte 3',
      artist: 'Fahrkarte Nr. 03 · Halt 3',
      album: 'Der Nachtzug',
    });

    env.player.currentTime = 12;
    env.scheduler.advance(250);
    expect(env.state().progress.positions[3]).toBe(12);

    await env.store.togglePlay();
    expect(env.state().playback.playing).toBe(false);
    expect(env.repository.saved.positions[3]).toBe(12);
  });

  it('beginnt am Ende wieder von vorn', async () => {
    const env = await setup({
      progress: withPosition(markOpened(markVisited(emptyProgress()), 3), 3, 60),
    });
    env.store.tapWindow(3);
    await env.store.togglePlay();
    expect(env.player.currentTime).toBe(0);
  });

  it('blockiertes Autoplay bittet um einen weiteren Tipp', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    env.player.nextPlay = 'blocked';
    await env.store.togglePlay();
    expect(env.state().playback.playing).toBe(false);
    expect(env.state().ui.toast.text).toBe('Bitte noch einmal auf Abspielen tippen.');
  });

  it('ein Ladefehler markiert die Aufnahme als fehlend', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    await env.store.togglePlay();
    env.player.emit({ type: 'error' });
    expect(env.state().failed[3]).toBe(true);
    expect(env.state().playback.playing).toBe(false);
    expect(env.state().ui.toast.text).toBe('Die Aufnahme konnte nicht geladen werden.');
  });

  it('übernimmt die echte Länge aus den Metadaten', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    env.player.emit({ type: 'metadata', duration: 83.2 });
    expect(activeView(env.state()).duration).toBe(83.2);
  });

  it('springt 15 Sekunden und bleibt in den Grenzen', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    env.store.skip(15);
    expect(env.player.currentTime).toBe(15);
    expect(env.repository.saved.positions[3]).toBe(15);
    env.store.skip(-60);
    expect(env.player.currentTime).toBe(0);
    env.store.skip(1e9);
    expect(env.state().progress.positions[3]).toBe(60);
  });

  it('der Regler setzt die Position und speichert beim Loslassen', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    env.store.seek(30);
    expect(env.player.currentTime).toBe(30);
    expect(env.state().progress.positions[3]).toBe(30);
    const saves = env.repository.saves;
    env.store.seek(31, { commit: true });
    expect(env.repository.saves).toBe(saves + 1);
  });

  it('das Ende markiert die Geschichte als gehört', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    await env.store.togglePlay();
    env.player.emit({ type: 'ended' });
    expect(env.state().playback.playing).toBe(false);
    expect(env.repository.saved.finished[3]).toBe(true);
    expect(env.repository.saved.positions[3]).toBe(60);
  });

  it('pausiert das System die Wiedergabe, folgt die Anzeige', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    await env.store.togglePlay();
    env.player.pause();
    expect(env.state().playback.playing).toBe(false);
  });

  it('Sperrbildschirm-Steuerung bedient denselben Player', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    env.mediaSession.handlers?.play();
    await flush();
    expect(env.state().playback.playing).toBe(true);
    env.mediaSession.handlers?.seekBy(15);
    expect(env.player.currentTime).toBe(15);
    env.mediaSession.handlers?.seekTo(40);
    expect(env.player.currentTime).toBe(40);
    env.mediaSession.handlers?.pause();
    expect(env.state().playback.playing).toBe(false);
  });

  it('beim Wechsel der Geschichte stoppt die vorige', async () => {
    const env = await setup({
      progress: markOpened(markOpened(markVisited(emptyProgress()), 1), 3),
    });
    env.store.tapWindow(3);
    await env.store.togglePlay();
    env.store.closeSheet();
    env.store.tapWindow(1);
    expect(env.player.paused).toBe(true);
    expect(env.state().playback).toMatchObject({ day: 1, playing: false });
    expect(env.player.source).toBe('audio/01.mp3');
  });
});

describe('Schlaf-Timer', () => {
  it('stoppt nach Ablauf mit Gute-Nacht-Gruß', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    env.store.setSleep('15');
    await env.store.togglePlay();
    expect(env.state().playback.sleepLeft).toBe(900);

    env.scheduler.advance(895_000);
    expect(env.state().playback.fading).toBe(true);
    expect(env.player.volume).toBeLessThan(1);
    env.scheduler.advance(10_000);
    expect(env.state().playback).toMatchObject({ playing: false, sleep: 'off' });
    expect(env.player.paused).toBe(true);
    expect(env.player.volume).toBe(1);
    expect(env.state().ui.toast.text).toBe('Schlaf-Timer beendet. Gute Nacht.');
  });
});

describe('Fahrkarte', () => {
  it('schließt per closeSheet und öffnet sich über den Mini-Player wieder', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    env.store.closeSheet();
    expect(env.state().ui.sheetOpen).toBe(false);
    env.store.openActive();
    expect(env.state().ui.sheetOpen).toBe(true);
  });

  it('Herunterladen nutzt einen sprechenden Dateinamen', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    env.store.download();
    expect(env.downloader.downloads).toEqual([
      { url: 'audio/03.mp3', fileName: 'Tuerchen-03_Geschichte-3_Halt-3.mp3' },
    ]);
    expect(env.state().ui.toast.text).toBe('„Geschichte 3“ wird heruntergeladen.');
  });

  it('ohne Aufnahme gibt es nichts herunterzuladen', async () => {
    const env = await setup();
    await openViaCeremony(env, 2);
    env.store.download();
    expect(env.downloader.downloads).toEqual([]);
  });
});

describe('Speichern', () => {
  it('beim Verlassen der Seite wird die aktuelle Hörposition gesichert', async () => {
    const env = await setup();
    await openViaCeremony(env, 3);
    await env.store.togglePlay();
    env.player.currentTime = 33;
    env.store.persist();
    expect(env.repository.saved.positions[3]).toBe(33);
  });
});

describe('Dev-Panel', () => {
  it('setzt Tag und Theme und kann alles zurücksetzen', async () => {
    const env = await setup({
      search: '?dev=1',
      progress: markOpened(markVisited(emptyProgress()), 1),
    });
    env.store.dev.setToday(12);
    expect(env.state().today).toBe(12);
    env.store.dev.setTheme('mint');
    expect(env.state().theme).toBe('mint');
    env.store.dev.reset();
    expect(env.repository.saved).toEqual(emptyProgress());
    expect(env.state().ui.showWelcome).toBe(true);
  });
});

describe('Waggons und Bewegung', () => {
  it('springt per Punkt zu einem Waggon und merkt sich den sichtbaren', async () => {
    const env = await setup();
    env.store.goToWagon(2);
    expect(env.effects).toContainEqual({ type: 'glide', wagon: 2, duration: 900 });
    env.store.setActiveWagon(2);
    expect(env.state().ui.activeWagon).toBe(2);
  });

  it('folgt der Systemeinstellung für reduzierte Bewegung – außer im Dev-Modus', async () => {
    const env = await setup();
    env.store.setReducedMotion(true);
    expect(env.state().reducedMotion).toBe(true);

    const dev = await setup({ search: '?dev=1' });
    dev.store.setReducedMotion(true);
    expect(dev.state().reducedMotion).toBe(false);
    dev.store.dev.setReduced(true);
    expect(dev.state().reducedMotion).toBe(true);
  });

  it('grüßt passend zur Tageszeit in der Zeitzone des Kalenders', async () => {
    const env = await setup({ now: '2026-12-03T19:00:00+01:00' });
    expect(env.store.greetingText()).toBe('Guten Abend, Mara');
  });
});

describe('Dev-Panel (Besuch)', () => {
  it('schaltet zwischen erstem und späterem Besuch um', async () => {
    const env = await setup({ search: '?dev=1' });
    env.store.dev.setVisited(false);
    expect(env.state().ui.showWelcome).toBe(true);
    expect(env.repository.saved.visited).toBe(false);
    env.store.dev.setVisited(true);
    expect(env.state().ui.showWelcome).toBe(false);
    env.scheduler.advance(600);
    expect(env.state().ui.greeting).toBe(true);
    env.store.dev.toggle();
    expect(env.state().ui.devOpen).toBe(false);
  });
});

describe('Ohne Auswahl', () => {
  it('ignoriert Bedienung, solange keine Geschichte gewählt ist', async () => {
    const env = await setup();
    env.store.openActive();
    await env.store.togglePlay();
    env.store.skip(15);
    env.store.seek(10);
    env.store.download();
    expect(env.state().ui.sheetOpen).toBe(false);
    expect(env.state().playback.playing).toBe(false);
    expect(env.downloader.downloads).toEqual([]);
  });

  it('stop() beendet alle Takte', async () => {
    const env = await setup();
    env.store.stop();
    expect(env.scheduler.pending).toBe(0);
  });
});
