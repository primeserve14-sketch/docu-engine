import React from "react";
import { Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, EP02 } from "../theme";

/**
 * Angled 3D archival paper-cutout proof sheet (#F4F0E6) with:
 * - Realistic masking tape strip + layered drop shadow
 * - 3D perspective page-in tilt
 * - Animated gold/crimson highlighter sweep synced to spoken cue
 * - Synced procedural paper-slide + felt-tip highlighter sweep SFX (-18 to -22 dB)
 * - Optional slamming red editorial stamp
 * - Clean source attribution line directly underneath
 */
export const ProofCutout3D: React.FC<{
  masthead: string;
  date: string;
  headline: string;
  highlightText: string;
  bodyLine: string;
  sourceCredit: string;
  stamp?: string;
  highlightColor?: "gold" | "crimson";
  tiltDeg?: number;
  width?: number;
  triggerFrameOffset?: number;
}> = ({
  masthead,
  date,
  headline,
  highlightText,
  bodyLine,
  sourceCredit,
  stamp,
  highlightColor = "gold",
  tiltDeg = -2.2,
  width = 980,
  triggerFrameOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = Math.max(0, frame - triggerFrameOffset);

  const enterSp = spring({ frame: t, fps, config: EP02.spring.snappy });
  const sweepPct = interpolate(t, [10, 32], [0, 100], {
    ...CLAMP,
    easing: EP02.ease.out,
  });
  const stampSp = spring({ frame: Math.max(0, t - 26), fps, config: EP02.spring.stamp });

  const hlBg =
    highlightColor === "crimson" ? "rgba(217, 56, 58, 0.30)" : "rgba(216, 178, 110, 0.48)";

  const parts = headline.split(highlightText);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `perspective(1200px) rotateY(${interpolate(enterSp, [0, 1], [-8, 0], CLAMP)}deg) rotateZ(${tiltDeg}deg) translateY(${interpolate(
          enterSp,
          [0, 1],
          [38, 0],
          CLAMP
        )}px) scale(${interpolate(enterSp, [0, 1], [0.95, 1], CLAMP)})`,
        opacity: interpolate(t, [0, 8], [0, 1], CLAMP),
      }}
    >
      <Sequence from={Math.max(0, triggerFrameOffset)} durationInFrames={24} layout="none">
        <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_paper_slide.wav")} volume={0.20} />
      </Sequence>
      <Sequence from={Math.max(0, triggerFrameOffset + 10)} durationInFrames={20} layout="none">
        <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_marker_sweep.wav")} volume={0.18} />
      </Sequence>
      <div
        style={{
          position: "relative",
          width,
          backgroundColor: EP02.colors.paper,
          color: EP02.colors.ink,
          padding: "42px 48px 36px",
          borderRadius: 6,
          border: "2px solid #CFC6B2",
          boxShadow: "0 34px 90px rgba(0,0,0,0.78), 0 4px 14px rgba(0,0,0,0.45)",
        }}
      >
        {/* Top masking tape strip */}
        <div
          style={{
            position: "absolute",
            top: -18,
            left: "50%",
            width: 170,
            height: 36,
            backgroundColor: "rgba(216, 178, 110, 0.72)",
            transform: "translateX(-50%) rotate(-1.6deg)",
            boxShadow: "0 3px 10px rgba(0,0,0,0.28)",
          }}
        />

        {/* Publication masthead */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "3px solid #1C1F26",
            paddingBottom: 12,
            marginBottom: 22,
          }}
        >
          <span
            style={{
              fontFamily: EP02.fonts.mono,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: EP02.colors.ink,
            }}
          >
            {masthead}
          </span>
          <span
            style={{
              fontFamily: EP02.fonts.mono,
              fontSize: 16,
              color: EP02.colors.inkMuted,
            }}
          >
            {date}
          </span>
        </div>

        {/* Headline with animated left-to-right highlighter sweep */}
        <div
          style={{
            fontFamily: EP02.fonts.serif,
            fontSize: width < 820 ? 34 : 44,
            lineHeight: 1.18,
            color: EP02.colors.ink,
            marginBottom: 18,
          }}
        >
          {parts.length === 2 ? (
            <>
              {parts[0]}
              <span
                style={{
                  position: "relative",
                  display: "inline",
                  padding: "0 6px",
                  backgroundImage: `linear-gradient(transparent 10%, ${hlBg} 10%, ${hlBg} 92%, transparent 92%)`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: `${sweepPct}% 100%`,
                }}
              >
                {highlightText}
              </span>
              {parts[1]}
            </>
          ) : (
            headline
          )}
        </div>

        <div
          style={{
            fontFamily: EP02.fonts.body,
            fontSize: width < 820 ? 20 : 24,
            lineHeight: 1.4,
            color: EP02.colors.inkMuted,
          }}
        >
          {bodyLine}
        </div>

        {stamp && t >= 26 && (
          <div
            style={{
              position: "absolute",
              right: 28,
              bottom: 24,
              border: `5px solid ${EP02.colors.crimson}`,
              color: EP02.colors.crimson,
              fontFamily: EP02.fonts.impact,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: "0.12em",
              padding: "6px 18px",
              borderRadius: 4,
              backgroundColor: "rgba(244, 240, 230, 0.88)",
              transform: `rotate(-9deg) scale(${interpolate(stampSp, [0, 1], [1.9, 1], CLAMP)})`,
            }}
          >
            {stamp}
          </div>
        )}
      </div>

      {/* Clean source attribution directly underneath */}
      <div
        style={{
          marginTop: 14,
          fontFamily: EP02.fonts.mono,
          fontSize: 15,
          letterSpacing: "0.08em",
          color: EP02.colors.goldBright,
          textShadow: "0 2px 10px rgba(0,0,0,0.9)",
        }}
      >
        {sourceCredit}
      </div>
    </div>
  );
};
