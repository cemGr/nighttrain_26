/** Wurzel der Oberfläche: Bühne (360×800, skaliert) mit allen Ebenen in der Reihenfolge des Designs. */
import { useCallback, useMemo } from 'preact/hooks';
import { GRAIN } from './art/artwork';
import { useDomHandlers } from './hooks/useDomHandlers';
import { useParallax } from './hooks/useParallax';
import { useSceneEffects } from './hooks/useSceneEffects';
import { useSceneRefs } from './hooks/useSceneRefs';
import { useSheetHistory } from './hooks/useSheetHistory';
import {
  usePageVisible,
  useReducedMotionPreference,
  useStageScale,
  useTheme,
} from './hooks/useStage';
import { buildSceneView, type SceneActions } from './sceneView';
import { Constellation } from './scene/Constellation';
import { Countdown } from './scene/Countdown';
import { DevPanel } from './scene/DevPanel';
import { EffectsLayer } from './scene/EffectsLayer';
import { FinaleCard } from './scene/FinaleCard';
import { Greeting } from './scene/Greeting';
import { Landscape } from './scene/Landscape';
import { MiniPlayer } from './scene/MiniPlayer';
import { Sky } from './scene/Sky';
import { Snow } from './scene/Snow';
import { StatusBar } from './scene/StatusBar';
import { TestBadge } from './scene/TestBadge';
import { TicketSheet } from './scene/TicketSheet';
import { Toast } from './scene/Toast';
import { Train } from './scene/Train';
import { Welcome } from './scene/Welcome';
import { useApp } from './StoreContext';

export function App() {
  const { store, launch } = useApp();
  const state = store.state.value;
  const refs = useSceneRefs();
  const { scale, radius } = useStageScale();
  const persist = useCallback(() => store.persist(), [store]);
  const visible = usePageVisible(persist);

  useTheme(state.theme, refs);
  useReducedMotionPreference(store.setReducedMotion);
  useParallax(store.state, refs, visible);
  useSceneEffects(store, store.state, refs);
  useSheetHistory(store, state.ui.sheetOpen);
  const dom = useDomHandlers(store, refs);

  const actions = useMemo<SceneActions>(
    () => ({
      tapWindow: store.tapWindow,
      goToWagon: store.goToWagon,
      openActive: store.openActive,
      togglePlay: () => void store.togglePlay(),
      closeSheet: store.closeSheet,
      skip: store.skip,
      setSleep: store.setSleep,
      download: store.download,
      enter: store.enter,
      finaleListen: store.finaleListen,
      finaleClose: store.finaleClose,
      toggleDev: store.dev.toggle,
      setTheme: store.dev.setTheme,
      setToday: store.dev.setToday,
      setVisited: store.dev.setVisited,
      setReduced: store.dev.setReduced,
      reset: store.dev.reset,
    }),
    [store],
  );

  const v = {
    ...buildSceneView(state, actions, {
      greetingText: store.greetingText(),
      testMode: launch.testDay !== null,
      devMode: launch.dev,
    }),
    ...dom,
  };
  const props = { v, r: refs };

  return (
    <div
      ref={refs.rootRef}
      data-nz-still={visible ? '0' : '1'}
      style="position:relative; width:100%; height:100dvh; background:var(--desk); display:flex; align-items:center; justify-content:center; overflow:hidden; font-family:'DM Sans', system-ui, sans-serif; color:var(--text);"
    >
      <div
        ref={refs.frameRef}
        data-screen-label="Nachtzug"
        style={`position:relative; flex:none; width:360px; height:800px; overflow:hidden; border-radius:${radius}px; transform:scale(${scale}); transform-origin:center center; background:var(--sky-top); box-shadow:0 30px 80px rgba(0,0,0,.45);`}
      >
        <Sky {...props} />
        <Constellation {...props} />
        <Greeting {...props} />
        <Countdown {...props} />
        <Landscape {...props} />
        <Train {...props} />
        <StatusBar {...props} />
        <Snow {...props} />
        <EffectsLayer {...props} />
        <MiniPlayer {...props} />
        <FinaleCard {...props} />
        <Toast {...props} />
        <TicketSheet {...props} />
        <Welcome {...props} />
        <TestBadge {...props} />
        <div
          style={`position:absolute; inset:0; z-index:40; pointer-events:none; background-image:${GRAIN}; background-size:180px 180px; opacity:.09;`}
        ></div>
      </div>
      <DevPanel {...props} />
    </div>
  );
}
