import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadArchivoBlack } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";

const { fontFamily: archivoFamily } = loadArchivoBlack("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const { fontFamily: dmSansFamily } = loadDMSans("normal", {
  weights: ["500", "700", "800"],
  subsets: ["latin"],
});

export const EP01_FONTS = {
  display: archivoFamily,
  body: dmSansFamily,
  mono: "'DejaVu Sans Mono', monospace",
};

export const EP01_COLORS = {
  bg: "#0B0D12",
  bgAlt: "#131720",
  paper: "#F3EDE2",
  paperDark: "#E4D9C6",
  ink: "#121316",
  white: "#F9F6F0",
  muted: "#A3ACB9",
  amber: "#F5B041",
  crimson: "#E63946",
  teal: "#2EC4B6",
  border: "rgba(245, 176, 65, 0.28)",
  borderSoft: "rgba(249, 246, 240, 0.14)",
} as const;

export type CaptionWord = {
  text: string;
  start: number;
  end: number;
};

export type CaptionPhrase = {
  start: number;
  end: number;
  text: string;
  words: CaptionWord[];
};

const POWER_RE =
  /^[\$£€]?\d[\d.,]*[KMB%]?$|^(zero|phantom|invisible|trap|late|debt|groceries|interest|apr|billion|trillion|half|broke|rules|pain|double|warning|check|shock|credit|missed)$/i;

const cleanToken = (s: string) => s.replace(/^[^\$£€A-Za-z0-9]+|[^A-Za-z0-9%]+$/g, "");

/** Viral studio-font kinetic captions:
 *  - ZERO dark background boxes
 *  - ZERO blurry neon glow
 *  - Crisp outline (paintOrder: stroke fill) + directional shadow
 *  - Active word: golden-amber (#F5B041)
 *  - Numbers & power words: bold crimson (#E63946) with tight spring scale-pop
 */
export const ViralKineticCaptions: React.FC<{
  phrases: CaptionPhrase[];
  bottom?: number;
  fontSize?: number;
}> = ({ phrases, bottom = 420, fontSize = 56 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const active = phrases.find((p) => sec >= p.start && sec <= p.end);
  if (!active) return null;

  const phraseIn = Math.max(0, Math.round((sec - active.start) * fps));
  const riseY = interpolate(phraseIn, [0, 6], [14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = interpolate(phraseIn, [0, 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 120,
        bottom,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 60,
        opacity: op,
        transform: `translateY(${riseY}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: "8px 20px",
          maxWidth: 880,
          textAlign: "center",
        }}
      >
        {active.words.map((w, idx) => {
          const isSpeaking = sec >= w.start && sec <= w.end + 0.08;
          const isPower = POWER_RE.test(cleanToken(w.text));
          const wordFrame = Math.max(0, Math.round((sec - w.start) * fps));
          const popSp =
            isSpeaking && isPower
              ? spring({
                  frame: wordFrame,
                  fps,
                  config: { damping: 13, stiffness: 280, mass: 0.5 },
                })
              : 0;
          const scale =
            isSpeaking && isPower
              ? 1 + 0.14 * Math.min(1.08, popSp)
              : isSpeaking
                ? 1.04
                : 1;
          const color = !isSpeaking
            ? EP01_COLORS.white
            : isPower
              ? EP01_COLORS.crimson
              : EP01_COLORS.amber;

          return (
            <span
              key={`${w.start}-${idx}`}
              style={{
                fontFamily: isPower ? EP01_FONTS.display : EP01_FONTS.body,
                fontWeight: isPower ? 400 : 800,
                fontSize: isPower ? fontSize + 4 : fontSize,
                lineHeight: 1.12,
                letterSpacing: isPower ? "0.01em" : "-0.02em",
                color,
                display: "inline-block",
                margin: isSpeaking && isPower ? "0 10px" : "0 2px",
                transform: `scale(${scale})`,
                transformOrigin: "center bottom",
                paintOrder: "stroke fill",
                WebkitTextStroke: "8px rgba(8, 10, 14, 0.96)",
                textShadow:
                  "0 5px 14px rgba(0,0,0,0.86), 0 2px 3px rgba(0,0,0,0.98)",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
