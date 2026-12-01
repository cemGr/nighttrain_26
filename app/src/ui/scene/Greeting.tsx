// Aus dem Design-Template übernommen (Optik 1:1). Logik: application/ + ui/sceneView.ts
import type { SceneProps } from '../sceneTypes';

export function Greeting({ v }: SceneProps) {
  return (
    <>
      <div
        aria-live="polite"
        style={`position:absolute; left:0; right:0; top:22px; text-align:center; font-family:'Lora', serif; font-style:italic; font-size:17px; color:var(--text); opacity:${v.greetOp}; transition:opacity 1500ms ease-in-out; pointer-events:none;`}
      >
        {v.greetText}
      </div>
    </>
  );
}
