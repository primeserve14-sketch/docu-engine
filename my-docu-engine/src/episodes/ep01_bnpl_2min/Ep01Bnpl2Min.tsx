import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { evolvePath } from "@remotion/paths";
import { noise2D } from "@remotion/noise";
import captionsData from "../../data/ep01_bnpl_2min_captions.json";
import { Sfx } from "../../coldframe-sound";
import {
  CaptionPhrase,
  EP01_COLORS as C,
  EP01_FONTS as F,
  ViralKineticCaptions,
} from "./components/ViralCaptions";
import { StudioCharacter } from "./components/StudioCharacter";

const PHRASES = captionsData.phrases as CaptionPhrase[];
export const EP01_BNPL_DURATION_FRAMES = 3748; // 124.92s @ 30fps

const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);
const EASE_CAM = Easing.inOut(Easing.cubic);

const CUTS = [
  { id: "hook", from: 0, to: 378, tag: "01 // THE HOOK", title: "PAY IN 4" },
  { id: "groceries", from: 378, to: 870, tag: "02 // REAL DATA", title: "GROCERIES" },
  { id: "late", from: 870, to: 1288, tag: "03 // THE TRAP", title: "MISSED BILLS" },
  { id: "phantom", from: 1288, to: 1714, tag: "04 // HIDDEN RISK", title: "PHANTOM DEBT" },
  { id: "model", from: 1714, to: 2012, tag: "05 // HOW IT PAYS", title: "THE BUSINESS" },
  { id: "filings", from: 2012, to: 2602, tag: "06 // Q3 2026 FILINGS", title: "KLARNA VS AFFIRM" },
  { id: "global", from: 2602, to: 3036, tag: "07 // US • CA • UK", title: "NEW RULES" },
  { id: "solution", from: 3036, to: 3440, tag: "08 // ESCAPE PLAN", title: "3 RULES" },
  { id: "outro", from: 3440, to: EP01_BNPL_DURATION_FRAMES, tag: "09 // REALITY CHECK", title: "FULL STORY" },
] as const;

const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.38'/%3E%3C/svg%3E")`;

const DocuGrain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 70 }}>
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN_SVG,
          backgroundPosition: `${(frame * 17) % 180}px ${(frame * 13) % 180}px`,
          opacity: 0.045,
          mixBlendMode: "overlay",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 46%, rgba(4,6,10,0.68) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const BgPhoto: React.FC<{
  src: string;
  durationInFrames: number;
  brightness?: number;
  zoomFrom?: number;
  zoomTo?: number;
  blurPx?: number;
}> = ({ src, durationInFrames, brightness = 0.34, zoomFrom = 1.0, zoomTo = 1.08, blurPx = 0 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], { ...CLAMP, easing: EASE_CAM });
  const sc = interpolate(p, [0, 1], [zoomFrom, zoomTo]);
  const dx = noise2D("bx", frame * 0.008, 0.2) * 3;
  const dy = noise2D("by", 0.3, frame * 0.008) * 2;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.bg }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${dx}px, ${dy}px) scale(${sc})`,
          filter: `brightness(${brightness}) contrast(1.08) saturate(0.85)${blurPx > 0 ? ` blur(${blurPx}px)` : ""}`,
        }}
      />
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(9,11,16,0.72) 0%, rgba(9,11,16,0.34) 40%, rgba(9,11,16,0.88) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const TexturedBg: React.FC<{ accent?: string }> = ({ accent = C.amber }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 50% 24%, ${accent}22 0%, #10141D 52%, #080A0F 100%)`,
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
        backgroundSize: "64px 64px",
      }}
    />
  </AbsoluteFill>
);

const SceneShell: React.FC<{
  durationInFrames: number;
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}> = ({ durationInFrames, last = false, children }) => {
  const frame = useCurrentFrame();
  const exit = last
    ? interpolate(frame, [durationInFrames - 18, durationInFrames], [1, 0], { ...CLAMP, easing: EASE_IN })
    : 1;
  return <AbsoluteFill style={{ opacity: exit }}>{children}</AbsoluteFill>;
};

const Enter: React.FC<{
  delay?: number;
  y?: number;
  scaleFrom?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, y = 26, scaleFrom = 0.96, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 170, mass: 0.7 } });
  return (
    <div
      style={{
        opacity: interpolate(p, [0, 0.55, 1], [0, 1, 1], CLAMP),
        transform: `translateY(${interpolate(p, [0, 1], [y, 0])}px) scale(${interpolate(p, [0, 1], [scaleFrom, 1])})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const SourceBadge: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      fontFamily: F.mono,
      fontSize: 18,
      fontWeight: 700,
      color: "rgba(249,246,240,0.72)",
      letterSpacing: "0.06em",
      background: "rgba(8,10,14,0.72)",
      border: `1px solid ${C.borderSoft}`,
      padding: "6px 16px",
      borderRadius: 6,
      display: "inline-block",
    }}
  >
    {text}
  </div>
);

const TopChrome: React.FC<{ frame: number; total: number; tag: string; title: string }> = ({
  frame,
  total,
  tag,
  title,
}) => {
  const pct = Math.min(100, Math.max(0, (frame / Math.max(1, total - 1)) * 100));
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 60,
          right: 110,
          height: 5,
          borderRadius: 4,
          background: "rgba(255,255,255,0.14)",
          overflow: "hidden",
          zIndex: 55,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${C.crimson}, ${C.amber})`,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 116,
          left: 60,
          right: 110,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 55,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "rgba(9,11,16,0.78)",
            border: `1px solid ${C.border}`,
            padding: "8px 16px",
            borderRadius: 8,
          }}
        >
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: C.crimson }} />
          <span style={{ fontFamily: F.mono, fontSize: 16, fontWeight: 700, color: C.amber, letterSpacing: "0.1em" }}>
            {tag}
          </span>
        </div>
        <span style={{ fontFamily: F.mono, fontSize: 16, fontWeight: 700, color: C.muted, letterSpacing: "0.12em" }}>
          {title}
        </span>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// SCENE 1: HOOK — $100 Grocery Bill Split in 4 × $25 (0 -> 378)
