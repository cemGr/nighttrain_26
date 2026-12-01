// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import { Fragment } from 'preact';
import type { SceneProps } from '../sceneTypes';

export function Snow({ v }: SceneProps) {
  return (
    <>
      <div
        aria-hidden="true"
        style={`position:absolute; inset:0; z-index:11; overflow:hidden; pointer-events:none; opacity:${v.snowOp}; transition:opacity 1500ms ease-in-out;`}
      >
        {v.flakes.map((fl, i_fl) => (
          <Fragment key={i_fl}>
            <div
              style={`position:absolute; left:${fl.x}px; top:-10px; width:${fl.size}px; height:${fl.size}px; border-radius:50%; background:var(--snow); opacity:${fl.op}; animation:${fl.anim}; will-change:transform;`}
            ></div>
          </Fragment>
        ))}
      </div>

      <div
        aria-hidden="true"
        style={`position:absolute; inset:0; z-index:11; overflow:hidden; pointer-events:none; opacity:${v.heavyOp}; transition:opacity 2500ms ease-in-out;`}
      >
        {v.heavyFlakes.map((fl, i_fl) => (
          <Fragment key={i_fl}>
            <div
              style={`position:absolute; left:${fl.x}px; top:-10px; width:${fl.size}px; height:${fl.size}px; border-radius:50%; background:var(--snow); opacity:${fl.op}; animation:${fl.anim}; will-change:transform;`}
            ></div>
          </Fragment>
        ))}
      </div>
    </>
  );
}
