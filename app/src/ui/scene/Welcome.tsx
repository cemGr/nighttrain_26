// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import { Fragment } from 'preact';
import type { SceneProps } from '../sceneTypes';

export function Welcome({ v }: SceneProps) {
  return (
    <>
      {v.showWelcome && (
        <>
          <div
            style={`position:absolute; inset:0; z-index:30; overflow:hidden; opacity:${v.welcomeOp}; transition:opacity 1200ms ease-in-out; background:linear-gradient(180deg, var(--sky-top) 0%, var(--sky-top) 42%, var(--sky-mid) 100%);`}
          >
            {v.dust.map((ds, i_ds) => (
              <Fragment key={i_ds}>
                <div
                  style={`position:absolute; left:${ds.x}px; top:${ds.y}px; width:${ds.size}px; height:${ds.size}px; border-radius:50%; background:var(--star); opacity:${ds.op};`}
                ></div>
              </Fragment>
            ))}
            <div style="position:absolute; left:226px; top:46px; width:120px; height:120px; border-radius:50%; background:radial-gradient(closest-side, rgba(255,246,220,.32), rgba(255,246,220,0));"></div>
            <div style="position:absolute; left:268px; top:88px; width:36px; height:36px; border-radius:50%; background:var(--star); box-shadow:3px 4px 0 rgba(40,28,80,.14);"></div>
            <svg
              width="360"
              height="160"
              viewBox="0 0 360 160"
              style="position:absolute; left:0; top:600px;"
            >
              <path
                d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"
                style="fill:var(--snow)"
              ></path>
              <path
                transform="translate(0 7)"
                d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"
                style="fill:var(--hill-far)"
              ></path>
            </svg>
            <svg
              width="360"
              height="200"
              viewBox="0 0 360 200"
              style="position:absolute; left:0; top:640px;"
            >
              <path
                transform="translate(0 -6)"
                d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
                style="fill:rgba(30,20,70,.13)"
              ></path>
              <path
                d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
                style="fill:var(--snow)"
              ></path>
              <path
                transform="translate(0 8)"
                d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
                style="fill:var(--hill-near)"
              ></path>
            </svg>
            {v.flakes.map((fl, i_fl) => (
              <Fragment key={i_fl}>
                <div
                  style={`position:absolute; left:${fl.x}px; top:-10px; width:${fl.size}px; height:${fl.size}px; border-radius:50%; background:var(--snow); opacity:${fl.op}; animation:${fl.anim}; will-change:transform;`}
                ></div>
              </Fragment>
            ))}
            <div style="position:absolute; left:32px; right:32px; top:210px; display:flex; flex-direction:column; align-items:center; gap:18px; text-align:center;">
              <div style="font-size:12px; letter-spacing:.2em; text-transform:uppercase; font-weight:600;">
                Ein Adventskalender
              </div>
              <div style="font-family:'Lora', serif; font-size:46px; line-height:1.05; font-weight:500; text-wrap:balance;">
                Für {v.name}
              </div>
              <div style="font-size:16px; line-height:1.6; text-wrap:pretty; max-width:280px;">
                {v.dedication}
              </div>
              <button
                onClick={v.enter}
                style="margin-top:12px; height:52px; padding:0 34px; border:none; border-radius:26px; background:var(--light); color:var(--ink); font-size:16px; font-weight:600; cursor:pointer; box-shadow:0 10px 26px rgba(255,231,163,.25);"
              >
                {v.enterLabel}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
