// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import type { SceneProps } from '../sceneTypes';

export function Countdown({ v }: SceneProps) {
  return (
    <>
      {v.isCountdown && (
        <>
          <div style="position:absolute; left:28px; right:28px; top:118px; display:flex; flex-direction:column; align-items:center; gap:4px; text-align:center;">
            <div style="font-size:12px; letter-spacing:.18em; text-transform:uppercase; font-weight:600;">
              Noch
            </div>
            <div style="font-family:'Lora', serif; font-size:76px; line-height:1; font-weight:500;">
              {v.cdDays}
            </div>
            <div style="font-size:15px;">{v.cdUnit} bis zur Abfahrt</div>
            <div style="margin-top:14px; font-family:'Lora', serif; font-style:italic; font-size:19px; line-height:1.4; text-wrap:balance;">
              Der Nachtzug fährt am 1.&nbsp;Dezember ab
            </div>
          </div>
        </>
      )}
    </>
  );
}
