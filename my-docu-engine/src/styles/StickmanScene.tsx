import React from "react";
import {
  AbsoluteFill, Audio, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { BGM_START_SEC } from "../bgmConfig";

const FPS = 30;
const DURATION = 450;
const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const C = {
  bg: "#0B0E14",
  panel: "#131924",
  panel2: "#1A2230",
  border: "#2B3648",
  white: "#F8FAFC",
  muted: "#94A3B8",
  yellow: "#FACC15",
  orange: "#FB923C",
  red: "#F43F5E",
  teal: "#2DD4BF",
  ink: "#0B0E13",
};
const FD = "Impact, 'Arial Black', sans-serif";
const FB = "'Arial Black', Arial, sans-serif";

const sp = (f: number, d = 14, k = 200) =>
  spring({ frame: Math.max(0, f), fps: FPS, config: { damping: d, stiffness: k } });
const iv = (v: number, a: number, b: number, c: number, d: number) =>
  interpolate(v, [a, b], [c, d], CLAMP);

type Beat = {
  start: number;
  end: number;
  num: string;
  titleA: string;
  titleB: string;
  sub: string;
  accent: string;
};
const BEATS: Beat[] = [
  {
    start: 86, end: 166, num: "01",
    titleA: "PHONE KO BEDROOM", titleB: "SE BAHAR RAKHO",
    sub: "Raat ko charging dusre kamre mein", accent: C.yellow,
  },
  {
    start: 166, end: 237, num: "02",
    titleA: "GRAYSCALE MODE", titleB: "ON KARO",
    sub: "Colors off = dopamine kam", accent: C.teal,
  },
  {
    start: 237, end: 311, num: "03",
    titleA: "SAARI NOTIFICATIONS", titleB: "OFF KARO",
    sub: "Sirf calls allow karo", accent: C.red,
  },
  {
    start: 311, end: 408, num: "04",
    titleA: "10-SECOND", titleB: "RULE",
    sub: "Unlock se pehle 10 tak gino", accent: C.yellow,
  },
];
const CAPS: Array<{ s: number; e: number; lines: string[]; hi: number; col: string }> = [
  { s: 0.1, e: 2.93, lines: ["PHONE ADDICTION BAND KARNE KI", "4 KILLER HABITS"], hi: 1, col: C.yellow },
  { s: 2.93, e: 5.56, lines: ["EK: PHONE KO BEDROOM", "SE BAHAR RAKHO"], hi: 1, col: C.yellow },
  { s: 5.56, e: 7.9, lines: ["DO: GRAYSCALE MODE", "ON KARO"], hi: 1, col: C.teal },
  { s: 7.9, e: 10.37, lines: ["TEEN: SAARI", "NOTIFICATIONS OFF"], hi: 1, col: C.red },
  { s: 10.37, e: 13.59, lines: ["CHAAR: UNLOCK SE PEHLE", "10 SECOND RUKO"], hi: 1, col: C.yellow },
  { s: 13.59, e: 15.2, lines: ["AAJ HI TRY KARO!"], hi: 0, col: C.yellow },
];
const SFX: Array<[number, string, number]> = [
  [2, "sfx/whoosh-1.wav", 0.42],
  [12, "sfx/pop-1.wav", 0.38],
  [86, "sfx/whoosh-2.wav", 0.4],
  [92, "sfx/click-firm-1.wav", 0.38],
  [166, "sfx/whoosh-1.wav", 0.38],
  [172, "sfx/click-firm-2.wav", 0.36],
  [237, "sfx/whoosh-2.wav", 0.38],
  [243, "sfx/click-firm-3.wav", 0.36],
  [311, "sfx/whoosh-1.wav", 0.4],
  [317, "sfx/impact-soft-1.wav", 0.38],
  [408, "sfx/confirm-1.wav", 0.44],
];

const Grid: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #1B2436 0%, #0B0E14 55%, #05070B 100%)" }}>
    <div style={{
      position: "absolute", inset: -80,
      transform: `translate(${(f * 0.18) % 80}px, ${(f * 0.42) % 80}px)`,
      backgroundImage:
        "linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px), " +
        "linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px)",
      backgroundSize: "80px 80px",
    }} />
    <div style={{
      position: "absolute", width: 700, height: 700, borderRadius: "50%",
      left: -280, top: 780 + Math.sin(f * 0.04) * 30,
      background: "radial-gradient(circle, rgba(139,92,246,0.16), transparent 68%)",
    }} />
    <div style={{
      position: "absolute", width: 620, height: 620, borderRadius: "50%",
      right: -240, top: 220 + Math.cos(f * 0.035) * 24,
      background: "radial-gradient(circle, rgba(244,63,94,0.12), transparent 68%)",
    }} />
  </AbsoluteFill>
);

