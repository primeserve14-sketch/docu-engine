import React from "react";
import { Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, EP02 } from "../theme";
import { RoughHighlighterSweep, stepFrame12, wobbleDeg } from "./HandDrawnAnnotations";

/**
 * Level 4 Vox / Johnny Harris 12fps Tactile Archival Paper-Cutout Sheet (#F4F0E6):
 * - Quantizes card motion, stickers & highlighter sweeps to ~10-12fps (`Math.floor(t/3)*3`)
 * - Tiny deliberate ±0.6deg hand-placed paper wobble
 * - Off-white torn-paper edge border + deep layered contact shadow + subtle paper grain
 * - Hand-drawn ragged SVG marker highlighter sweep (replaces sterile flat gradient boxes!)
 * - Synced procedural paper-slide + felt-tip marker sweep SFX (-18 to -22 dB)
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
  wobbleSeed?: number;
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
  wobbleSeed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = Math.max(0, frame - triggerFrameOffset);
  // Quantized ~10-12fps stop-motion cadence (while B-roll underneath stays silky 30fps!)
  const sf = stepFrame12(t);
  const handWobble = wobbleDeg(sf, wobbleSeed, 0.6);

  const enterSp = spring({ frame: sf, fps, config: EP02.spring.snappy });
  const stampSp = spring({ frame: Math.max(0, sf - 24), fps, config: EP02.spring.stamp });

  const parts = headline.split(highlightText);
  const grainId = `paper-grain-${wobbleSeed}`;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `perspective(1200px) rotateY(${interpolate(enterSp, [0, 1], [-10, 0], CLAMP)}deg) rotateX(${interpolate(
          enterSp,
          [0, 1],
          [4, 0],
          CLAMP
        )}deg) rotateZ(${tiltDeg + handWobble}deg) translateY(${interpolate(
          enterSp,
          [0, 1],
          [40, 0],
          CLAMP
        )}px) scale(${interpolate(enterSp, [0, 1], [0.94, 1], CLAMP)})`,
        opacity: interpolate(t, [0, 6], [0, 1], CLAMP),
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
          borderRadius: 4,
          // Off-white torn-paper layered outer edge stroke + deep contact shadow
          border: "2.5px solid #ECE6D8",
          outline: "1px solid #BDB29A",
          boxShadow:
            "0 38px 98px rgba(0,0,0,0.84), 0 12px 28px rgba(0,0,0,0.58), 4px 6px 0 rgba(232,224,206,0.45)",
          overflow: "visible",
        }}
      >
        {/* Subtle organic archival paper grain overlay */}
        <svg
          width="100%"
          height="100%"
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.08,
            mixBlendMode: "multiply",
            pointerEvents: "none",
            borderRadius: 4,
          }}
        >
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves={2} seed={wobbleSeed * 13} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${grainId})`} />
        </svg>

        {/* Top tactile masking tape strip with stepped hand-placed tilt */}
        <div
          style={{
            position: "absolute",
            top: -19,
            left: "50%",
            width: 174,
            height: 36,
            backgroundColor: "rgba(216, 178, 110, 0.78)",
            transform: `translateX(-50%) rotate(${-1.6 - handWobble * 0.5}deg)`,
            boxShadow: "0 4px 12px rgba(0,0,0,0.34)",
            borderLeft: "1px dashed rgba(255,255,255,0.45)",
            borderRight: "1px dashed rgba(255,255,255,0.45)",
          }}
        />

        {/* Publication masthead */}
        <div
          style={{
            position: "relative",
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

        {/* Headline with stepped hand-drawn SVG ragged highlighter sweep */}
        <div
          style={{
            position: "relative",
            fontFamily: EP02.fonts.serif,
            fontSize: width < 820 ? 34 : 44,
            lineHeight: 1.2,
            color: EP02.colors.ink,
            marginBottom: 18,
          }}
        >
          {parts.length === 2 ? (
            <>
              {parts[0]}
              <RoughHighlighterSweep
                localFrame={t}
                startFrame={9}
                durationFrames={21}
                color={highlightColor}
              >
                {highlightText}
              </RoughHighlighterSweep>
              {parts[1]}
            </>
          ) : (
            headline
          )}
        </div>

        <div
          style={{
            position: "relative",
            fontFamily: EP02.fonts.body,
            fontSize: width < 820 ? 20 : 24,
            lineHeight: 1.4,
            color: EP02.colors.inkMuted,
          }}
        >
          {bodyLine}
        </div>

        {stamp && sf >= 24 && (
          <div
            style={{
              position: "absolute",
              right: 28,
              bottom: 22,
              border: `5px solid ${EP02.colors.crimson}`,
              color: EP02.colors.crimson,
              fontFamily: EP02.fonts.impact,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: "0.12em",
              padding: "6px 18px",
              borderRadius: 4,
              backgroundColor: "rgba(244, 240, 230, 0.90)",
              boxShadow: "0 4px 12px rgba(0,0,0,0.28)",
              transform: `rotate(${-9 + handWobble}deg) scale(${interpolate(stampSp, [0, 1], [1.9, 1], CLAMP)})`,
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
          textShadow: "0 2px 10px rgba(0,0,0,0.92)",
        }}
      >
        {sourceCredit}
      </div>
    </div>
  );
};
