import { act, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { parseLaunchOptions } from '../application/launchOptions';
import { createStore } from '../application/store';
import { emptyProgress, markOpened, markVisited, type Progress } from '../domain/progress';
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
import { App } from './App';
import { AppContext } from './StoreContext';

beforeAll(() => {
  // jsdom kennt weder Web Animations noch matchMedia.
  Element.prototype.animate = vi.fn() as unknown as Element['animate'];
  window.matchMedia = vi.fn(() => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => history.replaceState(null, ''));

async function renderApp(options: { progress?: Progress; search?: string } = {}) {
  const scheduler = new FakeScheduler();
  const repository = new InMemoryProgress(options.progress ?? markVisited(emptyProgress()));
  const content = new FakeContent();
  content.config = { name: 'Mara', dedication: 'Für dich', startDate: '2026-12-01' };
  content.days = {
    days: [
      {
        day: 3,
        title: 'Die Blumen der kleinen Ida',
        chapter: 'Der Schlossgarten',
        duration: 60,
        audio: 'audio/03.mp3',
      },
    ],
  };
  content.files = { 'audio/03.mp3': 240_471 };
  const launch = parseLaunchOptions(options.search ?? '?test=3');
  const store = createStore({
    clock: new FakeClock(new Date('2026-12-03T19:00:00+01:00')),
    scheduler,
    progressRepository: repository,
    content,
    player: new FakePlayer(),
    mediaSession: new FakeMediaSession(),
    downloader: new FakeDownloader(),
    launch,
    prefersReducedMotion: false,
    warn: vi.fn(),
  });
  const view = render(
    <AppContext.Provider value={{ store, launch }}>
      <App />
    </AppContext.Provider>,
  );
  await act(() => store.start());
  const advance = async (ms: number) => {
    await act(async () => {
      scheduler.advance(ms);
      await flush();
    });
  };
  return { ...view, store, repository, advance };
}

const windowButton = (day: number) =>
  screen.getByRole('button', { name: new RegExp(`^Fenster ${day},`) });
const sheet = () => screen.getByRole('dialog', { name: /^Fahrkarte Nr\./, hidden: true });

// jsdom rendert die vollständige Szene (viele SVGs) langsam – unter Coverage-Last braucht der erste Test mehrere Sekunden.
describe('App', { timeout: 20_000 }, () => {
  it('zeigt beim ersten Besuch die Widmung und steigt nach dem Tipp ein', async () => {
    const { advance, repository } = await renderApp({ progress: emptyProgress() });
    expect(screen.getByText('Für Mara')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Einsteigen' }));
    expect(repository.saved.visited).toBe(true);
    await advance(1_300);
    expect(screen.queryByText('Für Mara')).not.toBeInTheDocument();
  });

  it('zeigt 24 beschriftete Fenster und den Status', async () => {
    await renderApp({ progress: markOpened(markVisited(emptyProgress()), 1) });
    expect(screen.getAllByRole('button', { name: /^Fenster \d+,/ })).toHaveLength(24);
    expect(windowButton(1)).toHaveAccessibleName('Fenster 1, geöffnet');
    expect(windowButton(3)).toHaveAccessibleName('Fenster 3, heute verfügbar');
    expect(screen.getByText('1 von 24 Fenstern geöffnet')).toBeInTheDocument();
    expect(screen.getByText('Testmodus · 3. Dezember')).toBeInTheDocument();
  });

  it('öffnet das heutige Fenster und zeigt die Fahrkarte; Escape schließt sie', async () => {
    const { advance } = await renderApp();
    fireEvent.click(windowButton(3));
    await advance(2_700);
    expect(sheet().getAttribute('style')).toContain('translateY(0)');
    expect(screen.getByText('Die Blumen der kleinen Ida')).toBeInTheDocument();
    expect(screen.getByText('Fahrkarte Nr. 03 · 3. Dezember')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    await advance(10);
    expect(sheet().getAttribute('style')).toContain('translateY(104%)');
  });

  it('ein gesperrtes Fenster meldet sich per Hinweis', async () => {
    await renderApp();
    fireEvent.click(windowButton(9));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Dieses Fenster öffnet sich am 9. Dezember.',
    );
  });

  it('setzt die Farbwelt als CSS-Variablen und färbt den Seitenhintergrund', async () => {
    const { container } = await renderApp({ search: '?test=3&theme=mint' });
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue('--desk')).toBe('#122321');
    expect(document.body.style.background).toBe('rgb(18, 35, 33)');
  });

  it('das Vorschau-Panel wechselt Theme und Tag', async () => {
    const { store } = await renderApp({ search: '?dev=1' });
    fireEvent.click(screen.getByRole('button', { name: 'Weihnacht' }));
    expect(store.state.value.theme).toBe('weihnacht');
    fireEvent.change(screen.getByRole('slider', { name: 'Heute' }), { target: { value: '12' } });
    expect(store.state.value.today).toBe(12);
    fireEvent.click(screen.getByRole('button', { name: /Vorschau-Steuerung/ }));
    expect(screen.queryByRole('button', { name: 'Weihnacht' })).not.toBeInTheDocument();
  });

  it('der Zug meldet beim Scrollen den sichtbaren Waggon', async () => {
    const { store } = await renderApp();
    const strip = screen.getByLabelText('Zug mit 24 Fenstern');
    strip.scrollLeft = 522;
    fireEvent.scroll(strip);
    expect(store.state.value.ui.activeWagon).toBe(1);
  });

  it('speichert beim Verlassen der Seite', async () => {
    const { repository } = await renderApp();
    const saves = repository.saves;
    window.dispatchEvent(new Event('pagehide'));
    expect(repository.saves).toBe(saves + 1);
  });
});
