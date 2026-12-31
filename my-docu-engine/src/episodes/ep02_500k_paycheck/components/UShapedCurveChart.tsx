import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, EP02, rollCounter } from "../theme";

const POINTS = [
  { label: "<$50K", value: 60.8, note: "Survival Squeeze", color: EP02.colors.crimson },
  { label: "$50–100K", value: 34.0, note: "Easing Up", color: EP02.colors.steel },
  { label: "$100–200K", value: 22.2, note: "Sweet Spot", color: EP02.colors.teal },
  { label: "$300–500K", value: 34.2, note: "Creep Starts", color: EP02.colors.gold },
  { label: "$500K+", value: 36.6, note: "The Spike Back Up", color: EP02.colors.crimson },
];

/**
 * Animated U-Shaped Income Curve Chart (Goldman Sachs Oct 2026 Retirement Survey, n=5,106).
 * Shows paycheck-to-paycheck % plunging from 60.8% -> 22.2%, then climbing back to 34.2% & 36.6%.
 * Supports both 16:9 widescreen and 9:16 compact vertical modes.
 */
export const UShapedCurveChart: React.FC<{
  revealStep: number; // 1..5 active bracket index
  stepTriggerFrame?: number;
  variant?: "16:9" | "9:16";
}> = ({ revealStep, stepTriggerFrame = 0, variant = "16:9" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const w = variant === "9:16" ? 800 : 1240;
  const h = variant === "9:16" ? 490 : 470;
  const padL = 78;
  const padR = 64;
  const padT = 68;
  const padB = 96;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxVal = 72;

  const coords = POINTS.map((pt, idx) => ({
    ...pt,
    x: padL + (idx / (POINTS.length - 1)) * plotW,
    y: padT + plotH - (pt.value / maxVal) * plotH,
  }));

  const pathD = coords.reduce((acc, c, idx) => {
    if (idx === 0) return `M ${c.x} ${c.y}`;
    const prev = coords[idx - 1];
    const cx = (prev.x + c.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${c.y}, ${c.x} ${c.y}`;
  }, "");

  const targetProgress = Math.max(0.18, Math.min(1, revealStep / POINTS.length));
  const drawProg = interpolate(frame, [0, 32], [0, targetProgress], {
    ...CLAMP,
    easing: EP02.ease.out,
  });
  const totalLen = 1800;

  return (
    <div
      style={{
        width: w + 64,
        padding: variant === "9:16" ? "26px 28px 22px" : "30px 36px 24px",
        borderRadius: 20,
        backgroundColor: "rgba(13, 19, 28, 0.90)",
        border: `1.5px solid ${EP02.colors.slateBorder}`,
        boxShadow: "0 28px 80px rgba(0,0,0,0.65)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 12,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: EP02.fonts.mono,
              fontSize: variant === "9:16" ? 16 : 18,
              letterSpacing: "0.24em",
              color: EP02.colors.gold,
            }}
          >
            THE U-SHAPED MONEY MYSTERY
          </div>
          <div
            style={{
              fontFamily: EP02.fonts.serif,
              fontSize: variant === "9:16" ? 32 : 40,
              color: EP02.colors.white,
              marginTop: 4,
            }}
          >
            % Living Paycheck to Paycheck
          </div>
        </div>
        {variant === "16:9" && (
          <div
            style={{
              fontFamily: EP02.fonts.mono,
              fontSize: 16,
              color: EP02.colors.steel,
            }}
          >
            Goldman Sachs AM • Oct 2026 (n=5,106)
          </div>
        )}
      </div>

      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="ep02CurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={EP02.colors.crimson} />
            <stop offset="50%" stopColor={EP02.colors.teal} />
            <stop offset="100%" stopColor={EP02.colors.crimson} />
          </linearGradient>
          <filter id="ep02Glow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle horizontal reference gridlines */}
        {[20, 40, 60].map((v) => {
          const gy = padT + plotH - (v / maxVal) * plotH;
          return (
            <g key={v}>
              <line
                x1={padL}
                x2={w - padR}
                y1={gy}
                y2={gy}
                stroke="rgba(246,247,250,0.10)"
                strokeDasharray="6 8"
              />
              <text
                x={padL - 16}
                y={gy + 6}
                textAnchor="end"
                fill={EP02.colors.steel}
                fontSize={16}
                fontFamily={EP02.fonts.mono}
              >
                {v}%
              </text>
            </g>
          );
        })}

        {/* Animated curve path */}
        <path
          d={pathD}
          fill="none"
          stroke="url(#ep02CurveGrad)"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - drawProg)}
          filter="url(#ep02Glow)"
        />

        {/* Points + Spotlight Dimming + Mystery ? placeholders for unrevealed brackets */}
        {coords.map((c, idx) => {
          const revealed = idx < revealStep;
          const isActive = idx === revealStep - 1;
          const dotSp = revealed
            ? spring({
                frame: Math.max(0, frame - (isActive ? stepTriggerFrame : 0)),
                fps,
                config: EP02.spring.pop,
              })
            : 0;
          const opacity = !revealed ? 0.38 : isActive ? 1 : 0.68;

          return (
            <g key={c.label} opacity={opacity}>
              {/* Vertical guide */}
              <line
                x1={c.x}
                x2={c.x}
                y1={padT + plotH}
                y2={revealed ? c.y : padT + plotH - 60}
                stroke={revealed ? c.color : "rgba(148,163,184,0.28)"}
                strokeWidth={2}
                strokeDasharray="4 6"
              />

              {revealed ? (
                <>
                  {isActive && (
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={24 + Math.sin(frame * 0.16) * 4}
                      fill={c.color}
                      opacity={0.22}
                    />
                  )}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isActive ? 12 : 9}
                    fill={c.color}
                    stroke={EP02.colors.white}
                    strokeWidth={3}
                  />
                  <text
                    x={c.x}
                    y={c.y - 26}
                    textAnchor="middle"
                    fill={isActive ? EP02.colors.white : EP02.colors.goldBright}
                    fontSize={isActive ? (variant === "9:16" ? 30 : 34) : 25}
                    fontFamily={EP02.fonts.impact}
                    fontWeight={900}
                    transform={`translate(${c.x} ${c.y - 26}) scale(${interpolate(
                      dotSp,
                      [0, 1],
                      [0.85, 1],
                      CLAMP
                    )}) translate(${-c.x} ${-(c.y - 26)})`}
                  >
                    {isActive
                      ? `${rollCounter(frame, stepTriggerFrame, c.value, 16, 1)}%`
                      : `${c.value.toFixed(1)}%`}
                  </text>
                </>
              ) : (
                <g transform={`translate(${c.x}, ${padT + plotH - 84})`}>
                  <circle
                    r={20}
                    fill={EP02.colors.slateCard}
                    stroke={EP02.colors.slateBorder}
                    strokeWidth={2}
                  />
                  <text
                    y={7}
                    textAnchor="middle"
                    fill={EP02.colors.gold}
                    fontSize={22}
                    fontFamily={EP02.fonts.impact}
                  >
                    ?
                  </text>
                </g>
              )}

              {/* Bracket label */}
              <text
                x={c.x}
                y={padT + plotH + 38}
                textAnchor="middle"
                fill={isActive ? EP02.colors.white : EP02.colors.steel}
                fontSize={variant === "9:16" ? 19 : 21}
                fontFamily={EP02.fonts.body}
                fontWeight={700}
              >
                {c.label}
              </text>
              <text
                x={c.x}
                y={padT + plotH + 64}
                textAnchor="middle"
                fill={revealed ? c.color : EP02.colors.steel}
                fontSize={variant === "9:16" ? 13 : 15}
                fontFamily={EP02.fonts.mono}
              >
                {revealed ? c.note : "LOCKED"}
              </text>
            </g>
          );
        })}
      </svg>

      <div
        style={{
          marginTop: 6,
          fontFamily: EP02.fonts.mono,
          fontSize: 13,
          color: EP02.colors.steel,
          opacity: 0.85,
          textAlign: variant === "9:16" ? "center" : "right",
        }}
      >
        Source: Goldman Sachs AM Retirement Survey & Insights Report (Oct 2026) • Self-reported
      </div>
    </div>
  );
};
