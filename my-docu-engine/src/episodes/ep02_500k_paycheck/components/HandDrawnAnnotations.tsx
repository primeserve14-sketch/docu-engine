import React from "react";
import { interpolate } from "remotion";
import { CLAMP, EP02 } from "../theme";

/**
 * Vox / Johnny Harris tactile stop-motion cadence (~10fps quantized over 30fps smooth B-roll).
 * Keeps overlays feeling physically cut & placed by hand rather than sterile 60fps vectors.
 */
export function stepFrame12(frame: number): number {
  return Math.floor(Math.max(0, frame) / 3) * 3;
}

/**
 * Deterministic tiny ±0.6deg hand-placed paper wobble keyed to quantized frame.
 */
export function wobbleDeg(steppedFrame: number, seed = 1, amp = 0.6): number {
  const idx = Math.floor(steppedFrame / 3);
  return Math.sin(idx * 2.39996 + seed * 1.71) * amp;
}

/**
 * Deterministic micro impact shake (3-4px damped) on major shock stat slams.
 */
export function dampedShake(localFrame: number, maxPx = 4): { x: number; y: number } {
  if (localFrame < 0 || localFrame > 14) return { x: 0, y: 0 };
  const decay = Math.exp(-localFrame * 0.28);
  return {
    x: Math.sin(localFrame * 3.7) * maxPx * decay,
    y: Math.cos(localFrame * 4.3) * (maxPx * 0.65) * decay,
  };
}

/**
 * Ragged hand-drawn SVG highlighter sweep (replaces sterile flat gradient highlight boxes).
 * Animates at quantized 10fps stop-motion cadence.
 */
export const RoughHighlighterSweep: React.FC<{
  children: React.ReactNode;
  localFrame: number;
  startFrame?: number;
  durationFrames?: number;
  color?: "gold" | "crimson";
}> = ({ children, localFrame, startFrame = 10, durationFrames = 22, color = "gold" }) => {
  const sf = stepFrame12(localFrame);
  const pct = interpolate(sf, [startFrame, startFrame + durationFrames], [0, 1], CLAMP);
  const strokeCol =
    color === "crimson" ? "rgba(217, 56, 58, 0.36)" : "rgba(216, 178, 110, 0.56)";
  const edgeCol =
    color === "crimson" ? "rgba(217, 56, 58, 0.52)" : "rgba(216, 178, 110, 0.72)";

  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
      <svg
        viewBox="0 0 240 44"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: -4,
          right: -4,
          top: -2,
          bottom: -2,
          width: "calc(100% + 8px)",
          height: "calc(100% + 4px)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <path
          d="M 4 24 C 48 19, 98 25, 148 21 C 186 19, 214 23, 236 20"
          fill="none"
          stroke={strokeCol}
          strokeWidth={34}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - pct}
        />
        {/* Hand-drawn rough marker bottom underline accent */}
        <path
          d="M 6 38 C 68 35, 134 40, 234 36"
          fill="none"
          stroke={edgeCol}
          strokeWidth={3.2}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - Math.max(0, (pct - 0.15) / 0.85)}
        />
      </svg>
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/**
 * Rough hand-drawn SVG marker circle drawn around shock stats (36.6%, 46%, 62%, 57%).
 */
export const RoughMarkerCircle: React.FC<{
  localFrame: number;
  startFrame?: number;
  durationFrames?: number;
  color?: string;
  width?: number;
  height?: number;
  strokeWidth?: number;
}> = ({
  localFrame,
  startFrame = 6,
  durationFrames = 18,
  color = EP02.colors.crimson,
  width = 360,
  height = 175,
  strokeWidth = 7,
}) => {
  const sf = stepFrame12(localFrame);
  const progress = interpolate(sf, [startFrame, startFrame + durationFrames], [0, 1], CLAMP);
  const wob = wobbleDeg(sf, 7, 0.55);

  return (
    <svg
      viewBox="0 0 360 180"
      width={width}
      height={height}
      style={{
        position: "absolute",
        pointerEvents: "none",
        overflow: "visible",
        transform: `rotate(${wob - 2.2}deg)`,
        filter: `drop-shadow(0 4px 14px rgba(0,0,0,0.55))`,
      }}
    >
      {/* Imperfect double-pass marker loop */}
      <path
        d="M 38 96 C 32 34, 146 14, 238 22 C 326 30, 344 96, 306 138 C 266 178, 96 174, 42 132 C 18 112, 22 68, 66 44"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - progress}
      />
      <path
        d="M 46 84 C 60 32, 168 18, 252 28 C 318 36, 336 92, 294 134 C 254 170, 114 166, 52 126"
        fill="none"
        stroke={color}
        strokeWidth={Math.max(2.5, strokeWidth * 0.45)}
        strokeLinecap="round"
        opacity={0.52}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - Math.max(0, (progress - 0.25) / 0.75)}
      />
    </svg>
  );
};

/**
 * Rough hand-drawn SVG marker underline.
 */
export const RoughMarkerUnderline: React.FC<{
  localFrame: number;
  startFrame?: number;
  width?: number;
  color?: string;
}> = ({ localFrame, startFrame = 4, width = 260, color = EP02.colors.gold }) => {
  const sf = stepFrame12(localFrame);
  const progress = interpolate(sf, [startFrame, startFrame + 14], [0, 1], CLAMP);

  return (
    <svg viewBox="0 0 260 18" width={width} height={18} style={{ overflow: "visible", pointerEvents: "none" }}>
      <path
        d="M 4 11 C 72 6, 158 14, 254 8"
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - progress}
      />
    </svg>
  );
};

/**
 * Tactile stepped 10fps curved hand-drawn sticker arrow.
 */
export const RoughCalloutArrow: React.FC<{
  localFrame: number;
  color?: string;
  size?: number;
  flipX?: boolean;
}> = ({ localFrame, color = EP02.colors.goldBright, size = 90, flipX = false }) => {
  const sf = stepFrame12(localFrame);
  const progress = interpolate(sf, [0, 12], [0, 1], CLAMP);
  const wob = wobbleDeg(sf, 3, 0.5);

  return (
    <svg
      viewBox="0 0 100 70"
      width={size}
      height={size * 0.7}
      style={{
        overflow: "visible",
        pointerEvents: "none",
        transform: `${flipX ? "scaleX(-1) " : ""}rotate(${wob}deg)`,
        filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))",
      }}
    >
      <path
        d="M 8 10 C 30 12, 62 24, 84 52"
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - progress}
      />
      {progress > 0.75 && (
        <path
          d="M 66 50 L 86 54 L 83 34"
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};
