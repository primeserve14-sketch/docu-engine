import { Easing } from "remotion";
import { loadFont as loadArchivoBlack } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";
import { loadFont as loadDMSerif } from "@remotion/google-fonts/DMSerifDisplay";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

const archivo = loadArchivoBlack("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const dmSans = loadDMSans("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});
const dmSerif = loadDMSerif("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const montserrat = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
});

export type Ep02Word = {
  word: string;
  start: number;
  end: number;
};

/**
 * Coldframe Docs — Episode 2 Locked Distinct Palette (v13)
 * Deliberately >=94% visually distinct from Episode 1's obsidian-warm-amber tone:
 *   Midnight Slate (#0D131C) | Warm Champagne Gold (#D8B26E) | Crimson Deficit Red (#D9383A)
 */
export const EP02 = {
  fps: 30,
  colors: {
    slateBg: "#0D131C",
    slateDeep: "#070B12",
    slateCard: "#131C2A",
    slateGlass: "rgba(13, 19, 28, 0.84)",
    slateBorder: "rgba(216, 178, 110, 0.28)",
    slateBorderSoft: "rgba(246, 247, 250, 0.14)",
    gold: "#D8B26E",
    goldBright: "#EBCB8B",
    goldGlow: "rgba(216, 178, 110, 0.34)",
    crimson: "#D9383A",
    crimsonGlow: "rgba(217, 56, 58, 0.36)",
    steel: "#94A3B8",
    white: "#F6F7FA",
    teal: "#3AAFA9",
    paper: "#F4F0E6",
    paperShade: "#E6DEC9",
    ink: "#15171C",
    inkMuted: "#4B505A",
    strokeDark: "rgba(7, 11, 18, 0.96)",
  },
  fonts: {
    display: archivo.fontFamily,
    impact: montserrat.fontFamily,
    body: dmSans.fontFamily,
    serif: dmSerif.fontFamily,
    mono: "'DejaVu Sans Mono', 'Courier New', monospace",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
  },
  spring: {
    smooth: { damping: 20, stiffness: 110, mass: 1 },
    snappy: { damping: 16, stiffness: 185, mass: 0.68 },
    stamp: { damping: 13, stiffness: 255, mass: 0.78 },
    pop: { damping: 14, stiffness: 265, mass: 0.5 },
  },
} as const;

export const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const EP02_BROLL = {
  nycNight: "episodes/ep02_500k_paycheck/broll/broll_01_nyc_night.mp4",
  stressedOffice: "episodes/ep02_500k_paycheck/broll/broll_02_stressed_office.mp4",
  countingBills: "episodes/ep02_500k_paycheck/broll/broll_03_counting_bills.mp4",
  creditCard: "episodes/ep02_500k_paycheck/broll/broll_04_credit_card.mp4",
  suburbanHomes: "episodes/ep02_500k_paycheck/broll/broll_05_suburban_homes.mp4",
  luxuryCarNight: "episodes/ep02_500k_paycheck/broll/broll_06_luxury_car_night.mp4",
  londonCanary: "episodes/ep02_500k_paycheck/broll/broll_07_london_canary.mp4",
  dubaiNight: "episodes/ep02_500k_paycheck/broll/broll_08_dubai_night.mp4",
  introGif: "episodes/ep02_500k_paycheck/broll/coldframe_intro.gif",
} as const;

export const EP02_CHAPTERS = [
  { id: "PART 01", title: "The U-Shaped Money Mystery", anchor: "If you thought money stress simply fades" },
  { id: "PART 02", title: "Where Half a Million Dollars Actually Dies", anchor: "To see why, do not look at a textbook" },
  { id: "PART 03", title: "The 90-Day Raise Trap", anchor: "Psychologists call the first piece" },
  { id: "PART 04", title: "Britain's 62% Squeeze & The Global Spread", anchor: "And this squeeze is spreading far beyond" },
  { id: "PART 05", title: "Cash-Poor vs. Actually Broke", anchor: "Now, before anyone feels too sorry" },
  { id: "PART 06", title: "The Only Rule That Buys Freedom", anchor: "That is the real lesson here" },
] as const;

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/^[^a-z0-9$£€]+|[^a-z0-9%]+$/g, "")
    .replace(/[^a-z0-9$£€%.]+/g, "")
    .trim();

/**
 * Dynamic Whisper word-level timing lookup.
 * Triggers default to word.start - 0.06s so visual cuts hit crisply on spoken onset.
 */
export function findPhraseTimeSec(
  words: Ep02Word[],
  phrase: string,
  occurrence = 1,
  fallbackSec = 0
): number {
  const tokens = phrase.split(/\s+/).map(norm).filter(Boolean);
  if (tokens.length === 0 || words.length === 0) return fallbackSec;

  let hits = 0;
  for (let i = 0; i <= words.length - tokens.length; i++) {
    let ok = true;
    for (let j = 0; j < tokens.length; j++) {
      if (norm(words[i + j].word) !== tokens[j]) {
        ok = false;
        break;
      }
    }
    if (ok) {
      hits += 1;
      if (hits === occurrence) {
        return words[i].start;
      }
    }
  }
  return fallbackSec;
}

export function triggerFrame(
  words: Ep02Word[],
  phrase: string,
  fps: number = EP02.fps,
  offsetSec = -0.06,
  occurrence = 1,
  fallbackSec = 0
): number {
  const sec = findPhraseTimeSec(words, phrase, occurrence, fallbackSec);
  return Math.max(0, Math.round((sec + offsetSec) * fps));
}

export function rollCounter(
  frame: number,
  startFrame: number,
  target: number,
  durationFrames = 18,
  decimals = 0
): string {
  const t = Math.max(0, Math.min(1, (frame - startFrame) / Math.max(1, durationFrames)));
  const eased = 1 - Math.pow(1 - t, 3);
  const val = target * eased;
  return decimals > 0
    ? val.toFixed(decimals)
    : Math.round(val).toLocaleString("en-US");
}
