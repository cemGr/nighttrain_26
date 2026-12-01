import { useEffect } from 'preact/hooks';
import type { ReadonlySignal } from '@preact/signals';
import type { AppState } from '../../application/state';
import type { Effect, Store } from '../../application/store';
import { easeInOutCubic, scrollTargetFor, STAGE } from '../geometry';
import type { SceneRefs } from '../sceneTypes';

type Frame = { el: HTMLElement; frame: HTMLElement; scale: number };

function locate(refs: SceneRefs, selector: string): Frame | null {
  const frame = refs.frameRef.current;
  const el = frame?.querySelector<HTMLElement>(selector);
  if (!frame || !el) return null;
  return { el, frame, scale: frame.getBoundingClientRect().width / STAGE.width };
}

/** Koordinaten eines Elements in Bühnen-Pixeln (die Bühne ist skaliert). */
function stagePoint({ el, frame, scale }: Frame, yFactor: number) {
  const outer = frame.getBoundingClientRect();
  const inner = el.getBoundingClientRect();
  return {
    x: (inner.left + inner.width / 2 - outer.left) / scale,
    y: (inner.top + inner.height * yFactor - outer.top) / scale,
  };
}

function glide(
  refs: SceneRefs,
  wagon: number,
  duration: number,
  reduced: boolean,
  raf: { id: number },
) {
  const strip = refs.stripRef.current;
  if (!strip) return;
  const target = scrollTargetFor(wagon, strip.scrollWidth - strip.clientWidth);
  cancelAnimationFrame(raf.id);
  if (reduced || duration === 0) {
    strip.style.scrollSnapType = 'none';
    strip.scrollLeft = target;
    requestAnimationFrame(() => (strip.style.scrollSnapType = 'x mandatory'));
    return;
  }
  const start = strip.scrollLeft;
  const t0 = performance.now();
  strip.style.scrollSnapType = 'none';
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / duration);
    strip.scrollLeft = start + (target - start) * easeInOutCubic(p);
    if (p < 1) raf.id = requestAnimationFrame(step);
    else strip.style.scrollSnapType = 'x mandatory';
  };
  raf.id = requestAnimationFrame(step);
}

function ringBell(refs: SceneRefs, day: number, reduced: boolean) {
  const target = locate(refs, `[data-win="${day}"]`);
  const bell = refs.bellRef.current;
  if (!target || !bell) return;
  const outer = target.frame.getBoundingClientRect();
  const inner = target.el.getBoundingClientRect();
  const x = (inner.left + inner.width / 2 - outer.left) / target.scale - 12;
  const y = (inner.top - outer.top) / target.scale - 34;
  const tf = (dy: number, angle: number) => `translate3d(${x}px,${y + dy}px,0) rotate(${angle}deg)`;
  const options = {
    duration: reduced ? 1500 : 1600,
    easing: 'ease-in-out',
    fill: 'forwards' as const,
  };
  if (reduced) {
    bell.animate(
      [
        { transform: tf(0, 0), opacity: 0 },
        { transform: tf(0, 0), opacity: 1, offset: 0.3 },
        { transform: tf(0, 0), opacity: 1, offset: 0.7 },
        { transform: tf(0, 0), opacity: 0 },
      ],
      options,
    );
    return;
  }
  bell.animate(
    [
      { transform: tf(8, 0), opacity: 0 },
      { transform: tf(0, -14), opacity: 1, offset: 0.2 },
      { transform: tf(0, 12), offset: 0.38 },
      { transform: tf(0, -9), offset: 0.54 },
      { transform: tf(0, 6), offset: 0.68 },
      { transform: tf(0, -3), offset: 0.8, opacity: 1 },
      { transform: tf(-8, 0), opacity: 0 },
    ],
    options,
  );
}

function flyParticle(refs: SceneRefs, state: AppState, day: number) {
  const target = locate(refs, `[data-win="${day}"]`);
  const particle = refs.particleRef.current;
  const star = state.constellation.stars[day - 1];
  if (!target || !particle || !star) return;
  const { x: x0, y: y0 } = stagePoint(target, 0.45);
  const [x1, y1] = star;
  const mx = (x0 + x1) / 2 + (x1 > x0 ? -34 : 34);
  const my = (y0 + y1) / 2;
  const tf = (x: number, y: number, s: number) => `translate3d(${x}px,${y}px,0) scale(${s})`;
  particle.animate(
    [
      { transform: tf(x0, y0, 0.5), opacity: 0 },
      { transform: tf(x0, y0 - 18, 1), opacity: 1, offset: 0.15 },
      { transform: tf(mx, my, 0.9), opacity: 1, offset: 0.55 },
      { transform: tf(x1, y1, 0.7), opacity: 1, offset: 0.9 },
      { transform: tf(x1, y1, 1.8), opacity: 0 },
    ],
    { duration: 1000, easing: 'ease-in-out', fill: 'forwards' },
  );
}

function flareStar(refs: SceneRefs, day: number) {
  refs.frameRef.current
    ?.querySelector<HTMLElement>(`[data-star="${day}"]`)
    ?.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(2)', offset: 0.35 },
        { transform: 'scale(1)' },
      ],
      {
        duration: 1300,
        easing: 'ease-in-out',
      },
    );
}

/** Führt die visuellen Effekte aus, die der Store meldet (Gleiten, Glocke, Funke, Sternblitz). */
export function useSceneEffects(
  store: Store,
  state: ReadonlySignal<AppState>,
  refs: SceneRefs,
): void {
  useEffect(() => {
    const raf = { id: 0 };
    const unsubscribe = store.effects.subscribe((effect: Effect) => {
      const reduced = state.peek().reducedMotion;
      // Effekte direkt nach einem Zustandswechsel: erst nach dem nächsten Render ausführen.
      requestAnimationFrame(() => {
        if (effect.type === 'glide') glide(refs, effect.wagon, effect.duration, reduced, raf);
        else if (effect.type === 'bell') ringBell(refs, effect.day, reduced);
        else if (effect.type === 'particle') flyParticle(refs, state.peek(), effect.day);
        else flareStar(refs, effect.day);
      });
    });
    return () => {
      unsubscribe();
      cancelAnimationFrame(raf.id);
    };
  }, [store, state, refs]);
}
