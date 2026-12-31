import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, EP02 } from "../theme";

/**
 * Sleek 1.2-second (36 frames @ 30fps) editorial Chapter Card for PART 01..06.
 * Uses Episode 2's locked Midnight Slate (#0D131C) + Champagne Gold (#D8B26E) palette.
 * Captions are automatically suppressed whenever this card is active.
 */
export const Ep02ChapterCard: React.FC<{
  partLabel: string;
  title: string;
  durationInFrames?: number;
}> = ({ partLabel, title, durationInFrames = 36 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOp = interpolate(frame, [0, 6], [0, 1], { ...CLAMP, easing: EP02.ease.out });
  const exitOp = interpolate(
    frame,
    [Math.max(0, durationInFrames - 7), durationInFrames],
    [1, 0],
    { ...CLAMP, easing: EP02.ease.in }
  );
  const lineW = interpolate(frame, [2, 16], [0, 1], { ...CLAMP, easing: EP02.ease.inOut });
  const titleSp = spring({ frame: Math.max(0, frame - 4), fps, config: EP02.spring.snappy });
  const leakX = interpolate(frame, [0, durationInFrames], [-32, 126], CLAMP);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 48%, #182334 0%, ${EP02.colors.slateBg} 60%, ${EP02.colors.slateDeep} 100%)`,
        opacity: enterOp * exitOp,
        zIndex: 88,
        overflow: "hidden",
      }}
    >
      <Sequence from={0} layout="none">
        <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_chapter_whoosh.wav")} volume={0.22} />
      </Sequence>

      {/* Subtle architectural dot texture */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(216,178,110,0.07) 1px, transparent 1px), linear-gradient(180deg, rgba(255,255,255,0.025) 0%, transparent 50%, rgba(0,0,0,0.45) 100%)",
          backgroundSize: "44px 44px, 100% 100%",
          transform: `scale(${interpolate(frame, [0, durationInFrames], [1, 1.05], CLAMP)})`,
        }}
      />

      {/* Champagne light-leak sweep */}
      <div
        style={{
          position: "absolute",
          top: "-20%",
          left: `${leakX}%`,
          width: "30%",
          height: "140%",
          background:
            "linear-gradient(90deg, transparent 0%, rgba(216,178,110,0.22) 50%, transparent 100%)",
          filter: "blur(52px)",
          transform: "rotate(-14deg)",
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 140px",
        }}
      >
        <div
          style={{
            fontFamily: EP02.fonts.mono,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.36em",
            color: EP02.colors.gold,
            transform: `translateY(${interpolate(frame, [0, 10], [8, 0], CLAMP)}px)`,
          }}
        >
          {partLabel}
        </div>

        <div
          style={{
            width: `${lineW * 400}px`,
            height: 3,
            marginTop: 18,
            marginBottom: 24,
            borderRadius: 99,
            background: `linear-gradient(90deg, transparent 0%, ${EP02.colors.gold} 25%, ${EP02.colors.gold} 75%, transparent 100%)`,
            boxShadow: `0 0 18px ${EP02.colors.goldGlow}`,
          }}
        />

        <div
          style={{
            fontFamily: EP02.fonts.serif,
            fontSize: title.length > 32 ? 72 : 84,
            lineHeight: 1.08,
            textAlign: "center",
            color: EP02.colors.white,
            maxWidth: 1420,
            textShadow: "0 12px 40px rgba(0,0,0,0.85)",
            opacity: interpolate(titleSp, [0, 0.35], [0, 1], CLAMP),
            transform: `translateY(${interpolate(titleSp, [0, 1], [18, 0], CLAMP)}px) scale(${interpolate(
              titleSp,
              [0, 1],
              [0.97, 1],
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
