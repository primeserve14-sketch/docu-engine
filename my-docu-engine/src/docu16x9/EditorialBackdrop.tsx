import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import { CLAMP, DOCU_THEME as T } from "./theme";

const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.45'/%3E%3C/svg%3E")`;

/**
 * Full-bleed 16:9 documentary backdrop (Partition1947 / Johnny Harris standard).
 * Smooth continuous Ken Burns zoom-in/zoom-out/pan + dark editorial grade + optional DSLR blur.
 * Guarantees rich photographic background (zero empty black void frames).
 */
export const EditorialBackdrop: React.FC<{
  src: string;
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  panY?: number;
  blurPx?: number;
  brightness?: number;
  saturate?: number;
  credit?: string;
  bottomScrim?: number;
  topScrim?: number;
}> = ({
  src,
  durationInFrames,
  zoomFrom = 1.0,
  zoomTo = 1.13,
  panX = 0,
  panY = 0,
  blurPx = 0,
  brightness = 0.80,
  saturate = 0.96,
  credit,
  bottomScrim = 0.54,
  topScrim = 0.28,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    ...CLAMP,
    easing: T.ease.cam,
  });
  const scale = interpolate(p, [0, 1], [zoomFrom, zoomTo]);
  const tx = interpolate(p, [0, 1], [0, panX]);
  const ty = interpolate(p, [0, 1], [0, panY]);
  const driftX = noise2D("eb_x", frame * 0.011, 0.2) * 8;
  const driftY = noise2D("eb_y", 0.4, frame * 0.011) * 5;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: T.colors.bg }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${tx + driftX}px, ${ty + driftY}px) scale(${scale})`,
          filter: `brightness(${brightness}) contrast(1.06) saturate(${saturate})${
            blurPx > 0 ? ` blur(${blurPx}px)` : ""
          }`,
        }}
      />
      {/* Editorial warm-tungsten / slate color wash */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(135deg, rgba(245,176,65,0.12) 0%, rgba(0,0,0,0) 48%, rgba(28,22,18,0.22) 100%)",
          mixBlendMode: "soft-light",
          pointerEvents: "none",
        }}
      />
      {/* Top & bottom readability scrims (borderless — no dark caption boxes!) */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(16,13,10,${topScrim}) 0%, rgba(16,13,10,0) 22%, rgba(16,13,10,0) 68%, rgba(14,11,9,${bottomScrim}) 100%)`,
          pointerEvents: "none",
        }}
      />
      {/* Subtle radial vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 48%, rgba(10,8,6,0.44) 100%)",
          pointerEvents: "none",
        }}
      />
      {credit && (
        <div
          style={{
            position: "absolute",
            right: T.safe.x,
            bottom: 18,
            fontFamily: T.fonts.body,
            fontSize: 15,
            fontWeight: 500,
            color: "rgba(248,245,239,0.58)",
            letterSpacing: "0.02em",
            textShadow: "0 2px 6px rgba(0,0,0,0.85)",
            pointerEvents: "none",
          }}
        >
          Photo: {credit}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Subtle shifting film grain overlay (lightweight 180x180 SVG tile for CPU sandbox speed) */
export const ArchivalGrain: React.FC<{ strength?: number }> = ({ strength = 0.05 }) => {
  const frame = useCurrentFrame();
  const ox = (frame * 17) % 180;
  const oy = (frame * 11) % 180;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: GRAIN_SVG,
        backgroundPosition: `${ox}px ${oy}px`,
        opacity: strength,
        mixBlendMode: "overlay",
        pointerEvents: "none",
        zIndex: 80,
      }}
    />
  );
};

/** Top editorial chapter bar + thin amber-to-crimson progress indicator */
export const DocuHeaderBar: React.FC<{
  globalFrame: number;
  totalFrames: number;
  chapterLabel: string;
  chapterTitle: string;
  badgeText?: string;
}> = ({ globalFrame, totalFrames, chapterLabel, chapterTitle, badgeText }) => {
  const pct = Math.min(100, Math.max(0, (globalFrame / Math.max(1, totalFrames - 1)) * 100));
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background: "rgba(248,245,239,0.12)",
          zIndex: 60,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${T.colors.crimson}, ${T.colors.amber})`,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 28,
          left: T.safe.x,
          right: T.safe.x,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 55,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: "rgba(11,9,7,0.68)",
            border: `1px solid ${T.colors.border}`,
            padding: "8px 18px",
            borderRadius: 6,
            backdropFilter: "blur(6px)",
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: T.colors.crimson,
              display: "inline-block",
            }}
          />
          <span
            style={{
              fontFamily: T.fonts.mono,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: T.colors.amber,
            }}
          >
            {chapterLabel}
          </span>
          <span style={{ color: "rgba(248,245,239,0.3)", fontSize: 15 }}>|</span>
          <span
            style={{
              fontFamily: T.fonts.body,
              fontSize: 17,
              fontWeight: 700,
              color: T.colors.text,
            }}
          >
            {chapterTitle}
          </span>
        </div>
        {badgeText && (
          <div
            style={{
              fontFamily: T.fonts.mono,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: T.colors.textMuted,
              background: "rgba(11,9,7,0.64)",
              border: `1px solid ${T.colors.borderSoft}`,
              padding: "8px 14px",
              borderRadius: 6,
            }}
          >
            {badgeText}
          </div>
        )}
      </div>
    </>
  );
};
