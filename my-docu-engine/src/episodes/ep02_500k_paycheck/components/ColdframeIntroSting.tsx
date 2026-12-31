import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CLAMP, EP02, EP02_BROLL } from "../theme";

/**
 * 2.0-second Coldframe Docs brand sting — LONG VIDEO ONLY (NEVER in Shorts!).
 * Plays immediately after the Cold Open hook question (~0:18–0:22), accompanied by
 * a sub-bass boom + crisp shutter click SFX from public/sfx/.
 *
 * Asset slot: public/episodes/ep02_500k_paycheck/broll/coldframe_intro.gif
 * When `hasIntroGif` is false (Stage 1.5 pre-upload), renders a sleek animated
 * Midnight Slate + Champagne Gold placeholder badge so preview & tsc pass cleanly.
 */
export const ColdframeIntroSting: React.FC<{
  hasIntroGif?: boolean;
  durationInFrames?: number;
}> = ({ hasIntroGif = false, durationInFrames = 60 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = interpolate(frame, [0, 5], [0, 1], { ...CLAMP, easing: EP02.ease.out });
  const exit = interpolate(
    frame,
    [Math.max(0, durationInFrames - 8), durationInFrames],
    [1, 0],
    { ...CLAMP, easing: EP02.ease.in }
  );
  const scaleSp = spring({ frame, fps, config: EP02.spring.snappy });
  const sweepX = interpolate(frame, [0, durationInFrames], [-35, 130], CLAMP);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: EP02.colors.slateDeep,
        opacity: enter * exit,
        zIndex: 92,
        overflow: "hidden",
      }}
    >
      {/* Synced procedural sub-bass boom + crisp film-shutter click (-18 to -20 dB) */}
      <Sequence from={0} layout="none">
        <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_sub_boom.wav")} volume={0.24} />
      </Sequence>
      <Sequence from={8} layout="none">
        <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_film_shutter.wav")} volume={0.22} />
      </Sequence>

      {hasIntroGif ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <Img
            src={staticFile(EP02_BROLL.introGif)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            background: `radial-gradient(circle at 50% 50%, #192436 0%, ${EP02.colors.slateBg} 58%, ${EP02.colors.slateDeep} 100%)`,
          }}
        >
          {/* Warm champagne light-leak flash */}
          <div
            style={{
              position: "absolute",
              top: "-15%",
              left: `${sweepX}%`,
              width: "28%",
              height: "130%",
              background: `linear-gradient(90deg, transparent, rgba(216,178,110,0.28), transparent)`,
              filter: "blur(48px)",
              transform: "rotate(-12deg)",
            }}
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 20,
              transform: `scale(${interpolate(scaleSp, [0, 1], [0.88, 1], CLAMP)})`,
            }}
          >
            <div
              style={{
                width: 112,
                height: 112,
                borderRadius: "50%",
                border: `3px solid ${EP02.colors.gold}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 0 42px ${EP02.colors.goldGlow}`,
                backgroundColor: "rgba(13,19,28,0.88)",
              }}
            >
              <span
                style={{
                  fontFamily: EP02.fonts.serif,
                  fontSize: 48,
                  color: EP02.colors.gold,
                  letterSpacing: "0.06em",
                }}
              >
                CD
              </span>
            </div>

            <div
              style={{
                fontFamily: EP02.fonts.impact,
                fontSize: 54,
                fontWeight: 900,
                letterSpacing: "0.22em",
                color: EP02.colors.white,
                textShadow: "0 8px 28px rgba(0,0,0,0.85)",
              }}
            >
              COLDFRAME <span style={{ color: EP02.colors.gold }}>DOCS</span>
            </div>

            <div
              style={{
                width: `${interpolate(frame, [4, 24], [0, 340], { ...CLAMP, easing: EP02.ease.inOut })}px`,
                height: 2,
                background: `linear-gradient(90deg, transparent, ${EP02.colors.gold}, transparent)`,
              }}
            />

            <div
              style={{
                fontFamily: EP02.fonts.mono,
                fontSize: 18,
                letterSpacing: "0.26em",
                color: EP02.colors.steel,
                opacity: 0.85,
              }}
            >
              EPISODE 02 • INVESTIGATIVE FINANCE
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
