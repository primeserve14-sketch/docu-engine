import React from "react";
import {
  AbsoluteFill, interpolate, spring,
  useCurrentFrame, useVideoConfig
} from "remotion";

const BADGE = "THE OLD WAY";
const TITLE_A = "PRO YOUTUBE";
const TITLE_B = "VIDEOS";
const SUB = "USED TO TAKE HOURS.";
const ITEMS = [
  { n: "01", t: "Hours of Scripting", tag: "4+ hrs", strike: true },
  { n: "02", t: "Voiceover Recording", tag: "2+ hrs", strike: false },
  { n: "03", t: "Hunting Stock Footage", tag: "3+ hrs", strike: false },
  { n: "04", t: "Manual Video Editing", tag: "6+ hrs", strike: false },
];
const CAP_A = "used to take";
const CAP_B = "HOURS";
const CAP_C = "of work.";
const DUST = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 193 + 37) % 1080,
  y: (i * 271 + 59) % 1920,
  r: 2 + (i % 3),
}));

export const TechExplainer: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headSp = spring({ frame: f, fps, config: { damping: 14, stiffness: 190 } });
  const capSp = spring({
    frame: Math.max(0, f - 48), fps,
    config: { damping: 12, stiffness: 220 },
  });

  return (
    <AbsoluteFill style={{
      background: "radial-gradient(circle at 50% 24%, #2B174E 0%, #10081F 55%, #07040D 100%)",
      overflow: "hidden", fontFamily: "Arial, sans-serif",
    }}>
      <AbsoluteFill style={{
        backgroundImage:
          "linear-gradient(rgba(167,139,250,0.06) 1px, transparent 1px), " +
          "linear-gradient(90deg, rgba(167,139,250,0.06) 1px, transparent 1px)",
        backgroundSize: "76px 76px",
      }} />
      {DUST.map((d, i) => (
        <div key={i} style={{
          position: "absolute", left: d.x,
          top: (d.y - f * 0.45 + 1920) % 1920,
          width: d.r * 2, height: d.r * 2, borderRadius: "50%",
          background: "rgba(216,180,254,0.28)",
        }} />
      ))}
      <div style={{
        position: "absolute", top: 220, left: 60, right: 60,
        display: "flex", flexDirection: "column", alignItems: "center",
        opacity: headSp,
        transform: "translateY(" + interpolate(headSp, [0, 1], [-30, 0]) + "px)",
      }}>
        <div style={{
          fontSize: 22, fontWeight: 700, letterSpacing: ".14em",
          color: "#FDA4AF", background: "rgba(244,63,94,0.14)",
          border: "1px solid rgba(244,63,94,0.4)",
          padding: "8px 24px", borderRadius: 999,
        }}>{BADGE}</div>
        <div style={{
          marginTop: 42, fontSize: 80, fontWeight: 900, lineHeight: 1.05,
          color: "#FFFFFF", textAlign: "center", letterSpacing: "-.02em",
        }}>
          <div>{TITLE_A}</div>
          <div style={{ color: "#C084FC" }}>{TITLE_B}</div>
        </div>
        <div style={{
          marginTop: 22, fontSize: 32, fontWeight: 600,
          color: "#CBD5E1", letterSpacing: ".08em",
        }}>{SUB}</div>
      </div>
      <div style={{
        position: "absolute", top: 690, left: 72, right: 72,
        display: "flex", flexDirection: "column", gap: 26,
      }}>
        {ITEMS.map((it, idx) => {
          const cf = Math.max(0, f - (14 + idx * 14));
          const sp = spring({ frame: cf, fps, config: { damping: 14, stiffness: 200 } });
          const stW = it.strike
            ? interpolate(f, [62, 82], [0, 100], {
                extrapolateLeft: "clamp", extrapolateRight: "clamp",
              })
            : 0;
          return (
            <div key={it.n} style={{
              position: "relative", display: "flex", alignItems: "center",
              justifyContent: "space-between", padding: "30px 34px",
              borderRadius: 22, background: "rgba(23,14,42,0.88)",
              border: "1.5px solid rgba(168,85,247,0.28)",
              boxShadow: "0 18px 42px rgba(0,0,0,0.42)",
              opacity: sp,
              transform: "translateX(" + interpolate(sp, [0, 1], [-60, 0]) + "px)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div style={{
                  width: 58, height: 58, borderRadius: 14,
                  background: "rgba(168,85,247,0.2)", color: "#D8B4FE",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 28, fontWeight: 800,
                }}>{it.n}</div>
                <div style={{ fontSize: 36, fontWeight: 700, color: "#F8FAFC" }}>
                  {it.t}
                </div>
              </div>
              <div style={{
                fontSize: 24, fontWeight: 700, color: "#FDA4AF",
                background: "rgba(244,63,94,0.16)",
                border: "1px solid rgba(244,63,94,0.34)",
                padding: "8px 18px", borderRadius: 12,
              }}>{it.tag}</div>
              {it.strike && (
                <div style={{
                  position: "absolute", left: 30, top: "50%", height: 5,
                  width: (stW * 0.92) + "%", background: "#F87171",
                  boxShadow: "0 0 14px rgba(248,113,113,0.7)",
                }} />
              )}
            </div>
          );
        })}
      </div>
      <div style={{
        position: "absolute", bottom: 420, left: 60, right: 60,
        display: "flex", justifyContent: "center", opacity: capSp,
        transform: "translateY(" + interpolate(capSp, [0, 1], [24, 0]) + "px)",
      }}>
        <div style={{
          padding: "16px 34px", borderRadius: 20,
          background: "rgba(15,10,28,0.86)",
          border: "1.5px solid rgba(192,132,252,0.5)",
          fontSize: 38, fontWeight: 800, color: "#FFFFFF",
        }}>
          {CAP_A}{" "}
          <span style={{ color: "#C084FC" }}>{CAP_B}</span>{" "}
          {CAP_C}
        </div>
      </div>
    </AbsoluteFill>
  );
};