// ---------------------------------------------------------------------------
const SceneHook: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const split = interpolate(frame, [45, 76], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const showQuestion = frame >= 200;

  return (
    <SceneShell durationInFrames={dur} first>
      <BgPhoto src="episodes/ep01_bnpl_2min/images/desk.jpg" durationInFrames={dur} brightness={0.42} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 210, paddingRight: 40 }}>
        {/* Big $100 Grocery Receipt Card */}
        <Enter delay={0} y={14} style={{ width: 780, textAlign: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 20, color: C.amber, letterSpacing: "0.2em", marginBottom: 14 }}>
            GROCERY CHECKOUT
          </div>
          <div
            style={{
              background: C.paper,
              color: C.ink,
              borderRadius: 16,
              padding: "30px 36px",
              boxShadow: "0 24px 64px rgba(0,0,0,0.68)",
              transform: `rotate(-1.2deg)`,
              position: "relative",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "3px dashed #B8AC96", paddingBottom: 16 }}>
              <span style={{ fontFamily: F.body, fontSize: 28, fontWeight: 800 }}>Weekly Groceries</span>
              <span style={{ fontFamily: F.display, fontSize: 64, color: C.ink, fontVariantNumeric: "tabular-nums" }}>$100</span>
            </div>

            {/* Split 4 × $25 pills */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginTop: 22 }}>
              {["Wk 1", "Wk 3", "Wk 5", "Wk 7"].map((wk, idx) => (
                <div
                  key={wk}
                  style={{
                    background: idx === 0 ? C.ink : "#E2D6C1",
                    color: idx === 0 ? C.amber : C.ink,
                    padding: "16px 8px",
                    borderRadius: 10,
                    opacity: interpolate(split, [idx * 0.16, idx * 0.16 + 0.4], [0, 1], CLAMP),
                    transform: `translateY(${interpolate(split, [idx * 0.16, idx * 0.16 + 0.4], [18, 0], CLAMP)}px)`,
                  }}
                >
                  <div style={{ fontFamily: F.mono, fontSize: 15, opacity: 0.78 }}>{wk}</div>
                  <div style={{ fontFamily: F.display, fontSize: 36, marginTop: 2 }}>$25</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 20, fontFamily: F.body, fontSize: 24, fontWeight: 800, color: "#1A7F5A" }}>
              0% INTEREST • “ZERO STRESS”
            </div>
          </div>
        </Enter>

        {/* Character reaction below */}
        <div style={{ marginTop: 42, display: "flex", alignItems: "center", gap: 22 }}>
          <StudioCharacter
            mood={showQuestion ? "surprised" : "neutral"}
            prop={showQuestion ? "phone" : "groceries"}
            scale={0.86}
          />
          {showQuestion && (
            <Enter delay={202} y={20} style={{ width: 420 }}>
              <div
                style={{
                  background: "rgba(38,14,16,0.94)",
                  border: `3px solid ${C.crimson}`,
                  borderRadius: 16,
                  padding: "24px 28px",
                  boxShadow: "0 18px 46px rgba(0,0,0,0.65)",
                }}
              >
                <div style={{ fontFamily: F.mono, fontSize: 17, color: "#FF9294", letterSpacing: "0.14em" }}>
                  THE PARADOX
                </div>
                <div style={{ fontFamily: F.display, fontSize: 44, color: C.white, lineHeight: 1.08, marginTop: 10 }}>
                  HOW DID IT MAKE <span style={{ color: C.amber }}>$1B+</span> IN ONE QUARTER?
                </div>
              </div>
            </Enter>
          )}
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 2: GROCERIES TWIST — Real Wikimedia Proof + LendingTree 29% (378 -> 870)
// ---------------------------------------------------------------------------
const SceneGroceries: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const b1 = interpolate(frame, [155, 200], [0, 14], { ...CLAMP, easing: EASE_OUT });
  const b2 = interpolate(frame, [175, 225], [0, 25], { ...CLAMP, easing: EASE_OUT });
  const b3 = interpolate(frame, [195, 255], [0, 29], { ...CLAMP, easing: EASE_OUT });
  const hi = interpolate(frame, [340, 385], [0, 100], { ...CLAMP, easing: EASE_OUT });

  return (
    <SceneShell durationInFrames={dur}>
      <TexturedBg accent={C.amber} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 200, paddingRight: 40 }}>
        {/* Real Wikimedia Commons Proof Photo in Polaroid Frame */}
        <Enter delay={4} y={24} style={{ width: 780 }}>
          <div
            style={{
              background: C.paper,
              padding: "18px 18px 20px",
              borderRadius: 12,
              transform: "rotate(-1deg)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.62)",
            }}
          >
            <div style={{ width: "100%", height: 360, borderRadius: 6, overflow: "hidden", position: "relative" }}>
              <Img
                src={staticFile("episodes/ep01_bnpl_2min/proof/grocery_aisle_proof.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${interpolate(frame, [0, dur], [1.0, 1.07], CLAMP)})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 10,
                  right: 12,
                  background: "rgba(0,0,0,0.72)",
                  color: C.white,
                  fontFamily: F.mono,
                  fontSize: 13,
                  padding: "4px 10px",
                  borderRadius: 4,
                }}
              >
                Source: Wikimedia Commons • Tessa Bury (CC BY 4.0)
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, color: C.ink }}>
              <span style={{ fontFamily: F.body, fontSize: 22, fontWeight: 800 }}>BUY NOW, PAY LATER FOR FOOD</span>
              <span style={{ fontFamily: F.mono, fontSize: 16, fontWeight: 700, background: C.ink, color: C.amber, padding: "4px 10px", borderRadius: 4 }}>
                DEC 2026
              </span>
            </div>
          </div>
        </Enter>

        {/* Animated Bar Chart: Groceries Share Doubled */}
        <Enter delay={135} y={24} style={{ width: 780, marginTop: 34 }}>
          <div
            style={{
              background: "rgba(18,22,32,0.92)",
              border: `2px solid ${C.border}`,
              borderRadius: 16,
              padding: "28px 34px",
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 17, color: C.amber, letterSpacing: "0.16em", marginBottom: 18 }}>
              % OF BNPL USERS FINANCING GROCERIES
            </div>
            {[
              { yr: "2024", val: b1, col: C.muted },
              { yr: "2025", val: b2, col: C.amber },
              { yr: "2026", val: b3, col: C.crimson },
            ].map((row) => (
              <div key={row.yr} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 16 }}>
                <span style={{ fontFamily: F.mono, fontSize: 22, fontWeight: 700, color: C.white, width: 64 }}>
                  {row.yr}
                </span>
                <div style={{ flex: 1, height: 34, background: "rgba(255,255,255,0.08)", borderRadius: 8, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${(row.val / 35) * 100}%`,
                      height: "100%",
                      background: row.col,
                      borderRadius: 8,
                    }}
                  />
                </div>
                <span
                  style={{
                    fontFamily: F.display,
                    fontSize: 32,
                    color: row.col,
                    width: 82,
                    textAlign: "right",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {Math.round(row.val)}%
                </span>
              </div>
            ))}

            {/* ONE highlighter swipe stat callout */}
            {frame >= 335 && (
              <div style={{ marginTop: 18, textAlign: "center", position: "relative", padding: "10px 14px" }}>
                <div
                  style={{
                    position: "absolute",
                    left: 20,
                    top: 6,
                    bottom: 6,
                    width: `${hi * 0.92}%`,
                    background: C.amber,
                    borderRadius: 6,
                    opacity: 0.92,
                  }}
                />
                <span
                  style={{
                    position: "relative",
                    fontFamily: F.body,
                    fontSize: 26,
                    fontWeight: 800,
                    color: hi > 50 ? C.ink : C.white,
                  }}
                >
                  EVEN 33% OF $100K+ EARNERS DID IT
                </span>
              </div>
            )}
          </div>
        </Enter>

        <div style={{ marginTop: 22 }}>
          <SourceBadge text="Source: LendingTree BNPL Survey, Dec 2026" />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 3: LATE PAYMENTS — 47% & 1 in 4 Juggling 3+ Loans (870 -> 1288)
// ---------------------------------------------------------------------------
const SceneLate: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const pct = Math.round(interpolate(frame, [160, 235], [0, 47], { ...CLAMP, easing: EASE_OUT }));
  const arcD = "M 180 40 A 140 140 0 1 1 179.9 40";
  const ring = evolvePath(pct / 100, arcD);

  return (
    <SceneShell durationInFrames={dur}>
      <TexturedBg accent={C.crimson} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 235, paddingRight: 40 }}>
        <Enter delay={4} y={18} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 19, color: C.crimson, letterSpacing: "0.22em" }}>
            THE HIDDEN CATCH
          </div>
          <div style={{ fontFamily: F.display, fontSize: 60, color: C.white, marginTop: 8, lineHeight: 1.05 }}>
            SMALL BILLS <span style={{ color: C.amber }}>STACK FAST</span>
          </div>
        </Enter>

        {/* Character + Ring side-by-side */}
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 64 }}>
          <StudioCharacter mood="stressed" prop="bills" scale={0.9} shirtColor="#2B222A" />
          <div style={{ position: "relative", width: 360, height: 360, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg viewBox="0 0 360 360" width={360} height={360}>
              <circle cx="180" cy="180" r="140" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="26" />
              <path
                d={arcD}
                fill="none"
                stroke={C.crimson}
                strokeWidth="26"
                strokeLinecap="round"
                strokeDasharray={ring.strokeDasharray}
                strokeDashoffset={ring.strokeDashoffset}
              />
            </svg>
            <div style={{ position: "absolute", textAlign: "center" }}>
              <div style={{ fontFamily: F.display, fontSize: 88, color: C.white, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                {pct}%
              </div>
              <div style={{ fontFamily: F.body, fontSize: 22, fontWeight: 800, color: C.crimson, marginTop: 6 }}>
                PAID LATE
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 15, color: C.muted, marginTop: 2 }}>
                PAST YEAR
              </div>
            </div>
          </div>
        </div>

        {/* 1 in 4 stacking cards */}
        <Enter delay={265} y={24} style={{ width: 780, marginTop: 42 }}>
          <div
            style={{
              background: "rgba(18,22,32,0.92)",
              borderLeft: `8px solid ${C.amber}`,
              borderRadius: 14,
              padding: "28px 34px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontFamily: F.body, fontSize: 28, fontWeight: 800, color: C.white }}>
                1 IN 4 USERS JUGGLE
              </div>
              <div style={{ fontFamily: F.body, fontSize: 24, color: C.muted, marginTop: 4 }}>
                active loans at the exact same time
              </div>
            </div>
            <div style={{ fontFamily: F.display, fontSize: 64, color: C.amber }}>3+</div>
          </div>
        </Enter>

        <div style={{ marginTop: 28 }}>
          <SourceBadge text="Source: LendingTree (41% in 2025 → 47% in 2026)" />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 4: PHANTOM DEBT — $150B+ Invisible Debt + $1.28T Cards (1288 -> 1714)
// ---------------------------------------------------------------------------
const ScenePhantom: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const phantom = Math.round(interpolate(frame, [160, 235], [0, 150], { ...CLAMP, easing: EASE_OUT }));
  const cards = interpolate(frame, [280, 355], [0, 1.28], { ...CLAMP, easing: EASE_OUT });

  return (
    <SceneShell durationInFrames={dur}>
      <BgPhoto src="episodes/ep01_bnpl_2min/images/desk.jpg" durationInFrames={dur} brightness={0.34} blurPx={2} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 225, paddingRight: 40 }}>
        <Enter delay={6} y={16} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 19, color: C.crimson, letterSpacing: "0.24em" }}>
            OFF THE CREDIT RADAR
          </div>
          <div style={{ fontFamily: F.display, fontSize: 78, color: C.white, marginTop: 10, lineHeight: 1.0 }}>
            PHANTOM <span style={{ color: C.crimson }}>DEBT</span>
          </div>
        </Enter>

        {/* Big $150B+ Card */}
        <Enter delay={135} y={30} style={{ width: 780, marginTop: 46 }}>
          <div
            style={{
              background: "rgba(38,14,16,0.92)",
              border: `3px dashed ${C.crimson}`,
              borderRadius: 18,
              padding: "44px 42px",
              textAlign: "center",
              boxShadow: "0 24px 64px rgba(0,0,0,0.68)",
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 18, color: "#FF9294", letterSpacing: "0.2em" }}>
              EST. SHADOW / UNREPORTED BNPL
            </div>
            <div style={{ fontFamily: F.display, fontSize: 122, color: C.white, lineHeight: 1.04, marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
              ${phantom}B+
            </div>
            <div style={{ fontFamily: F.body, fontSize: 26, fontWeight: 700, color: "#F2C6C8", marginTop: 10 }}>
              largely invisible to lenders & bureaus
            </div>
          </div>
        </Enter>

        {/* Plus sign */}
        <Enter delay={250} y={10} style={{ marginTop: 26, marginBottom: 26 }}>
          <div style={{ fontFamily: F.display, fontSize: 54, color: C.amber }}>+ STACKED ON TOP OF</div>
        </Enter>

        {/* $1.28T Credit Cards Card */}
        <Enter delay={270} y={28} style={{ width: 780 }}>
          <div
            style={{
              background: "rgba(18,22,32,0.94)",
              border: `2px solid ${C.amber}`,
              borderRadius: 18,
              padding: "38px 42px",
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 18, color: C.amber, letterSpacing: "0.2em" }}>
              U.S. CREDIT CARD DEBT (Q3 2026)
            </div>
            <div style={{ fontFamily: F.display, fontSize: 108, color: C.amber, lineHeight: 1.04, marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
              ${cards.toFixed(2)}T
            </div>
          </div>
        </Enter>

        <div style={{ marginTop: 28 }}>
          <SourceBadge text="Source: Federal Reserve G.19 & MPA Mag (2026)" />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 5: BUSINESS MODEL — How "0%" Prints Money (1714 -> 2012)
// ---------------------------------------------------------------------------
const SceneModel: React.FC<{ dur: number }> = ({ dur }) => {
  return (
    <SceneShell durationInFrames={dur}>
      <TexturedBg accent={C.amber} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 230, paddingRight: 40 }}>
        <Enter delay={4} y={18} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 20, color: C.amber, letterSpacing: "0.22em" }}>
            FOLLOW THE MONEY
          </div>
          <div style={{ fontFamily: F.display, fontSize: 64, color: C.white, lineHeight: 1.05, marginTop: 12 }}>
            HOW “0%” <span style={{ color: C.amber }}>PRINTS CASH</span>
          </div>
        </Enter>

        <div style={{ width: 780, marginTop: 58, display: "flex", flexDirection: "column", gap: 36 }}>
          <Enter delay={20} y={30}>
            <div
              style={{
                background: C.paper,
                color: C.ink,
                borderRadius: 16,
                padding: "40px 42px",
                borderLeft: `14px solid ${C.amber}`,
                transform: "rotate(-1deg)",
                boxShadow: "0 20px 56px rgba(0,0,0,0.58)",
              }}
            >
              <div style={{ fontFamily: F.mono, fontSize: 20, fontWeight: 700, color: C.crimson }}>
                REVENUE STREAM 01
              </div>
              <div style={{ fontFamily: F.display, fontSize: 48, marginTop: 10 }}>MERCHANT FEES</div>
              <div style={{ fontFamily: F.body, fontSize: 26, fontWeight: 700, color: "#3A3630", marginTop: 12 }}>
                Retailers pay a cut on every checkout just to boost bigger baskets.
              </div>
            </div>
          </Enter>

          <Enter delay={110} y={30}>
            <div
              style={{
                background: "rgba(38,14,16,0.94)",
                color: C.white,
                borderRadius: 16,
                padding: "40px 42px",
                borderLeft: `14px solid ${C.crimson}`,
                transform: "rotate(1deg)",
                boxShadow: "0 20px 56px rgba(0,0,0,0.58)",
              }}
            >
              <div style={{ fontFamily: F.mono, fontSize: 20, fontWeight: 700, color: "#FF9294" }}>
                REVENUE STREAM 02
              </div>
              <div style={{ fontFamily: F.display, fontSize: 48, marginTop: 10 }}>
                INTEREST UP TO <span style={{ color: C.crimson }}>36%</span>
              </div>
              <div style={{ fontFamily: F.body, fontSize: 26, fontWeight: 700, color: "#E6D2D4", marginTop: 12 }}>
                Longer monthly plans turn “interest-free” into high-APR loans.
              </div>
            </div>
          </Enter>
        </div>

        <Enter delay={135} y={24} style={{ marginTop: 38 }}>
          <StudioCharacter mood="thinking" prop="phone" scale={0.82} shirtColor="#252C38" />
        </Enter>
      </AbsoluteFill>
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 6: Q3 2026 FILINGS — Klarna vs Affirm vs Credit Card (2012 -> 2602)
// ---------------------------------------------------------------------------
const SceneFilings: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const kBar = interpolate(frame, [95, 160], [0, 27], { ...CLAMP, easing: EASE_OUT });
  const aBar = interpolate(frame, [245, 315], [0, 52], { ...CLAMP, easing: EASE_OUT });
  const aprAffirm = interpolate(frame, [340, 415], [0, 36], { ...CLAMP, easing: EASE_OUT });
  const aprCard = interpolate(frame, [425, 495], [0, 21.19], { ...CLAMP, easing: EASE_OUT });

  return (
    <SceneShell durationInFrames={dur}>
      <BgPhoto src="episodes/ep01_bnpl_2min/images/skyline.jpg" durationInFrames={dur} brightness={0.34} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 205, paddingRight: 40 }}>
        <Enter delay={4} y={16} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 19, color: C.amber, letterSpacing: "0.2em" }}>
            Q3 2026 PUBLIC FILINGS
          </div>
          <div style={{ fontFamily: F.display, fontSize: 54, color: C.white, marginTop: 8 }}>
            KLARNA <span style={{ color: C.muted }}>VS</span> AFFIRM
          </div>
        </Enter>

        {/* Share of Revenue From Interest */}
        <Enter delay={50} y={24} style={{ width: 790, marginTop: 34 }}>
          <div style={{ background: "rgba(14,18,26,0.92)", border: `2px solid ${C.borderSoft}`, borderRadius: 16, padding: "30px 34px" }}>
            <div style={{ fontFamily: F.mono, fontSize: 17, color: C.amber, letterSpacing: "0.14em", marginBottom: 22 }}>
              % OF REVENUE FROM INTEREST
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.body, fontSize: 24, fontWeight: 800, color: C.white, marginBottom: 8 }}>
                <span>KLARNA <span style={{ color: C.muted, fontSize: 19 }}>($36.1B GMV)</span></span>
                <span style={{ color: C.amber, fontVariantNumeric: "tabular-nums" }}>{Math.round(kBar)}%</span>
              </div>
              <div style={{ height: 34, background: "rgba(255,255,255,0.08)", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ width: `${(kBar / 60) * 100}%`, height: "100%", background: C.amber, borderRadius: 8 }} />
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.body, fontSize: 24, fontWeight: 800, color: C.white, marginBottom: 8 }}>
                <span>AFFIRM <span style={{ color: C.muted, fontSize: 19 }}>($14.4B GMV)</span></span>
                <span style={{ color: C.crimson, fontVariantNumeric: "tabular-nums" }}>{Math.round(aBar)}%</span>
              </div>
              <div style={{ height: 34, background: "rgba(255,255,255,0.08)", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ width: `${(aBar / 60) * 100}%`, height: "100%", background: C.crimson, borderRadius: 8 }} />
              </div>
            </div>
          </div>
        </Enter>

        {/* APR Comparison */}
        <Enter delay={325} y={24} style={{ width: 790, marginTop: 30 }}>
          <div style={{ background: "rgba(32,12,16,0.92)", border: `2px solid ${C.crimson}`, borderRadius: 16, padding: "30px 34px" }}>
            <div style={{ fontFamily: F.mono, fontSize: 17, color: "#FF9294", letterSpacing: "0.14em", marginBottom: 22 }}>
              MAX / AVG APR COMPARISON
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.body, fontSize: 23, fontWeight: 800, color: C.white, marginBottom: 8 }}>
                <span>AFFIRM MAX APR</span>
                <span style={{ color: C.crimson, fontVariantNumeric: "tabular-nums" }}>Up to {Math.round(aprAffirm)}%</span>
              </div>
              <div style={{ height: 30, background: "rgba(255,255,255,0.08)", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ width: `${(aprAffirm / 40) * 100}%`, height: "100%", background: C.crimson, borderRadius: 8 }} />
              </div>
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.body, fontSize: 23, fontWeight: 800, color: C.white, marginBottom: 8 }}>
                <span>AVG U.S. CREDIT CARD</span>
                <span style={{ color: C.teal, fontVariantNumeric: "tabular-nums" }}>{aprCard.toFixed(2)}%</span>
              </div>
              <div style={{ height: 30, background: "rgba(255,255,255,0.08)", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ width: `${(aprCard / 40) * 100}%`, height: "100%", background: C.teal, borderRadius: 8 }} />
              </div>
            </div>
          </div>
        </Enter>

        <div style={{ marginTop: 24 }}>
          <SourceBadge text="Source: Q3 2026 Filings & Fed G.19 (Aug 2026)" />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 7: US / CANADA / UK — Transatlantic Map & July 15, 2026 FCA Rules
// ---------------------------------------------------------------------------
const SceneGlobal: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const routeProg = interpolate(frame, [40, 130], [0, 1], { ...CLAMP, easing: EASE_CAM });
  const r1 = evolvePath(routeProg, "M 205 252 Q 255 170 302 194");
  const r2 = evolvePath(routeProg, "M 302 194 Q 495 100 670 222");
  const stampSp = spring({ frame: Math.max(0, frame - 230), fps, config: { damping: 13, stiffness: 250 } });

  return (
    <SceneShell durationInFrames={dur}>
      <BgPhoto src="episodes/ep01_bnpl_2min/images/skyline.jpg" durationInFrames={dur} brightness={0.28} blurPx={2} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 215, paddingRight: 40 }}>
        <Enter delay={4} y={16} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 19, color: C.teal, letterSpacing: "0.22em" }}>
            GLOBAL CHECKOUT WAVE
          </div>
          <div style={{ fontFamily: F.display, fontSize: 56, color: C.white, marginTop: 10 }}>
            US • CANADA • UK
          </div>
        </Enter>

        {/* Clean SVG Transatlantic Corridor Map */}
        <Enter delay={18} y={24} style={{ width: 800, marginTop: 38 }}>
          <div
            style={{
              background: "rgba(12,18,28,0.92)",
              border: `2px solid ${C.borderSoft}`,
              borderRadius: 18,
              padding: "24px",
              position: "relative",
            }}
          >
            <svg viewBox="0 0 800 360" width={752} height={338}>
              <path d="M0 90 H800 M0 180 H800 M0 270 H800 M200 0 V360 M400 0 V360 M600 0 V360" stroke="rgba(46,196,182,0.12)" strokeWidth="2" strokeDasharray="6 10" />
              {/* Smooth stylized US/Canada eastern coastline & Great Lakes silhouette */}
              <path d="M 35 125 Q 90 60 220 75 Q 290 85 335 125 Q 355 160 325 190 Q 305 210 275 225 Q 250 245 225 275 Q 200 310 175 318 Q 145 310 130 285 Q 85 270 40 265 Z" fill="#1C293C" stroke="#537299" strokeWidth="3" strokeLinejoin="round" />
              {/* Smooth stylized Great Britain & Ireland silhouette */}
              <path d="M 638 118 Q 662 110 676 135 Q 690 170 698 205 Q 702 238 666 250 Q 635 256 626 232 Q 618 205 632 178 Q 628 145 638 118 Z" fill="#2A1C24" stroke={C.crimson} strokeWidth="3" strokeLinejoin="round" />
              <path d="M 594 176 Q 608 168 614 190 Q 612 214 596 218 Q 584 210 594 176 Z" fill="#2A1C24" stroke={C.crimson} strokeWidth="2.5" strokeLinejoin="round" />
              {/* Subtle pulsing wave on London */}
              <circle cx="670" cy="222" r={16 + (frame % 36) * 0.9} fill="none" stroke={C.crimson} strokeWidth="2" opacity={Math.max(0, 0.7 - (frame % 36) / 50)} />
              {/* Animated arcs */}
              <path d="M 205 252 Q 255 170 302 194" fill="none" stroke={C.amber} strokeWidth="5" strokeLinecap="round" strokeDasharray={r1.strokeDasharray} strokeDashoffset={r1.strokeDashoffset} />
              <path d="M 302 194 Q 495 100 670 222" fill="none" stroke={C.teal} strokeWidth="5" strokeLinecap="round" strokeDasharray={r2.strokeDasharray} strokeDashoffset={r2.strokeDashoffset} />
              {/* City nodes */}
              <circle cx="205" cy="252" r="10" fill={C.amber} stroke="#0B0D12" strokeWidth="3" />
              <text x="192" y="290" textAnchor="middle" fill={C.white} fontFamily="sans-serif" fontWeight="800" fontSize="19">NEW YORK</text>
              <circle cx="302" cy="194" r="10" fill={C.teal} stroke="#0B0D12" strokeWidth="3" />
              <text x="315" y="168" textAnchor="middle" fill={C.white} fontFamily="sans-serif" fontWeight="800" fontSize="18">TORONTO</text>
              <circle cx="670" cy="222" r="12" fill={C.crimson} stroke="#0B0D12" strokeWidth="3" />
              <text x="670" y="280" textAnchor="middle" fill={C.white} fontFamily="sans-serif" fontWeight="800" fontSize="20">LONDON</text>
            </svg>
          </div>
        </Enter>

        {/* UK FCA July 15, 2026 Dossier Card */}
        <Enter delay={165} y={28} style={{ width: 800, marginTop: 36 }}>
          <div
            style={{
              background: C.paper,
              color: C.ink,
              borderRadius: 16,
              padding: "32px 38px",
              position: "relative",
              boxShadow: "0 20px 56px rgba(0,0,0,0.65)",
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 18, fontWeight: 700, color: C.crimson, letterSpacing: "0.14em" }}>
              UNITED KINGDOM • FCA REGIME
            </div>
            <div style={{ fontFamily: F.display, fontSize: 50, marginTop: 8 }}>JULY 15, 2026</div>
            <div style={{ fontFamily: F.body, fontSize: 25, fontWeight: 700, color: "#2D2A26", marginTop: 10 }}>
              Mandatory affordability checks & full Consumer Duty rules enacted.
            </div>
            {frame >= 228 && (
              <div
                style={{
                  marginTop: 18,
                  display: "inline-block",
                  border: `5px solid ${C.crimson}`,
                  color: C.crimson,
                  padding: "6px 20px",
                  borderRadius: 6,
                  fontFamily: F.display,
                  fontSize: 26,
                  transform: `rotate(-3deg) scale(${interpolate(stampSp, [0, 1], [1.6, 1])})`,
                }}
              >
                NOW REGULATED
              </div>
            )}
          </div>
        </Enter>

        <div style={{ marginTop: 22 }}>
          <SourceBadge text="Source: UK FCA & GOV.UK (July 15, 2026)" />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 8: 3-STEP ESCAPE PLAN (3036 -> 3440)
// ---------------------------------------------------------------------------
const SceneSolution: React.FC<{ dur: number }> = ({ dur }) => {
  const rules = [
    { n: "01", head: "NO GROCERIES", sub: "Never finance food that vanishes in a week", col: C.crimson, delay: 95 },
    { n: "02", head: "ONE CALENDAR", sub: "Track every active due date in one place", col: C.amber, delay: 195 },
    { n: "03", head: "CHECK THE APR", sub: "Read the real rate before clicking Pay in 4", col: C.teal, delay: 290 },
  ];
  return (
    <SceneShell durationInFrames={dur}>
      <TexturedBg accent={C.teal} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 205, paddingRight: 40 }}>
        <Enter delay={4} y={16} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 19, color: C.teal, letterSpacing: "0.22em" }}>
            HOW TO ESCAPE
          </div>
          <div style={{ fontFamily: F.display, fontSize: 60, color: C.white, marginTop: 8 }}>
            3 SIMPLE <span style={{ color: C.amber }}>RULES</span>
          </div>
        </Enter>

        <div style={{ width: 790, marginTop: 34, display: "flex", flexDirection: "column", gap: 22 }}>
          {rules.map((r) => (
            <Enter key={r.n} delay={r.delay} y={24}>
              <div
                style={{
                  background: "rgba(16,20,28,0.92)",
                  borderLeft: `10px solid ${r.col}`,
                  borderRadius: 14,
                  padding: "26px 30px",
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                }}
              >
                <span style={{ fontFamily: F.display, fontSize: 48, color: r.col }}>{r.n}</span>
                <div>
                  <div style={{ fontFamily: F.display, fontSize: 34, color: C.white }}>{r.head}</div>
                  <div style={{ fontFamily: F.body, fontSize: 22, color: C.muted, marginTop: 4 }}>{r.sub}</div>
                </div>
              </div>
            </Enter>
          ))}
        </div>

        <div style={{ marginTop: 32 }}>
          <StudioCharacter mood="relieved" scale={0.9} shirtColor="#1F3A3D" />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 9: CIRCULAR PEAK-END CONCLUSION (3440 -> 3748)
// ---------------------------------------------------------------------------
const SceneOutro: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const ruleW = interpolate(frame, [20, 75], [0, 560], { ...CLAMP, easing: EASE_OUT });

  return (
    <SceneShell durationInFrames={dur} last>
      <BgPhoto src="episodes/ep01_bnpl_2min/images/desk.jpg" durationInFrames={dur} brightness={0.38} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 320, paddingRight: 40 }}>
        <Enter delay={8} y={24} style={{ textAlign: "center", maxWidth: 800 }}>
          <div style={{ fontFamily: F.mono, fontSize: 20, color: C.amber, letterSpacing: "0.24em", marginBottom: 20 }}>
            REMEMBER
          </div>
          <div style={{ fontFamily: F.display, fontSize: 72, color: C.white, lineHeight: 1.08 }}>
            THAT <span style={{ color: C.crimson }}>$25</span> BUTTON
          </div>
          <div style={{ fontFamily: F.body, fontSize: 38, fontWeight: 700, color: C.paper, marginTop: 18, lineHeight: 1.3 }}>
            doesn&apos;t shrink the price tag.
            <br />
            It moves the pain to <span style={{ color: C.amber }}>next month.</span>
          </div>
        </Enter>

        <div
          style={{
            width: ruleW,
            height: 4,
            marginTop: 42,
            marginBottom: 38,
            borderRadius: 2,
            background: `linear-gradient(90deg, transparent, ${C.crimson}, ${C.amber}, transparent)`,
          }}
        />

        <Enter delay={110} y={20}>
          <div
            style={{
              background: "rgba(12,16,24,0.92)",
              border: `2px solid ${C.amber}`,
              borderRadius: 14,
              padding: "20px 36px",
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 16, color: C.amber, letterSpacing: "0.18em" }}>
              FULL 10-MIN DOCUMENTARY
            </div>
            <div style={{ fontFamily: F.display, fontSize: 30, color: C.white, marginTop: 6 }}>
              COMING NEXT ON THE CHANNEL
            </div>
          </div>
        </Enter>

        <div style={{ marginTop: 28, fontFamily: F.mono, fontSize: 14, color: "rgba(249,246,240,0.52)" }}>
          Educational analysis only • Not financial advice
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// MAIN COMPOSITION
// ---------------------------------------------------------------------------
export const Ep01Bnpl2Min: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cur = CUTS.find((c) => frame >= c.from && frame < c.to) || CUTS[0];

  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      {/* Mastered Audio: -14.29 LUFS / -1.23 dBTP with sidechain ducking */}
      <Audio src={staticFile("episodes/ep01_bnpl_2min/audio/master_mix.mp3")} volume={1} />

      {/* Subtle Peak-Aligned CC0 SFX mapped to visual beats */}
      <Sfx role="whoosh" at={6} volume={0.35} />
      <Sfx role="drop" at={52} volume={0.32} />
      <Sfx role="impact-soft" at={204} volume={0.44} />

      <Sfx role="whoosh" at={CUTS[1].from + 4} volume={0.32} />
      <Sfx role="pop" at={CUTS[1].from + 195} volume={0.28} />
      <Sfx role="impact-soft" at={CUTS[1].from + 345} volume={0.38} />

      <Sfx role="whoosh" at={CUTS[2].from + 4} volume={0.32} />
      <Sfx role="impact" at={CUTS[2].from + 230} volume={0.42} />
      <Sfx role="drop" at={CUTS[2].from + 270} volume={0.32} />

      <Sfx role="whoosh" at={CUTS[3].from + 4} volume={0.32} />
      <Sfx role="impact-soft" at={CUTS[3].from + 225} volume={0.40} />
      <Sfx role="impact-soft" at={CUTS[3].from + 345} volume={0.40} />

      <Sfx role="whoosh" at={CUTS[4].from + 4} volume={0.32} />
      <Sfx role="drop" at={CUTS[4].from + 76} volume={0.32} />
      <Sfx role="drop" at={CUTS[4].from + 172} volume={0.32} />

      <Sfx role="whoosh" at={CUTS[5].from + 4} volume={0.32} />
      <Sfx role="pop" at={CUTS[5].from + 150} volume={0.28} />
      <Sfx role="impact-soft" at={CUTS[5].from + 305} volume={0.40} />

      <Sfx role="whoosh" at={CUTS[6].from + 4} volume={0.32} />
      <Sfx role="impact-soft" at={CUTS[6].from + 232} volume={0.42} />

      <Sfx role="whoosh" at={CUTS[7].from + 4} volume={0.32} />
      <Sfx role="click-soft" at={CUTS[7].from + 98} volume={0.30} />
      <Sfx role="click-soft" at={CUTS[7].from + 198} volume={0.30} />
      <Sfx role="confirm" at={CUTS[7].from + 294} volume={0.34} />

      <Sfx role="whoosh" at={CUTS[8].from + 4} volume={0.30} />
      <Sfx role="impact-soft" at={CUTS[8].from + 114} volume={0.36} />

      {/* 9 Distinct Visual Scenes */}
      <Sequence from={CUTS[0].from} durationInFrames={CUTS[0].to - CUTS[0].from}><SceneHook dur={CUTS[0].to - CUTS[0].from} /></Sequence>
      <Sequence from={CUTS[1].from} durationInFrames={CUTS[1].to - CUTS[1].from}><SceneGroceries dur={CUTS[1].to - CUTS[1].from} /></Sequence>
      <Sequence from={CUTS[2].from} durationInFrames={CUTS[2].to - CUTS[2].from}><SceneLate dur={CUTS[2].to - CUTS[2].from} /></Sequence>
      <Sequence from={CUTS[3].from} durationInFrames={CUTS[3].to - CUTS[3].from}><ScenePhantom dur={CUTS[3].to - CUTS[3].from} /></Sequence>
      <Sequence from={CUTS[4].from} durationInFrames={CUTS[4].to - CUTS[4].from}><SceneModel dur={CUTS[4].to - CUTS[4].from} /></Sequence>
      <Sequence from={CUTS[5].from} durationInFrames={CUTS[5].to - CUTS[5].from}><SceneFilings dur={CUTS[5].to - CUTS[5].from} /></Sequence>
      <Sequence from={CUTS[6].from} durationInFrames={CUTS[6].to - CUTS[6].from}><SceneGlobal dur={CUTS[6].to - CUTS[6].from} /></Sequence>
      <Sequence from={CUTS[7].from} durationInFrames={CUTS[7].to - CUTS[7].from}><SceneSolution dur={CUTS[7].to - CUTS[7].from} /></Sequence>
      <Sequence from={CUTS[8].from} durationInFrames={CUTS[8].to - CUTS[8].from}><SceneOutro dur={CUTS[8].to - CUTS[8].from} /></Sequence>

      <TopChrome frame={frame} total={durationInFrames} tag={cur.tag} title={cur.title} />
      <ViralKineticCaptions phrases={PHRASES} bottom={385} fontSize={54} />
      <DocuGrain />
    </AbsoluteFill>
  );
};
