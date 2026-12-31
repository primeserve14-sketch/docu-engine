import React from "react";
import { useCurrentFrame } from "remotion";
import { EP02 } from "../theme";

export type CityColumn = {
  code: string;
  city: string;
  flagLabel: string;
  headlineStat: string;
  subStat: string;
  trapLabel: string;
  source: string;
  accent: "crimson" | "gold" | "teal";
};

export const GLOBAL_COLUMNS: CityColumn[] = [
  {
    code: "US",
    city: "New York / SF",
    flagLabel: "UNITED STATES",
    headlineStat: "36.6%",
    subStat: "$500K+ paycheck-to-paycheck",
    trapLabel: "Housing + Childcare + Min CC (46%)",
    source: "Goldman Sachs AM • Oct 2026",
    accent: "crimson",
  },
  {
    code: "UK",
    city: "London",
    flagLabel: "UNITED KINGDOM",
    headlineStat: "62%",
    subStat: "Effective marginal tax (£100K–£125K)",
    trapLabel: "2M+ taxpayers • £7.6K kept of £20K bonus",
    source: "HMRC / GOV.UK • 2026/27",
    accent: "gold",
  },
  {
    code: "UAE",
    city: "Dubai",
    flagLabel: "ZERO-TAX HUB",
    headlineStat: "0%",
    subStat: "Income tax — #1 wealth hub",
    trapLabel: "Rent, intl schools & status eat surplus",
    source: "Henley Migration Report • 2026",
    accent: "teal",
  },
];

/**
 * US / UK / Dubai split-screen comparison panel with:
 * - Spotlight Dimming (100% + 1.03x active vs 55% inactive)
 * - Pulsing `?` mystery card placeholders for unrevealed columns (zero blank voids!).
 */
export const GlobalComparisonPanel: React.FC<{
  revealedCount: number; // 1..3
  activeIndex: number;   // 0..2
  variant?: "16:9" | "9:16";
}> = ({ revealedCount, activeIndex, variant = "16:9" }) => {
  const frame = useCurrentFrame();

  const accentMap = {
    crimson: EP02.colors.crimson,
    gold: EP02.colors.gold,
    teal: EP02.colors.teal,
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: variant === "9:16" ? "column" : "row",
        gap: variant === "9:16" ? 18 : 26,
        width: variant === "9:16" ? 800 : 1480,
      }}
    >
      {GLOBAL_COLUMNS.map((col, idx) => {
        const revealed = idx < revealedCount;
        const isActive = idx === activeIndex && revealed;
        const color = accentMap[col.accent];
        const pulse = 0.6 + 0.35 * Math.sin(frame * 0.14 + idx * 1.4);

        return (
          <div
            key={col.code}
            style={{
              flex: 1,
              padding: variant === "9:16" ? "22px 24px" : "34px 30px",
              borderRadius: 20,
              backgroundColor: revealed
                ? "rgba(13, 19, 28, 0.90)"
                : "rgba(13, 19, 28, 0.54)",
              border: `2px solid ${
                isActive ? color : revealed ? EP02.colors.slateBorderSoft : EP02.colors.slateBorder
              }`,
              boxShadow: isActive
                ? `0 22px 64px rgba(0,0,0,0.72), 0 0 28px ${color}33`
                : "0 16px 42px rgba(0,0,0,0.52)",
              opacity: !revealed ? 0.68 : isActive ? 1 : 0.55,
              transform: isActive ? "scale(1.03)" : "scale(1)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: variant === "9:16" ? 170 : 370,
            }}
          >
            {revealed ? (
              <>
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: EP02.fonts.mono,
                        fontSize: 15,
                        letterSpacing: "0.22em",
                        color,
                      }}
                    >
                      {col.flagLabel}
                    </span>
                    <span
                      style={{
                        fontFamily: EP02.fonts.mono,
                        fontSize: 14,
                        padding: "3px 10px",
                        borderRadius: 99,
                        backgroundColor: `${color}22`,
                        color,
                      }}
                    >
                      {col.code}
                    </span>
                  </div>

                  <div
                    style={{
                      fontFamily: EP02.fonts.serif,
                      fontSize: variant === "9:16" ? 30 : 38,
                      color: EP02.colors.white,
                      marginTop: 8,
                    }}
                  >
                    {col.city}
                  </div>

                  <div
                    style={{
                      fontFamily: EP02.fonts.impact,
                      fontSize: variant === "9:16" ? 54 : 84,
                      fontWeight: 900,
                      fontVariantNumeric: "tabular-nums",
                      color,
                      lineHeight: 1.0,
                      marginTop: variant === "9:16" ? 8 : 22,
                    }}
                  >
                    {col.headlineStat}
                  </div>

                  <div
                    style={{
                      fontFamily: EP02.fonts.body,
                      fontSize: variant === "9:16" ? 18 : 22,
                      fontWeight: 700,
                      color: EP02.colors.white,
                      marginTop: 10,
                    }}
                  >
                    {col.subStat}
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 18,
                    paddingTop: 14,
                    borderTop: `1px solid ${EP02.colors.slateBorderSoft}`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: EP02.fonts.body,
                      fontSize: variant === "9:16" ? 15 : 17,
                      color: EP02.colors.goldBright,
                      fontWeight: 600,
                    }}
                  >
                    {col.trapLabel}
                  </div>
                  <div
                    style={{
                      fontFamily: EP02.fonts.mono,
                      fontSize: 12,
                      color: EP02.colors.steel,
                      marginTop: 6,
                    }}
                  >
                    {col.source}
                  </div>
                </div>
              </>
            ) : (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: "50%",
                    border: `2px dashed ${EP02.colors.gold}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pulse,
                  }}
                >
                  <span style={{ fontFamily: EP02.fonts.impact, fontSize: 36, color: EP02.colors.gold }}>
                    ?
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: EP02.fonts.mono,
                    fontSize: 15,
                    letterSpacing: "0.22em",
                    color: EP02.colors.steel,
                  }}
                >
                  CITY 0{idx + 1} • REVEALING
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
