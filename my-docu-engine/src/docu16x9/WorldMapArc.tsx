import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { CLAMP, DOCU_THEME as T } from "./theme";

export type MapPinTarget = {
  id: string;
  label: string;
  x: number; // SVG 1200x560 coords
  y: number;
  triggerFrame: number;
  color?: "amber" | "teal" | "crimson";
};

/**
 * Clean dark editorial animated world-map arc sweep (zero cartoon look).
 * Shows glowing curved arcs sweeping from an origin hub (e.g., United States)
 * to each target market (Canada, UK, Australia) strictly on spoken Whisper words.
 */
export const WorldMapArc: React.FC<{
  title: string;
  subtitle?: string;
  origin: { label: string; x: number; y: number };
  targets: MapPinTarget[];
  sourceLabel?: string;
}> = ({ title, subtitle, origin, targets, sourceLabel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const colorOf = (c?: "amber" | "teal" | "crimson") =>
    c === "crimson" ? T.colors.crimson : c === "teal" ? T.colors.teal : T.colors.amber;

  const arcPath = (tx: number, ty: number) => {
    const mx = (origin.x + tx) / 2;
    const dist = Math.hypot(tx - origin.x, ty - origin.y);
    const lift = Math.min(180, Math.max(55, dist * 0.28));
    const my = Math.min(origin.y, ty) - lift;
    return `M ${origin.x} ${origin.y} Q ${mx} ${my} ${tx} ${ty}`;
  };

  // Simplified clean cartographic continent silhouettes (viewBox 0 0 1200 560)
  const continents = [
    // North America
    "M 95,120 L 220,75 L 330,85 L 355,145 L 315,205 L 285,260 L 245,285 L 210,275 L 180,225 L 130,210 L 95,165 Z",
    // Greenland
    "M 380,48 L 445,42 L 455,95 L 402,118 L 378,86 Z",
    // South America
    "M 275,305 L 348,315 L 392,368 L 365,442 L 322,508 L 298,495 L 290,418 L 260,362 Z",
    // UK & Ireland
    "M 552,135 L 570,128 L 578,155 L 560,165 L 548,152 Z",
    // Continental Europe
    "M 580,128 L 665,105 L 705,148 L 680,202 L 620,212 L 580,192 L 572,162 Z",
    // Africa
    "M 575,232 L 672,228 L 725,292 L 700,382 L 652,452 L 615,438 L 592,350 L 555,292 Z",
    // Asia
    "M 695,95 L 905,82 L 1015,130 L 995,212 L 920,255 L 845,295 L 790,285 L 732,240 L 705,190 Z",
    // Japan
    "M 992,188 L 1014,176 L 1020,210 L 1002,225 Z",
    // Australia
    "M 915,365 L 1030,355 L 1072,418 L 1032,475 L 948,470 L 905,425 Z",
    // New Zealand
    "M 1098,468 L 1116,455 L 1122,488 L 1104,496 Z",
  ];

  // Active target gets spotlight brightness
  let activeIdx = -1;
  targets.forEach((t, i) => {
    if (frame >= t.triggerFrame) activeIdx = i;
  });

  return (
    <div
      style={{
        width: 1520,
        background: "rgba(12,10,8,0.88)",
        border: `1.5px solid ${T.colors.border}`,
        borderRadius: 18,
        padding: "34px 44px 28px",
        backdropFilter: "blur(10px)",
        boxShadow: "0 30px 90px rgba(0,0,0,0.78)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16 }}>
        <div>
          <div style={{ fontFamily: T.fonts.serif, fontSize: 44, fontWeight: 700, color: T.colors.text }}>
            {title}
          </div>
          {subtitle && (
            <div style={{ fontFamily: T.fonts.body, fontSize: 21, color: T.colors.textMuted, marginTop: 4 }}>
              {subtitle}
            </div>
          )}
        </div>
        {sourceLabel && (
          <div style={{ fontFamily: T.fonts.mono, fontSize: 15, color: T.colors.amber, letterSpacing: "0.14em" }}>
            {sourceLabel}
          </div>
        )}
      </div>

      <div style={{ position: "relative", width: "100%" }}>
        <svg viewBox="0 0 1200 540" width="100%" style={{ display: "block" }}>
          <defs>
            <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(245,176,65,0.06)" strokeWidth="1" />
            </pattern>
            <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect x="0" y="0" width="1200" height="540" fill="url(#mapGrid)" rx="10" />

          {/* Continents */}
          {continents.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="rgba(232,216,188,0.13)"
              stroke="rgba(245,176,65,0.32)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          ))}

          {/* Origin pulse */}
          <circle cx={origin.x} cy={origin.y} r={9 + 6 * ((frame % 45) / 45)} fill="none" stroke={T.colors.amber} strokeOpacity={1 - (frame % 45) / 45} strokeWidth="2.5" />
          <circle cx={origin.x} cy={origin.y} r={7} fill={T.colors.amber} />
          <text x={origin.x} y={origin.y + 30} textAnchor="middle" fill={T.colors.paper} fontFamily={T.fonts.mono} fontSize="15" fontWeight="700" letterSpacing="2">
            {origin.label}
          </text>

          {/* Animated arcs sweeping to each country */}
          {targets.map((tg, i) => {
            const p = interpolate(frame, [tg.triggerFrame - 8, tg.triggerFrame + 18], [0, 1], {
              ...CLAMP,
              easing: T.ease.inOut,
            });
            const d = arcPath(tg.x, tg.y);
            const ev = evolvePath(p, d);
            const col = colorOf(tg.color);
            const isSpot = activeIdx === -1 || activeIdx === i;
            const ringR = 8 + 18 * ((Math.max(0, frame - tg.triggerFrame) % 42) / 42);
            const pinSp = spring({ frame: Math.max(0, frame - tg.triggerFrame), fps, config: T.spring.pop });

            return (
              <g key={tg.id} opacity={frame >= tg.triggerFrame - 8 ? (isSpot ? 1 : 0.58) : 0.2}>
                {/* Subtle dashed guide even before reveal */}
                <path d={d} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" strokeDasharray="5 8" />
                {p > 0.01 && (
                  <path
                    d={d}
                    fill="none"
                    stroke={col}
                    strokeWidth={isSpot ? 4 : 2.8}
                    strokeLinecap="round"
                    filter="url(#arcGlow)"
                    strokeDasharray={ev.strokeDasharray}
                    strokeDashoffset={ev.strokeDashoffset}
                  />
                )}
                {frame >= tg.triggerFrame && (
                  <>
                    <circle cx={tg.x} cy={tg.y} r={ringR} fill="none" stroke={col} strokeWidth="2" opacity={1 - ((Math.max(0, frame - tg.triggerFrame) % 42) / 42)} />
                    <circle cx={tg.x} cy={tg.y} r={7 * interpolate(pinSp, [0, 1], [0.2, 1], CLAMP)} fill={col} />
                    <g transform={`translate(${tg.x}, ${tg.y - 24})`}>
                      <rect x="-74" y="-22" width="148" height="30" rx="6" fill="rgba(12,10,8,0.92)" stroke={col} strokeWidth="1.8" />
                      <text x="0" y="-1" textAnchor="middle" fill={T.colors.text} fontFamily={T.fonts.mono} fontSize="14" fontWeight="700" letterSpacing="1.6">
                        {tg.label}
                      </text>
                    </g>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
