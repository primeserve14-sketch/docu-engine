import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

const STARS = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 179 + 41) % 1080,
  y: (i * 131 + 29) % 720,
  r: 2 + (i % 4),
}));
const TREES = [80, 155, 225, 295, 365];

export const Story2D: React.FC = () => {
  const f = useCurrentFrame();
  const s2Op = interpolate(f, [108, 134], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const s1Op = 1 - s2Op;
  const breath = Math.sin(f * 0.08) * 3;
  const camPan = interpolate(f, [0, 240], [0, -32]);

  return (
    <AbsoluteFill style={{
      background: "linear-gradient(180deg, #161F35 0%, #2C334E 55%, #564B62 100%)",
      overflow: "hidden", fontFamily: "Georgia, serif",
    }}>
      {STARS.map((s, i) => (
        <div key={i} style={{
          position: "absolute", left: s.x, top: s.y,
          width: s.r * 2, height: s.r * 2, borderRadius: "50%",
          background: "#FFFFFF",
          opacity: 0.25 + 0.45 * Math.abs(Math.sin(f * 0.04 + i)),
        }} />
      ))}
      <div style={{
        position: "absolute", right: 145, top: 245,
        width: 112, height: 112, borderRadius: "50%",
        background: "#F5F0DC",
        boxShadow: "0 0 80px rgba(245,240,220,0.45)",
      }} />
      <AbsoluteFill style={{ opacity: s1Op }}>
        <div style={{
          position: "absolute", top: 410, left: 70, right: 70,
          textAlign: "center",
        }}>
          <div style={{
            fontSize: 30, fontWeight: 700, color: "#FDE68A",
            letterSpacing: ".08em",
          }}>PARENTS</div>
          <div style={{
            marginTop: 18, fontSize: 52, fontWeight: 700,
            color: "#FFFFFF", lineHeight: 1.3,
            textShadow: "0 6px 20px rgba(0,0,0,0.7)",
          }}>
            May no mother or father<br />hurt because of their child
          </div>
        </div>
        <svg viewBox="0 0 1080 960" width="1080" height="960"
          style={{ position: "absolute", bottom: 0, left: camPan }}>
          <rect x="0" y="650" width="1180" height="310" fill="#2A2632" />
          <rect x="440" y="210" width="660" height="445" fill="#7D4A31" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((r) => (
            <line key={r} x1="440" y1={260 + r * 50} x2="1100" y2={260 + r * 50}
              stroke="#5A3321" strokeWidth="3" />
          ))}
          <path d="M590 655 L590 420 A145 145 0 0 1 880 420 L880 655 Z" fill="#FDE08B" />
          <polygon points="590,655 880,655 1030,960 360,960"
            fill="rgba(253,224,139,0.22)" />
          <g transform={"translate(675, " + (470 + breath) + ")"}>
            <circle cx="0" cy="-70" r="24" fill="#F4C7A1" />
            <path d="M-24 -70 Q-20 -104 8 -96 Q30 -84 26 -42 L48 80 L2 70 Z"
              fill="#D4A359" />
            <path d="M-22 -42 L20 -42 L32 140 L-26 140 Z" fill="#9D4B74" />
            <rect x="-12" y="140" width="10" height="42" fill="#4A2538" />
            <rect x="6" y="140" width="10" height="42" fill="#4A2538" />
          </g>
          <g transform={"translate(795, " + (465 + breath * 0.6) + ")"}>
            <circle cx="0" cy="-76" r="25" fill="#E8B892" />
            <path d="M-28 -78 Q0 -116 28 -78 Q28 -68 -28 -68 Z" fill="#64748B" />
            <path d="M-18 -56 Q0 -34 18 -56 L14 -42 Q0 -32 -14 -42 Z" fill="#E2E8F0" />
            <rect x="-24" y="-44" width="48" height="106" rx="14" fill="#F1F5F9" />
            <rect x="-24" y="-44" width="14" height="82" fill="#6B4F3A" />
            <rect x="-18" y="62" width="14" height="118" fill="#E2E8F0" />
            <rect x="4" y="62" width="14" height="118" fill="#E2E8F0" />
          </g>
          {[110, 195, 280, 365].map((tx, i) => (
            <g key={i} transform={"translate(" + tx + ", 650)"}>
              <rect x="-6" y="-45" width="12" height="50" fill="#3D2C2E" />
              <ellipse cx="0" cy="-98" rx="34" ry="72" fill="#4A6444" />
            </g>
          ))}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: s2Op }}>
        <div style={{
          position: "absolute", top: 410, left: 70, right: 70,
          textAlign: "center",
        }}>
          <div style={{
            fontSize: 30, fontWeight: 700, color: "#FDE68A",
            letterSpacing: ".08em",
          }}>THE YOUNG</div>
          <div style={{
            marginTop: 18, fontSize: 52, fontWeight: 700,
            color: "#FFFFFF", lineHeight: 1.3,
            textShadow: "0 6px 20px rgba(0,0,0,0.7)",
          }}>
            So many young ones are lost,<br />just like I was
          </div>
        </div>
        <svg viewBox="0 0 1080 960" width="1080" height="960"
          style={{ position: "absolute", bottom: 0, left: camPan }}>
          <rect x="0" y="680" width="1180" height="280" fill="#231D2D" />
          <rect x="0" y="420" width="120" height="260" fill="#181622" />
          <rect x="135" y="340" width="130" height="340" fill="#1E1C2C" />
          <rect x="285" y="460" width="110" height="220" fill="#151420" />
          <rect x="420" y="250" width="150" height="430" fill="#1B1927" />
          <rect x="480" y="300" width="22" height="26" fill="#FDE68A" />
          <rect x="170" y="400" width="20" height="24" fill="#FDE68A" />
          <rect x="208" y="400" width="20" height="24" fill="#FDE68A" />
          <rect x="315" y="510" width="18" height="22" fill="#FDE68A" />
          <rect x="348" y="510" width="18" height="22" fill="#FDE68A" />
          {TREES.map((ox, i) => (
            <g key={i} transform={"translate(" + (590 + ox) + ", 680)"}>
              <rect x="-5" y="-44" width="10" height="48" fill="#2A2024" />
              <ellipse cx="0" cy="-94" rx="28" ry="66" fill="#3D5239" />
            </g>
          ))}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
