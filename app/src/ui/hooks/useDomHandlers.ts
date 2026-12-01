import { useMemo, useRef } from 'preact/hooks';
import type { Store } from '../../application/store';
import { durationOf } from '../../application/selectors';
import { STAGE, wagonAtScroll } from '../geometry';
import type { DomHandlers, SceneRefs } from '../sceneTypes';

const CLOSE_DISTANCE = 110;
const TRACK_SNAP_BACK = 'transform 400ms cubic-bezier(.45,0,.25,1)';

/** Zeiger-Gesten: Zug scrollen, Fahrkarte nach unten ziehen, im Regler spulen. */
export function useDomHandlers(store: Store, refs: SceneRefs): DomHandlers {
  const drag = useRef<{ y: number; dy: number } | null>(null);
  const seeking = useRef(false);

  return useMemo(() => {
    const stageScale = () =>
      (refs.frameRef.current?.getBoundingClientRect().width ?? STAGE.width) / STAGE.width;

    const seekFrom = (event: PointerEvent) => {
      const track = refs.trackRef.current;
      const day = store.state.peek().playback.day;
      if (!track || day === null) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      store.seek(ratio * durationOf(store.state.peek(), day));
    };

    return {
      onStripScroll: (event) =>
        store.setActiveWagon(wagonAtScroll((event.currentTarget as HTMLElement).scrollLeft)),

      dragDown: (event) => {
        if ((event.target as HTMLElement).closest?.('button')) return;
        drag.current = { y: event.clientY, dy: 0 };
        (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
        const sheet = refs.sheetDragRef.current;
        if (sheet) sheet.style.transition = 'none';
      },
      dragMove: (event) => {
        if (!drag.current) return;
        const dy = Math.max(0, (event.clientY - drag.current.y) / stageScale());
        drag.current.dy = dy;
        const sheet = refs.sheetDragRef.current;
        if (sheet) sheet.style.transform = `translateY(${dy}px)`;
      },
      dragUp: () => {
        if (!drag.current) return;
        const { dy } = drag.current;
        drag.current = null;
        const sheet = refs.sheetDragRef.current;
        if (!sheet) return;
        if (dy > CLOSE_DISTANCE) {
          store.closeSheet();
          setTimeout(() => {
            sheet.style.transition = 'none';
            sheet.style.transform = 'translateY(0)';
          }, 760);
        } else {
          sheet.style.transition = TRACK_SNAP_BACK;
          sheet.style.transform = 'translateY(0)';
        }
      },

      seekDown: (event) => {
        if (store.state.peek().playback.day === null) return;
        seeking.current = true;
        (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
        seekFrom(event);
      },
      seekMove: (event) => {
        if (seeking.current) seekFrom(event);
      },
      seekUp: () => {
        if (!seeking.current) return;
        seeking.current = false;
        store.persist();
      },
    } satisfies DomHandlers;
  }, [store, refs]);
}
