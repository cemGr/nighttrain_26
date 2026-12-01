// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import { Fragment } from 'preact';
import type { SceneProps } from '../sceneTypes';

export function Sky({ v }: SceneProps) {
  return (
    <>
      <div style="position:absolute; inset:0; background:linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 45%, var(--sky-bottom) 70%);"></div>
      <div
        style={`position:absolute; left:-60px; right:-60px; top:120px; height:440px; background:radial-gradient(ellipse at 50% 60%, rgba(255,231,163,.42), rgba(255,231,163,0) 62%); opacity:${v.finaleGlow}; transition:opacity 2600ms ease-in-out; pointer-events:none;`}
      ></div>

      {v.dust.map((ds, i_ds) => (
        <Fragment key={i_ds}>
          <div
            style={`position:absolute; left:${ds.x}px; top:${ds.y}px; width:${ds.size}px; height:${ds.size}px; border-radius:50%; background:var(--star); opacity:${ds.op};`}
          ></div>
        </Fragment>
      ))}

      <div
        aria-hidden="true"
        style={`position:absolute; inset:0; opacity:${v.clearOp}; transition:opacity 2400ms ease-in-out; pointer-events:none;`}
      >
        {v.clearStars.map((cs, i_cs) => (
          <Fragment key={i_cs}>
            <div
              style={`position:absolute; left:${cs.x}px; top:${cs.y}px; width:${cs.size}px; height:${cs.size}px; border-radius:50%; background:var(--star); opacity:${cs.op}; box-shadow:0 0 4px rgba(255,246,220,.8);`}
            ></div>
          </Fragment>
        ))}
      </div>
      <div
        style={`position:absolute; left:244px; top:2px; width:120px; height:120px; border-radius:50%; background:radial-gradient(closest-side, rgba(255,246,220,.32), rgba(255,246,220,0)); opacity:${v.moonHalo}; transition:opacity 2000ms ease-in-out;`}
      ></div>
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        aria-label={v.moonLabel}
        role="img"
        style="position:absolute; left:286px; top:44px;"
      >
        <circle cx="18" cy="18" r="18" style="fill:var(--star); opacity:.14"></circle>
        <path d={v.moonD} style="fill:var(--star)"></path>
      </svg>

      <svg
        width="360"
        height="300"
        viewBox="0 0 360 300"
        aria-hidden="true"
        style={`position:absolute; left:0; top:0; overflow:visible; pointer-events:none; transform-origin:180px -40px; transform:${v.umbT}; opacity:${v.umbOp}; transition:transform 2400ms cubic-bezier(.3,1.15,.5,1), opacity 1800ms ease-in-out;`}
      >
        {v.umbPanels.map((pn, i_pn) => (
          <Fragment key={i_pn}>
            <path
              d={pn.d}
              style={`fill:${pn.fill}; fill-opacity:.22; stroke:rgba(255,248,231,.4); stroke-width:1`}
            ></path>
          </Fragment>
        ))}
      </svg>
    </>
  );
}
