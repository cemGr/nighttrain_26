// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import { Fragment } from 'preact';
import type { SceneProps } from '../sceneTypes';

export function StatusBar({ v }: SceneProps) {
  return (
    <>
      <div
        style={`position:absolute; left:0; right:0; top:612px; display:flex; flex-direction:column; align-items:center; gap:6px; opacity:${v.statusOp}; transition:opacity 900ms ease-in-out;`}
      >
        <div
          aria-live="polite"
          style="font-size:15px; font-weight:500; color:var(--text); letter-spacing:.01em;"
        >
          {v.statusText}
        </div>
        <div style="display:flex; gap:2px;">
          {v.dots.map((dt, i_dt) => (
            <Fragment key={i_dt}>
              <button
                aria-label={dt.label}
                aria-current={dt.current}
                onClick={dt.onClick}
                style="width:30px; height:30px; padding:0; border:none; background:transparent; display:flex; align-items:center; justify-content:center; cursor:pointer;"
              >
                <span
                  style={`width:8px; height:8px; border-radius:50%; background:var(--text); opacity:${dt.op}; transform:scale(${dt.s}); transition:opacity 600ms ease-in-out, transform 600ms ease-in-out;`}
                ></span>
              </button>
            </Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
