import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, DOCU_THEME as T } from "./theme";

/**
 * Giant full-screen kinetic typography punchline over darkened DSLR-blurred backdrop.
 * Mandatory pairing: pass the active frame range to BorderlessCaptions `suppressRanges`
 * so bottom captions NEVER overlap this takeover.
 */
export const KineticPunchline: React.FC<{
  kicker?: string;
  lines: Array<{ text: string; color?: "white" | "amber" | "crimson"; delayFrames?: number }>;
  durationInFrames: number;
  dimOpacity?: number;
}> = ({ kicker, lines, durationInFrames, dimOpacity = 0.32 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 10), durationInFrames],
    [1, 0],
    { ...CLAMP, easing: T.ease.in }
  );
  const bgOp = interpolate(frame, [0, 8], [0, dimOpacity], CLAMP) * fadeOut;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: `0 ${T.safe.x + 40}px`,
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      <AbsoluteFill
        style={{
          background: `rgba(18,14,11,${bgOp})`,
          backdropFilter: "blur(4px)",
        }}
      />
      <div
        style={{
          position: "relative",
          textAlign: "center",
          opacity: fadeOut,
          maxWidth: 1580,
        }}
      >
        {kicker && (
          <div
            style={{
              fontFamily: T.fonts.mono,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.24em",
              color: T.colors.amber,
              marginBottom: 24,
              opacity: interpolate(frame, [0, 10], [0, 1], CLAMP),
            }}
          >
            {kicker}
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {lines.map((line, i) => {
            const delay = line.delayFrames ?? i * 8;
            const local = Math.max(0, frame - delay);
            const sp = spring({ frame: local, fps, config: T.spring.pop });
            const color =
              line.color === "crimson"
                ? T.colors.crimson
                : line.color === "amber"
                ? T.colors.amber
                : T.colors.text;
            return (
              <div
                key={i}
                style={{
                  fontFamily: T.fonts.display,
                  fontSize: lines.length === 1 ? 108 : lines.length === 2 ? 92 : 76,
                  lineHeight: 1.06,
                  letterSpacing: "-0.02em",
                  color,
                  textTransform: "uppercase",
                  opacity: interpolate(sp, [0, 0.3], [0, 1], CLAMP),
                  transform: `translateY(${interpolate(sp, [0, 1], [34, 0], CLAMP)}px) scale(${interpolate(
                    sp,
                    [0, 1],
                    [0.92, 1],
                    CLAMP
                  )})`,
                  textShadow: "0 14px 42px rgba(0,0,0,0.88), 0 3px 8px rgba(0,0,0,0.95)",
                }}
              >
                {line.text}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
