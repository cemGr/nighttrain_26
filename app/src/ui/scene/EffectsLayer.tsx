// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import type { SceneProps } from '../sceneTypes';

export function EffectsLayer({ r }: SceneProps) {
  return (
    <>
      <div
        ref={r.bellRef}
        aria-hidden="true"
        style="position:absolute; left:0; top:0; width:24px; height:26px; opacity:0; pointer-events:none; z-index:12; transform-origin:12px 2px; will-change:transform;"
      >
        <svg width="24" height="26" viewBox="0 0 24 26">
          <circle
            cx="12"
            cy="3"
            r="2"
            style="fill:none; stroke:var(--gold); stroke-width:1.6"
          ></circle>
          <path
            d="M12 5C7 5 5.5 9 5.5 14L4 19h16l-1.5-5C18.5 9 17 5 12 5z"
            style="fill:var(--gold)"
          ></path>
          <path
            d="M7.5 12.5c.4-2.6 1.6-4.4 3.6-5"
            style="fill:none; stroke:#FFF3CC; stroke-width:1.3; stroke-linecap:round"
          ></path>
          <circle cx="12" cy="21.5" r="2.3" style="fill:var(--gold)"></circle>
        </svg>
      </div>
      <div
        ref={r.particleRef}
        style="position:absolute; left:-10px; top:-10px; width:20px; height:20px; border-radius:50%; background:radial-gradient(closest-side, #FFFBEA 0%, rgba(255,231,163,.9) 35%, rgba(255,231,163,0) 100%); opacity:0; pointer-events:none; z-index:12; will-change:transform;"
      ></div>
    </>
  );
}
