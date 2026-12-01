// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import type { SceneProps } from '../sceneTypes';

export function MiniPlayer({ v }: SceneProps) {
  return (
    <>
      <div
        style={`position:absolute; left:12px; right:12px; bottom:14px; height:64px; z-index:15; transform:translateY(${v.miniY}px); opacity:${v.miniOp}; pointer-events:${v.miniPE}; transition:transform 700ms cubic-bezier(.45,0,.25,1), opacity 600ms ease-in-out;`}
      >
        <div
          role="button"
          tabIndex={0}
          aria-label={v.miniAria}
          onClick={v.openActive}
          onKeyDown={v.miniKey}
          style="position:relative; height:100%; border-radius:18px; background:var(--sheet); box-shadow:0 10px 24px rgba(10,6,28,.4); display:flex; align-items:center; gap:12px; padding:0 10px 0 12px; overflow:hidden; cursor:pointer;"
        >
          <div style="flex:none; width:34px; height:42px; border-radius:6px 0 6px 6px; background:var(--paper); color:var(--ink); display:flex; align-items:center; justify-content:center; font-family:'Lora', serif; font-weight:600; font-size:14px;">
            {v.nn}
          </div>
          <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:2px;">
            <div style="font-size:14px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              {v.miniTitle}
            </div>
            <div style="font-size:12px; color:var(--text-soft); font-variant-numeric:tabular-nums;">
              {v.miniSub}
            </div>
          </div>
          <button
            aria-label={v.playAria}
            onClick={v.miniToggle}
            style="flex:none; width:44px; height:44px; border-radius:50%; border:none; background:var(--light); display:flex; align-items:center; justify-content:center; cursor:pointer;"
          >
            {v.isPlaying && (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <rect x="5" y="4" width="5" height="16" rx="1.5" style="fill:var(--ink)"></rect>
                  <rect x="14" y="4" width="5" height="16" rx="1.5" style="fill:var(--ink)"></rect>
                </svg>
              </>
            )}
            {v.notPlaying && (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <path
                    d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"
                    style="fill:var(--ink)"
                  ></path>
                </svg>
              </>
            )}
          </button>
          <div style="position:absolute; left:0; right:0; bottom:0; height:3px; background:rgba(255,248,231,.15);">
            <div
              style={`height:100%; background:var(--light); transform-origin:0 50%; transform:scaleX(${v.ratio});`}
            ></div>
          </div>
        </div>
      </div>
    </>
  );
}
