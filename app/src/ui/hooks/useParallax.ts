import { useEffect } from 'preact/hooks';
import type { ReadonlySignal } from '@preact/signals';
import type { AppState } from '../../application/state';
import type { SceneRefs } from '../sceneTypes';

/**
 * Fahrt-Animation: Während eine Geschichte läuft, ziehen die Hügel vorbei – auf der Bühne,
 * wenn die Fahrkarte zu ist, sonst im Bild der Fahrkarte. Werte direkt am DOM (60 fps ohne Re-Render).
 */
export function useParallax(
  state: ReadonlySignal<AppState>,
  refs: SceneRefs,
  running: boolean,
): void {
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = 0;
    let stage = 0; // 0…1: Geschwindigkeit auf der Bühne
    let ticket = 0; // 0…1: Geschwindigkeit im Fahrkarten-Bild
    let stageOffset = 0;
    let ticketOffset = 0;
    let stageMoving = false;
    const move = (el: Element | null, transform: string) => {
      if (el) (el as HTMLElement).style.transform = transform;
    };

    const loop = (t: number) => {
      const dt = Math.min(64, t - (last || t));
      last = t;
      const { playback, ui, reducedMotion } = state.peek();
      const k = 1 - Math.exp(-dt / 300);
      const moving = playback.playing && !reducedMotion;
      const stageTarget = moving && !ui.sheetOpen ? 1 : 0;
      const ticketTarget = moving && ui.sheetOpen ? 1 : 0;
      stage += (stageTarget - stage) * k;
      if (Math.abs(stageTarget - stage) < 0.002) stage = stageTarget;
      ticket += (ticketTarget - ticket) * k;
      if (Math.abs(ticketTarget - ticket) < 0.002) ticket = ticketTarget;

      if (stage > 0 || stageMoving) {
        stageMoving = stage > 0;
        stageOffset += stage * dt;
        move(refs.farRef.current, `translate3d(${((stageOffset * 0.012) % 360) - 360}px,0,0)`);
        move(refs.nearRef.current, `translate3d(${((stageOffset * 0.032) % 360) - 360}px,0,0)`);
        move(refs.sleepRef.current, `translate3d(${(stageOffset * 0.09) % 18}px,0,0)`);
        move(
          refs.trainRef.current,
          `translate3d(0,${(Math.sin(t / 230) * 0.8 * stage).toFixed(2)}px,0)`,
        );
      }
      if (ticket > 0) {
        ticketOffset += ticket * dt;
        move(refs.tFarRef.current, `translate3d(${((ticketOffset * 0.008) % 180) - 180}px,0,0)`);
        move(refs.tNearRef.current, `translate3d(${((ticketOffset * 0.022) % 180) - 180}px,0,0)`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state, refs, running]);
}
