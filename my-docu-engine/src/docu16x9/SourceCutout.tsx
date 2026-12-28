import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, DOCU_THEME as T } from "./theme";

/**
 * Dhruv Rathee-style tactile framed source / newspaper cutout (#F4F0E6 archival paper).
 * Replaces tiny dark monospace "Source:" pills permanently.
 * Features: masking tape strip, layered drop shadow, slight 3D tilt settle, real masthead + date,
 * word-exact animated highlighter sweep, optional red slam stamp, and clean credit underneath.
 */
export const SourceCutout: React.FC<{
  masthead: string;
  dateLabel: string;
  headline: string;
  bodyBefore: string;
  highlightedPhrase: string;
  bodyAfter?: string;
  creditLine: string;
  enterFrame?: number;
  highlightFrame: number; // MUST come from sync.ts wordFrame()
  stampText?: string;
  stampFrame?: number;    // MUST come from sync.ts wordFrame()
  highlightColor?: "amber" | "crimson";
  tiltDeg?: number;
  width?: number;
  align?: "left" | "center" | "right";
}> = ({
  masthead,
  dateLabel,
  headline,
  bodyBefore,
  highlightedPhrase,
  bodyAfter = "",
  creditLine,
  enterFrame = 0,
  highlightFrame,
  stampText,
  stampFrame,
  highlightColor = "amber",
  tiltDeg = -1.6,
  width = 860,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterLocal = Math.max(0, frame - enterFrame);
  const enterSp = spring({ frame: enterLocal, fps, config: T.spring.snappy });
  const rotX = interpolate(enterSp, [0, 1], [12, 0], CLAMP);
  const rotZ = interpolate(enterSp, [0, 1], [tiltDeg - 2.2, tiltDeg * 0.45], CLAMP);
  const translateY = interpolate(enterSp, [0, 1], [54, 0], CLAMP);
  const opacity = interpolate(enterSp, [0, 0.35, 1], [0, 0.96, 1], CLAMP);

  // Word-exact highlighter sweep (no premature reveal!)
  const hlProg = interpolate(frame, [highlightFrame, highlightFrame + 16], [0, 1], {
    ...CLAMP,
    easing: T.ease.out,
  });
  const hlBg =
    highlightColor === "crimson"
      ? "rgba(230, 57, 70, 0.32)"
      : "rgba(245, 176, 65, 0.62)";

  // Optional slam stamp strictly bound to stampFrame
  const showStamp = Boolean(stampText && stampFrame !== undefined && frame >= stampFrame);
  const stampSp = showStamp
    ? spring({ frame: Math.max(0, frame - (stampFrame ?? 0)), fps, config: T.spring.stamp })
    : 0;

  const justifyContent =
    align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: justifyContent,
        perspective: 1400,
      }}
    >
      <div
        style={{
          width,
          opacity,
          transform: `translateY(${translateY}px) rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
          transformOrigin: "50% 45%",
        }}
      >
        <div
          style={{
            position: "relative",
            background: T.colors.paper,
            color: T.colors.ink,
            borderRadius: 6,
            padding: "38px 46px 34px",
            border: "2px solid rgba(22,17,12,0.22)",
            boxShadow:
              "0 34px 90px rgba(0,0,0,0.82), 0 10px 26px rgba(0,0,0,0.48), inset 0 0 40px rgba(170,148,112,0.18)",
          }}
        >
          {/* Masking tape strip */}
          <div
            style={{
              position: "absolute",
              top: -17,
              left: "50%",
              transform: "translateX(-50%) rotate(1.4deg)",
              width: 176,
              height: 34,
              background: "rgba(235, 198, 118, 0.78)",
              boxShadow: "0 4px 10px rgba(0,0,0,0.28)",
              borderLeft: "1px dashed rgba(22,17,12,0.16)",
              borderRight: "1px dashed rgba(22,17,12,0.16)",
            }}
          />

          {/* Masthead + Date */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: `3px solid ${T.colors.ink}`,
              paddingBottom: 12,
              fontFamily: T.fonts.mono,
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: "0.14em",
            }}
          >
            <span>{masthead}</span>
            <span style={{ color: T.colors.crimson }}>{dateLabel}</span>
          </div>

          {/* Crisp Editorial Headline */}
          <div
            style={{
              fontFamily: T.fonts.serif,
              fontSize: 40,
              fontWeight: 700,
              lineHeight: 1.16,
              color: T.colors.ink,
              marginTop: 22,
            }}
          >
            {headline}
          </div>

          {/* Quoted snippet with animated highlighter sweep */}
          <div
            style={{
              fontFamily: T.fonts.body,
              fontSize: 27,
              fontWeight: 500,
              lineHeight: 1.48,
              color: "#2B2219",
              marginTop: 18,
            }}
          >
            {bodyBefore}{" "}
            <span
              style={{
                position: "relative",
                display: "inline",
                fontWeight: 700,
                color: T.colors.ink,
                padding: "0 6px",
                backgroundImage: `linear-gradient(${hlBg}, ${hlBg})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: `${hlProg * 100}% 86%`,
                backgroundPosition: "0 72%",
              }}
            >
              {highlightedPhrase}
            </span>
            {bodyAfter ? ` ${bodyAfter}` : ""}
          </div>

          {/* Dedicated non-overlapping footer row for optional red stamp */}
          {stampText && (
            <div
              style={{
                marginTop: 24,
                minHeight: 58,
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              {showStamp && (
                <div
                  style={{
                    border: `4px solid ${T.colors.crimson}`,
                    color: T.colors.crimson,
                    background: "rgba(244,240,230,0.95)",
                    padding: "7px 20px",
                    borderRadius: 5,
                    fontFamily: T.fonts.display,
                    fontSize: 24,
                    letterSpacing: "0.06em",
                    transform: `rotate(-3.5deg) scale(${interpolate(stampSp, [0, 1], [1.65, 1])})`,
                    opacity: interpolate(stampSp, [0, 0.35], [0, 1], CLAMP),
                    boxShadow: "0 6px 18px rgba(230,57,70,0.22)",
                  }}
                >
                  {stampText}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Clean source attribution directly underneath the cutout */}
        <div
          style={{
            marginTop: 16,
            fontFamily: T.fonts.body,
            fontSize: 18,
            fontWeight: 700,
            color: "rgba(248,245,239,0.92)",
            letterSpacing: "0.02em",
            textShadow: "0 2px 10px rgba(0,0,0,0.98), 0 0 18px rgba(0,0,0,0.85)",
          }}
        >
          {creditLine}
        </div>
      </div>
    </div>
  );
};
