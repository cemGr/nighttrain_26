// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import { Fragment } from 'preact';
import type { SceneProps } from '../sceneTypes';

export function Constellation({ v }: SceneProps) {
  return (
    <>
      {v.lines.map((l, i_l) => (
        <Fragment key={i_l}>
          <div
            style={`position:absolute; left:${l.x}px; top:${l.y}px; width:${l.len}px; height:1px; margin-top:-0.5px; background:var(--star); transform-origin:0 50%; transform:rotate(${l.ang}deg) scaleX(${l.sx}); opacity:${l.op}; transition:transform 1000ms ease-in-out 150ms, opacity 900ms ease-in-out 150ms;`}
          ></div>
        </Fragment>
      ))}

      {v.stars.map((st, i_st) => (
        <Fragment key={i_st}>
          <div style={`position:absolute; left:${st.x}px; top:${st.y}px; width:0; height:0;`}>
            <div
              data-star={st.d}
              style="position:absolute; left:-16px; top:-16px; width:32px; height:32px;"
            >
              <div style={`position:absolute; inset:0; animation:${st.anim};`}>
                <div
                  style={`position:absolute; inset:0; border-radius:50%; background:radial-gradient(closest-side, rgba(255,246,220,.75), rgba(255,246,220,0)); opacity:${st.haloOp}; transition:opacity 1200ms ease-in-out;`}
                ></div>
                <div
                  style={`position:absolute; left:13px; top:13px; width:6px; height:6px; border-radius:50%; background:var(--star); opacity:${st.coreOp}; transform:scale(${st.coreS}); transition:transform 900ms ease-in-out, opacity 900ms ease-in-out;`}
                ></div>
              </div>
            </div>
          </div>
        </Fragment>
      ))}
    </>
  );
}
