import { Easing } from "remotion";

export const P47_THEME = {
  colors: {
    bg: "#090705",
    bgDeep: "#040302",
    surface: "rgba(18, 13, 9, 0.90)",
    surfaceSolid: "#140F0B",
    paper: "#EFE3CC",
    paperDark: "#DFCFAF",
    ink: "#16110C",
    inkMuted: "#4D4032",
    text: "#F7F1E5",
    textMuted: "#C2B39B",
    gold: "#E8A838",      // Primary archival accent (one hero color per scene)
    crimson: "#D9383A",   // Radcliffe border line / dramatic event accent
    teal: "#3AAFA9",      // Secondary map/timeline differentiation
    border: "rgba(232, 168, 56, 0.28)",
    borderSoft: "rgba(247, 241, 229, 0.14)",
  },
  fonts: {
    hindi: "'Noto Sans Devanagari', 'FreeSans', sans-serif",
    hindiSerif: "'Noto Serif Devanagari', 'FreeSerif', serif",
    mono: "'DejaVu Sans Mono', 'Courier New', monospace",
    display: "'Noto Sans Devanagari', 'DejaVu Sans', sans-serif",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    cam: Easing.inOut(Easing.cubic),
  },
  spring: {
    smooth: { damping: 20, stiffness: 110, mass: 1 },
    snappy: { damping: 16, stiffness: 170, mass: 0.7 },
    stamp: { damping: 13, stiffness: 240, mass: 0.8 },
  },
  safe: {
    x: 84,
    top: 56,
    bottom: 64,
  },
} as const;

export const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
