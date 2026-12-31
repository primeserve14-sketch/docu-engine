import { DhruvDocu } from "./styles/DhruvDocu";
import { Partition1947, PARTITION1947_DURATION_FRAMES } from "./styles/Partition1947";
import { Ep01Bnpl2Min, EP01_BNPL_DURATION_FRAMES } from "./episodes/ep01_bnpl_2min/Ep01Bnpl2Min";
import { Ep01PhantomDebt } from "./episodes/ep01_bnpl_phantom_debt/Ep01PhantomDebt";
import { EP01_TOTAL_FRAMES } from "./episodes/ep01_bnpl_phantom_debt/shared";
import {
  ColdframeShort01,
  ColdframeShort02,
  ColdframeShort03,
  SHORT_DURATIONS,
} from "./episodes/coldframe_shorts_ep1";
import {
  Ep02LongDoc,
  Ep02Short01,
  Ep02Short02,
  Ep02Short03,
  EP02_DURATIONS,
} from "./episodes/ep02_500k_paycheck";
import docuManifest from "./data/docu_manifest.json";
import { TechExplainer } from "./styles/TechExplainer";
import { Story2D } from "./styles/Story2D";
import { QuoteReel } from "./styles/QuoteReel";
import { StickmanScene } from "./styles/StickmanScene";
import { GrainFX, MindDecodeBadge, DocuMap, MiniBarChart } from "./DocuKit";
import { AVATAR_FILE } from "./brandConfig";
import React from "react";
import {
  AbsoluteFill, Audio, Composition, Img, Sequence,
  interpolate, spring, staticFile, useCurrentFrame,
  useVideoConfig,
} from "remotion";
const FPS = 30;
const DURATION = 1270;
const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const FD = "Impact, 'Arial Black', sans-serif";
const FM = "'Courier New', 'Liberation Mono', monospace";
const C = {
  bg: "#070A0F", panel: "#101622", paper: "#EFE6D5",
  ink: "#121316", white: "#F5F7FA", yellow: "#FFE135",
  red: "#FF3B4E", teal: "#2EC4B6", muted: "#9AA4B2",
};
const RAW: Array<[string, number, number?]> = [
  ["In",0],["1971,",0.5,1],["a",1.9],["single",2.1],
  ["secret",2.4,1],["telegram",2.8,1],["changed",3.3],["the",3.8],
  ["map",4,1],["of",4.2],["South",4.5],["Asia",4.8],
  ["forever.",5.2,1],["Most",6.8],["people",7],["think",7.4],
  ["wars",7.7],["are",8],["won",8.2],["only",8.5],
  ["by",8.7],["tanks",9,1],["and",9.3],["fighter",9.7],
  ["jets.",9.9,1],["But",11.3],["behind",11.5],["closed",12],
  ["doors",12.4],["in",12.7],["New",12.9],["Delhi,",13.1,1],
  ["a",13.8],["silent",13.9],["game",14.2],["of",14.5],
  ["intelligence",14.8,1],["was",15.2],["unfolding.",15.7],["While",17.3],
  ["foreign",17.6],["warships",17.9,1],["moved",18.3],["toward",18.8],
  ["the",19.1],["Bay",19.3],["of",19.4],["Bengal,",19.6,1],
  ["Indian",20.5],["strategists",20.8],["made",21.4],["a",21.7],
  ["bold",21.9,1],["move",22.1,1],["that",22.4],["nobody",22.6],
  ["saw",23],["coming.",23.3],["Within",24.5],["13",24.9,1],
  ["days,",25.6,1],["93,000",26.6,1],["soldiers",27.5],["surrendered,",27.9,1],
  ["the",28.8],["largest",29.1,1],["military",29.5],["surrender",30,1],
  ["since",30.5],["World",30.9],["War",31.2],["II.",31.4,1],
  ["One",32.8],["secret",33.1,1],["decision,",33.4],["13",34.3,1],
  ["days,",34.7],["and",35.5],["a",35.7],["brand",35.9],
  ["new",36.2],["nation",36.4,1],["was",36.7],["born.",37,1],
  ["The",38.3],["real",38.5],["question",38.8],["is,",39.2],
  ["what",39.9],["was",40.1],["written",40.4],["inside",40.6],
  ["that",41.1],["final",41.5],["telegram?",41.7,1],
];
type W = { t: string; s: number; e: number; p: boolean };
type Ch = { ws: W[]; s: number; e: number };
const WORDS: W[] = RAW.map(([t, s, p], i) => {
  const n = RAW[i + 1];
  return { t, s, e: n ? Math.min(n[1], s + 0.95) : 42.3, p: !!p };
});
const CHUNKS: Ch[] = [];
(() => {
  let b: W[] = [];
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i]; b.push(w);
    const n = WORDS[i + 1];
    const len = b.map((x) => x.t).join(" ").length;
    if (b.length >= 3 || /[.,?]$/.test(w.t) || !n || n.s - w.e > 0.45 || len >= 18) {
      CHUNKS.push({ ws: b, s: b[0].s, e: n ? Math.min(b[b.length - 1].e + 0.35, n.s) : 42.3 });
      b = [];
    }
  }
})();
const SF = { w1: "sfx/whoosh-1.wav", w2: "sfx/whoosh-2.wav", i1: "sfx/impact-1.wav", is: "sfx/impact-soft-1.wav", ck: "sfx/click-firm-1.wav" };
const SFX: Array<[number, string, number]> = [
  [0,SF.w1,0.45],[15,SF.is,0.52],[84,SF.ck,0.55],[96,SF.w2,0.42],
  [195,SF.w1,0.38],[270,SF.ck,0.42],[291,SF.ck,0.44],[308,SF.i1,0.48],
  [330,SF.w2,0.45],[426,SF.ck,0.38],[510,SF.w1,0.45],[542,SF.ck,0.36],
  [612,SF.w2,0.45],[657,SF.ck,0.44],[735,SF.is,0.54],[795,SF.i1,0.65],
  [858,SF.w2,0.42],[984,SF.ck,0.42],[1029,SF.ck,0.44],[1077,SF.is,0.52],
  [1140,SF.w1,0.46],[1245,SF.i1,0.56],
];
const CUTS = [96,195,330,510,612,729,858,978,1140];
const sp = (fr: number, d = 14, k = 180) =>
  spring({ frame: Math.max(0, fr), fps: FPS, config: { damping: d, stiffness: k } });
