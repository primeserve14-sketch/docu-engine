import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, DOCU_THEME as T } from "./theme";

export type ChecklistRow = {
  label: string;
  detail?: string;
  triggerFrame: number;
  status: "check" | "cross";
};

/**
 * Word-exact editorial checklist card with Spotlight Dimming (100% / 1.03x active vs 55% inactive)
 * and optional bold slamming red stamp footer (e.g. "BNPL PLANS: OFF THE RADAR X").
 */
export const ChecklistCard: React.FC<{
  kicker: string;
  title: string;
  rows: ChecklistRow[];
  stampText?: string;
  stampFrame?: number;
  width?: number;
}> = ({ kicker, title, rows, stampText, stampFrame, width = 1240 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let activeIdx = -1;
  rows.forEach((r, i) => {
    if (frame >= r.triggerFrame) activeIdx = i;
  });

  const showStamp = Boolean(stampText && stampFrame !== undefined && frame >= stampFrame);
  const stampSp = showStamp
    ? spring({ frame: Math.max(0, frame - (stampFrame ?? 0)), fps, config: T.spring.stamp })
    : 0;

  return (
    <div
      style={{
        width,
        background: "rgba(14,11,8,0.90)",
        border: `1.5px solid ${T.colors.border}`,
        borderRadius: 18,
        padding: "36px 46px 34px",
        backdropFilter: "blur(10px)",
        boxShadow: "0 30px 90px rgba(0,0,0,0.82)",
      }}
    >
      <div style={{ fontFamily: T.fonts.mono, fontSize: 16, fontWeight: 700, letterSpacing: "0.22em", color: T.colors.teal }}>
        {kicker}
      </div>
      <div style={{ fontFamily: T.fonts.serif, fontSize: 44, fontWeight: 700, color: T.colors.text, marginTop: 6, marginBottom: 24 }}>
        {title}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map((r, i) => {
          const revealed = frame >= r.triggerFrame;
          const sp = spring({ frame: Math.max(0, frame - r.triggerFrame), fps, config: T.spring.snappy });
          const isActive = activeIdx === i && !showStamp;
          const col = r.status === "cross" ? T.colors.crimson : T.colors.teal;
          const op = revealed ? (showStamp ? 0.55 : isActive ? 1 : 0.62) : 0.32;
          const sc = isActive ? 1.025 : 1;

          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 24px",
                borderRadius: 12,
                background: revealed
                  ? r.status === "cross"
                    ? "rgba(230,57,70,0.16)"
                    : "rgba(58,175,169,0.14)"
                  : "rgba(255,255,255,0.04)",
                border: `1.8px solid ${revealed ? col : "rgba(255,255,255,0.12)"}`,
                opacity: op,
                transform: `scale(${sc}) translateX(${revealed ? interpolate(sp, [0, 1], [-18, 0], CLAMP) : 0}px)`,
                boxShadow: isActive ? `0 8px 26px ${col}33` : "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: revealed ? col : "rgba(255,255,255,0.08)",
                    color: revealed ? T.colors.ink : T.colors.textMuted,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: T.fonts.display,
                    fontSize: 24,
                    fontWeight: 900,
                  }}
                >
                  {revealed ? (r.status === "cross" ? "✗" : "✓") : "?"}
                </div>
                <div>
                  <div style={{ fontFamily: T.fonts.display, fontSize: 28, color: T.colors.text }}>
                    {revealed ? r.label : "Checking credit file…"}
                  </div>
                  {revealed && r.detail && (
                    <div style={{ fontFamily: T.fonts.body, fontSize: 19, color: T.colors.textMuted }}>
                      {r.detail}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ fontFamily: T.fonts.mono, fontSize: 16, fontWeight: 700, color: revealed ? col : T.colors.textMuted, letterSpacing: "0.14em" }}>
                {revealed ? (r.status === "cross" ? "HIDDEN" : "REPORTED") : "LOCKED"}
              </div>
            </div>
          );
        })}
      </div>

      {stampText && (
        <div style={{ marginTop: 22, minHeight: 56, display: "flex", justifyContent: "center", alignItems: "center" }}>
          {showStamp && (
            <div
              style={{
                border: `4px solid ${T.colors.crimson}`,
                color: "#FFD2D6",
                background: "rgba(180,24,36,0.92)",
                padding: "10px 30px",
                borderRadius: 8,
                fontFamily: T.fonts.display,
                fontSize: 28,
                letterSpacing: "0.06em",
                transform: `rotate(-2deg) scale(${interpolate(stampSp, [0, 1], [1.45, 1])})`,
                opacity: interpolate(stampSp, [0, 0.35], [0, 1], CLAMP),
                boxShadow: "0 14px 36px rgba(230,57,70,0.45)",
              }}
            >
              {stampText}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
