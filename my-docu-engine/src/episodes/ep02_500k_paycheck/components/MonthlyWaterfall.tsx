import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, EP02, rollCounter } from "../theme";

type IconKind = "tax" | "home" | "school" | "car" | "card";

const DeductionIcon: React.FC<{ kind: IconKind; color: string }> = ({ kind, color }) => {
  const s = 34;
  switch (kind) {
    case "tax":
      return (
        <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
          <rect x="6" y="4" width="24" height="28" rx="3" stroke={color} strokeWidth="2.6" />
          <line x1="11" y1="12" x2="25" y2="12" stroke={color} strokeWidth="2.4" />
          <line x1="11" y1="18" x2="22" y2="18" stroke={color} strokeWidth="2.4" />
          <circle cx="22" cy="24" r="3.5" stroke={color} strokeWidth="2.2" />
        </svg>
      );
    case "home":
      return (
        <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
          <path d="M5 17L18 6L31 17" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 16V30H27V16" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="15" y="21" width="6" height="9" stroke={color} strokeWidth="2.2" />
        </svg>
      );
    case "school":
      return (
        <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
          <polygon points="18,6 32,13 18,20 4,13" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M10 16.5V25C10 25 14 28 18 28C22 28 26 25 26 25V16.5" stroke={color} strokeWidth="2.4" />
        </svg>
      );
    case "car":
      return (
        <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
          <path d="M6 21L9 13H27L30 21V27H6V21Z" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="11.5" cy="27" r="3" fill={EP02.colors.slateCard} stroke={color} strokeWidth="2.4" />
          <circle cx="24.5" cy="27" r="3" fill={EP02.colors.slateCard} stroke={color} strokeWidth="2.4" />
        </svg>
      );
    case "card":
      return (
        <svg width={s} height={s} viewBox="0 0 36 36" fill="none">
          <rect x="4" y="9" width="28" height="18" rx="3" stroke={color} strokeWidth="2.6" />
          <line x1="4" y1="15" x2="32" y2="15" stroke={color} strokeWidth="2.8" />
          <line x1="9" y1="22" x2="17" y2="22" stroke={color} strokeWidth="2.4" />
        </svg>
      );
  }
};

export const WATERFALL_STEPS: Array<{
  label: string;
  sub: string;
  deduct: number;
  icon: IconKind;
}> = [
  { label: "Federal, State & Local Taxes", sub: "Taken off the top before you touch a dime", deduct: 15000, icon: "tax" },
  { label: "Family Home + Prop. Tax", sub: "Top school district mortgage & insurance", deduct: 8500, icon: "home" },
  { label: "Childcare / Private School", sub: "Two kids full-time enrollment", deduct: 4500, icon: "school" },
  { label: "Cars, 401(k), Health & Living", sub: "2 financed cars, groceries, utilities, travel", deduct: 10000, icon: "car" },
  { label: "Surprise Bill / Buffer Gone", sub: "One roof repair -> credit card minimum", deduct: 3667, icon: "card" },
];

const GROSS_MONTHLY = 41667;

/**
 * Animated Vertical Monthly Cash-Flow Waterfall ($41,667 -> $0)
 * Red slash deductions + relatable human icons (NEVER a plain spreadsheet!).
 */
