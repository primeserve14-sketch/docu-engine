import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { CLAMP, DOCU_THEME as T } from "./theme";

export type SpotlightBar = {
  label: string;
  value: number;
  displayValue: string;
  triggerFrame: number; // MUST come from sync.ts wordFrame()
  accent?: "amber" | "crimson" | "teal";
};

/**
 * 16:9 Widescreen Spotlight Bar Chart layered over a DSLR-blurred full-bleed backdrop.
 * Bars always start at 0, use direct inline labels (no legends), and highlight the active spoken bar.
 */
export const SpotlightBarChart: React.FC<{
  title: string;
  subtitle?: string;
  sourceLabel: string;
  bars: SpotlightBar[];
  maxValue?: number;
}> = ({ title, subtitle, sourceLabel, bars, maxValue }) => {
  const frame = useCurrentFrame();
  const max = maxValue ?? Math.max(...bars.map((b) => b.value), 1);

  // Latest triggered bar receives spotlight; others dim gently
  let activeIdx = -1;
  bars.forEach((b, i) => {
    if (frame >= b.triggerFrame) activeIdx = i;
  });

  return (
    <div
      style={{
        width: 1460,
        background: "rgba(14,11,8,0.84)",
        border: `1.5px solid ${T.colors.border}`,
        borderRadius: 16,
        padding: "42px 54px 36px",
        backdropFilter: "blur(10px)",
        boxShadow: "0 30px 90px rgba(0,0,0,0.72)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 30 }}>
        <div>
          <div style={{ fontFamily: T.fonts.serif, fontSize: 42, fontWeight: 700, color: T.colors.text }}>
            {title}
          </div>
          {subtitle && (
            <div style={{ fontFamily: T.fonts.body, fontSize: 22, color: T.colors.textMuted, marginTop: 6 }}>
              {subtitle}
            </div>
          )}
        </div>
        <div style={{ fontFamily: T.fonts.mono, fontSize: 16, color: T.colors.amber, letterSpacing: "0.08em" }}>
          {sourceLabel}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {bars.map((b, i) => {
          const fillProg = interpolate(frame, [b.triggerFrame, b.triggerFrame + 22], [0, 1], {
            ...CLAMP,
            easing: T.ease.out,
          });
          const pct = (b.value / max) * 100 * fillProg;
          const isSpotlight = activeIdx === -1 || activeIdx === i;
          const barColor =
            b.accent === "crimson"
              ? T.colors.crimson
              : b.accent === "teal"
              ? T.colors.teal
              : T.colors.amber;

          return (
            <div
              key={i}
              style={{
                opacity: frame >= b.triggerFrame - 6 ? (isSpotlight ? 1 : 0.45) : 0.22,
                transition: "opacity 160ms ease",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontFamily: T.fonts.body, fontSize: 26, fontWeight: 700, color: T.colors.text }}>
                  {b.label}
                </span>
                <span
                  style={{
                    fontFamily: T.fonts.display,
                    fontSize: 30,
                    color: barColor,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {frame >= b.triggerFrame ? b.displayValue : "—"}
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 30,
                  borderRadius: 8,
                  background: "rgba(248,245,239,0.10)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    borderRadius: 8,
                    background: barColor,
                    boxShadow: isSpotlight ? `0 0 22px ${barColor}55` : "none",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export type TimelineNode = {
  tag: string;
  headline: string;
  detail: string;
  triggerFrame: number; // MUST come from sync.ts wordFrame()
  accent?: "amber" | "crimson" | "teal";
  lockedLabel?: string;
};

/** 16:9 Horizontal Timeline Comparison with Rule 2 mystery '?' slots & Rule 3 Spotlight Dimming */
export const TimelineComparison: React.FC<{
  title: string;
  sourceLabel: string;
  nodes: TimelineNode[];
}> = ({ title, sourceLabel, nodes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const firstFrame = nodes[0]?.triggerFrame ?? 0;
  const lastFrame = nodes[nodes.length - 1]?.triggerFrame ?? firstFrame + 30;
  const lineProg = interpolate(frame, [firstFrame, lastFrame + 12], [0, 1], {
    ...CLAMP,
    easing: T.ease.inOut,
  });
  const ev = evolvePath(lineProg, "M 180 42 L 1360 42");
  const pulse = 0.5 + 0.5 * Math.sin(frame / 8);

  let activeIdx = -1;
  nodes.forEach((n, i) => {
    if (frame >= n.triggerFrame) activeIdx = i;
  });

  return (
    <div style={{ width: 1540, textAlign: "center" }}>
      <div style={{ fontFamily: T.fonts.serif, fontSize: 48, fontWeight: 700, color: T.colors.text }}>
        {title}
      </div>
      <div style={{ fontFamily: T.fonts.mono, fontSize: 16, color: T.colors.amber, marginTop: 8, letterSpacing: "0.14em" }}>
        {sourceLabel}
      </div>

      <div style={{ position: "relative", marginTop: 48 }}>
        <svg viewBox="0 0 1540 84" width={1540} height={84} style={{ display: "block" }}>
          <path d="M 180 42 L 1360 42" stroke="rgba(248,245,239,0.18)" strokeWidth={5} strokeDasharray="12 10" fill="none" />
          <path
            d="M 180 42 L 1360 42"
            stroke={T.colors.amber}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={ev.strokeDasharray}
            strokeDashoffset={ev.strokeDashoffset}
          />
        </svg>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 36, marginTop: -6 }}>
          {nodes.map((n, i) => {
            const revealed = frame >= n.triggerFrame;
            const sp = spring({ frame: Math.max(0, frame - n.triggerFrame), fps, config: T.spring.snappy });
            const color =
              n.accent === "crimson"
                ? T.colors.crimson
                : n.accent === "teal"
                ? T.colors.teal
                : T.colors.amber;
            const isSpot = revealed && activeIdx === i;
            const dimOp = revealed ? (isSpot ? 1 : 0.55) : 0.42 + 0.14 * pulse;
            const scale = isSpot ? 1.03 : 1;

            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  minHeight: 196,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  background: revealed ? T.colors.surface : "rgba(18,15,12,0.72)",
                  border: revealed ? `2px solid ${color}` : "2px dashed rgba(245,176,65,0.34)",
                  borderRadius: 14,
                  padding: "28px 26px",
                  opacity: dimOp,
                  transform: `translateY(${revealed ? interpolate(sp, [0, 1], [16, 0], CLAMP) : 0}px) scale(${scale})`,
                  boxShadow: isSpot ? `0 24px 64px rgba(0,0,0,0.82), 0 0 28px ${color}38` : "0 16px 40px rgba(0,0,0,0.52)",
                }}
              >
                {revealed ? (
                  <>
                    <div style={{ fontFamily: T.fonts.mono, fontSize: 16, fontWeight: 700, color, letterSpacing: "0.18em" }}>
                      {n.tag}
                    </div>
                    <div
                      style={{
                        fontFamily: T.fonts.display,
                        fontSize: 52,
                        color: T.colors.text,
                        marginTop: 8,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {n.headline}
                    </div>
                    <div style={{ fontFamily: T.fonts.body, fontSize: 22, color: T.colors.textMuted, marginTop: 10 }}>
                      {n.detail}
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ fontFamily: T.fonts.display, fontSize: 56, color: T.colors.amber, opacity: 0.72 + 0.28 * pulse }}>
                      ?
                    </div>
                    <div style={{ fontFamily: T.fonts.mono, fontSize: 15, color: T.colors.textMuted, letterSpacing: "0.16em", marginTop: 8 }}>
                      {n.lockedLabel ?? `${n.tag} • REVEALING...`}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export type FlowBranch = {
  indexLabel: string;
  title: string;
  detail: string;
  triggerFrame: number; // MUST come from sync.ts wordFrame()
  accent?: "amber" | "crimson" | "teal";
  lockedLabel?: string;
};

/** 16:9 3-Branch Flow Diagram with Rule 2 mystery '?' slots & Rule 3 Spotlight Dimming */
export const ThreeBranchFlow: React.FC<{
  rootLabel: string;
  headline: string;
  branches: [FlowBranch, FlowBranch, FlowBranch];
}> = ({ rootLabel, headline, branches }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 0.5 + 0.5 * Math.sin(frame / 7.5);
  const progFor = (tf: number) =>
    interpolate(frame, [Math.max(0, tf - 10), tf + 12], [0, 1], {
      ...CLAMP,
      easing: T.ease.inOut,
    });

  let activeIdx = -1;
  branches.forEach((b, i) => {
    if (frame >= b.triggerFrame) activeIdx = i;
  });

  const p1 = evolvePath(progFor(branches[0].triggerFrame), "M 780 18 L 240 120");
  const p2 = evolvePath(progFor(branches[1].triggerFrame), "M 780 18 L 780 120");
  const p3 = evolvePath(progFor(branches[2].triggerFrame), "M 780 18 L 1320 120");

  return (
    <div style={{ width: 1560, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: T.fonts.serif, fontSize: 48, fontWeight: 700, color: T.colors.text, textAlign: "center", textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}>
        {headline}
      </div>
      <div
        style={{
          marginTop: 20,
          padding: "14px 40px",
          background: T.colors.surface,
          border: `2px solid ${T.colors.border}`,
          borderRadius: 12,
          fontFamily: T.fonts.display,
          fontSize: 26,
          color: T.colors.paper,
          letterSpacing: "0.06em",
          boxShadow: "0 14px 42px rgba(0,0,0,0.65)",
        }}
      >
        {rootLabel}
      </div>
      <svg viewBox="0 0 1560 126" width={1560} height={126} style={{ display: "block" }}>
        {/* Subtle dashed guide lines so mystery slots feel connected (zero dead void!) */}
        <path d="M 780 18 L 240 120" stroke="rgba(255,255,255,0.14)" strokeWidth={2.5} strokeDasharray="8 8" fill="none" />
        <path d="M 780 18 L 780 120" stroke="rgba(255,255,255,0.14)" strokeWidth={2.5} strokeDasharray="8 8" fill="none" />
        <path d="M 780 18 L 1320 120" stroke="rgba(255,255,255,0.14)" strokeWidth={2.5} strokeDasharray="8 8" fill="none" />
        <path d="M 780 18 L 240 120" stroke={T.colors.amber} strokeWidth={4.5} fill="none" strokeDasharray={p1.strokeDasharray} strokeDashoffset={p1.strokeDashoffset} />
        <path d="M 780 18 L 780 120" stroke={T.colors.teal} strokeWidth={4.5} fill="none" strokeDasharray={p2.strokeDasharray} strokeDashoffset={p2.strokeDashoffset} />
        <path d="M 780 18 L 1320 120" stroke={T.colors.crimson} strokeWidth={4.5} fill="none" strokeDasharray={p3.strokeDasharray} strokeDashoffset={p3.strokeDashoffset} />
      </svg>
      <div style={{ width: "100%", display: "flex", justifyContent: "space-between", gap: 40 }}>
        {branches.map((b, i) => {
          const revealed = frame >= b.triggerFrame;
          const sp = spring({ frame: Math.max(0, frame - b.triggerFrame), fps, config: T.spring.snappy });
          const color =
            b.accent === "crimson"
              ? T.colors.crimson
              : b.accent === "teal"
              ? T.colors.teal
              : T.colors.amber;
          const isSpot = revealed && activeIdx === i;
          const dimOp = revealed ? (isSpot ? 1 : 0.55) : 0.44 + 0.16 * pulse;
          const scale = isSpot ? 1.03 : 1;

          return (
            <div
              key={i}
              style={{
                flex: 1,
                minHeight: 196,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                background: revealed ? "rgba(16,13,10,0.92)" : "rgba(16,13,10,0.68)",
                border: revealed ? `2.5px solid ${color}` : `2px dashed rgba(245,176,65,${0.28 + 0.18 * pulse})`,
                borderRadius: 14,
                padding: "28px 26px",
                textAlign: "center",
                opacity: dimOp,
                transform: `translateY(${revealed ? interpolate(sp, [0, 1], [16, 0], CLAMP) : 0}px) scale(${scale})`,
                boxShadow: isSpot ? `0 24px 70px rgba(0,0,0,0.82), 0 0 30px ${color}40` : "0 16px 42px rgba(0,0,0,0.52)",
              }}
            >
              {revealed ? (
                <>
                  <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color, fontWeight: 700, letterSpacing: "0.14em" }}>
                    {b.indexLabel}
                  </div>
                  <div style={{ fontFamily: T.fonts.display, fontSize: 34, color: T.colors.text, marginTop: 10 }}>
                    {b.title}
                  </div>
                  <div style={{ fontFamily: T.fonts.body, fontSize: 21, color: T.colors.textMuted, marginTop: 10 }}>
                    {b.detail}
                  </div>
                </>
              ) : (
                <>
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 99,
                      border: "2px solid rgba(245,176,65,0.45)",
                      background: "rgba(245,176,65,0.10)",
                      color: T.colors.amber,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 12px",
                      fontFamily: T.fonts.display,
                      fontSize: 36,
                      transform: `scale(${0.96 + 0.06 * pulse})`,
                    }}
                  >
                    ?
                  </div>
                  <div style={{ fontFamily: T.fonts.mono, fontSize: 15, color: T.colors.textMuted, letterSpacing: "0.16em" }}>
                    {b.lockedLabel ?? `${b.indexLabel} • REVEALING...`}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Tabular Animated Stat Counter — crisp 0.6s (18-frame) odometer roll-up (Rule 5) */
export const StatCounterHero: React.FC<{
  kicker: string;
  targetValue: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  caption: string;
  sourceLabel: string;
  triggerFrame: number; // MUST come from sync.ts wordFrame()
  accent?: "amber" | "crimson";
}> = ({
  kicker,
  targetValue,
  decimals = 0,
  prefix = "",
  suffix = "",
  caption,
  sourceLabel,
  triggerFrame,
  accent = "amber",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [triggerFrame, triggerFrame + 18], [0, 1], {
    ...CLAMP,
    easing: T.ease.out,
  });
  const sp = spring({ frame: Math.max(0, frame - triggerFrame), fps, config: T.spring.pop });
  const val = targetValue * p;
  const color = accent === "crimson" ? T.colors.crimson : T.colors.amber;

  return (
    <div
      style={{
        background: T.colors.surface,
        border: `2px solid ${color}`,
        borderRadius: 16,
        padding: "46px 64px",
        textAlign: "center",
        boxShadow: `0 30px 90px rgba(0,0,0,0.78), 0 0 34px ${color}28`,
        backdropFilter: "blur(10px)",
        transform: `scale(${interpolate(sp, [0, 1], [0.95, 1], CLAMP)})`,
      }}
    >
      <div style={{ fontFamily: T.fonts.mono, fontSize: 18, fontWeight: 700, letterSpacing: "0.22em", color }}>
        {kicker}
      </div>
      <div
        style={{
          fontFamily: T.fonts.display,
          fontSize: 132,
          lineHeight: 1.05,
          color: T.colors.text,
          marginTop: 14,
          fontVariantNumeric: "tabular-nums",
          textShadow: `0 0 42px ${color}44`,
        }}
      >
        {prefix}
        {val.toFixed(decimals)}
        {suffix}
      </div>
      <div style={{ fontFamily: T.fonts.body, fontSize: 28, fontWeight: 700, color: T.colors.paper, marginTop: 10 }}>
        {caption}
      </div>
      <div style={{ fontFamily: T.fonts.mono, fontSize: 15, color: T.colors.textMuted, marginTop: 18 }}>
        {sourceLabel}
      </div>
    </div>
  );
};
