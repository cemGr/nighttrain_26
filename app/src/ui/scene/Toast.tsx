// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import type { SceneProps } from '../sceneTypes';

export function Toast({ v }: SceneProps) {
  return (
    <>
      <div
        role="status"
        style={`position:absolute; left:24px; right:24px; top:${v.toastTop}px; z-index:25; display:flex; justify-content:center; pointer-events:none; opacity:${v.toastOp}; transform:translateY(${v.toastY}px); transition:opacity 700ms ease-in-out, transform 700ms ease-in-out;`}
      >
        <div style="padding:11px 16px; border-radius:14px; background:var(--paper); color:var(--ink); font-size:14px; line-height:1.35; text-align:center; box-shadow:0 8px 20px rgba(10,6,28,.35);">
          {v.toast}
        </div>
      </div>
    </>
  );
}
