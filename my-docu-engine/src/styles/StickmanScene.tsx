import React from "react";
import {
  AbsoluteFill, interpolate, spring,
  useCurrentFrame, useVideoConfig
} from "remotion";

const BUBBLE = "10 minute rule try kar!";
const BOARD_A = "BRAIN TRAP";
const BOARD_B = "Overthinking = 0 Action";

export const StickmanScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walking = f < 55;
  const xPos = interpolate(f, [0, 55], [-120, 310], { extrapolateRight: "clamp" });
  const leg = walking ? Math.sin(f * 0.42) * 34 : 0;
  const armPoint = walking ? -Math.sin(f * 0.42) * 24 : -48 + Math.sin(f * 0.14) * 8;
  const bob = walking ? Math.abs(Math.sin(f * 0.42)) * -10 : Math.sin(f * 0.08) * 3;
  const bubSp = spring({
    frame: Math.max(0, f - 58), fps,
    config: { damping: 12, stiffness: 230 },
  });

  return (
    <AbsoluteFill style={{
      background: "#111318", overflow: "hidden",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{
        position: "absolute", top: 240, right: 64, width: 510, height: 340,
        borderRadius: 18, background: "#1E293B",
        border: "8px solid #D97706", padding: 34,
        boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
      }}>
        <div style={{
          fontSize: 32, fontWeight: 800, color: "#FACC15",
          letterSpacing: ".08em",
        }}>{BOARD_A}</div>
        <div style={{
          marginTop: 28, fontSize: 46, fontWeight: 900,
          color: "#F8FAFC", lineHeight: 1.2,
        }}>{BOARD_B}</div>
      </div>
      <div style={{
        position: "absolute", top: 690, left: 110, width: 560,
        padding: "24px 32px", borderRadius: 28,
        background: "#FFFFFF", color: "#111827",
        fontSize: 38, fontWeight: 900, textAlign: "center",
        opacity: bubSp,
        transform: "scale(" + interpolate(bubSp, [0, 1], [0.7, 1]) + ")",
      }}>{BUBBLE}</div>
      <div style={{
        position: "absolute", left: 0, right: 0, bottom: 520,
        height: 6, background: "#334155",
      }} />
      <svg viewBox="0 0 1080 1920" width="1080" height="1920"
        style={{ position: "absolute", inset: 0 }}>
        <g transform={"translate(" + xPos + ", " + (1080 + bob) + ")"}
          stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round"
          strokeLinejoin="round" fill="none">
          <circle cx="0" cy="-120" r="54" fill="#111318" />
          <line x1="0" y1="-66" x2="0" y2="115" />
          <line x1="0" y1="-34" x2="-62" y2={38 - leg * 0.4} />
          <line x1="0" y1="-34" x2="96" y2={armPoint} />
          <line x1="0" y1="115" x2={-38 + leg} y2="295" />
          <line x1="0" y1="115" x2={38 - leg} y2="295" />
          <circle cx="-18" cy="-126" r="6" fill="#FACC15" stroke="none" />
          <circle cx="18" cy="-126" r="6" fill="#FACC15" stroke="none" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
