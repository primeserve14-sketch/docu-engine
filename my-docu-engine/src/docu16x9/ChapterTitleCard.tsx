import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, DOCU_THEME as T } from "./theme";

/**
 * Full-screen dark editorial Netflix-style Chapter Title Card for 1.8s–2.0s VO pauses.
 * Features: subtly animated warm-dark canvas, drifting warm light-leak sweep in/out,
 * small gold tracking label (PART 01..04), animated gold horizontal accent rule wiping open,
 * and crisp bold serif/display chapter title. Zero bottom captions during this range!
 */
export const ChapterTitleCard: React.FC<{
  partLabel: string; // e.g., "PART 01"
  title: string;     // e.g., "THE $25 GROCERY TRAP"
  durationInFrames: number;
}> = ({ partLabel, title, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOp = interpolate(frame, [0, 7], [0, 1], { ...CLAMP, easing: T.ease.out });
  const exitOp = interpolate(frame, [Math.max(0, durationInFrames - 8), durationInFrames], [1, 0], {
    ...CLAMP,
    easing: T.ease.in,
  });
  const op = enterOp * exitOp;

  const lineW = interpolate(frame, [3, 18], [0, 1], { ...CLAMP, easing: T.ease.inOut });
  const titleSp = spring({ frame: Math.max(0, frame - 6), fps, config: T.spring.snappy });
  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.07], CLAMP);

  // Subtle warm light-leak sweeping left -> right on entry and exit
  const leakX = interpolate(frame, [0, durationInFrames], [-38, 128], CLAMP);
  const leakOp =
    interpolate(frame, [0, 10, Math.max(11, durationInFrames - 12), durationInFrames], [0.42, 0.14, 0.14, 0.36], CLAMP);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 48%, #211910 0%, #0E0B08 62%, #070504 100%)`,
        zIndex: 85,
        opacity: op,
        overflow: "hidden",
      }}
    >
      {/* Subtle drifting editorial texture grid + vignette */}
      <AbsoluteFill
        style={{
          transform: `scale(${bgScale})`,
          backgroundImage:
            "radial-gradient(rgba(245,176,65,0.06) 1px, transparent 1px), linear-gradient(180deg, rgba(255,255,255,0.025) 0%, transparent 45%, rgba(0,0,0,0.42) 100%)",
          backgroundSize: "48px 48px, 100% 100%",
        }}
      />

      {/* Warm cinema light-leak sweep */}
      <div
        style={{
          position: "absolute",
          top: "-20%",
          left: `${leakX}%`,
          width: "34%",
          height: "140%",
          background:
            "linear-gradient(90deg, transparent 0%, rgba(245,176,65,0.22) 48%, rgba(230,120,40,0.16) 62%, transparent 100%)",
          filter: "blur(55px)",
          transform: "rotate(-14deg)",
          opacity: leakOp,
          pointerEvents: "none",
        }}
      />

      {/* Center Editorial Lockup */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: `0 ${T.safe.x + 60}px`,
        }}
      >
        <div
          style={{
            fontFamily: T.fonts.mono,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: "0.34em",
            color: T.colors.amber,
            opacity: interpolate(frame, [2, 10], [0, 1], CLAMP),
            transform: `translateY(${interpolate(frame, [0, 12], [10, 0], CLAMP)}px)`,
          }}
        >
          {partLabel}
        </div>

        {/* Animated gold horizontal accent rule wiping open */}
        <div
          style={{
            width: `${lineW * 420}px`,
            height: 3,
            marginTop: 22,
            marginBottom: 28,
            borderRadius: 99,
            background: `linear-gradient(90deg, transparent 0%, ${T.colors.amber} 25%, ${T.colors.amber} 75%, transparent 100%)`,
            boxShadow: "0 0 18px rgba(245,176,65,0.55)",
          }}
        />

        <div
          style={{
            fontFamily: T.fonts.serif,
            fontSize: title.length > 26 ? 76 : 86,
            fontWeight: 700,
            letterSpacing: "0.02em",
            lineHeight: 1.08,
            textAlign: "center",
            color: T.colors.paper,
            maxWidth: 1460,
            textShadow: "0 12px 44px rgba(0,0,0,0.85)",
            opacity: interpolate(titleSp, [0, 0.35], [0, 1], CLAMP),
            transform: `translateY(${interpolate(titleSp, [0, 1], [24, 0], CLAMP)}px) scale(${interpolate(
              titleSp,
              [0, 1],
              [0.96, 1],
              CLAMP
            )})`,
          }}
        >
          {title}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
