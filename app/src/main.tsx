/**
 * Composition Root: Hier – und nur hier – werden die Browser-Adapter erzeugt und in den Store gesteckt.
 */
import { render } from 'preact';
import { AnchorDownloader, SystemClock, WindowScheduler } from './adapters/browser';
import { BrowserMediaSession } from './adapters/browserMediaSession';
import { FetchContent } from './adapters/fetchContent';
import { HtmlAudioPlayer } from './adapters/htmlAudioPlayer';
import { LocalStorageProgress } from './adapters/localStorageProgress';
import { parseLaunchOptions, searchWithoutReset } from './application/launchOptions';
import { createStore } from './application/store';
import { App } from './ui/App';
import { AppContext } from './ui/StoreContext';
import './ui/theme/fonts.css';
import './ui/theme/styles.css';

const launch = parseLaunchOptions(location.search);
const progressRepository = new LocalStorageProgress(window.localStorage, launch.storageKey);

if (launch.reset) {
  progressRepository.clear();
  history.replaceState(
    null,
    '',
    location.pathname + searchWithoutReset(location.search) + location.hash,
  );
}

const store = createStore({
  clock: new SystemClock(),
  scheduler: new WindowScheduler(),
  progressRepository,
  content: new FetchContent(window.fetch.bind(window)),
  player: new HtmlAudioPlayer(new Audio()),
  mediaSession: new BrowserMediaSession(navigator.mediaSession, window.MediaMetadata),
  downloader: new AnchorDownloader(document),
  launch,
  prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  warn: (message) => console.warn(message),
});

const root = document.getElementById('app');
if (root) {
  render(
    <AppContext.Provider value={{ store, launch }}>
      <App />
    </AppContext.Provider>,
    root,
  );
  void store.start();
}
