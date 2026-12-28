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
};

/** 16:9 Horizontal Timeline Comparison (Partition1947 Aug 15 vs Aug 17 style) */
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
            const sp = spring({ frame: Math.max(0, frame - n.triggerFrame), fps, config: T.spring.snappy });
            const color =
              n.accent === "crimson"
                ? T.colors.crimson
                : n.accent === "teal"
                ? T.colors.teal
                : T.colors.amber;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  background: T.colors.surface,
                  border: `2px solid ${color}`,
                  borderRadius: 14,
                  padding: "28px 26px",
                  opacity: interpolate(sp, [0, 0.35], [0, 1], CLAMP),
                  transform: `translateY(${interpolate(sp, [0, 1], [32, 0], CLAMP)}px)`,
                  boxShadow: "0 22px 60px rgba(0,0,0,0.72)",
                }}
              >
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
};

/** 16:9 3-Branch Flow Diagram (Partition1947 "Two? No, Three Parts" style) */
export const ThreeBranchFlow: React.FC<{
  rootLabel: string;
  headline: string;
  branches: [FlowBranch, FlowBranch, FlowBranch];
}> = ({ rootLabel, headline, branches }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progFor = (tf: number) =>
    interpolate(frame, [Math.max(0, tf - 10), tf + 12], [0, 1], {
      ...CLAMP,
      easing: T.ease.inOut,
    });

  const p1 = evolvePath(progFor(branches[0].triggerFrame), "M 780 18 L 240 120");
  const p2 = evolvePath(progFor(branches[1].triggerFrame), "M 780 18 L 780 120");
  const p3 = evolvePath(progFor(branches[2].triggerFrame), "M 780 18 L 1320 120");

  return (
    <div style={{ width: 1560, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: T.fonts.serif, fontSize: 48, fontWeight: 700, color: T.colors.text, textAlign: "center" }}>
        {headline}
      </div>
      <div
        style={{
          marginTop: 22,
          padding: "16px 42px",
          background: T.colors.surface,
          border: `2px solid ${T.colors.border}`,
          borderRadius: 12,
          fontFamily: T.fonts.display,
          fontSize: 28,
          color: T.colors.paper,
          letterSpacing: "0.04em",
        }}
      >
        {rootLabel}
      </div>
      <svg viewBox="0 0 1560 130" width={1560} height={130} style={{ display: "block" }}>
        <path d="M 780 18 L 240 120" stroke={T.colors.amber} strokeWidth={4} fill="none" strokeDasharray={p1.strokeDasharray} strokeDashoffset={p1.strokeDashoffset} />
        <path d="M 780 18 L 780 120" stroke={T.colors.teal} strokeWidth={4} fill="none" strokeDasharray={p2.strokeDasharray} strokeDashoffset={p2.strokeDashoffset} />
        <path d="M 780 18 L 1320 120" stroke={T.colors.crimson} strokeWidth={4} fill="none" strokeDasharray={p3.strokeDasharray} strokeDashoffset={p3.strokeDashoffset} />
      </svg>
      <div style={{ width: "100%", display: "flex", justifyContent: "space-between", gap: 40 }}>
        {branches.map((b, i) => {
          const sp = spring({ frame: Math.max(0, frame - b.triggerFrame), fps, config: T.spring.snappy });
          const color =
            b.accent === "crimson"
              ? T.colors.crimson
              : b.accent === "teal"
              ? T.colors.teal
              : T.colors.amber;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                background: T.colors.surface,
                border: `2px solid ${color}`,
                borderRadius: 14,
                padding: "30px 26px",
                textAlign: "center",
                opacity: interpolate(sp, [0, 0.35], [0, 1], CLAMP),
                transform: `translateY(${interpolate(sp, [0, 1], [28, 0], CLAMP)}px)`,
                boxShadow: "0 20px 60px rgba(0,0,0,0.7)",
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color, fontWeight: 700 }}>{b.indexLabel}</div>
              <div style={{ fontFamily: T.fonts.display, fontSize: 34, color: T.colors.text, marginTop: 10 }}>
                {b.title}
              </div>
              <div style={{ fontFamily: T.fonts.body, fontSize: 21, color: T.colors.textMuted, marginTop: 10 }}>
                {b.detail}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Tabular Animated Stat Counter (Partition1947 "36 Days" / "$19.1T" hero counter) */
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
  const p = interpolate(frame, [triggerFrame, triggerFrame + 32], [0, 1], {
    ...CLAMP,
    easing: T.ease.out,
  });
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
        boxShadow: "0 30px 90px rgba(0,0,0,0.75)",
        backdropFilter: "blur(10px)",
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
