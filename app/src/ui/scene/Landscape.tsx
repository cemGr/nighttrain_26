// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import { Fragment } from 'preact';
import type { SceneProps } from '../sceneTypes';

export function Landscape({ v, r }: SceneProps) {
  return (
    <>
      {v.landmarks.map((lm, i_lm) => (
        <Fragment key={i_lm}>
          <svg
            width="132"
            height="66"
            viewBox="0 0 120 60"
            aria-hidden="true"
            style={`position:absolute; left:10px; top:292px; pointer-events:none; opacity:${lm.op}; transform:translateY(${lm.y}px); transition:opacity 2400ms ease-in-out, transform 2400ms ease-in-out;`}
          >
            <path d={lm.d} style={`fill:${lm.fill}`}></path>
            <path d={lm.light} style="fill:var(--light)"></path>
          </svg>
        </Fragment>
      ))}
      <svg
        width="720"
        height="160"
        viewBox="0 0 720 160"
        ref={r.farRef}
        style="position:absolute; left:0; top:318px; transform:translateX(-360px);"
      >
        <g style="fill:rgba(30,20,70,.10)" transform="translate(0 -4)">
          <path d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"></path>
          <path
            transform="translate(360 0)"
            d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"
          ></path>
        </g>
        <g style="fill:var(--snow)">
          <path d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"></path>
          <path
            transform="translate(360 0)"
            d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"
          ></path>
        </g>
        <g style="fill:var(--hill-far)" transform="translate(0 7)">
          <path d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"></path>
          <path
            transform="translate(360 0)"
            d="M0 62 C40 44 82 34 124 46 C166 58 196 26 244 30 C292 34 322 56 360 62 L360 160 L0 160 Z"
          ></path>
        </g>
        <g style={`opacity:${v.festiveOp}; transition:opacity 1200ms ease-in-out`}>
          <rect x="132" y="54" width="14" height="12" style="fill:var(--blind)"></rect>
          <polygon points="130,54 139,47 148,54" style="fill:var(--snow)"></polygon>
          <rect
            x="137.4"
            y="58"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl0}; transition:opacity 1500ms ease-in-out`}
          ></rect>
          <rect x="150" y="49" width="12" height="17" style="fill:var(--blind)"></rect>
          <polygon points="148,49 156,42 164,49" style="fill:var(--snow)"></polygon>
          <rect
            x="154.4"
            y="53"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl1}; transition:opacity 1500ms ease-in-out`}
          ></rect>
          <rect x="168" y="54" width="16" height="12" style="fill:var(--blind)"></rect>
          <polygon points="166,54 176,47 186,54" style="fill:var(--snow)"></polygon>
          <rect
            x="174.4"
            y="58"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl2}; transition:opacity 1500ms ease-in-out`}
          ></rect>
          <rect x="188" y="55" width="12" height="11" style="fill:var(--blind)"></rect>
          <polygon points="186,55 194,48 202,55" style="fill:var(--snow)"></polygon>
          <rect
            x="192.4"
            y="59"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl3}; transition:opacity 1500ms ease-in-out`}
          ></rect>
          <rect x="206" y="53" width="14" height="13" style="fill:var(--blind)"></rect>
          <polygon points="204,53 213,46 222,53" style="fill:var(--snow)"></polygon>
          <rect
            x="211.4"
            y="57"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl4}; transition:opacity 1500ms ease-in-out`}
          ></rect>
          <rect x="492" y="54" width="14" height="12" style="fill:var(--blind)"></rect>
          <polygon points="490,54 499,47 508,54" style="fill:var(--snow)"></polygon>
          <rect
            x="497.4"
            y="58"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl0}; transition:opacity 1500ms ease-in-out`}
          ></rect>
          <rect x="510" y="49" width="12" height="17" style="fill:var(--blind)"></rect>
          <polygon points="508,49 516,42 524,49" style="fill:var(--snow)"></polygon>
          <rect
            x="514.4"
            y="53"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl1}; transition:opacity 1500ms ease-in-out`}
          ></rect>
          <rect x="528" y="54" width="16" height="12" style="fill:var(--blind)"></rect>
          <polygon points="526,54 536,47 546,54" style="fill:var(--snow)"></polygon>
          <rect
            x="534.4"
            y="58"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl2}; transition:opacity 1500ms ease-in-out`}
          ></rect>
          <rect x="548" y="55" width="12" height="11" style="fill:var(--blind)"></rect>
          <polygon points="546,55 554,48 562,55" style="fill:var(--snow)"></polygon>
          <rect
            x="552.4"
            y="59"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl3}; transition:opacity 1500ms ease-in-out`}
          ></rect>
          <rect x="566" y="53" width="14" height="13" style="fill:var(--blind)"></rect>
          <polygon points="564,53 573,46 582,53" style="fill:var(--snow)"></polygon>
          <rect
            x="571.4"
            y="57"
            width="3.2"
            height="3.2"
            style={`fill:var(--light); opacity:${v.vl4}; transition:opacity 1500ms ease-in-out`}
          ></rect>
        </g>
      </svg>

      <svg
        width="720"
        height="200"
        viewBox="0 0 720 200"
        ref={r.nearRef}
        style="position:absolute; left:0; top:392px; transform:translateX(-360px);"
      >
        <g style="fill:rgba(30,20,70,.13)" transform="translate(0 -6)">
          <path d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"></path>
          <path
            transform="translate(360 0)"
            d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
          ></path>
        </g>
        <g style="fill:var(--tree)">
          <polygon points="34,26 48,66 20,66"></polygon>
          <polygon points="34,12 44,40 24,40"></polygon>
          <polygon points="112,26 126,66 98,66"></polygon>
          <polygon points="112,12 122,40 102,40"></polygon>
          <polygon points="206,30 220,70 192,70"></polygon>
          <polygon points="206,16 216,44 196,44"></polygon>
          <polygon points="300,18 314,58 286,58"></polygon>
          <polygon points="300,4 310,32 290,32"></polygon>
          <g transform="translate(360 0)">
            <polygon points="34,26 48,66 20,66"></polygon>
            <polygon points="34,12 44,40 24,40"></polygon>
            <polygon points="112,26 126,66 98,66"></polygon>
            <polygon points="112,12 122,40 102,40"></polygon>
            <polygon points="206,30 220,70 192,70"></polygon>
            <polygon points="206,16 216,44 196,44"></polygon>
            <polygon points="300,18 314,58 286,58"></polygon>
            <polygon points="300,4 310,32 290,32"></polygon>
          </g>
        </g>
        <g style="fill:var(--snow)">
          <polygon points="34,12 38.5,24.5 35.5,22.5 32.5,25 29.5,24.5"></polygon>
          <polygon points="112,12 116.5,24.5 113.5,22.5 110.5,25 107.5,24.5"></polygon>
          <polygon points="206,16 210.5,28.5 207.5,26.5 204.5,29 201.5,28.5"></polygon>
          <polygon points="300,4 304.5,16.5 301.5,14.5 298.5,17 295.5,16.5"></polygon>
          <g transform="translate(360 0)">
            <polygon points="34,12 38.5,24.5 35.5,22.5 32.5,25 29.5,24.5"></polygon>
            <polygon points="112,12 116.5,24.5 113.5,22.5 110.5,25 107.5,24.5"></polygon>
            <polygon points="206,16 210.5,28.5 207.5,26.5 204.5,29 201.5,28.5"></polygon>
            <polygon points="300,4 304.5,16.5 301.5,14.5 298.5,17 295.5,16.5"></polygon>
          </g>
        </g>
        <g>
          <circle
            cx="28"
            cy="56"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out 0.0s infinite"
          ></circle>
          <circle
            cx="39"
            cy="48"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -1.3s infinite"
          ></circle>
          <circle
            cx="32"
            cy="38"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -2.6s infinite"
          ></circle>
          <circle
            cx="42"
            cy="60"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -3.9s infinite"
          ></circle>
          <circle
            cx="106"
            cy="56"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -5.2s infinite"
          ></circle>
          <circle
            cx="117"
            cy="48"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -6.5s infinite"
          ></circle>
          <circle
            cx="110"
            cy="38"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -0.8s infinite"
          ></circle>
          <circle
            cx="120"
            cy="60"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -2.1s infinite"
          ></circle>
          <circle
            cx="200"
            cy="60"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -3.4s infinite"
          ></circle>
          <circle
            cx="211"
            cy="52"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -4.7s infinite"
          ></circle>
          <circle
            cx="204"
            cy="42"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -6.0s infinite"
          ></circle>
          <circle
            cx="214"
            cy="64"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -0.3s infinite"
          ></circle>
          <circle
            cx="294"
            cy="48"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -1.6s infinite"
          ></circle>
          <circle
            cx="305"
            cy="40"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -2.9s infinite"
          ></circle>
          <circle
            cx="298"
            cy="30"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -4.2s infinite"
          ></circle>
          <circle
            cx="308"
            cy="52"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -5.5s infinite"
          ></circle>
          <circle
            cx="388"
            cy="56"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out 0.0s infinite"
          ></circle>
          <circle
            cx="399"
            cy="48"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -1.3s infinite"
          ></circle>
          <circle
            cx="392"
            cy="38"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -2.6s infinite"
          ></circle>
          <circle
            cx="402"
            cy="60"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -3.9s infinite"
          ></circle>
          <circle
            cx="466"
            cy="56"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -5.2s infinite"
          ></circle>
          <circle
            cx="477"
            cy="48"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -6.5s infinite"
          ></circle>
          <circle
            cx="470"
            cy="38"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -0.8s infinite"
          ></circle>
          <circle
            cx="480"
            cy="60"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -2.1s infinite"
          ></circle>
          <circle
            cx="560"
            cy="60"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -3.4s infinite"
          ></circle>
          <circle
            cx="571"
            cy="52"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -4.7s infinite"
          ></circle>
          <circle
            cx="564"
            cy="42"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -6.0s infinite"
          ></circle>
          <circle
            cx="574"
            cy="64"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -0.3s infinite"
          ></circle>
          <circle
            cx="654"
            cy="48"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -1.6s infinite"
          ></circle>
          <circle
            cx="665"
            cy="40"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -2.9s infinite"
          ></circle>
          <circle
            cx="658"
            cy="30"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -4.2s infinite"
          ></circle>
          <circle
            cx="668"
            cy="52"
            r="1.7"
            style="fill:var(--gold); animation:nzBulb 7s ease-in-out -5.5s infinite"
          ></circle>
        </g>
        <g style="fill:var(--snow)">
          <path d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"></path>
          <path
            transform="translate(360 0)"
            d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
          ></path>
        </g>
        <g style="fill:var(--hill-near)" transform="translate(0 8)">
          <path d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"></path>
          <path
            transform="translate(360 0)"
            d="M0 70 C46 52 92 50 142 66 C190 82 232 42 290 48 C322 52 342 64 360 70 L360 200 L0 200 Z"
          ></path>
        </g>
      </svg>

      <div
        aria-hidden="true"
        style={`position:absolute; left:-60px; right:-60px; top:330px; height:120px; pointer-events:none; opacity:${v.fogOp}; transition:opacity 3000ms ease-in-out;`}
      >
        <div
          style={`position:absolute; inset:0; background:radial-gradient(ellipse 40% 50% at 25% 55%, rgba(244,246,252,.55), rgba(244,246,252,0)), radial-gradient(ellipse 45% 45% at 70% 45%, rgba(244,246,252,.5), rgba(244,246,252,0)), linear-gradient(180deg, rgba(244,246,252,0), rgba(244,246,252,.3) 55%, rgba(244,246,252,0)); animation:${v.fogAnim};`}
        ></div>
      </div>
      <div
        style={`position:absolute; left:-40px; right:-40px; top:404px; height:230px; background:radial-gradient(ellipse at 50% 55%, rgba(255,231,163,.6), rgba(255,231,163,0) 66%); opacity:${v.trainGlow}; transition:opacity 1500ms ease-in-out; pointer-events:none;`}
      ></div>

      <div style="position:absolute; left:0; right:0; top:576px; height:10px; background:linear-gradient(0deg, rgba(20,12,50,.2), rgba(20,12,50,0));"></div>
      <div style="position:absolute; left:0; right:0; top:586px; bottom:0; background:var(--ground);"></div>
      <div style="position:absolute; left:0; right:0; top:582px; height:5px; background:var(--rail);"></div>
      <div style="position:absolute; left:0; right:0; top:593px; height:3px; background:var(--snow); opacity:.55;"></div>
      <div
        ref={r.sleepRef}
        style="position:absolute; left:-18px; width:396px; top:587px; height:6px; background:repeating-linear-gradient(90deg, var(--rail) 0 8px, rgba(0,0,0,0) 8px 18px);"
      ></div>
    </>
  );
}