export const MonthlyWaterfall: React.FC<{
  activeStep: number; // 0 = gross only, 1..5 = deductions revealed
  stepFrame?: number;
  variant?: "16:9" | "9:16";
}> = ({ activeStep, stepFrame = 0, variant = "16:9" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const totalDeducted = WATERFALL_STEPS.slice(0, activeStep).reduce((s, x) => s + x.deduct, 0);
  const remaining = Math.max(0, GROSS_MONTHLY - totalDeducted);
  const pctLeft = remaining / GROSS_MONTHLY;
  const width = variant === "9:16" ? 800 : 1220;

  return (
    <div
      style={{
        width,
        padding: variant === "9:16" ? "24px 24px" : "28px 34px",
        borderRadius: 20,
        backgroundColor: "rgba(13, 19, 28, 0.90)",
        border: `1.5px solid ${EP02.colors.slateBorder}`,
        boxShadow: "0 28px 80px rgba(0,0,0,0.68)",
      }}
    >
      {/* Top live balance header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          paddingBottom: 16,
          borderBottom: `1px solid ${EP02.colors.slateBorderSoft}`,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: EP02.fonts.mono,
              fontSize: variant === "9:16" ? 14 : 16,
              letterSpacing: "0.24em",
              color: EP02.colors.gold,
            }}
          >
            $500,000 / YR • ILLUSTRATIVE NYC / SF MONTH
          </div>
          <div
            style={{
              fontFamily: EP02.fonts.serif,
              fontSize: variant === "9:16" ? 30 : 38,
              color: EP02.colors.white,
              marginTop: 2,
            }}
          >
            Monthly Paycheck Waterfall
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: EP02.fonts.mono, fontSize: 13, color: EP02.colors.steel }}>
            REMAINING CASH
          </div>
          <div
            style={{
              fontFamily: EP02.fonts.impact,
              fontSize: variant === "9:16" ? 44 : 56,
              fontWeight: 900,
              fontVariantNumeric: "tabular-nums",
              color: remaining <= 4000 ? EP02.colors.crimson : EP02.colors.goldBright,
              lineHeight: 1.0,
            }}
          >
            ${rollCounter(frame, stepFrame, remaining, 14, 0)}
          </div>
        </div>
      </div>

      {/* Live depleting bar */}
      <div
        style={{
          height: 18,
          marginTop: 18,
          marginBottom: 20,
          borderRadius: 99,
          backgroundColor: "rgba(217, 56, 58, 0.24)",
          overflow: "hidden",
          border: `1px solid ${EP02.colors.slateBorderSoft}`,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${Math.max(0, pctLeft * 100)}%`,
            borderRadius: 99,
            background:
              remaining <= 5000
                ? EP02.colors.crimson
                : `linear-gradient(90deg, ${EP02.colors.gold}, ${EP02.colors.goldBright})`,
            transition: "width 0.3s ease-out",
          }}
        />
      </div>

      {/* Rows with red slash deductions + pulsing mystery ? cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {WATERFALL_STEPS.map((row, idx) => {
          const revealed = idx < activeStep;
          const isCurrent = idx === activeStep - 1;
          const sp = revealed
            ? spring({ frame: Math.max(0, frame - (isCurrent ? stepFrame : 0)), fps, config: EP02.spring.snappy })
            : 0;
          const slashW = isCurrent
            ? interpolate(frame - stepFrame, [4, 18], [0, 100], CLAMP)
            : 100;

          return (
            <div
              key={row.label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: variant === "9:16" ? "13px 16px" : "15px 22px",
                borderRadius: 14,
                backgroundColor: revealed
                  ? isCurrent
                    ? "rgba(217, 56, 58, 0.16)"
                    : "rgba(19, 28, 42, 0.86)"
                  : "rgba(19, 28, 42, 0.44)",
                border: `1.5px solid ${
                  isCurrent
                    ? EP02.colors.crimson
                    : revealed
                    ? EP02.colors.slateBorderSoft
                    : "rgba(216,178,110,0.18)"
                }`,
                opacity: !revealed ? 0.52 : isCurrent ? 1 : 0.72,
                transform: isCurrent
                  ? `scale(${interpolate(sp, [0, 1], [0.97, 1.02], CLAMP)})`
                  : "scale(1)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: "rgba(7,11,18,0.68)",
                    border: `1px solid ${revealed ? EP02.colors.crimson : EP02.colors.slateBorder}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {revealed ? (
                    <DeductionIcon kind={row.icon} color={isCurrent ? EP02.colors.crimson : EP02.colors.gold} />
                  ) : (
                    <span
                      style={{
                        fontFamily: EP02.fonts.impact,
                        fontSize: 24,
                        color: EP02.colors.gold,
                        opacity: 0.65 + 0.3 * Math.sin(frame * 0.15 + idx),
                      }}
                    >
                      ?
                    </span>
                  )}
                </div>

                <div>
                  <div
                    style={{
                      fontFamily: EP02.fonts.body,
                      fontSize: variant === "9:16" ? 21 : 24,
                      fontWeight: 700,
                      color: revealed ? EP02.colors.white : EP02.colors.steel,
                    }}
                  >
                    {revealed ? row.label : `EXPENSE 0${idx + 1} • LOCKED`}
                  </div>
                  {variant === "16:9" && (
                    <div
                      style={{
                        fontFamily: EP02.fonts.mono,
                        fontSize: 13,
                        color: EP02.colors.steel,
                      }}
                    >
                      {revealed ? row.sub : "Waiting for spoken cue..."}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ position: "relative", textAlign: "right" }}>
                <div
                  style={{
                    fontFamily: EP02.fonts.impact,
                    fontSize: variant === "9:16" ? 24 : 30,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                    color: revealed ? EP02.colors.crimson : EP02.colors.steel,
                  }}
                >
                  {revealed ? `-$${row.deduct.toLocaleString("en-US")}` : "—"}
                </div>
                {revealed && (
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      bottom: -2,
                      height: 3,
                      width: `${slashW}%`,
                      backgroundColor: EP02.colors.crimson,
                      borderRadius: 99,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
