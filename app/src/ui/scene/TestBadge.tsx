// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import type { SceneProps } from '../sceneTypes';

export function TestBadge({ v }: SceneProps) {
  return (
    <>
      {v.testMode && (
        <>
          <div
            aria-hidden="true"
            style="position:absolute; left:10px; top:8px; z-index:41; padding:3px 8px; border-radius:8px; background:rgba(20,12,50,.6); color:#FFF8E7; font-size:11px; font-weight:600; letter-spacing:.06em; pointer-events:none;"
          >
            Testmodus · {v.testLabel}
          </div>
        </>
      )}
    </>
  );
}
