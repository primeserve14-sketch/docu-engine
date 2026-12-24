import React from "react";
import {
  AbsoluteFill, Img, interpolate,
  staticFile, useCurrentFrame
} from "remotion";

const BG_IMG = "" as string;
const LINES = [
  "What a",
  "privilege it",
  "is to be",
  "humbled by",
  "life at an",
  "early age.",
];

export const QuoteReel: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 180], [1, 1.07]);

  return (
    <AbsoluteFill style={{
      background: "linear-gradient(180deg, #F0522A 0%, #DB1D4B 52%, #1E0818 100%)",
      overflow: "hidden", fontFamily: "Arial, sans-serif",
    }}>
      {BG_IMG ? (
        <Img src={staticFile(BG_IMG)} style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: "scale(" + zoom + ")",
          filter: "contrast(1.15) saturate(1.25)",
        }} />
      ) : (
        <svg viewBox="0 0 1080 1920" width="1080" height="1920"
          style={{ position: "absolute", inset: 0, transform: "scale(" + zoom + ")" }}>
          <g stroke="#2A050D" strokeWidth="6" fill="none" opacity="0.88">
            <line x1="250" y1="220" x2="120" y2="1520" />
            <line x1="330" y1="220" x2="460" y2="1520" />
            {[360, 520, 680, 840, 1020, 1200, 1380].map((y, i) => (
              <line key={i} x1={235 - i * 16} y1={y} x2={345 + i * 16} y2={y} />
            ))}
            <line x1="60" y1="430" x2="540" y2="430" />
            <line x1="20" y1="620" x2="560" y2="620" />
            <line x1="0" y1="430" x2="1080" y2="540" strokeWidth="2.5" opacity="0.6" />
            <line x1="0" y1="620" x2="1080" y2="700" strokeWidth="2.5" opacity="0.6" />
          </g>
          <path d="M0 1920 L0 1320 Q120 1200 260 1360 Q430 1190 560 1440 Q760 1380 1080 1560 L1080 1920 Z"
            fill="#0A0406" />
        </svg>
      )}
      <AbsoluteFill style={{
        background: "linear-gradient(90deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.28) 100%)",
      }} />
      <div style={{
        position: "absolute", right: 86, top: 430, width: 610,
        display: "flex", flexDirection: "column", alignItems: "center",
      }}>
        {LINES.map((ln, i) => {
          const op = interpolate(f, [i * 12, i * 12 + 22], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          const dy = interpolate(f, [i * 12, i * 12 + 22], [28, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          return (
            <div key={i} style={{
              fontSize: 80, fontWeight: 900, lineHeight: 1.15,
              color: "#E9F191", textAlign: "center",
              opacity: op, transform: "translateY(" + dy + "px)",
              textShadow: "0 10px 30px rgba(0,0,0,0.5)",
            }}>{ln}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
