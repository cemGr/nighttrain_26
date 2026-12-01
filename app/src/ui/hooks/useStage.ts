import { useEffect, useState } from 'preact/hooks';
import type { Theme } from '../../domain/config';
import { stageScale } from '../geometry';
import { COMMON, THEMES } from '../theme/themes';
import type { SceneRefs } from '../sceneTypes';

/** Skaliert die Bühne passend zum Fenster. */
export function useStageScale(): { scale: number; radius: number } {
  const measure = () => stageScale(window.innerWidth, window.innerHeight);
  const [size, setSize] = useState(measure);
  useEffect(() => {
    const onResize = () => setSize(measure());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

/** Setzt die Farbwelt als CSS-Variablen und färbt Seitenhintergrund und Browserleiste mit. */
export function useTheme(theme: Theme, refs: SceneRefs): void {
  useEffect(() => {
    const colors = { ...COMMON, ...THEMES[theme] };
    const root = refs.rootRef.current;
    if (root)
      for (const [name, value] of Object.entries(colors)) root.style.setProperty(name, value);
    const desk = colors['--desk'] ?? '#1B1631';
    document.documentElement.style.background = desk;
    document.body.style.background = desk;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', desk);
  }, [theme, refs.rootRef]);
}

/** Pausiert Animationen, solange die Seite nicht sichtbar ist. */
export function usePageVisible(onHide: () => void): boolean {
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) onHide();
      setVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onHide);
    };
  }, [onHide]);
  return visible;
}

/** Folgt der Systemeinstellung „Bewegung reduzieren“. */
export function useReducedMotionPreference(onChange: (reduced: boolean) => void): void {
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listener = (event: MediaQueryListEvent) => onChange(event.matches);
    query.addEventListener('change', listener);
    return () => query.removeEventListener('change', listener);
  }, [onChange]);
}
