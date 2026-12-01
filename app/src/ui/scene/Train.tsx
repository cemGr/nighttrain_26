// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import { Fragment } from 'preact';
import type { SceneProps } from '../sceneTypes';

export function Train({ v, r }: SceneProps) {
  return (
    <>
      <div
        ref={r.stripRef}
        onScroll={v.onStripScroll}
        aria-label="Zug mit 24 Fenstern"
        style="position:absolute; left:0; right:0; top:384px; height:212px; overflow-x:auto; overflow-y:hidden; scroll-snap-type:x mandatory; scrollbar-width:none; touch-action:pan-x; -webkit-overflow-scrolling:touch;"
      >
        <div
          ref={r.trainRef}
          style="display:flex; gap:10px; width:max-content; height:212px; padding:40px 22px 0 12px;"
        >
          <div style="position:relative; flex:none; width:196px; height:172px; scroll-snap-align:start;">
            <div
              style={`position:absolute; left:32px; top:-24px; width:50px; height:70px; opacity:${v.smokeOp}; transition:opacity 1000ms ease-in-out;`}
            >
              <div style="position:absolute; left:8px; bottom:0; width:22px; height:22px; border-radius:50%; background:var(--smoke); opacity:0; animation:nzSmoke 4.5s ease-in-out infinite;"></div>
              <div style="position:absolute; left:8px; bottom:0; width:22px; height:22px; border-radius:50%; background:var(--smoke); opacity:0; animation:nzSmoke 4.5s ease-in-out -1.5s infinite;"></div>
              <div style="position:absolute; left:8px; bottom:0; width:22px; height:22px; border-radius:50%; background:var(--smoke); opacity:0; animation:nzSmoke 4.5s ease-in-out -3s infinite;"></div>
            </div>
            <div style="position:absolute; left:33px; top:30px; width:32px; height:10px; border-radius:4px; background:var(--roof);"></div>
            <div style="position:absolute; left:39px; top:38px; width:20px; height:30px; background:var(--roof);"></div>
            <div style="position:absolute; left:94px; top:50px; width:26px; height:18px; border-radius:13px 13px 2px 2px; background:var(--roof);"></div>
            <div style="position:absolute; left:16px; top:64px; width:116px; height:70px; border-radius:35px 6px 6px 35px; background:var(--boiler); box-shadow:0 8px 16px rgba(20,12,50,.25);"></div>
            <div style="position:absolute; left:58px; top:64px; width:5px; height:70px; background:var(--accent);"></div>
            <div style="position:absolute; left:98px; top:64px; width:5px; height:70px; background:var(--accent);"></div>
            <div style="position:absolute; left:116px; top:22px; width:84px; height:16px; border-radius:10px 10px 3px 3px; background:var(--roof);"></div>
            <div style="position:absolute; left:118px; top:17px; width:80px; height:9px; border-radius:9px 9px 3px 3px; background:var(--snow);"></div>
            <div style="position:absolute; left:35px; top:26px; width:28px; height:6px; border-radius:6px 6px 2px 2px; background:var(--snow);"></div>
            <div style="position:absolute; left:96px; top:47px; width:22px; height:6px; border-radius:6px 6px 2px 2px; background:var(--snow);"></div>
            <div style="position:absolute; left:122px; top:32px; width:72px; height:108px; border-radius:6px; background:var(--loco); box-shadow:0 8px 16px rgba(20,12,50,.25);">
              <div style="position:absolute; left:17px; top:14px; width:38px; height:38px; border-radius:12px 12px 4px 4px; background:var(--light); opacity:.9;"></div>
              <div style="position:absolute; left:0; right:0; bottom:16px; height:5px; background:var(--accent);"></div>
              <div
                aria-hidden="true"
                style={`position:absolute; left:24px; top:60px; width:24px; height:30px; opacity:${v.festiveOp}; transition:opacity 1200ms ease-in-out;`}
              >
                <div style="position:absolute; left:0; top:0; width:24px; height:24px; border-radius:50%; border:5px solid var(--tree);"></div>
                <svg
                  width="24"
                  height="12"
                  viewBox="0 0 24 12"
                  style="position:absolute; left:0; top:17px;"
                >
                  <path
                    d="M12 4L5 1v6zM12 4l7-3v6zM11 4l-3 8M13 4l3 8"
                    style="fill:var(--gold); stroke:var(--gold); stroke-width:1.6; stroke-linejoin:round; stroke-linecap:round"
                  ></path>
                  <circle cx="12" cy="4" r="2" style="fill:var(--gold)"></circle>
                </svg>
              </div>
            </div>
            <div style="position:absolute; left:-14px; top:60px; width:54px; height:54px; border-radius:50%; background:radial-gradient(closest-side, rgba(255,231,163,.7), rgba(255,231,163,0));"></div>
            <div style="position:absolute; left:6px; top:80px; width:14px; height:14px; border-radius:50%; background:var(--light);"></div>
            <div style="position:absolute; left:4px; top:132px; width:192px; height:10px; border-radius:3px; background:var(--accent);"></div>
            <div style="position:absolute; left:-4px; top:132px; width:24px; height:24px; background:var(--roof); clip-path:polygon(40% 0, 100% 0, 100% 100%, 0 100%);"></div>
            <div style="position:absolute; left:34px; top:128px; width:34px; height:34px; border-radius:50%; background:var(--wheel); display:flex; align-items:center; justify-content:center;">
              <div style="width:10px; height:10px; border-radius:50%; background:var(--accent);"></div>
            </div>
            <div style="position:absolute; left:78px; top:128px; width:34px; height:34px; border-radius:50%; background:var(--wheel); display:flex; align-items:center; justify-content:center;">
              <div style="width:10px; height:10px; border-radius:50%; background:var(--accent);"></div>
            </div>
            <div style="position:absolute; left:134px; top:138px; width:24px; height:24px; border-radius:50%; background:var(--wheel);"></div>
            <div style="position:absolute; left:164px; top:138px; width:24px; height:24px; border-radius:50%; background:var(--wheel);"></div>
          </div>

          {v.wagons.map((wg, i_wg) => (
            <Fragment key={i_wg}>
              <div style="position:relative; flex:none; width:316px; height:172px; scroll-snap-align:center;">
                <div style="position:absolute; left:-10px; top:126px; width:10px; height:5px; border-radius:2px; background:var(--wheel);"></div>
                <div style="position:absolute; left:8px; right:8px; top:12px; height:18px; border-radius:12px 12px 4px 4px; background:var(--roof);"></div>
                <div style="position:absolute; left:6px; right:6px; top:7px; height:9px; border-radius:9px 9px 3px 3px; background:var(--snow);"></div>
                {wg.tree && (
                  <>
                    <div
                      aria-hidden="true"
                      style={`position:absolute; left:108px; top:-66px; width:100px; height:100px; border-radius:50%; background:radial-gradient(closest-side, rgba(255,231,163,.75), rgba(255,231,163,0)); opacity:${wg.treeGlow}; transition:opacity 2400ms ease-in-out; pointer-events:none;`}
                    ></div>
                    <svg
                      width="44"
                      height="54"
                      viewBox="0 0 44 54"
                      aria-hidden="true"
                      style="position:absolute; left:136px; top:-38px; pointer-events:none;"
                    >
                      <rect x="19" y="44" width="6" height="10" style="fill:var(--wheel)"></rect>
                      <polygon points="22,26 42,46 2,46" style="fill:var(--tree)"></polygon>
                      <polygon points="22,16 37,35 7,35" style="fill:var(--tree)"></polygon>
                      <polygon points="22,7 32,24 12,24" style="fill:var(--tree)"></polygon>
                      <polygon points="22,7 25.5,13 18.5,13" style="fill:var(--snow)"></polygon>
                      <polygon points="22,16 26,21 18,21" style="fill:var(--snow)"></polygon>
                      <polygon points="22,26 27,31 17,31" style="fill:var(--snow)"></polygon>
                      <path
                        d="M22 0l1.6 3.4 3.7.4-2.8 2.5.8 3.6L22 8.1l-3.3 1.8.8-3.6-2.8-2.5 3.7-.4z"
                        style="fill:var(--gold)"
                      ></path>
                      <circle
                        cx="16"
                        cy="30"
                        r="1.7"
                        style="fill:var(--gold); animation:nzBulb 6s ease-in-out -1s infinite"
                      ></circle>
                      <circle
                        cx="27"
                        cy="27"
                        r="1.7"
                        style="fill:var(--gold); animation:nzBulb 6s ease-in-out -3s infinite"
                      ></circle>
                      <circle
                        cx="12"
                        cy="42"
                        r="1.7"
                        style="fill:var(--gold); animation:nzBulb 6s ease-in-out -4.5s infinite"
                      ></circle>
                      <circle
                        cx="24"
                        cy="39"
                        r="1.7"
                        style="fill:var(--gold); animation:nzBulb 6s ease-in-out -2s infinite"
                      ></circle>
                      <circle
                        cx="34"
                        cy="43"
                        r="1.7"
                        style="fill:var(--gold); animation:nzBulb 6s ease-in-out -5.2s infinite"
                      ></circle>
                      <circle cx="20" cy="19" r="1.5" style="fill:var(--gold)"></circle>
                    </svg>
                  </>
                )}
                <div style="position:absolute; left:0; right:0; top:24px; height:116px; border-radius:10px; background:var(--wagon); box-shadow:0 10px 18px rgba(20,12,50,.28);">
                  <div style="position:absolute; left:0; right:0; bottom:16px; height:5px; background:var(--accent);"></div>
                  <div style="position:absolute; left:12px; bottom:1px; font-family:'Lora', serif; font-size:11px; font-weight:600; letter-spacing:.1em; color:var(--roof);">
                    {wg.roman}
                  </div>
                  <div style="position:absolute; left:11px; top:14px; display:flex; gap:6px;">
                    {wg.windows.map((w, i_w) => (
                      <Fragment key={i_w}>
                        <button
                          data-win={w.d}
                          aria-label={w.label}
                          onClick={w.onTap}
                          style={`position:relative; flex:none; width:44px; height:56px; padding:0; border:none; border-radius:14px 14px 5px 5px; background:var(--win-dark); cursor:${w.cursor}; animation:${w.shake}; -webkit-tap-highlight-color:transparent;`}
                        >
                          <span
                            style={`position:absolute; left:-14px; right:-14px; top:-14px; bottom:-14px; border-radius:28px; background:radial-gradient(closest-side, rgba(255,231,163,.8), rgba(255,231,163,0)); opacity:${w.haloOp}; animation:${w.pulse}; transition:opacity 1200ms ease-in-out; pointer-events:none;`}
                          ></span>
                          <span style="position:absolute; inset:0; border-radius:14px 14px 5px 5px; overflow:hidden; pointer-events:none;">
                            <span
                              style={`position:absolute; inset:0; background:linear-gradient(180deg, #FFF3CC 0%, var(--light) 60%, #F6DA8E 100%); opacity:${w.lightOp}; animation:${w.flicker}; transition:opacity 1000ms ease-in-out 300ms;`}
                            ></span>
                            <span
                              style={`position:absolute; inset:0; background:radial-gradient(circle at 0 0, rgba(255,255,255,.9), rgba(255,255,255,0) 42%), radial-gradient(circle at 100% 100%, rgba(255,255,255,.8), rgba(255,255,255,0) 38%), radial-gradient(circle at 100% 0, rgba(235,244,255,.7), rgba(235,244,255,0) 30%), repeating-linear-gradient(55deg, rgba(255,255,255,0) 0 5px, rgba(255,255,255,.22) 5px 6px); opacity:${w.frostOp}; transition:opacity 1600ms ease-in-out 900ms;`}
                            ></span>
                            <span
                              style={`position:absolute; inset:0; background:var(--light); opacity:${w.flareOp}; transition:opacity 1400ms ease-in-out;`}
                            ></span>
                            <span
                              style={`position:absolute; inset:0; background:repeating-linear-gradient(180deg, var(--blind) 0 6px, var(--blind-line) 6px 7px); transform-origin:50% 0; transform:${w.blindT}; opacity:${w.blindOp}; transition:transform 900ms ease-in-out, opacity 900ms ease-in-out;`}
                            >
                              <span style="position:absolute; left:0; right:0; bottom:0; height:4px; background:var(--accent);"></span>
                            </span>
                          </span>
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                            style={`position:absolute; left:12px; top:11px; pointer-events:none; opacity:${w.motifOp}; transition:opacity 1200ms ease-in-out 700ms;`}
                          >
                            <path
                              d={w.motif}
                              fill-rule={w.rule}
                              style="fill:var(--ink); fill-opacity:.4"
                            ></path>
                          </svg>
                          <span
                            aria-hidden="true"
                            style={`position:absolute; left:8px; top:8px; width:28px; height:28px; pointer-events:none; opacity:${w.figOp}; transition:opacity 1200ms ease-in-out 700ms;`}
                          >
                            <svg
                              width="28"
                              height="28"
                              viewBox="0 0 24 24"
                              style={`display:block; transform-origin:50% 100%; animation:${w.figAnim};`}
                            >
                              <path
                                d={w.fig}
                                fill-rule={w.figRule}
                                style="fill:var(--ink); fill-opacity:.42"
                              ></path>
                            </svg>
                          </span>
                          <span
                            style={`position:absolute; left:0; right:0; bottom:6px; text-align:center; font-family:'Lora', serif; font-size:16px; font-weight:600; line-height:1; color:${w.numColor}; opacity:${w.numOp}; transition:color 900ms ease-in-out, opacity 900ms ease-in-out; pointer-events:none;`}
                          >
                            {w.d}
                          </span>
                          <span
                            style={`position:absolute; right:-6px; top:-6px; width:17px; height:17px; border-radius:50%; background:var(--star); display:flex; align-items:center; justify-content:center; opacity:${w.badgeOp}; transform:${w.badgeS}; transition:opacity 900ms ease-in-out, transform 900ms ease-in-out; box-shadow:0 2px 4px rgba(20,12,50,.25); pointer-events:none;`}
                          >
                            <svg width="11" height="11" viewBox="0 0 24 24">
                              <path
                                d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z"
                                style="fill:var(--roof)"
                              ></path>
                            </svg>
                          </span>
                        </button>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <svg
                  width="316"
                  height="44"
                  viewBox="0 0 316 44"
                  aria-hidden="true"
                  style="position:absolute; left:0; top:0; pointer-events:none; overflow:visible;"
                >
                  <path
                    d="M8 27 Q33 41 58 27 Q83 41 108 27 Q133 41 158 27 Q183 41 208 27 Q233 41 258 27 Q283 41 308 27"
                    style="fill:none; stroke:var(--tree); stroke-width:5; stroke-linecap:round"
                  ></path>
                  <path
                    d="M8 27 Q33 41 58 27 Q83 41 108 27 Q133 41 158 27 Q183 41 208 27 Q233 41 258 27 Q283 41 308 27"
                    style="fill:none; stroke:rgba(20,40,30,.25); stroke-width:1.2; stroke-dasharray:2 3"
                  ></path>
                  <circle cx="8" cy="27" r="3" style="fill:var(--pine-dot, var(--tree))"></circle>
                  <circle cx="58" cy="27" r="3" style="fill:var(--pine-dot, var(--tree))"></circle>
                  <circle cx="108" cy="27" r="3" style="fill:var(--pine-dot, var(--tree))"></circle>
                  <circle cx="158" cy="27" r="3" style="fill:var(--pine-dot, var(--tree))"></circle>
                  <circle cx="208" cy="27" r="3" style="fill:var(--pine-dot, var(--tree))"></circle>
                  <circle cx="258" cy="27" r="3" style="fill:var(--pine-dot, var(--tree))"></circle>
                  <circle cx="308" cy="27" r="3" style="fill:var(--pine-dot, var(--tree))"></circle>
                  <circle
                    cx="20.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out 0.0s infinite"
                  ></circle>
                  <circle
                    cx="33"
                    cy="36.6"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -0.9s infinite"
                  ></circle>
                  <circle
                    cx="45.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -1.8s infinite"
                  ></circle>
                  <circle
                    cx="70.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -2.7s infinite"
                  ></circle>
                  <circle
                    cx="83"
                    cy="36.6"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -3.6s infinite"
                  ></circle>
                  <circle
                    cx="95.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -4.5s infinite"
                  ></circle>
                  <circle
                    cx="120.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -5.4s infinite"
                  ></circle>
                  <circle
                    cx="133"
                    cy="36.6"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -0.3s infinite"
                  ></circle>
                  <circle
                    cx="145.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -1.2s infinite"
                  ></circle>
                  <circle
                    cx="170.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -2.1s infinite"
                  ></circle>
                  <circle
                    cx="183"
                    cy="36.6"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -3.0s infinite"
                  ></circle>
                  <circle
                    cx="195.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -3.9s infinite"
                  ></circle>
                  <circle
                    cx="220.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -4.8s infinite"
                  ></circle>
                  <circle
                    cx="233"
                    cy="36.6"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -5.7s infinite"
                  ></circle>
                  <circle
                    cx="245.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -0.6s infinite"
                  ></circle>
                  <circle
                    cx="270.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -1.5s infinite"
                  ></circle>
                  <circle
                    cx="283"
                    cy="36.6"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -2.4s infinite"
                  ></circle>
                  <circle
                    cx="295.5"
                    cy="34.9"
                    r="2.3"
                    style="fill:var(--gold); animation:nzBulb 6s ease-in-out -3.3s infinite"
                  ></circle>
                </svg>
                <div style="position:absolute; left:26px; top:138px; width:24px; height:24px; border-radius:50%; background:var(--wheel);"></div>
                <div style="position:absolute; left:56px; top:138px; width:24px; height:24px; border-radius:50%; background:var(--wheel);"></div>
                <div style="position:absolute; left:236px; top:138px; width:24px; height:24px; border-radius:50%; background:var(--wheel);"></div>
                <div style="position:absolute; left:266px; top:138px; width:24px; height:24px; border-radius:50%; background:var(--wheel);"></div>
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
