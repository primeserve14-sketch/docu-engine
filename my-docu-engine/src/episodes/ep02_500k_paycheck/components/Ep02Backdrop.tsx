import React from "react";
import { AbsoluteFill, Loop, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, EP02 } from "../theme";

export type BackdropTint = "slate" | "gold" | "crimson" | "neutral";

const TINT_GRADIENT: Record<BackdropTint, string> = {
  slate: "radial-gradient(ellipse at 50% 42%, rgba(28, 42, 66, 0.24) 0%, rgba(13, 19, 28, 0.66) 64%, rgba(7, 11, 18, 0.90) 100%)",
  gold: "radial-gradient(ellipse at 50% 38%, rgba(216, 178, 110, 0.22) 0%, rgba(13, 19, 28, 0.68) 62%, rgba(7, 11, 18, 0.92) 100%)",
  crimson: "radial-gradient(ellipse at 50% 40%, rgba(217, 56, 58, 0.24) 0%, rgba(13, 19, 28, 0.68) 62%, rgba(7, 11, 18, 0.92) 100%)",
  neutral: "radial-gradient(ellipse at 50% 45%, rgba(13, 19, 28, 0.18) 0%, rgba(13, 19, 28, 0.58) 64%, rgba(7, 11, 18, 0.88) 100%)",
};

/**
 * Continuous moving B-roll base layer for Episode 2 (v13).
 * - Always fills 100% edge-to-edge (16:9 or 9:16) with objectFit="cover".
 * - Applies continuous slow Ken Burns push-zoom (1.03 -> 1.08), dark vignette,
 *   DSLR bokeh blur behind overlays, and subtle 3% organic film grain.
 * - Stage 1.6 sharpness fix: automatically applies smooth blur(6px) + subtle dark vignette
 *   whenever portrait 1080x1920 `broll_06_luxury_car_night.mp4` is used on 16:9 canvases
 *   (zero upscaling softness on 65-inch TVs), while keeping it crisp in 9:16 Shorts.
 * - Mutes all source video audio so stray Pexels AAC tracks never leak.
 */
export const Ep02Backdrop: React.FC<{
  src: string;
  durationInFrames: number;
  clipLoopFrames?: number;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  brightness?: number;
  blurPx?: number;
  tint?: BackdropTint;
  grainOpacity?: number;
  playbackRate?: number;
}> = ({
  src,
  durationInFrames,
  clipLoopFrames = 210,
  zoomFrom = 1.03,
  zoomTo = 1.08,
  panXFrom = 50,
  panXTo = 50,
  brightness = 0.62,
  blurPx = 0,
  tint = "slate",
  grainOpacity = 0.032,
  playbackRate = 1,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isLandscape16x9 = width > height;
  const isSoftPortraitCar = isLandscape16x9 && src.includes("broll_06_luxury_car_night.mp4");
  const effectiveBlur = isSoftPortraitCar ? Math.max(blurPx, 6) : blurPx;

  const safeDur = Math.max(1, durationInFrames);
  const scale = interpolate(frame, [0, safeDur], [zoomFrom, zoomTo], CLAMP);
  const panX = interpolate(frame, [0, safeDur], [panXFrom, panXTo], CLAMP);
  // Subtle micro-drift so no clip ever feels mechanically frozen
  const driftY = Math.sin(frame * 0.028) * 4;
  const grainSeed = Math.floor(frame / 2) % 120;

  return (
    <AbsoluteFill style={{ backgroundColor: EP02.colors.slateBg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${scale}) translateY(${driftY}px)`,
          filter: `brightness(${brightness}) contrast(1.12) saturate(0.76) sepia(0.08) hue-rotate(-6deg)${effectiveBlur > 0 ? ` blur(${effectiveBlur}px)` : ""}`,
        }}
      >
        <Loop durationInFrames={Math.max(30, clipLoopFrames)}>
          <OffthreadVideo
            src={staticFile(src)}
            muted
            playbackRate={playbackRate}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: `${panX}% 50%`,
            }}
          />
        </Loop>
      </AbsoluteFill>

      {/* Unified dark-editorial cool-slate shadow grade across all 8 Pexels clips */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(11, 20, 34, 0.34) 0%, rgba(16, 25, 38, 0.16) 45%, rgba(8, 13, 22, 0.42) 100%)",
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />
      {/* Subtle warm champagne midtone cohesion lift */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 44%, rgba(216, 178, 110, 0.11) 0%, transparent 62%)",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Editorial color grade & vignette */}
      <AbsoluteFill
        style={{
          background: TINT_GRADIENT[tint],
          pointerEvents: "none",
        }}
      />

      {/* Extra subtle dark vignette for portrait broll_06_luxury_car_night in 16:9 */}
      {isSoftPortraitCar && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(7,11,18,0.10) 0%, rgba(7,11,18,0.42) 65%, rgba(7,11,18,0.72) 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle bottom legibility gradient for captions */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(7,11,18,0.42) 0%, transparent 18%, transparent 68%, rgba(7,11,18,0.72) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Subtle 3% organic SVG film grain */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          opacity: grainOpacity,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      >
        <filter id={`ep02-grain-${grainSeed}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves={2}
            seed={grainSeed}
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#ep02-grain-${grainSeed})`} />
      </svg>
    </AbsoluteFill>
  );
};
