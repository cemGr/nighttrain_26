// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import { Fragment } from 'preact';
import type { SceneProps } from '../sceneTypes';

export function DevPanel({ v }: SceneProps) {
  return (
    <>
      {v.showDev && (
        <>
          <div style="position:fixed; right:12px; top:12px; z-index:100; width:240px; font-family:ui-monospace, SFMono-Regular, Menlo, monospace; font-size:11px; color:#E6E6E6; background:#111; border:1px dashed #777; border-radius:8px; box-shadow:0 8px 24px rgba(0,0,0,.45);">
            <button
              onClick={v.toggleDev}
              aria-expanded={v.devOpen}
              style="width:100%; display:flex; justify-content:space-between; align-items:center; padding:9px 10px; border:none; background:transparent; color:#E6E6E6; font-family:inherit; font-size:11px; cursor:pointer;"
            >
              <span>DEV · Vorschau-Steuerung</span>
              <span>{v.devCaret}</span>
            </button>
            {v.devOpen && (
              <>
                <div style="display:flex; flex-direction:column; gap:10px; padding:4px 10px 12px; border-top:1px dashed #444;">
                  <div style="display:flex; flex-direction:column; gap:5px; margin-top:6px;">
                    <span style="color:#999;">Theme</span>
                    <div style="display:flex; gap:4px;">
                      {v.themeOpts.map((o, i_o) => (
                        <Fragment key={i_o}>
                          <button
                            onClick={o.onClick}
                            style={`flex:1; height:28px; border:1px solid #444; border-radius:4px; background:${o.bg}; color:#E6E6E6; font-family:inherit; font-size:11px; cursor:pointer;`}
                          >
                            {o.label}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div style="display:flex; flex-direction:column; gap:5px;">
                    <span style="color:#999;">Heute: {v.todayLabel}</span>
                    <input
                      type="range"
                      min="0"
                      max="24"
                      step="1"
                      value={v.today}
                      onChange={v.onToday}
                      aria-label="Heute"
                      style="width:100%; accent-color:#bbb;"
                    />
                  </div>
                  <div style="display:flex; flex-direction:column; gap:5px;">
                    <span style="color:#999;">Besuch</span>
                    <div style="display:flex; gap:4px;">
                      {v.visitOpts.map((o, i_o) => (
                        <Fragment key={i_o}>
                          <button
                            onClick={o.onClick}
                            style={`flex:1; height:28px; border:1px solid #444; border-radius:4px; background:${o.bg}; color:#E6E6E6; font-family:inherit; font-size:11px; cursor:pointer;`}
                          >
                            {o.label}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div style="display:flex; flex-direction:column; gap:5px;">
                    <span style="color:#999;">Bewegung reduzieren</span>
                    <div style="display:flex; gap:4px;">
                      {v.motionOpts.map((o, i_o) => (
                        <Fragment key={i_o}>
                          <button
                            onClick={o.onClick}
                            style={`flex:1; height:28px; border:1px solid #444; border-radius:4px; background:${o.bg}; color:#E6E6E6; font-family:inherit; font-size:11px; cursor:pointer;`}
                          >
                            {o.label}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={v.reset}
                    style="height:30px; border:1px solid #7a3b3b; border-radius:4px; background:#2a1414; color:#f0c8c8; font-family:inherit; font-size:11px; cursor:pointer;"
                  >
                    Zustand zurücksetzen
                  </button>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