type MascotProps = {
  x: number;
  y: number;
  frame: number;
  armsUp?: boolean;
  point?: [number, number];
  scale?: number;
};
const Mascot: React.FC<MascotProps> = ({ x, y, frame, armsUp = false, point = [132, -38], scale = 1 }) => {
  const bob = Math.sin(frame * 0.12) * 4;
  const swing = Math.sin(frame * 0.16) * 8;
  const lx = armsUp ? -88 : -56;
  const ly = armsUp ? -92 - swing : 16 + swing;
  const rx = armsUp ? 88 : point[0];
  const ry = armsUp ? -92 + swing : point[1] + swing;
  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${scale})`}
      stroke={C.white} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx={0} cy={-166} r={46} fill="#111722" />
      <circle cx={-16} cy={-174} r={6.5} fill={C.yellow} stroke="none" />
      <circle cx={16} cy={-174} r={6.5} fill={C.yellow} stroke="none" />
      <path d="M -15 -146 Q 0 -135 15 -146" strokeWidth={6} />
      <line x1={0} y1={-120} x2={0} y2={18} />
      <line x1={0} y1={-90} x2={lx} y2={ly} />
      <line x1={0} y1={-90} x2={rx} y2={ry} />
      <line x1={0} y1={18} x2={-44} y2={146} />
      <line x1={0} y1={18} x2={46} y2={146} />
    </g>
  );
};

const IntroPhone: React.FC<{ f: number }> = ({ f }) => {
  const pop = sp(f - 6, 12, 150);
  const float = Math.sin(f * 0.09) * 10;
  const bubbles: Array<{ t: string; x: number; y: number; c: string; d: number }> = [
    { t: "1 NEW LIKE", x: 120, y: 900, c: C.red, d: 0 },
    { t: "DM", x: 742, y: 812, c: C.teal, d: 8 },
    { t: "REEL", x: 692, y: 916, c: C.orange, d: 16 },
    { t: "99+", x: 165, y: 1100, c: C.yellow, d: 24 },
  ];
  const icons = ["#F43F5E", "#FB923C", "#FACC15", "#22C55E", "#2DD4BF", "#3B82F6", "#A855F7", "#EC4899", "#F97316", "#38BDF8", "#F43F5E", "#FACC15"];
  return (
    <>
      {bubbles.map((b, i) => {
        const s = sp(f - 16 - b.d, 11, 220);
        const fy = Math.sin(f * 0.1 + i * 1.4) * 9;
        return (
          <div key={b.t} style={{
            position: "absolute", left: b.x, top: b.y + fy,
            padding: "12px 22px", borderRadius: 20,
            background: b.c, color: i === 3 ? C.ink : C.white,
            fontFamily: FD, fontSize: 28, letterSpacing: ".04em",
            boxShadow: `0 14px 36px ${b.c}55`,
            transform: `scale(${iv(s, 0, 1, 0.5, 1)}) rotate(${i % 2 ? 5 : -5}deg)`,
            opacity: iv(s, 0, 1, 0, 1),
          }}>{b.t}</div>
        );
      })}
      <div style={{
        position: "absolute", left: 336, top: 786 + float,
        width: 340, height: 556, boxSizing: "border-box",
        borderRadius: 56, background: "#04060A",
        border: "12px solid #2A3446",
        boxShadow: `0 0 95px ${C.red}55, 0 34px 80px rgba(0,0,0,0.75)`,
        transform: `scale(${iv(pop, 0, 1, 0.78, 1)}) rotate(${Math.sin(f * 0.07) * 2.2}deg)`,
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", inset: 10, borderRadius: 42, overflow: "hidden",
          background: "linear-gradient(160deg, #3A0D1B 0%, #190C22 48%, #08111F 100%)",
          padding: "28px 24px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FB, fontSize: 22, color: C.white }}>
            <span>23:47</span>
            <span style={{ color: C.red, fontSize: 26 }}>● 12%</span>
          </div>
          <div style={{ marginTop: 22, fontFamily: FD, fontSize: 41, lineHeight: 0.95, color: C.white }}>
            STILL<br /><span style={{ color: C.red }}>SCROLLING?</span>
          </div>
          <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {icons.map((c, i) => (
              <div key={i} style={{
                height: 48, borderRadius: 12, background: c,
                opacity: 0.65 + 0.35 * Math.abs(Math.sin(f * 0.12 + i)),
                boxShadow: `0 0 16px ${c}55`,
              }} />
            ))}
          </div>
          <div style={{
            marginTop: 20, padding: "12px 16px", borderRadius: 14,
            background: "rgba(244,63,94,0.2)", border: "1px solid rgba(244,63,94,0.5)",
            color: "#FDA4AF", fontFamily: FB, fontSize: 20, fontWeight: 800,
          }}>SCREEN TIME: 7h 42m</div>
        </div>
      </div>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Mascot x={826} y={1204} frame={f} armsUp point={[120, -40]} />
      </svg>
    </>
  );
};

const Intro: React.FC<{ f: number }> = ({ f }) => {
  const a = sp(f - 2, 14, 180);
  const b = sp(f - 10, 13, 190);
  const c = sp(f - 18, 13, 190);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 338, left: 72, right: 145, textAlign: "center" }}>
        <div style={{ fontFamily: FD, fontSize: 98, lineHeight: 0.92, color: C.white, letterSpacing: ".01em", transform: `translateY(${iv(a, 0, 1, 40, 0)}px)`, opacity: iv(a, 0, 1, 0, 1) }}>PHONE</div>
        <div style={{ fontFamily: FD, fontSize: 98, lineHeight: 0.95, color: C.red, letterSpacing: ".01em", textShadow: `0 0 50px ${C.red}66`, transform: `translateY(${iv(a, 0, 1, 40, 0)}px)`, opacity: iv(a, 0, 1, 0, 1) }}>ADDICTION</div>
        <div style={{ width: 170, height: 6, background: C.yellow, borderRadius: 4, margin: "20px auto 16px", transform: `scaleX(${sp(f - 14)})` }} />
        <div style={{ fontFamily: FB, fontSize: 34, fontWeight: 800, color: C.muted, letterSpacing: ".16em", opacity: iv(b, 0, 1, 0, 1) }}>BAND KARNE KI</div>
        <div style={{ fontFamily: FD, fontSize: 78, color: C.yellow, marginTop: 6, letterSpacing: ".02em", textShadow: `0 0 40px ${C.yellow}44`, transform: `scale(${iv(c, 0, 1, 1.25, 1)})`, opacity: iv(c, 0, 1, 0, 1) }}>4 KILLER HABITS</div>
      </div>
      <IntroPhone f={f} />
    </AbsoluteFill>
  );
};

const HabitVisual: React.FC<{ idx: number; t: number }> = ({ idx, t }) => {
  if (idx === 0) {
    return (
      <svg viewBox="0 0 820 600" width={820} height={600} style={{ position: "absolute", inset: 0 }}>
        <text x={704} y={108} fill={C.muted} fontFamily={FB} fontWeight={800} fontSize={22} letterSpacing="5" textAnchor="middle">BEDROOM</text>
        <rect x={640} y={140} width={132} height={360} rx={10} fill="#0D1420" stroke="#3B4B63" strokeWidth={6} />
        <rect x={658} y={166} width={96} height={140} rx={6} fill="none" stroke="#263347" strokeWidth={4} />
        <rect x={658} y={326} width={96} height={144} rx={6} fill="none" stroke="#263347" strokeWidth={4} />
        <circle cx={748} cy={322} r={10} fill={C.yellow} />
        <line x1={76} y1={548} x2={772} y2={548} stroke="#2B3648" strokeWidth={4} />
        <g transform={`translate(466, ${196 + Math.sin(t * 0.12) * 6}) rotate(-8 62 118)`}>
          <rect x={0} y={0} width={124} height={232} rx={20} fill="#04060A" stroke="#64748B" strokeWidth={6} />
          <rect x={13} y={20} width={98} height={190} rx={10} fill={C.red} opacity={0.32} />
          <text x={62} y={132} fill={C.red} fontFamily={FD} fontSize={52} textAnchor="middle">99+</text>
        </g>
        <path d="M 598 286 Q 640 250 640 286 Q 640 318 598 292" fill="none" stroke={C.yellow} strokeWidth={7} strokeDasharray="12 10" strokeLinecap="round" />
        <polygon points="636,268 664,288 632,308" fill={C.yellow} />
        <text x={474} y={168} fill={C.yellow} fontFamily={FD} fontSize={36}>Zz</text>
        <text x={520} y={468} fill={C.muted} fontFamily={FB} fontSize={22} fontWeight={800} letterSpacing="3">NO PHONE ZONE</text>
        <Mascot x={206} y={442} frame={t} point={[126, -42]} />
      </svg>
    );
  }
  if (idx === 1) {
    const g = iv(t, 18, 68, 0, 1);
    const colors = [C.red, C.orange, C.yellow, "#22C55E", C.teal, "#3B82F6", "#A855F7", "#EC4899", C.orange, "#38BDF8", C.red, C.yellow];
    return (
      <svg viewBox="0 0 820 600" width={820} height={600} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="phoneScreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#111B2E" />
            <stop offset="100%" stopColor="#0A101A" />
          </linearGradient>
        </defs>
        <text x={592} y={106} fill={C.teal} fontFamily={FD} fontSize={34} textAnchor="middle" letterSpacing="3">COLORS OFF</text>
        <g transform={`translate(506, ${146 + Math.sin(t * 0.11) * 6})`}>
          <rect x={0} y={0} width={172} height={334} rx={26} fill="#04060A" stroke="#64748B" strokeWidth={6} />
          <rect x={14} y={22} width={144} height={286} rx={12} fill="url(#phoneScreen)" />
          {colors.map((c, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            return (
              <g key={i}>
                <rect x={32 + col * 40} y={48 + row * 44} width={28} height={28} rx={8} fill={c} opacity={1 - g} />
                <rect x={32 + col * 40} y={48 + row * 44} width={28} height={28} rx={8} fill="#94A3B8" opacity={g} />
              </g>
            );
          })}
        </g>
        <g transform={`translate(592, 520)`}>
          <rect x={-74} y={-28} width={148} height={56} rx={28} fill={g > 0.5 ? C.teal : "#334155"} />
          <circle cx={g > 0.5 ? 46 : -46} cy={0} r={20} fill={C.white} />
          <text x={g > 0.5 ? -22 : 22} y={9} fill={g > 0.5 ? C.ink : C.muted} fontFamily={FB} fontWeight={900} fontSize={20} textAnchor="middle">{g > 0.5 ? "ON" : "OFF"}</text>
        </g>
        <Mascot x={206} y={442} frame={t} point={[130, -52]} />
      </svg>
    );
  }
  if (idx === 2) {
    const bells = [
      { x: 438, y: 132, r: -12, d: 0 },
      { x: 704, y: 210, r: 10, d: 8 },
      { x: 436, y: 342, r: 8, d: 16 },
    ];
    return (
      <svg viewBox="0 0 820 600" width={820} height={600} style={{ position: "absolute", inset: 0 }}>
        <text x={592} y={106} fill={C.red} fontFamily={FD} fontSize={34} textAnchor="middle" letterSpacing="3">DND ON</text>
        <g transform={`translate(506, ${146 + Math.sin(t * 0.11) * 5})`}>
          <rect x={0} y={0} width={172} height={334} rx={26} fill="#04060A" stroke="#64748B" strokeWidth={6} />
          <rect x={14} y={22} width={144} height={286} rx={12} fill="#111B2E" />
          <path d="M 72 248 Q 72 174 86 154 Q 100 174 100 248 L 112 272 L 60 272 Z" fill={C.yellow} transform="translate(-14, 0)" />
          <circle cx={86} cy={284} r={12} fill={C.yellow} />
          <line x1={40} y1={132} x2={132} y2={278} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        </g>
        {bells.map((b, i) => {
          const s = sp(t - b.d, 11, 220);
          return (
            <g key={i} transform={`translate(${b.x}, ${b.y + Math.sin(t * 0.12 + i) * 6}) rotate(${b.r}) scale(${iv(s, 0, 1, 0.5, 1)})`} opacity={iv(t, 22 + b.d, 34 + b.d, 1, 0.35)}>
              <rect x={0} y={0} width={124} height={58} rx={18} fill={C.red} />
              <text x={62} y={38} fill={C.white} fontFamily={FD} fontSize={30} textAnchor="middle">{i === 2 ? "REEL" : "PING"}</text>
            </g>
          );
        })}
        <Mascot x={206} y={442} frame={t} point={[124, -66]} />
      </svg>
    );
  }
  const count = Math.max(1, Math.ceil(iv(t, 8, 92, 10, 1)));
  const ring = 2 * Math.PI * 132;
  const prog = iv(t, 8, 92, 0, 1);
  return (
    <svg viewBox="0 0 820 600" width={820} height={600} style={{ position: "absolute", inset: 0 }}>
      <text x={600} y={106} fill={C.yellow} fontFamily={FB} fontWeight={800} fontSize={24} textAnchor="middle" letterSpacing="4">WAIT BEFORE UNLOCK</text>
      <circle cx={600} cy={316} r={132} fill="#0D1420" stroke="#2B3648" strokeWidth={18} />
      <circle cx={600} cy={316} r={132} fill="none" stroke={C.yellow} strokeWidth={18} strokeLinecap="round"
        strokeDasharray={ring} strokeDashoffset={ring * (1 - prog)} transform="rotate(-90 600 316)" />
      <text x={600} y={346} fill={C.white} fontFamily={FD} fontSize={128} textAnchor="middle">{count}</text>
      <text x={600} y={490} fill={C.muted} fontFamily={FD} fontSize={32} textAnchor="middle" letterSpacing="4">SECONDS</text>
      <Mascot x={206} y={442} frame={t} point={[136, -50]} />
    </svg>
  );
};

const HabitBeat: React.FC<{ beat: Beat; idx: number; f: number }> = ({ beat, idx, f }) => {
  const t = f - beat.start;
  const na = sp(t - 2, 13, 190);
  const ta = sp(t - 7, 14, 180);
  const tb = sp(t - 14, 14, 180);
  const sub = sp(t - 22, 14, 180);
  const panel = sp(t - 10, 15, 160);
  const out = iv(f, beat.end - 7, beat.end, 1, 0);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", top: 320, left: 76, right: 145, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: iv(na, 0, 1, 0, 1) }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
          <div style={{ fontFamily: FD, fontSize: 118, lineHeight: 0.85, color: beat.accent, textShadow: `0 0 40px ${beat.accent}44`, transform: `translateX(${iv(na, 0, 1, -60, 0)}px)` }}>{beat.num}</div>
          <div style={{ fontFamily: FB, fontSize: 23, fontWeight: 900, color: C.muted, letterSpacing: ".16em", lineHeight: 1.35, paddingBottom: 6 }}>
            KILLER HABIT<br /><span style={{ color: beat.accent }}>/ 04</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {BEATS.map((_, i) => (
            <div key={i} style={{
              width: 46, height: 12, borderRadius: 8,
              background: i < idx ? C.teal : i === idx ? beat.accent : "#2B3648",
              boxShadow: i === idx ? `0 0 16px ${beat.accent}88` : "none",
            }} />
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", top: 448, left: 76, right: 145 }}>
        <div style={{ fontFamily: FD, fontSize: 68, lineHeight: 0.98, color: C.white, letterSpacing: ".01em", transform: `translateY(${iv(ta, 0, 1, 34, 0)}px)`, opacity: iv(ta, 0, 1, 0, 1) }}>{beat.titleA}</div>
        <div style={{ fontFamily: FD, fontSize: 68, lineHeight: 1.0, color: beat.accent, letterSpacing: ".01em", textShadow: `0 0 36px ${beat.accent}44`, transform: `translateY(${iv(tb, 0, 1, 34, 0)}px)`, opacity: iv(tb, 0, 1, 0, 1) }}>{beat.titleB}</div>
        <div style={{ marginTop: 14, fontFamily: FB, fontSize: 30, fontWeight: 700, color: "#CBD5E1", opacity: iv(sub, 0, 1, 0, 1), transform: `translateY(${iv(sub, 0, 1, 16, 0)}px)` }}>{beat.sub}</div>
      </div>
      <div style={{
        position: "absolute", left: 76, top: 704, width: 820, height: 600,
        borderRadius: 30, overflow: "hidden",
        background: "linear-gradient(155deg, #1A2231 0%, #111722 100%)",
        border: `2px solid ${C.border}`,
        boxShadow: `0 26px 70px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.03)`,
        transform: `translateY(${iv(panel, 0, 1, 70, 0)}px) scale(${iv(panel, 0, 1, 0.94, 1)})`,
        opacity: iv(panel, 0, 1, 0, 1),
      }}>
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 74% 46%, ${beat.accent}1f 0%, transparent 55%)` }} />
        <HabitVisual idx={idx} t={t} />
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ f: number }> = ({ f }) => {
  const t = f - 408;
  const a = sp(t, 13, 180);
  const rows = [
    ["01", "PHONE BEDROOM SE BAHAR", C.yellow],
    ["02", "GRAYSCALE MODE ON", C.teal],
    ["03", "SAARI NOTIFICATIONS OFF", C.red],
    ["04", "10-SECOND RULE", C.yellow],
  ] as const;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 330, left: 72, right: 145, textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "10px 26px", borderRadius: 999, background: "rgba(45,212,191,0.14)", border: "1px solid rgba(45,212,191,0.5)", fontFamily: FB, fontSize: 24, fontWeight: 900, color: C.teal, letterSpacing: ".14em", opacity: iv(a, 0, 1, 0, 1) }}>4 / 4 HABITS</div>
        <div style={{ marginTop: 22, fontFamily: FD, fontSize: 88, lineHeight: 0.95, color: C.white, transform: `scale(${iv(a, 0, 1, 1.18, 1)})` }}>AAJ HI</div>
        <div style={{ fontFamily: FD, fontSize: 104, lineHeight: 1.0, color: C.yellow, textShadow: `0 0 46px ${C.yellow}55`, transform: `scale(${iv(a, 0, 1, 1.18, 1)})` }}>TRY KARO!</div>
      </div>
      <div style={{ position: "absolute", top: 724, left: 76, width: 820, display: "flex", flexDirection: "column", gap: 18 }}>
        {rows.map(([n, txt, col], i) => {
          const s = sp(t - 2 - i * 2, 13, 200);
          return (
            <div key={n} style={{
              display: "flex", alignItems: "center", gap: 22,
              padding: "26px 30px", borderRadius: 20,
              background: C.panel, borderLeft: `10px solid ${col}`,
              boxShadow: "0 16px 42px rgba(0,0,0,0.42)",
              transform: `translateX(${iv(s, 0, 1, -70, 0)}px)`, opacity: iv(s, 0, 1, 0, 1),
            }}>
              <span style={{ fontFamily: FD, fontSize: 48, color: col, width: 62 }}>{n}</span>
              <span style={{ flex: 1, fontFamily: FD, fontSize: 38, color: C.white, letterSpacing: ".02em" }}>{txt}</span>
              <span style={{ width: 42, height: 42, borderRadius: "50%", background: C.teal, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 900 }}>✓</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1230, left: 76, width: 820, textAlign: "center", fontFamily: FB, fontSize: 26, fontWeight: 800, color: C.muted, letterSpacing: ".1em", opacity: iv(t, 34, 44, 0, 1) }}>SAVE KARO • SHARE KARO • FOLLOW KARO</div>
    </AbsoluteFill>
  );
};

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const sec = f / FPS;
  const active = CAPS.find((c) => sec >= c.s && sec < c.e);
  if (!active) return null;
  const s = sp(Math.round((sec - active.s) * FPS), 16, 240);
  const size = active.lines.some((ln) => ln.length > 26) ? 40 : active.lines.length > 1 ? 46 : 52;
  return (
    <div style={{ position: "absolute", left: 72, right: 145, bottom: 430, display: "flex", justifyContent: "center" }}>
      <div style={{
        display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 4,
        padding: "18px 34px", borderRadius: 20,
        background: "rgba(5,8,13,0.9)", border: "2px solid rgba(255,255,255,0.16)",
        boxShadow: "0 18px 48px rgba(0,0,0,0.62)", maxWidth: 840,
        transform: `translateY(${iv(s, 0, 1, 18, 0)}px) scale(${iv(s, 0, 1, 0.96, 1)})`,
        opacity: iv(s, 0, 1, 0, 1),
      }}>
        {active.lines.map((ln, i) => (
          <div key={i} style={{
            fontFamily: FD, fontSize: size,
            lineHeight: 1.06, letterSpacing: ".02em", textAlign: "center",
            color: i === active.hi ? active.col : C.white,
            textShadow: i === active.hi ? `0 0 22px ${active.col}55` : "0 3px 10px rgba(0,0,0,0.8)",
          }}>{ln}</div>
        ))}
      </div>
    </div>
  );
};