const iv = (v: number, a: number, b: number, c: number, d: number) =>
  interpolate(v, [a, b], [c, d], CLAMP);
const _cl = (v: number, a: number, b: number) =>
  Math.min(b, Math.max(a, v));
const bgmVol = (f: number) => {
  if (f < 30) return 0.14 * _cl(f / 30, 0, 1);
  if (f < 729) return 0.14;
  if (f < 795) return 0.14 + 0.1 * _cl((f - 729) / 66, 0, 1);
  if (f < 860) return 0.24 - 0.09 * _cl((f - 795) / 65, 0, 1);
  if (f < 1210) return 0.15;
  return 0.15 * _cl(1 - (f - 1210) / 60, 0, 1);
};
const Grid: React.FC<{ f: number; a: string }> = ({ f, a }) => (
  <AbsoluteFill style={{
    background: 'radial-gradient(circle at 50% 34%, ' +
      a + '28 0%, #090D15 56%, #04060A 100%)' }}>
    <div style={{
      position: 'absolute', inset: -72,
      transform: 'translate(' + ((f * 0.25) % 72) +
        'px, ' + ((f * 0.6) % 72) + 'px)',
      backgroundImage:
        'linear-gradient(#ffffff0b 1px, transparent 1px),' +
        'linear-gradient(90deg, #ffffff0b 1px, transparent 1px)',
      backgroundSize: '72px 72px' }} />
  </AbsoluteFill>);
