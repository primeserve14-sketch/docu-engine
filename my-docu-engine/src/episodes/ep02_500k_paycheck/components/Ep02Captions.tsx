import React, { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, EP02, type Ep02Word } from "../theme";

export type SuppressWindow = {
  fromFrame: number;
  toFrame: number;
};

type Chunk = {
  words: Ep02Word[];
  start: number;
  end: number;
};

const POWER_WORD_RE =
  /^[\$£€]?\d[\d.,]*[KMBT%]?$|^(half|million|vanish|bizarre|trap|handcuffs|hedonic|treadmill|squeeze|broke|cash-poor|bonus|freedom|boring|housing|mortgage|minimum|delayed|zero|surplus|ninety-five|sixty-two|forty-six|thirty-six|sixty|eighty|forty-five)$/i;

const ORPHAN_END = /^(of|to|the|a|an|in|on|for|and|but|at|by|from|with)$/i;

function buildChunks(words: Ep02Word[], maxWords: number, maxChars: number): Chunk[] {
  const chunks: Chunk[] = [];
  let buf: Ep02Word[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = words[i + 1];
    buf.push(w);
    const chars = buf.map((x) => x.word).join(" ").length;
    const gap = next ? next.start - w.end : 99;
    const hardPunct = /[.?!—]$/.test(w.word);
    const softPunct = /[,;:]$/.test(w.word);
    const hitLimit = buf.length >= maxWords || chars >= maxChars;
    const avoidOrphan = hitLimit && next && ORPHAN_END.test(w.word) && buf.length < maxWords + 1;

    if (!next || hardPunct || gap > 0.62 || (softPunct && buf.length >= 3) || (hitLimit && !avoidOrphan)) {
      chunks.push({
        words: buf,
        start: buf[0].start,
        // Bridge micro-pauses up to 0.6s so captions stay rock-solid without flicker
        end: next
          ? next.start - buf[buf.length - 1].end <= 0.62
            ? next.start
            : buf[buf.length - 1].end + 0.45
          : buf[buf.length - 1].end + 0.55,
      });
      buf = [];
    }
  }
  return chunks;
}

/**
 * Word-synced borderless viral kinetic captions (Connected TV + Mute-Test readable).
 * - Synced to Whisper words with -0.06s onset lead.
 * - ZERO ugly dark background rectangle.
 * - Auto-hides during giant kinetic takeovers, chapter cards, intro sting, or full-screen stat cards.
 */
export const Ep02Captions: React.FC<{
  words: Ep02Word[];
  suppressWindows?: SuppressWindow[];
  variant?: "16:9" | "9:16";
  leadSec?: number;
}> = ({ words, suppressWindows = [], variant = "16:9", leadSec = 0.06 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps + leadSec;

  const suppressed = suppressWindows.some((w) => frame >= w.fromFrame && frame <= w.toFrame);
  const maxWords = variant === "9:16" ? 3 : 6;
  const maxChars = variant === "9:16" ? 20 : 40;
  const chunks = useMemo(() => buildChunks(words, maxWords, maxChars), [words, maxWords, maxChars]);
  const active = useMemo(() => chunks.find((c) => sec >= c.start && sec <= c.end), [chunks, sec]);

  if (suppressed || !active) return null;

  const localFrames = Math.max(0, Math.round((sec - active.start) * fps));
  const op = interpolate(localFrames, [0, 4], [0, 1], { ...CLAMP, easing: EP02.ease.out });
  const fontSize = variant === "9:16" ? 56 : 46;

  return (
    <div
      style={
        variant === "9:16"
          ? {
              // Dual-platform safe zone: clears bottom 22% (y<=1497) & right 15% (x<=918)
              position: "absolute",
              left: 72,
              right: 170,
              top: 1120,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
              zIndex: 76,
              opacity: op,
            }
          : {
              position: "absolute",
              left: 110,
              right: 110,
              bottom: 58,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
              zIndex: 76,
              opacity: op,
            }
      }
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: variant === "9:16" ? "6px 14px" : "4px 14px",
          maxWidth: variant === "9:16" ? 820 : 1520,
          textAlign: "center",
        }}
      >
        {active.words.map((w, i) => {
          const clean = w.word.replace(/^[^a-zA-Z0-9$£€]+|[^a-zA-Z0-9%]+$/g, "");
          const isSpeaking = sec >= w.start && sec <= w.end + 0.05;
          const isPower = POWER_WORD_RE.test(clean);
          const popFrames = Math.max(0, Math.round((sec - w.start) * fps));
          const popSp =
            isSpeaking && isPower
              ? spring({ frame: popFrames, fps, config: EP02.spring.pop })
              : 0;
          const color = !isSpeaking
            ? EP02.colors.white
            : isPower
            ? EP02.colors.crimson
            : EP02.colors.goldBright;
          const scale = isSpeaking && isPower ? 1 + 0.14 * popSp : isSpeaking ? 1.04 : 1;

          return (
            <span
              key={`${w.start}-${i}`}
              style={{
                fontFamily: variant === "9:16" || (isPower && isSpeaking) ? EP02.fonts.impact : EP02.fonts.body,
                fontSize: isPower && isSpeaking ? fontSize + 4 : fontSize,
                fontWeight: variant === "9:16" ? 900 : 700,
                textTransform: variant === "9:16" ? "uppercase" : "none",
                lineHeight: 1.18,
                color,
                display: "inline-block",
                margin: isPower && isSpeaking ? "0 5px" : "0",
                transform: `scale(${scale})`,
                WebkitTextStroke: `${variant === "9:16" ? 4 : 3}px ${EP02.colors.strokeDark}`,
                paintOrder: "stroke fill",
                textShadow: "0 5px 16px rgba(0,0,0,0.90), 0 1px 4px rgba(0,0,0,0.98)",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
