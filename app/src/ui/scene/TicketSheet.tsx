// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import { Fragment } from 'preact';
import type { SceneProps } from '../sceneTypes';

export function TicketSheet({ v, r }: SceneProps) {
  return (
    <>
      <div
        onClick={v.closeSheet}
        style={`position:absolute; inset:0; z-index:20; background:rgba(16,10,36,.55); opacity:${v.backOp}; pointer-events:${v.backPE}; transition:opacity 600ms ease-in-out;`}
      ></div>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={v.sheetAria}
        style={`position:absolute; left:0; right:0; bottom:0; height:672px; z-index:21; transform:${v.sheetT}; transition:transform 700ms cubic-bezier(.45,0,.25,1);`}
      >
        <div
          ref={r.sheetDragRef}
          style="position:absolute; inset:0; display:flex; flex-direction:column; background:var(--sheet); border-radius:24px 24px 0 0; box-shadow:0 -12px 30px rgba(10,6,28,.35); color:var(--text);"
        >
          <div
            onPointerDown={v.dragDown}
            onPointerMove={v.dragMove}
            onPointerUp={v.dragUp}
            onPointerCancel={v.dragUp}
            style="position:relative; flex:none; padding:0 16px; touch-action:none;"
          >
            <div style="height:28px; display:flex; align-items:center; justify-content:center;">
              <div style="width:40px; height:4px; border-radius:2px; background:var(--text-soft); opacity:.6;"></div>
            </div>
            <button
              aria-label="Fahrkarte schließen"
              onClick={v.closeSheet}
              style="position:absolute; right:6px; top:0; width:44px; height:44px; border:none; background:transparent; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2;"
            >
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path
                  d="M6 9l6 6 6-6"
                  style="fill:none; stroke:var(--text); stroke-width:2; stroke-linecap:round; stroke-linejoin:round"
                ></path>
              </svg>
            </button>

            <div style="position:relative; margin-top:10px; background:var(--paper); border-radius:14px 0 14px 14px; color:var(--ink); box-shadow:0 8px 18px rgba(10,6,28,.3);">
              <div style="position:absolute; right:0; top:0; width:28px; height:28px; background:linear-gradient(225deg, var(--sheet) 0 50%, var(--paper-fold) 50% 100%); border-radius:0 0 0 6px; box-shadow:-2px 2px 3px rgba(58,47,91,.18);"></div>
              <svg
                width="70"
                height="48"
                viewBox="0 0 70 48"
                aria-hidden="true"
                style="position:absolute; left:-8px; top:-12px; z-index:2; pointer-events:none; overflow:visible;"
              >
                <path
                  d="M4 38 Q30 26 60 8"
                  style="fill:none; stroke:var(--tree); stroke-width:2.2; stroke-linecap:round"
                ></path>
                <path
                  d="M6.0 36.0l-2.4 -7.0M6.0 36.0l6.6 3.5M12.5 32.8l-2.3 -6.7M12.5 32.8l6.4 3.3M19.0 29.5l-2.2 -6.4M19.0 29.5l6.1 3.2M25.5 26.3l-2.1 -6.1M25.5 26.3l5.8 3.0M32.0 23.0l-2.0 -5.8M32.0 23.0l5.5 2.9M38.5 19.8l-1.9 -5.4M38.5 19.8l5.2 2.7M45.0 16.5l-1.8 -5.1M45.0 16.5l4.9 2.6M51.5 13.3l-1.7 -4.8M51.5 13.3l4.6 2.4M58.0 10.0l-1.6 -4.5M58.0 10.0l4.3 2.3"
                  style="fill:none; stroke:var(--tree); stroke-width:2.4; stroke-linecap:round"
                ></path>
                <path
                  d="M14 42 Q30 40 44 30"
                  style="fill:none; stroke:var(--tree); stroke-width:1.8; stroke-linecap:round; opacity:.85"
                ></path>
                <circle cx="20" cy="34" r="3.2" style="fill:var(--gold)"></circle>
                <circle cx="25.5" cy="36.5" r="2.6" style="fill:var(--gold)"></circle>
                <circle cx="22" cy="39.5" r="2.2" style="fill:var(--gold)"></circle>
              </svg>
              <div style="padding:14px 14px 10px;">
                <div style="position:relative; height:96px; margin-right:18px; border-radius:12px; overflow:hidden; background:linear-gradient(180deg, var(--sky-top), var(--sky-mid) 60%, var(--sky-bottom));">
                  <div style="position:absolute; right:26px; top:14px; width:16px; height:16px; border-radius:50%; background:var(--star);"></div>
                  <div style="position:absolute; left:40px; top:18px; width:2px; height:2px; border-radius:50%; background:var(--star);"></div>
                  <div style="position:absolute; left:120px; top:30px; width:2px; height:2px; border-radius:50%; background:var(--star); opacity:.8;"></div>
                  <div style="position:absolute; left:190px; top:12px; width:2px; height:2px; border-radius:50%; background:var(--star); opacity:.7;"></div>
                  <svg
                    width="540"
                    height="80"
                    viewBox="0 0 1080 160"
                    ref={r.tFarRef}
                    style="position:absolute; left:0; bottom:-6px; transform:translateX(-180px);"
                  >
                    <g style="fill:var(--snow)">
                      <path d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"></path>
                      <path
                        transform="translate(360 0)"
                        d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"
                      ></path>
                      <path
                        transform="translate(720 0)"
                        d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"
                      ></path>
                    </g>
                    <g style="fill:var(--hill-far)" transform="translate(0 9)">
                      <path d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"></path>
                      <path
                        transform="translate(360 0)"
                        d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"
                      ></path>
                      <path
                        transform="translate(720 0)"
                        d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"
                      ></path>
                    </g>
                  </svg>
                  <svg
                    width="540"
                    height="100"
                    viewBox="0 0 1080 200"
                    ref={r.tNearRef}
                    style="position:absolute; left:0; bottom:-44px; transform:translateX(-180px);"
                  >
                    <g style="fill:var(--tree)">
                      <polygon points="34,26 48,66 20,66"></polygon>
                      <polygon points="206,30 220,70 192,70"></polygon>
                      <polygon points="394,26 408,66 380,66"></polygon>
                      <polygon points="566,30 580,70 552,70"></polygon>
                      <polygon points="754,26 768,66 740,66"></polygon>
                      <polygon points="926,30 940,70 912,70"></polygon>
                    </g>
                    <g style="fill:var(--snow)">
                      <path d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"></path>
                      <path
                        transform="translate(360 0)"
                        d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
                      ></path>
                      <path
                        transform="translate(720 0)"
                        d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
                      ></path>
                    </g>
                    <g style="fill:var(--hill-near)" transform="translate(0 10)">
                      <path d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"></path>
                      <path
                        transform="translate(360 0)"
                        d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
                      ></path>
                      <path
                        transform="translate(720 0)"
                        d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
                      ></path>
                    </g>
                  </svg>
                  <div style="position:absolute; inset:0; border-radius:12px; box-shadow:inset 0 0 0 4px var(--roof), inset 0 8px 12px rgba(20,12,50,.25);"></div>
                </div>
                <div
                  aria-hidden="true"
                  style={`position:absolute; right:30px; top:96px; padding:3px 7px; border:1.5px solid var(--roof); border-radius:4px; background:var(--paper); color:var(--roof); font-size:9px; font-weight:600; letter-spacing:.16em; text-transform:uppercase; transform:rotate(-7deg); opacity:${v.festiveOp}; transition:opacity 1200ms ease-in-out;`}
                >
                  Advents-Express
                </div>
                <div style="margin-top:12px; font-size:11px; letter-spacing:.14em; text-transform:uppercase; font-weight:600; color:var(--ink-soft);">
                  Fahrkarte Nr. {v.nn} · {v.dateStr}
                </div>
                <div style="margin-top:4px; font-family:'Lora', serif; font-size:26px; font-weight:500; line-height:1.15; text-wrap:balance;">
                  {v.bookTitle}
                </div>
                <div style="margin-top:6px; font-family:'Lora', serif; font-style:italic; font-size:15px; line-height:1.4; color:var(--ink-soft); text-wrap:pretty;">
                  {v.teaser}
                </div>
              </div>
              <div style="position:relative; height:14px;">
                <div style="position:absolute; left:-7px; top:0; width:14px; height:14px; border-radius:50%; background:var(--sheet);"></div>
                <div style="position:absolute; right:-7px; top:0; width:14px; height:14px; border-radius:50%; background:var(--sheet);"></div>
                <div style="position:absolute; left:14px; right:14px; top:6px; height:2px; background:repeating-linear-gradient(90deg, var(--paper-fold) 0 6px, rgba(0,0,0,0) 6px 11px);"></div>
              </div>
              <div style="display:grid; grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) auto; gap:10px; align-items:end; padding:6px 14px 14px;">
                <div style="display:flex; flex-direction:column; gap:2px;">
                  <span style="font-size:10px; letter-spacing:.14em; text-transform:uppercase; font-weight:600; color:var(--ink-soft);">
                    Halt
                  </span>
                  <span style="font-size:15px; font-weight:500; line-height:1.25;">
                    {v.chapter}
                  </span>
                </div>
                <div style="display:flex; flex-direction:column; gap:2px;">
                  <span style="font-size:10px; letter-spacing:.14em; text-transform:uppercase; font-weight:600; color:var(--ink-soft);">
                    Dauer
                  </span>
                  <span style="font-size:15px; font-weight:500; font-variant-numeric:tabular-nums;">
                    {v.durStr}
                  </span>
                </div>
                <div style="font-family:'Lora', serif; font-size:34px; line-height:1; font-weight:500; color:var(--roof);">
                  {v.nn}
                </div>
              </div>
            </div>
          </div>

          <div style="flex:1; min-height:0; overflow-y:auto; padding:14px 22px 18px; display:flex; flex-direction:column; gap:10px;">
            {v.missing && (
              <>
                <div style="font-family:'Lora', serif; font-style:italic; font-size:18px; line-height:1.4; text-align:center; padding:2px 10px 4px; text-wrap:balance;">
                  Dieses Fenster wartet noch auf seine Geschichte
                </div>
              </>
            )}
            <div
              aria-disabled={v.missing}
              style={`display:flex; flex-direction:column; gap:10px; opacity:${v.playerOp}; pointer-events:${v.playerPE}; transition:opacity 600ms ease-in-out;`}
            >
              <div>
                <div
                  ref={r.trackRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Hörposition"
                  aria-valuemin={0}
                  aria-valuemax={v.durInt}
                  aria-valuenow={v.posInt}
                  aria-valuetext={v.timeCur}
                  onPointerDown={v.seekDown}
                  onPointerMove={v.seekMove}
                  onPointerUp={v.seekUp}
                  onPointerCancel={v.seekUp}
                  onKeyDown={v.seekKey}
                  style="position:relative; height:44px; cursor:pointer; touch-action:none;"
                >
                  <div style="position:absolute; left:0; right:0; top:19px; height:6px; border-radius:3px; background:rgba(255,248,231,.2); overflow:hidden;">
                    <div
                      style={`height:100%; background:var(--light); transform-origin:0 50%; transform:scaleX(${v.ratio});`}
                    ></div>
                  </div>
                  <div
                    style={`position:absolute; left:-9px; top:13px; width:18px; height:18px; border-radius:50%; background:var(--star); box-shadow:0 2px 6px rgba(0,0,0,.3); transform:translateX(${v.thumbX}px);`}
                  ></div>
                </div>
                <div style="display:flex; justify-content:space-between; margin-top:-6px; font-size:13px; color:var(--text-soft); font-variant-numeric:tabular-nums;">
                  <span>{v.timeCur}</span>
                  <span>{v.timeRem}</span>
                </div>
              </div>
              <div style="display:flex; align-items:center; justify-content:center; gap:28px;">
                <button
                  aria-label="15 Sekunden zurück"
                  onClick={v.back15}
                  disabled={v.missing}
                  style="width:52px; height:52px; border-radius:50%; border:none; background:var(--chip); color:var(--text); display:flex; align-items:center; justify-content:center; cursor:pointer;"
                >
                  <svg width="26" height="26" viewBox="0 0 26 26">
                    <path
                      d="M7 7.5A8 8 0 1 1 5 13"
                      style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round"
                    ></path>
                    <path
                      d="M7 3.5v4.2h4.2"
                      style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round"
                    ></path>
                    <text
                      x="13"
                      y="16.5"
                      text-anchor="middle"
                      style="font-family:DM Sans, sans-serif; font-size:7.5px; font-weight:600; fill:var(--text)"
                    >
                      15
                    </text>
                  </svg>
                </button>
                <button
                  aria-label={v.playAria}
                  onClick={v.togglePlay}
                  disabled={v.missing}
                  style="width:76px; height:76px; border-radius:50%; border:none; background:var(--light); display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 8px 22px rgba(255,231,163,.22);"
                >
                  {v.isPlaying && (
                    <>
                      <svg width="28" height="28" viewBox="0 0 24 24">
                        <rect
                          x="5"
                          y="4"
                          width="5"
                          height="16"
                          rx="1.5"
                          style="fill:var(--ink)"
                        ></rect>
                        <rect
                          x="14"
                          y="4"
                          width="5"
                          height="16"
                          rx="1.5"
                          style="fill:var(--ink)"
                        ></rect>
                      </svg>
                    </>
                  )}
                  {v.notPlaying && (
                    <>
                      <svg width="30" height="30" viewBox="0 0 24 24" style="margin-left:3px">
                        <path
                          d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"
                          style="fill:var(--ink)"
                        ></path>
                      </svg>
                    </>
                  )}
                </button>
                <button
                  aria-label="15 Sekunden vor"
                  onClick={v.fwd15}
                  disabled={v.missing}
                  style="width:52px; height:52px; border-radius:50%; border:none; background:var(--chip); color:var(--text); display:flex; align-items:center; justify-content:center; cursor:pointer;"
                >
                  <svg width="26" height="26" viewBox="0 0 26 26">
                    <path
                      d="M19 7.5A8 8 0 1 0 21 13"
                      style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round"
                    ></path>
                    <path
                      d="M19 3.5v4.2h-4.2"
                      style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round"
                    ></path>
                    <text
                      x="13"
                      y="16.5"
                      text-anchor="middle"
                      style="font-family:DM Sans, sans-serif; font-size:7.5px; font-weight:600; fill:var(--text)"
                    >
                      15
                    </text>
                  </svg>
                </button>
              </div>
              <div
                aria-live="polite"
                style="min-height:18px; text-align:center; font-size:13px; color:var(--text-soft);"
              >
                {v.sleepInfo}
              </div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                <div style="font-size:11px; letter-spacing:.14em; text-transform:uppercase; font-weight:600; color:var(--text-soft);">
                  Schlaf-Timer
                </div>
                <div
                  role="radiogroup"
                  aria-label="Schlaf-Timer"
                  style="display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:6px;"
                >
                  {v.sleepOpts.map((so, i_so) => (
                    <Fragment key={i_so}>
                      <button
                        role="radio"
                        aria-checked={so.on}
                        onClick={so.onClick}
                        disabled={v.missing}
                        style={`height:40px; border:none; border-radius:12px; background:${so.bg}; color:${so.color}; font-size:13px; font-weight:500; cursor:pointer; transition:background 500ms ease-in-out, color 500ms ease-in-out;`}
                      >
                        {so.label}
                      </button>
                    </Fragment>
                  ))}
                </div>
              </div>
              <button
                onClick={v.download}
                disabled={v.missing}
                style="height:48px; margin-top:4px; border:1.5px solid rgba(255,248,231,.4); border-radius:14px; background:transparent; color:var(--text); display:flex; align-items:center; justify-content:center; gap:10px; font-size:15px; font-weight:600; cursor:pointer;"
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    d="M12 4v11M7 10.5l5 5 5-5M5 20h14"
                    style="fill:none; stroke:var(--text); stroke-width:2; stroke-linecap:round; stroke-linejoin:round"
                  ></path>
                </svg>
                <span>Herunterladen</span>
                <span style="font-weight:400; font-size:13px; color:var(--text-soft);">
                  {v.fileInfo}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
