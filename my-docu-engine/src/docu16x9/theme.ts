import { Easing } from "remotion";
import { loadFont as loadArchivoBlack } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";

const archivo = loadArchivoBlack("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const dmSans = loadDMSans("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});
const playfair = loadPlayfair("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

/**
 * Locked 16:9 Documentary Theme (Partition1947 x Johnny Harris x MagnatesMedia)
 * Palette: Obsidian (#0B0907), Archival Paper (#F4F0E6), Golden-Amber (#F5B041), Crimson (#E63946)
 */
export const DOCU_THEME = {
  colors: {
    bg: "#0B0907",
    bgDeep: "#050403",
    surface: "rgba(18, 14, 10, 0.90)",
    surfaceSolid: "#14100B",
    paper: "#F4F0E6",
    paperDark: "#E4D9C4",
    ink: "#16110C",
    inkMuted: "#4E4234",
    text: "#F8F5EF",
    textMuted: "#C8BDA8",
    amber: "#F5B041",
    crimson: "#E63946",
    teal: "#3AAFA9",
    border: "rgba(245, 176, 65, 0.30)",
    borderSoft: "rgba(248, 245, 239, 0.16)",
    strokeDark: "rgba(10, 9, 8, 0.94)",
  },
  fonts: {
    display: archivo.fontFamily,
    body: dmSans.fontFamily,
    serif: playfair.fontFamily,
    mono: "'DejaVu Sans Mono', 'Courier New', monospace",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    cam: Easing.inOut(Easing.cubic),
  },
  spring: {
    smooth: { damping: 20, stiffness: 110, mass: 1 },
    snappy: { damping: 16, stiffness: 180, mass: 0.68 },
    stamp: { damping: 13, stiffness: 250, mass: 0.78 },
    pop: { damping: 14, stiffness: 260, mass: 0.5 },
  },
  safe: {
    x: 84,
    top: 48,
    bottom: 58,
    stageBottom: 860,
    captionTop: 880,
  },
} as const;

export const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
