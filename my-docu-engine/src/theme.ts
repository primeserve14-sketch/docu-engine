// theme.ts — single source of truth for Mighty Monk documentary style
import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#0A0806",
    bgAlt: "#14100C",
    primary: "#E8A33D",      // Gold — hero color for callouts
    accent: "#C96B2A",       // Burnt orange
    text: "#F5F0E8",         // Warm off-white
    textDim: "#B8A890",      // Muted warm
    glow: "rgba(232, 163, 61, 0.5)",
    cardBg: "rgba(20, 16, 12, 0.85)",
    cardBorder: "rgba(232, 163, 61, 0.15)",
  },
  fonts: {
    display: "Clash Display",
    body: "Inter",
    mono: "JetBrains Mono",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
    dataCallout: { damping: 12, stiffness: 140, mass: 0.8 },
  },
} as const;