export const StickmanScene: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const beatIdx = BEATS.findIndex((b) => f >= b.start && f < b.end);
  const activeBeat = beatIdx >= 0 ? BEATS[beatIdx] : null;
  const bgmVol = (fr: number) => {
    if (fr < 16) return 0.13 * (fr / 16);
    if (fr > DURATION - 22) return 0.13 * Math.max(0, (DURATION - fr) / 22);
    return 0.13;
  };
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden", fontFamily: FB }}>
      <Audio src={staticFile("audio/voiceover.mp3")} volume={1} />
      <Audio src={staticFile("audio/bgm.mp3")} trimBefore={Math.round(BGM_START_SEC * FPS)} volume={bgmVol} />
      {SFX.map(([fr, src, v], i) => (
        <Sequence key={i} from={fr} layout="none"><Audio src={staticFile(src)} volume={v} /></Sequence>
      ))}
      <Grid f={f} />
      <div style={{ position: "absolute", top: 228, left: 72, right: 145, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 999, background: "rgba(244,63,94,0.14)", border: "1px solid rgba(244,63,94,0.45)" }}>
          <div style={{ width: 13, height: 13, borderRadius: "50%", background: C.red, boxShadow: `0 0 12px ${C.red}` }} />
          <span style={{ fontFamily: FB, fontSize: 21, fontWeight: 900, color: "#FDA4AF", letterSpacing: ".12em" }}>DIGITAL DETOX</span>
        </div>
        <span style={{ fontFamily: FB, fontSize: 21, fontWeight: 900, color: C.yellow, letterSpacing: ".12em" }}>15 SEC RESET</span>
      </div>
      <div style={{ position: "absolute", top: 296, left: 72, right: 145, height: 5, borderRadius: 4, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
        <div style={{ width: `${(f / durationInFrames) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${C.red}, ${C.yellow})` }} />
      </div>
      {f < 86 && <Intro f={f} />}
      {activeBeat && beatIdx >= 0 && <HabitBeat beat={activeBeat} idx={beatIdx} f={f} />}
      {f >= 408 && <Outro f={f} />}
      <Captions f={f} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 260, background: "linear-gradient(180deg, transparent, rgba(5,7,11,0.82))", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
