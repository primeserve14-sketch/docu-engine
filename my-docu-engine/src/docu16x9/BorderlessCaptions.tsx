import React, { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, DOCU_THEME as T } from "./theme";
import type { WhisperWord } from "./sync";

export type SuppressRange = {
  fromFrame: number;
  toFrame: number;
};

type CaptionChunk = {
  words: WhisperWord[];
  start: number;
  end: number;
};

const POWER_RE =
  /^[\$£€]?\d[\d.,]*[KMBT%]?$|^(broke|trap|cliff|zero|zero-interest|taxed|vanished|myth|crash|hidden|phantom|debt|insane|double|doubled|half|shadow|silent|billion|billions|trillion|late|thirty-six|sixty|shatters|regulated|loophole|villain|stacking|borrows|calm)$/i;

const ORPHAN_END = /^(of|to|the|a|an|in|on|for|and|but|at|by|from|with)$/i;

function chunkWords(words: WhisperWord[], maxWords = 6, maxChars = 40): CaptionChunk[] {
  const chunks: CaptionChunk[] = [];
  let buf: WhisperWord[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = words[i + 1];
    buf.push(w);
    const chars = buf.map((x) => x.word).join(" ").length;
    const gap = next ? next.start - w.end : 99;
    const hardPunct = /[.?!—]$/.test(w.word);
    const softPunct = /[,;:]$/.test(w.word);
    const hitLimit = buf.length >= maxWords || chars >= maxChars;
    const avoidOrphan =
      hitLimit && next && ORPHAN_END.test(w.word) && buf.length < maxWords + 1;

    if (!next || hardPunct || gap > 0.62 || (softPunct && buf.length >= 3) || (hitLimit && !avoidOrphan)) {
      chunks.push({
        words: buf,
        start: buf[0].start,
        // Bridge micro-pauses up to 0.60s so captions stay rock-steady without flicker!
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
 * Borderless Studio-Font Kinetic Captions (ZERO ugly dark boxes, ZERO blurry neon glow).
 * - Font: DM Sans Bold (Archivo Black optional)
 * - Active spoken word: golden-amber (#F5B041)
 * - Numbers & power words: bold crimson red (#E63946) with crisp spring scale-pop
 * - Automatically suppressed during KineticPunchline ranges so nothing overlaps.
 */
export const BorderlessCaptions: React.FC<{
  words: WhisperWord[];
  suppressRanges?: SuppressRange[];
  fontSize?: number;
  bottomPx?: number;
}> = ({ words, suppressRanges = [], fontSize = 46, bottomPx = 56 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const suppressed = suppressRanges.some((r) => frame >= r.fromFrame && frame <= r.toFrame);
  const chunks = useMemo(() => chunkWords(words), [words]);
  const active = useMemo(
    () => chunks.find((c) => sec >= c.start && sec <= c.end),
    [chunks, sec]
  );

  if (suppressed || !active) return null;

  const localFrames = Math.max(0, Math.round((sec - active.start) * fps));
  const op = interpolate(localFrames, [0, 5], [0, 1], { ...CLAMP, easing: T.ease.out });

  return (
    <div
      style={{
        position: "absolute",
        left: 110,
        right: 110,
        bottom: bottomPx,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 70,
        opacity: op,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          gap: "4px 14px",
          maxWidth: 1520,
        }}
      >
        {active.words.map((w, i) => {
          const clean = w.word.replace(/^[^a-zA-Z0-9$£€]+|[^a-zA-Z0-9%]+$/g, "");
          const isSpeaking = sec >= w.start && sec <= w.end + 0.05;
          const isPower = POWER_RE.test(clean);
          const popLocal = Math.max(0, Math.round((sec - w.start) * fps));
          const popSp =
            isSpeaking && isPower
              ? spring({ frame: popLocal, fps, config: T.spring.pop })
              : 0;
          const color = !isSpeaking
            ? T.colors.text
            : isPower
            ? T.colors.crimson
            : T.colors.amber;
          const scale = isSpeaking && isPower ? 1 + 0.12 * popSp : isSpeaking ? 1.03 : 1;

          return (
            <span
              key={`${w.start}-${i}`}
              style={{
                fontFamily: isPower && isSpeaking ? T.fonts.display : T.fonts.body,
                fontSize: isPower && isSpeaking ? fontSize + 2 : fontSize,
                fontWeight: 700,
                lineHeight: 1.24,
                color,
                display: "inline-block",
                margin: isPower && isSpeaking ? "0 6px" : "0",
                transform: `scale(${scale})`,
                WebkitTextStroke: `3px ${T.colors.strokeDark}`,
                paintOrder: "stroke fill",
                textShadow:
                  "0 4px 14px rgba(0,0,0,0.86), 0 1px 3px rgba(0,0,0,0.98)",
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
