/**
 * Grafik-Daten aus dem Design-Prototyp, unverändert übernommen (SVG-Pfade, Partikel, Maße).
 * Bewusst dicht formatiert und von Prettier ausgenommen – das sind Daten, keine Logik.
 */
export const TWINKLE=[3,11,17,8,21,1,14,6,19,24,9,13,2,22,16,5,10,20,7,15,12,4,18,23];
export const ROMAN=['I','II','III','IV'];
export const SNOWFLAKE=(()=>{let p='';for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2,r=i%2?3.2:10.5;p+=(i?'L':'M')+(12+r*Math.cos(a)).toFixed(2)+' '+(12+r*Math.sin(a)).toFixed(2);}return p+'Z';})();
export const MOTIFS=['M9 2h6v5H9z M8 7h8v2H8z M9 9h6v6H9z M10 15h3v7h-3z M16.4 4h1.4v11h-1.4z',
'M3 15c0-2 1-4 3-4h2l2 3c2 1 6 1 9 1 2 0 3 1 3 3v1H3z M3 19h19v2H3z',
'M11 14h2v8h-2z M12 3c-3 2-5 3-5 6a5 5 0 0 0 10 0c0-3-2-4-5-6z M11 19c-3 0-5-2-6-5 3 0 5 1 6 4z',
'M2 18c0-3 4-5 10-5s10 2 10 5-4 4-10 4S2 21 2 18z M12 4a2.3 2.3 0 1 1 0 4.6A2.3 2.3 0 0 1 12 4z M10 9.5h4l1 3.3H9z',
'M3 12c0-4 4-6 9-6s9 2 9 6-4 6-9 6-9-2-9-6z M6 16h2.4v5H6z M15.6 16H18v5h-2.4z M5 4l4 2.4-3 2.2z M20 10.5h3v3h-3z',
'M6 14h12v8H6z M12 2c3 4 4 6 2 10h-4c-2-4-1-6 2-10z',
'M3 8l4 4 5-7 5 7 4-4-2 11H5z M5 20h14v2H5z',
'M8 4a3 3 0 0 1 3 3c0 2-1 3-1 5 3-1 7-1 10 1-1 5-5 8-10 8-4 0-6-2-6-5 0-2 1-3 2-4-1-1-1-2-1-3a3 3 0 0 1 3-5z M5.3 5.5L2 7l3.3 1.3z',
'M18.6 2L21 4.4 6.2 19.6 3 21l1.4-3.2z M7 13c-3 0-5 1-5 3',
'M7 4a3 3 0 0 1 3 3c0 3-2 5-2 8 4-2 9-2 13 0-2 4-6 6-11 6-4 0-7-2-7-5 0-3 2-5 2-8-1 0-2 0-3-1l2-2c1-1 2-1 3-1z',
SNOWFLAKE,
'M7 10h10v12H7z M6 8h12v2H6z M13 2c2.5 1 2.5 3.5 0 5 3 0 4.5-3 2.5-5z',
'M11 1h2v3h-2z M8 4h8l-1 2H9z M8 6h8v10H8z M7 16h10l-2 2H9z M11 18h2v4h-2z',
'M9 4h6v3h-1.6V5.6h-2.8V7H9z M3 7h18v12H3z M3 10L0 8.5 3 14z M21 10l3-1.5-3 5.5z',
'M3 11l9-8 9 8v11H3z M7 13h3v3H7z M14 13h3v3h-3z M10 18h4v4h-4z',
'M12 2.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z M12 9.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12z',
'M11 2h2c1 5 1 9-1 13l5 6c-3 0-5-1-5-3 0 2-2 3-5 3l5-6c-2-4-2-8-1-13z',
'M11 10h2v12h-2z M12 2c2 2 2.5 3.5 1.5 5.5L12 9.5l-1.5-2c-1-2-.5-3.5 1.5-5.5z',
'M12 2l6 8h-3l5 7h-6v5h-4v-5H4l5-7H6z',
'M6 12c0-4 3-6 6-6 2 0 3 1 4 2h4l-3 2c0 4-3 7-8 7l-5 3 2-4v-4z M3 20h18v1.6H3z',
'M4 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M8 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M16 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M20 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M2 15c5 4 15 4 20 0v2c-5 4-15 4-20 0z',
'M4 8h16v3H4z M3 12h18v3H3z M4 16h16v3H4z M3 20h18v2H3z M12 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
'M11 5a6 6 0 1 1 0 12 6 6 0 0 1 0-12z M2 18h17c2 0 3-1 3-3l-1-4h-1.4l-.6 4-2 1.5z',
'M12 2C6 2 2 6 2 11c1.5-1 3.5-1 5 0 1.5-1 3.5-1 5 0 1.5-1 3.5-1 5 0 1.5-1 3.5-1 5 0 0-5-4-9-10-9z M11 11h2v8a3 3 0 0 1-6 0h2a1 1 0 0 0 2 0z'];
export const EVENODD=[15];
export const HEAD='M12 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',SH='M4 24c0-5 3.5-8 8-8s8 3 8 8z',P=(...x: string[]): string=>[HEAD,SH,...x].join(' ');
export const FIGS=[P('M9.5 2h5v5h-5z','M3 17h3v2H3z M18 17h3v2h-3z'),
P('M6.5 10a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z M17.5 10a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z'),
P('M19 12a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M18.6 16h.8v8h-.8z'),
'M12 10a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8z M9.5 15.4h5l1 3.6h-7z M4 19h16a8 4 0 0 1-16 0z',
P('M21 5a2 2 0 0 1 2 2h-1a1 1 0 0 0-2 0v17h-1V7a2 2 0 0 1 2-2z'),
P('M5 8l7-4 7 4-2 1H7z'),
P('M7 7V3l2 2 3-3 3 3 2-2v4z'),
MOTIFS[7],MOTIFS[8],
P('M7 11h10v8H7z','M10 4.5l2-2.5 2 2.5z'),
P('M6 8l1.5-6 2 4 2.5-5 2.5 5 2-4 1.5 6z'),
P('M8.5 1h7v6h-7z','M6 7h12v1.5H6z'),
P('M8 7a4 3 0 0 1 8 0z','M18.5 15h3v4h-3z M19.6 13h.8v2h-.8z'),
P('M15 18h7v6h-7z M17 16.5h3v1.5h-3z'),
P('M15 10h3v6h-3z','M8 11h1v1H8z'),
MOTIFS[15],
P('M7 11c-1 5-2 9 0 13h3V12z M17 11c1 5 2 9 0 13h-3V12z'),
P('M6.5 12a5.5 6 0 0 1 11 0v3h-11z','M20 12c1 1.2 1 2.5 0 3.5-1-1-1-2.3 0-3.5z M19.6 15.5h.8V22h-.8z'),
MOTIFS[18],MOTIFS[19],MOTIFS[20],
P('M8 6V3l1.5 1.5L12 2l2.5 2.5L16 3v3z','M7 11h10v8H7z'),
MOTIFS[22],
[HEAD,SH,'M2 6c0-4 4-6 10-6s10 2 10 6c-1.5-1-3-1-5 0-1.5-1-3.5-1-5 0-1.5-1-3.5-1-5 0-1.5-1-3.5-1-5 0z'].join(' ')];
export const PASS=[P('M7 7h10v1.5H7z M9 3h6v4H9z'),P('M12 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'),'M12 11a3 3 0 1 1 0 6 3 3 0 0 1 0-6z M7 24c0-4 2-6 5-6s5 2 5 6z',P('M14 17h7v5h-7z'),P('M7.5 11h9v7h-9z'),P('M8 9a4 3 0 0 1 8 0z M12 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z')];
export const LANDMARKS: Record<string, { d: string; light: string; fill: string }>={
palast:{d:'M8 60V36h10v-6l4-5 4 5v6h10V26L60 10l24 16v10h10v-6l4-5 4 5v6h10v24z M58 10c-2-3-1-6 2-10 3 4 4 7 2 10z',light:'M56 44h8v10h-8z M30 42h4v5h-4z M86 42h4v5h-4z',fill:'var(--win-dark)'},
eis:{d:'M6 60V34l6-16 6 16v4h8V20l7-20 7 20v16h8V26l6-14 6 14v10h8V22l6-16 6 16v14h8V30l5-12 5 12v4h8v26z',light:'M30 32h6v8h-6z M70 36h4v6h-4z',fill:'var(--snow)'},
meer:{d:'M0 38c10-3 20-3 30 0s20 3 30 0 20-3 30 0 20 3 30 0V60H0z M82 34V14l13 18z M79 32V18l-8 14z M70 35h28l-4 3H74z',light:'M54 42h12v1.6H54z M57 47h7v1.6h-7z M59 52h4v1.6h-4z',fill:'var(--win-dark)'},
gasse:{d:'M0 60V34l9-9 9 9v-4l8-8 8 8v30z M40 60V36l10-10 10 10v24z M74 60V32l8-8 8 8v-2l7-7 7 7v30z M65 60V30h2v30z M62 22h8l-1.5 8h-5z',light:'M6 40h4v5H6z M24 36h4v5h-4z M47 42h5v6h-5z M80 40h4v5h-4z M95 38h4v5h-4z M64 24h4v5h-4z',fill:'var(--win-dark)'},
rosen:{d:'M0 60V42c3-6 9-7 13-2 3-6 10-6 13 0 3-6 10-6 13 0V60z M74 60V44c4-6 10-6 13 0 3-6 10-6 13 0 3-5 8-5 12 0 1 0 2 1 2 2V60z M44 60V36a11 11 0 0 1 22 0v24h-3V36a8 8 0 0 0-16 0v24z',light:'M8 44a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M22 41a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M34 46a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M82 45a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M96 42a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M108 47a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M55 26a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',fill:'var(--win-dark)'},
kirche:{d:'M24 60V34l18-12 18 12v26z M62 60V24l7-14 7 14v36z M68 0h2v10h-2z M66 3h6v2h-6z',light:'M39 40h6v9h-6z M67 30h4v6h-4z',fill:'var(--win-dark)'},
wald:{d:'M10 60l10-30 10 30z M26 60l12-40 12 40z M46 60l9-26 9 26z M62 60l13-46 13 46z M84 60l10-32 10 32z M100 60l9-24 9 24z',light:'',fill:'var(--tree)'}};
export const LM_BY_DAY: (string | null)[]=['gasse','kirche','rosen','meer','palast','wald','palast','meer','gasse','meer','eis','gasse','gasse','palast','gasse',null,'meer','gasse','wald','palast','gasse','palast','rosen',null];
export const UMB=(()=>{const A=[180,-90],N=8,P: [number, number][]=[];for(let i=0;i<=N;i++){const t=i/N;P.push([-30+420*t,150+80*Math.sin(Math.PI*t)]);}const cols=['var(--light)','var(--sky-bottom)','var(--gold)','var(--hill-far)'];const r: { d: string; fill: string }[]=[];for(let i=0;i<N;i++){const [x1,y1]=P[i] as [number, number],[x2,y2]=P[i+1] as [number, number];r.push({d:'M'+String(A[0])+' '+String(A[1])+'L'+x1.toFixed(1)+' '+y1.toFixed(1)+'Q'+((x1+x2)/2).toFixed(1)+' '+((y1+y2)/2+16).toFixed(1)+' '+x2.toFixed(1)+' '+y2.toFixed(1)+'Z',fill:cols[i%4] as string});}return r;})();
export const CLEAR=(()=>{let s=23;const rnd=()=>(s=(s*9301+49297)%233280)/233280;const r: { x: number; y: number; size: number; op: string }[]=[];for(let i=0;i<34;i++)r.push({x:Math.round(rnd()*356),y:Math.round(6+rnd()*300),size:rnd()<.3?2.4:1.6,op:(0.55+rnd()*0.4).toFixed(2)});return r;})();
export const FLAKES2=(()=>{let s=9;const rnd=()=>(s=(s*9301+49297)%233280)/233280;const r: { x: number; size: number; op: string; dur: string; delay: string }[]=[];for(let i=0;i<30;i++){const dur=8+rnd()*6;r.push({x:Math.round(rnd()*356),size:+(2+rnd()*2.6).toFixed(1),op:(0.5+rnd()*0.4).toFixed(2),dur:dur.toFixed(1),delay:(-rnd()*dur).toFixed(1)});}return r;})();
export const DUST=(()=>{let s=11;const rnd=()=>(s=(s*9301+49297)%233280)/233280;const r: { x: number; y: number; size: number; op: string }[]=[];for(let i=0;i<40;i++)r.push({x:Math.round(rnd()*356),y:Math.round(6+rnd()*330),size:rnd()<.25?2:1.4,op:(0.2+rnd()*0.3).toFixed(2)});return r;})();
export const GRAIN="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .35 0 0 0 .7 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
export const FLAKES=(()=>{let s=5;const rnd=()=>(s=(s*9301+49297)%233280)/233280;const r: { x: number; size: number; op: string; dur: string; delay: string }[]=[];for(let i=0;i<22;i++){const dur=14+rnd()*10;r.push({x:Math.round(rnd()*356),size:+(1.6+rnd()*2.2).toFixed(1),op:(0.45+rnd()*0.35).toFixed(2),dur:dur.toFixed(1),delay:(-rnd()*dur).toFixed(1)});}return r;})();
/** Scroll-Positionen im Zug: Breite der Lok inkl. Abstand und Schrittweite je Waggon (px). */
export const WOFF=196,WSTEP=326;
