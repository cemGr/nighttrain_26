// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import type { SceneProps } from '../sceneTypes';

export function FinaleCard({ v }: SceneProps) {
  return (
    <>
      <div
        style={`position:absolute; left:24px; right:24px; top:606px; z-index:16; display:flex; flex-direction:column; align-items:center; gap:16px; text-align:center; opacity:${v.finalOp}; transform:translateY(${v.finalY}px); pointer-events:${v.finalPE}; transition:opacity 1600ms ease-in-out, transform 1600ms ease-in-out;`}
      >
        <div style="font-family:'Lora', serif; font-style:italic; font-size:19px; line-height:1.45; color:var(--text); text-wrap:pretty;">
          {v.finalText}
        </div>
        <div style="display:flex; gap:10px;">
          <button
            onClick={v.finaleListen}
            style="height:48px; padding:0 20px; border:none; border-radius:24px; background:var(--light); color:var(--ink); font-size:15px; font-weight:600; cursor:pointer;"
          >
            Geschichte 24 hören
          </button>
          <button
            onClick={v.finaleClose}
            style="height:48px; padding:0 18px; border:none; border-radius:24px; background:var(--chip); color:var(--text); font-size:15px; font-weight:500; cursor:pointer;"
          >
            Schließen
          </button>
        </div>
      </div>
    </>
  );
}