const Card: React.FC<{
  src: string; lbl: string; tag: string; rot?: number;
  w?: number; h?: number; pos?: string; sc?: number;
  shade?: boolean; f?: number;
}> = ({ src, lbl, tag, rot = -2, w = 740, h = 700,
  pos = '50% 15%', sc = 1, shade = false, f = 0 }) => (
  <div style={{ width: w, background: C.paper,
    padding: '22px 22px 24px', borderRadius: 10,
    boxShadow: '0 28px 85px #000000c7',
    transform: 'rotate(' + rot + 'deg)',
    position: 'relative' }}>
    <div style={{ position: 'absolute', top: -18,
      left: '50%', width: 185, height: 38,
      background: '#ffe135cc',
      transform: 'translateX(-50%) rotate(-1.5deg)',
      boxShadow: '0 4px 12px #00000059' }} />
    <div style={{ width: '100%', height: h,
      overflow: 'hidden', background: '#14161A',
      border: '2px solid #23262C', position: 'relative' }}>
      <Img src={staticFile(src)} style={{
        width: '100%', height: '100%', objectFit: 'cover',
        objectPosition: pos, transform: 'scale(' + sc + ')',
        filter: 'grayscale(100%) contrast(1.18) brightness(.94)'
      }} />
      {shade && <div style={{ position: 'absolute', inset: 0,
        boxShadow: 'inset 0 0 110px #080c14a6', pointerEvents: 'none' }} />}
      <div style={{ position: 'absolute', inset: 0,
        background: 'linear-gradient(115deg,transparent 35%,' +
          '#ffffff29 50%,transparent 65%)',
        transform: 'translateX(' + iv(f%150,0,150,-140,140) + '%)',
        pointerEvents: 'none' }} /></div>
    <div style={{ display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', marginTop: 16, color: C.ink, fontFamily: FM }}>
      <span style={{ fontSize: 22, fontWeight: 900,
        letterSpacing: '.06em' }}>{lbl}</span>
      <span style={{ fontSize: 18, fontWeight: 800, background: C.ink,
        color: C.yellow, padding: '5px 12px', borderRadius: 4 }}>{tag}</span>
    </div></div>);
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const sec = f / FPS;
  const active = CHUNKS.find((c) => sec >= c.s && sec < c.e);
  if (!active) return null;
  const e = sp(Math.round((sec - active.s) * FPS), 18, 260);
  return (
    <div style={{ position: 'absolute', left: 56, right: 56,
      bottom: 340, display: 'flex', justifyContent: 'center',
      pointerEvents: 'none' }}>
      <div style={{ display: 'inline-flex', flexWrap: 'wrap',
        justifyContent: 'center', gap: '12px 30px',
        padding: '18px 34px', borderRadius: 18,
        background: '#06080ceb', border: '2px solid #ffffff2e',
        boxShadow: '0 18px 50px #000000ad', maxWidth: 920,
        transform: 'translateY(' + iv(e, 0, 1, 14, 0) +
          'px) scale(' + iv(e, 0, 1, 0.96, 1) + ')' }}>
        {active.ws.map((w, i) => {
          const on = sec >= w.s && sec < w.e;
          const col = on ? (w.p ? C.red : C.yellow) : C.white;
          return (
            <span key={i} style={{ fontFamily: FD, fontSize: 56,
              lineHeight: 1.08, letterSpacing: '.02em', color: col,
              textTransform: 'uppercase', display: 'inline-block',
              textShadow: on ? '0 0 24px ' + col + '66'
                : '0 3px 10px #000000d9',
              transform: on ? 'scale(1.04)' : 'scale(1)' }}>
              {w.t}</span>);
        })}</div></div>);
};

const S1: React.FC<{ f: number }> = ({ f }) => {
  const ys = sp(f - 8, 12, 180), cs = sp(f - 52, 14, 165), st = sp(f - 80, 10, 280);
  const sh = f >= 80 && f <= 90 ? Math.sin(f * 2.8) * (90 - f) * 1.1 : 0;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${sh}px,${sh * 0.5}px)` }}>
      <div style={{ position: "absolute", top: 280, textAlign: "center", transform: `scale(${iv(ys, 0, 1, 1.45, 1)})`, opacity: iv(f, 0, 12, 0, 1) }}>
        <div style={{ fontFamily: FM, fontSize: 28, color: C.yellow, letterSpacing: ".35em", marginBottom: 14 }}>DECLASSIFIED DOSSIER</div>
        <div style={{ fontFamily: FD, fontSize: 230, lineHeight: 0.9, color: C.white, textShadow: `0 0 60px ${C.red}55,0 14px 40px rgba(0,0,0,.9)` }}>1971</div>
      </div>
      <div style={{ marginTop: 220, width: 820, background: C.paper, color: C.ink, padding: "42px 46px", borderRadius: 8, boxShadow: "0 30px 90px rgba(0,0,0,.85)", transform: `translateY(${iv(cs, 0, 1, 240, 0)}px) rotate(-2deg)`, opacity: iv(f, 50, 62, 0, 1), position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FM, fontSize: 22, fontWeight: 800, borderBottom: "3px solid #1B1D22", paddingBottom: 14 }}><span>URGENT CABLE</span><span>DEC 1971</span></div>
        <div style={{ fontFamily: FD, fontSize: 46, marginTop: 26 }}>ONE SECRET TELEGRAM</div>
        <div style={{ fontFamily: FM, fontSize: 26, marginTop: 18, opacity: 0.85 }}>STATUS: EYES ONLY // SOUTH ASIA</div>
        <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 12 }}><div style={{ height: 18, width: "92%", background: "#14161A" }} /><div style={{ height: 18, width: "74%", background: "#14161A" }} /></div>
        <div style={{ position: "absolute", right: 24, bottom: 20, border: `8px solid ${C.red}`, color: C.red, fontFamily: FD, fontSize: 42, padding: "6px 18px", borderRadius: 6, background: "rgba(239,230,213,.85)", transform: `rotate(-10deg) scale(${iv(st, 0, 1, 2.4, 1)})`, opacity: iv(f, 79, 83, 0, 1) }}>TOP SECRET</div>
      </div>
    </AbsoluteFill>
  );
};
const S2: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
    <div style={{ position: "absolute", top: 235, textAlign: "center" }}>
      <div style={{ fontFamily: FM, fontSize: 26, color: C.yellow, letterSpacing: ".28em" }}>STRATEGIC MAP</div>
      <div style={{ fontFamily: FD, fontSize: 82, color: C.white, marginTop: 10 }}>SOUTH ASIA <span style={{ color: C.red }}>1971</span></div>
    </div>
    <div style={{ marginTop: 60 }}><DocuMap f={f} start={96} /></div>
  </AbsoluteFill>
);
const S3: React.FC<{f:number}>=({f})=>{
const t=f-195,tk=sp(t-72),jt=sp(t-92),xn=sp(t-110,11,250);
const box:React.CSSProperties={width:820,padding:"40px 44px",background:C.panel,borderRadius:18,border:"2px solid #2A3446",display:"flex",alignItems:"center",justifyContent:"space-between"};
return (
<AbsoluteFill style={{justifyContent:"center",alignItems:"center"}}>
<div style={{position:"absolute",top:245,textAlign:"center"}}>
<div style={{fontFamily:FM,fontSize:26,color:C.red,letterSpacing:".28em"}}>COMMON MYTH</div>
<div style={{fontFamily:FD,fontSize:78,color:C.white,marginTop:10}}>NOT JUST <span style={{color:C.yellow}}>FIREPOWER</span></div></div>
<div style={{display:"flex",flexDirection:"column",gap:40,marginTop:20,position:"relative"}}>
<div style={{...box,transform:`translateX(${iv(tk,0,1,-180,0)}px)`,opacity:iv(t,0,20,.45,1)}}>
<div><div style={{fontFamily:FM,fontSize:22,color:C.muted}}>01 // ARMOR</div><div style={{fontFamily:FD,fontSize:72,color:C.white}}>TANKS</div></div>
<svg viewBox="0 0 180 90" width="190" height="95"><rect x="28" y="45" width="110" height="28" rx="14" fill={C.yellow}/><rect x="55" y="24" width="52" height="26" rx="8" fill={C.white}/><rect x="104" y="30" width="58" height="10" rx="4" fill={C.white}/><circle cx="48" cy="60" r="7" fill={C.ink}/><circle cx="82" cy="60" r="7" fill={C.ink}/><circle cx="116" cy="60" r="7" fill={C.ink}/></svg></div>
<div style={{...box,transform:`translateX(${iv(jt,0,1,180,0)}px)`,opacity:iv(t,20,40,.45,1)}}>
<div><div style={{fontFamily:FM,fontSize:22,color:C.muted}}>02 // AIR POWER</div><div style={{fontFamily:FD,fontSize:72,color:C.white}}>FIGHTER JETS</div></div>
<svg viewBox="0 0 180 90" width="190" height="95"><polygon points="165,45 95,30 62,10 50,15 70,38 22,38 14,26 5,26 10,45 5,64 14,64 22,52 70,52 50,75 62,80 95,60" fill={C.yellow}/></svg></div>
{t>=108&&<div style={{position:"absolute",inset:-20,display:"flex",justifyContent:"center",alignItems:"center",transform:`scale(${iv(xn,0,1,2.2,1)}) rotate(-8deg)`}}>
<div style={{background:C.red,color:C.white,fontFamily:FD,fontSize:64,padding:"20px 54px",borderRadius:10,border:"5px solid #FFF",boxShadow:"0 20px 60px rgba(0,0,0,.85)"}}>NOT ENOUGH</div></div>}
</div></AbsoluteFill>);};
const S4: React.FC<{f:number}>=({f})=>{
const t=f-330,e=sp(t,16,150),z=iv(t,0,180,1,1.09),b=sp(t-90,14,180);
return (<AbsoluteFill style={{alignItems:"center"}}>
<div style={{marginTop:215,textAlign:"center"}}>
<div style={{display:"inline-block",background:C.yellow,color:C.ink,fontFamily:FM,fontSize:25,fontWeight:900,padding:"8px 24px",borderRadius:4,letterSpacing:".18em"}}>NEW DELHI • 1971</div>
<div style={{fontFamily:FD,fontSize:68,color:C.white,marginTop:12}}>BEHIND CLOSED DOORS</div></div>
<div style={{marginTop:42,transform:`translateY(${iv(e,0,1,120,0)}px)`,opacity:iv(t,0,14,0,1)}}>
<Card src="images/Indira_Gandhi.png" lbl="INDIRA GANDHI" tag="PM OFFICE" rot={-1.8} pos="50% 14%" sc={z} /></div>
{t>=88&&<div style={{position:"absolute",top:990,right:90,background:C.red,color:C.white,fontFamily:FD,fontSize:40,padding:"14px 28px",borderRadius:8,boxShadow:"0 16px 40px rgba(0,0,0,.7)",transform:`rotate(3deg) scale(${b})`}}>SILENT INTELLIGENCE</div>}
</AbsoluteFill>);};
const S5: React.FC<{f:number}>=({f})=>{
const t=f-510,ang=(t*5.2)%360,bl=Math.sin(t*.45)>0?1:.4;
return (<AbsoluteFill style={{alignItems:"center"}}>
<div style={{position:"absolute",top:220,textAlign:"center"}}>
<div style={{fontFamily:FM,fontSize:26,color:C.red,letterSpacing:".28em",opacity:bl}}>NAVAL RADAR ALERT</div>
<div style={{fontFamily:FD,fontSize:80,color:C.white,marginTop:10}}>BAY OF <span style={{color:C.teal}}>BENGAL</span></div></div>
<div style={{position:"absolute",top:430,width:680,height:680,borderRadius:"50%",background:"radial-gradient(circle,#0D2B2E,#07151A 65%,#04090D)",border:`5px solid ${C.teal}`,boxShadow:`0 0 80px ${C.teal}33`,overflow:"hidden"}}>
<div style={{position:"absolute",inset:0,background:`conic-gradient(from ${ang}deg,#2EC4B685 0deg,#2EC4B600 68deg,transparent 360deg)`}} />
<svg viewBox="0 0 760 760" width="680" height="680" style={{position:"relative"}}>
<circle cx="380" cy="380" r="120" fill="none" stroke="#2EC4B666" strokeWidth="2"/><circle cx="380" cy="380" r="240" fill="none" stroke="#2EC4B655" strokeWidth="2"/><circle cx="380" cy="380" r="350" fill="none" stroke="#2EC4B644" strokeWidth="2"/>
<line x1="380" y1="0" x2="380" y2="760" stroke="#2EC4B638" strokeWidth="2"/><line x1="0" y1="380" x2="760" y2="380" stroke="#2EC4B638" strokeWidth="2"/>
<circle cx="515" cy="255" r={16} fill={C.red} opacity={bl}/><circle cx="570" cy="310" r={12} fill={C.red} opacity={bl}/><circle cx="465" cy="220" r={10} fill={C.yellow} opacity={bl}/>
<text x="415" y="195" fill={C.white} fontFamily={FM} fontSize="22" fontWeight="800">WARSHIPS</text></svg></div>
<div style={{position:"absolute",top:1170,background:"#FF3B4E2E",border:`2px solid ${C.red}`,color:C.white,fontFamily:FM,fontSize:26,padding:"12px 32px",borderRadius:10,letterSpacing:".14em"}}>FOREIGN FLEET APPROACHING</div>
</AbsoluteFill>);};
const S6: React.FC<{f:number}>=({f})=>{
const t=f-612,e=sp(t,16,155),z=iv(t,0,117,1,1.08),bw=iv(t,40,62,0,100);
return (<AbsoluteFill style={{alignItems:"center"}}>
<div style={{marginTop:215,textAlign:"center"}}>
<div style={{fontFamily:FM,fontSize:25,color:C.yellow,letterSpacing:".26em"}}>INDIAN STRATEGISTS</div>
<div style={{position:"relative",display:"inline-block",marginTop:12,padding:"4px 20px"}}>
<div style={{position:"absolute",left:0,top:6,bottom:6,width:`${bw}%`,background:C.yellow}}/>
<div style={{position:"relative",fontFamily:FD,fontSize:78,color:bw>45?C.ink:C.white}}>A BOLD MOVE</div></div></div>
<div style={{marginTop:42,transform:`translateY(${iv(e,0,1,110,0)}px)`}}>
<Card src="images/Sam_Manekshaw.jpg" lbl="SAM MANEKSHAW" tag="ARMY CHIEF" rot={2.1} pos="50% 15%" sc={z} /></div>
</AbsoluteFill>);};
const S7: React.FC<{f:number}>=({f})=>{
const t=f-729,n93=t>=66,sl=sp(t-66,10,220);
const dv=Math.min(13,Math.max(1,Math.round(iv(t,4,48,1,13))));
const sv=Math.round(iv(t,66,94,0,93000));
const sh=t>=66&&t<=80?Math.sin(t*3.1)*(80-t)*1.15:0;
return (<AbsoluteFill style={{justifyContent:"center",alignItems:"center",paddingBottom:160,transform:`translate(${sh}px,${sh*.4}px)`}}>
{!n93?(<div style={{textAlign:"center"}}>
<div style={{fontFamily:FM,fontSize:30,color:C.yellow,letterSpacing:".35em"}}>OPERATION DURATION</div>
<div style={{fontFamily:FD,fontSize:300,lineHeight:.9,color:C.white,marginTop:18,textShadow:`0 0 60px ${C.red}66`}}>{dv}</div>
<div style={{fontFamily:FD,fontSize:104,color:C.red,letterSpacing:".14em"}}>DAYS</div>
<div style={{margin:"34px auto 0",width:660,height:18,background:"#1D2432",borderRadius:10,overflow:"hidden"}}><div style={{width:`${(dv/13)*100}%`,height:"100%",background:C.yellow}}/></div>
</div>):(<div style={{textAlign:"center",transform:`scale(${iv(sl,0,1,1.45,1)})`}}>
<div style={{fontFamily:FM,fontSize:30,color:C.white,letterSpacing:".3em",opacity:.85}}>IN JUST 13 DAYS</div>
<div style={{fontFamily:FD,fontSize:196,lineHeight:.95,color:C.yellow,marginTop:12,textShadow:`0 0 80px ${C.red}AA,0 18px 40px rgba(0,0,0,.95)`}}>{sv.toLocaleString("en-US")}</div>
<div style={{display:"inline-block",marginTop:28,background:C.red,color:C.white,fontFamily:FD,fontSize:54,padding:"16px 40px",borderRadius:10,letterSpacing:".08em",boxShadow:"0 18px 50px rgba(0,0,0,.7)"}}>SOLDIERS SURRENDERED</div>
</div>)}</AbsoluteFill>);};
const S8: React.FC<{ f: number }> = ({ f }) => {
  const t = f - 858, z = iv(t, 0, 120, 1, 1.07);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ marginTop: 215, textAlign: "center" }}>
        <div style={{ fontFamily: FM, fontSize: 24, color: C.yellow, letterSpacing: ".24em" }}>HISTORIC RECORD</div>
        <div style={{ fontFamily: FD, fontSize: 62, color: C.white, marginTop: 8 }}>LARGEST SINCE <span style={{ color: C.red }}>WWII</span></div></div>
      <div style={{ marginTop: 36 }}>
        <Card src="images/Pakistani_Instrument.jpg" lbl="INSTRUMENT OF SURRENDER" tag="16 DEC 1971" rot={-1.2} w={860} h={640} pos="50% 42%" sc={z} f={f}/>
      </div>
      <div style={{ marginTop: 40 }}>
        <MiniBarChart f={f} start={870} title="1945 (WWII) -> 1971 (DHAKA)" subtitle="93,000 TROOPS" rows={[{ label: "1971 DHAKA SURRENDER", valueText: "93,000", pct: 100, color: C.yellow }]} />
      </div></AbsoluteFill>
  );
};
const S9: React.FC<{f:number}>=({f})=>{
const t=f-978,rows:Array<[number,string,string,string]>=[[0,"01","ONE SECRET DECISION",C.red],[48,"02","13 DAYS OF ACTION",C.yellow],[94,"03","A BRAND NEW NATION",C.teal]];
return (<AbsoluteFill style={{justifyContent:"center",alignItems:"center",gap:34,paddingBottom:180}}>
<div style={{fontFamily:FM,fontSize:26,color:C.muted,letterSpacing:".3em",marginBottom:10}}>1971 RECAP</div>
{rows.map(([sf,n,tl,col])=>{const s=sp(t-sf,14,190),on=t>=sf;return(
<div key={n} style={{width:860,padding:"34px 38px",background:C.panel,borderRadius:16,borderLeft:`14px solid ${col}`,boxShadow:"0 20px 60px rgba(0,0,0,.7)",display:"flex",alignItems:"center",gap:30,transform:`translateX(${iv(s,0,1,-120,0)}px)`,opacity:on?iv(t-sf,0,8,0,1):0}}>
<span style={{fontFamily:FD,fontSize:66,color:col}}>{n}</span><span style={{fontFamily:FD,fontSize:46,color:C.white}}>{tl}</span></div>);})}
</AbsoluteFill>);};
const S10: React.FC<{f:number}>=({f})=>{
const t=f-1140,e=sp(t,14,150),qp=1+Math.sin(t*.25)*.08,sl=iv(t,45,95,0,26);
return (<AbsoluteFill style={{justifyContent:"center",alignItems:"center",paddingBottom:170}}>
<div style={{fontFamily:FM,fontSize:28,color:C.yellow,letterSpacing:".3em",marginBottom:34}}>THE REAL QUESTION</div>
<div style={{width:820,background:C.paper,color:C.ink,padding:"56px 50px",borderRadius:12,boxShadow:`0 30px 100px rgba(0,0,0,.9),0 0 80px ${C.red}44`,transform:`scale(${iv(e,0,1,.88,1)}) rotate(-1.5deg)`,textAlign:"center"}}>
<div style={{fontFamily:FD,fontSize:54,letterSpacing:".03em"}}>THE FINAL TELEGRAM</div>
<div style={{margin:"28px auto",width:"90%",height:22,background:"#14161A",transform:`translateX(${-sl}px)`}}/>
<div style={{fontFamily:FD,fontSize:140,color:C.red,lineHeight:1,transform:`scale(${qp})`}}>? ? ?</div>
<div style={{margin:"28px auto",width:"86%",height:22,background:"#14161A",transform:`translateX(${sl}px)`}}/>
<div style={{fontFamily:FM,fontSize:24,color:"#3D414A",marginTop:18}}>CONTENTS: REDACTED</div>
</div></AbsoluteFill>);};
const Main: React.FC = () => {
const f=useCurrentFrame(),{durationInFrames}=useVideoConfig();
const a=(f>=510&&f<612)||(f>=978&&f<1140)?C.teal:f>=729&&f<858?C.red:C.yellow;
const fl=CUTS.reduce((m,c)=>Math.abs(f-c)<=2?Math.max(m,iv(Math.abs(f-c),0,2,.42,0)):m,0);
return (<AbsoluteFill style={{background:C.bg,overflow:"hidden",fontWeight:700}}>
<Audio src={staticFile("audio/voiceover.mp3")} volume={1}/>
 <Audio src={staticFile("audio/bgm.mp3")} volume={(fr)=>bgmVol(fr)}/>
{SFX.map(([fr,s,v],i)=>(<Sequence key={i} from={fr} layout="none"><Audio src={staticFile(s)} volume={v}/></Sequence>))}
<Grid f={f} a={a}/>
{f<96&&<S1 f={f}/>}{f>=96&&f<195&&<S2 f={f}/>}{f>=195&&f<330&&<S3 f={f}/>}{f>=330&&f<510&&<S4 f={f}/>}{f>=510&&f<612&&<S5 f={f}/>}
{f>=612&&f<729&&<S6 f={f}/>}{f>=729&&f<858&&<S7 f={f}/>}{f>=858&&f<978&&<S8 f={f}/>}{f>=978&&f<1140&&<S9 f={f}/>}{f>=1140&&<S10 f={f}/>}
<GrainFX f={f}/>
<div style={{position:"absolute",top:98,left:56,right:56,display:"flex",justifyContent:"space-between",alignItems:"center",fontFamily:FM,fontSize:21,color:C.white,letterSpacing:".14em"}}>
<div style={{display:"flex",alignItems:"center",gap:10}}><div style={{width:14,height:14,borderRadius:"50%",background:C.red}}/><span>DEC 1971 • ARCHIVE</span></div>
<span style={{color:C.yellow}}>1971 FILE</span></div>
<div style={{position:"absolute",top:130,left:56,right:56,height:5,background:"rgba(255,255,255,.16)",borderRadius:4,overflow:"hidden"}}>
<div style={{width:`${(f/durationInFrames)*100}%`,height:"100%",background:`linear-gradient(90deg,${C.red},${C.yellow})`}}/></div>
<MindDecodeBadge f={f} audioSrc="audio/voiceover.mp3" avatarSrc={AVATAR_FILE} accent={a}/>
 <Captions f={f}/>
{fl>0&&<AbsoluteFill style={{background:"#FFF",opacity:fl,pointerEvents:"none"}}/>}
</AbsoluteFill>);};
export const RemotionRoot: React.FC=()=>(<><Composition id="TestShort" component={Main} durationInFrames={DURATION} fps={FPS} width={1080} height={1920}/>
  <Composition id="TechExplainer" component={TechExplainer} durationInFrames={240} fps={30} width={1080} height={1920}/>
  <Composition id="Story2D" component={Story2D} durationInFrames={240} fps={30} width={1080} height={1920}/>
  <Composition id="QuoteReel" component={QuoteReel} durationInFrames={180} fps={30} width={1080} height={1920}/>
  <Composition id="StickmanScene" component={StickmanScene} durationInFrames={450} fps={30} width={1080} height={1920}/>
  <Composition id="DhruvDocu16x9" component={DhruvDocu} defaultProps={{ mode: "16:9" }} calculateMetadata={async () => ({ durationInFrames: Math.max(90, docuManifest.durationInFrames || 450) })} durationInFrames={450} fps={30} width={1920} height={1080}/>
  <Composition id="DhruvDocu9x16" component={DhruvDocu} defaultProps={{ mode: "9:16" }} calculateMetadata={async () => ({ durationInFrames: Math.max(90, docuManifest.durationInFrames || 450) })} durationInFrames={450} fps={30} width={1080} height={1920}/>
  <Composition id="Partition1947" component={Partition1947} durationInFrames={PARTITION1947_DURATION_FRAMES} fps={30} width={1920} height={1080}/>
  <Composition id="Ep01Bnpl2Min" component={Ep01Bnpl2Min} durationInFrames={EP01_BNPL_DURATION_FRAMES} fps={30} width={1080} height={1920}/>
  <Composition id="Ep01PhantomDebt" component={Ep01PhantomDebt} durationInFrames={EP01_TOTAL_FRAMES} fps={30} width={1920} height={1080}/>
  <Composition id="ColdframeShort01" component={ColdframeShort01} durationInFrames={SHORT_DURATIONS.short01} fps={30} width={1080} height={1920}/>
  <Composition id="ColdframeShort02" component={ColdframeShort02} durationInFrames={SHORT_DURATIONS.short02} fps={30} width={1080} height={1920}/>
  <Composition id="ColdframeShort03" component={ColdframeShort03} durationInFrames={SHORT_DURATIONS.short03} fps={30} width={1080} height={1920}/>
  <Composition id="Ep02LongDoc" component={Ep02LongDoc} durationInFrames={EP02_DURATIONS.long} fps={30} width={1920} height={1080}/>
  <Composition id="Ep02Short01" component={Ep02Short01} durationInFrames={EP02_DURATIONS.short01} fps={30} width={1080} height={1920}/>
  <Composition id="Ep02Short02" component={Ep02Short02} durationInFrames={EP02_DURATIONS.short02} fps={30} width={1080} height={1920}/>
  <Composition id="Ep02Short03" component={Ep02Short03} durationInFrames={EP02_DURATIONS.short03} fps={30} width={1080} height={1920}/></>);
