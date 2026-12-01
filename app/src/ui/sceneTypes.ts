import type { RefObject } from 'preact';

type ElementRef<T extends Element> = RefObject<T | null>;
import type { SceneView } from './sceneView';

/** DOM-Elemente, die Animationen direkt bewegen (Parallax, Gleiten, Glocke, Funken, Ziehen). */
export type SceneRefs = {
  rootRef: ElementRef<HTMLDivElement>;
  frameRef: ElementRef<HTMLDivElement>;
  stripRef: ElementRef<HTMLDivElement>;
  trainRef: ElementRef<HTMLDivElement>;
  farRef: ElementRef<SVGSVGElement>;
  nearRef: ElementRef<SVGSVGElement>;
  sleepRef: ElementRef<HTMLDivElement>;
  tFarRef: ElementRef<SVGSVGElement>;
  tNearRef: ElementRef<SVGSVGElement>;
  particleRef: ElementRef<HTMLDivElement>;
  bellRef: ElementRef<HTMLDivElement>;
  trackRef: ElementRef<HTMLDivElement>;
  sheetDragRef: ElementRef<HTMLDivElement>;
};

/** Zeiger-Ereignisse, die DOM-Maße brauchen und deshalb nicht im View-Model liegen. */
export type DomHandlers = {
  onStripScroll: (event: Event) => void;
  dragDown: (event: PointerEvent) => void;
  dragMove: (event: PointerEvent) => void;
  dragUp: () => void;
  seekDown: (event: PointerEvent) => void;
  seekMove: (event: PointerEvent) => void;
  seekUp: () => void;
};

export type SceneProps = { v: SceneView & DomHandlers; r: SceneRefs };
