import { createRef } from 'preact';
import { useState } from 'preact/hooks';
import type { SceneRefs } from '../sceneTypes';

const createSceneRefs = (): SceneRefs => ({
  rootRef: createRef(),
  frameRef: createRef(),
  stripRef: createRef(),
  trainRef: createRef(),
  farRef: createRef(),
  nearRef: createRef(),
  sleepRef: createRef(),
  tFarRef: createRef(),
  tNearRef: createRef(),
  particleRef: createRef(),
  bellRef: createRef(),
  trackRef: createRef(),
  sheetDragRef: createRef(),
});

/** Ein stabiles Ref-Objekt für die gesamte Lebensdauer der App (Hooks hängen davon ab). */
export function useSceneRefs(): SceneRefs {
  const [refs] = useState(createSceneRefs);
  return refs;
}
