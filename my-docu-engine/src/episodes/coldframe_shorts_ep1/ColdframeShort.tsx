import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadDMSerif } from "@remotion/google-fonts/DMSerifDisplay";

const mont = loadMontserrat("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const dmSerif = loadDMSerif("normal", { weights: ["400"], subsets: ["latin"] });

export const SHORT_FONT_BOLD = mont.fontFamily;
export const SHORT_FONT_SERIF = dmSerif.fontFamily;

export type WordTiming = { word: string; start: number; end: number };

export type PanKeyframe = {
  tSec: number;   // relative to Act 2 start
  panPct: number; // 0 = far left, 50 = center, 100 = far right
  zoom?: number;  // 1.0 = full width, 1.08..1.35 = tighter punch-in on cutout/host
};

export type ShortSpec = {
  id: "short01" | "short02" | "short03";
  outName: string;
  headlineLines: string[];
  highlightWord: string;
  contextTag: string;
  audioFile: string;
  act2VideoFile: string;
  totalSec: number;
  act2StartSec: number;
  act2EndSec: number;
  act3StartSec: number;
  words: WordTiming[];
  panKeyframes: PanKeyframe[];
  heroKind: "split100" | "late47" | "hidden150";
};

const CLAMP = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

// Strict 2026 Dual-Platform Safe Zone (Instagram Reels + YouTube Shorts + 3:4/4:5 profile grids)
const SAFE_LEFT = 120;
const SAFE_WIDTH = 768; // 120 -> 888
const SAFE_TOP = 288;

const GOLD = "#FFB800";
const GOLD_LINE = "#E5A93C";
const CRIMSON = "#FF3B30";
const OBSIDIAN = "#0B0D10";
const PAPER = "#F4F0E6";

const POWER_WORD_RE =
  /^[\$£€]?\d[\d.,]*[KMBT%]?$|^(free|brain|hack|miss|missed|billions|billion|zero|0%|47%|150b|\$150b|\$100|invisible|banks|enough|flinches|pain|paying|brake|pedal|trap|cracked|crackdown|regulated|loophole|fascinating|klarna|affirm|afterpay|paypal|fca|london|uk|united|kingdom|2026|10|documentary|coldframe)$/i;

type CapGroup = { words: WordTiming[]; start: number; end: number };

function buildCaptionGroups(words: WordTiming[]): CapGroup[] {
  const groups: CapGroup[] = [];
  let buf: WordTiming[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const nxt = words[i + 1];
    buf.push(w);
    const gap = nxt ? nxt.start - w.end : 99;
    const hard = /[.?!]$/.test(w.word);
    const soft = /[,;:]$/.test(w.word);
    if (!nxt || buf.length >= 3 || gap > 0.45 || hard || (soft && buf.length >= 2)) {
      groups.push({
        words: buf,
        start: buf[0].start,
        end: nxt
          ? nxt.start - buf[buf.length - 1].end <= 0.45
            ? nxt.start
            : buf[buf.length - 1].end + 0.35
          : buf[buf.length - 1].end + 0.45,
      });
      buf = [];
    }
  }
  return groups;
}

const KineticShortCaptions: React.FC<{
  words: WordTiming[];
  topPx?: number;
}> = ({ words, topPx = 1045 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const groups = useMemo(() => buildCaptionGroups(words), [words]);
  const active = groups.find((g) => sec >= g.start && sec <= g.end);
  if (!active) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_LEFT,
        width: SAFE_WIDTH,
        top: topPx,
        minHeight: 160,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "center",
        alignItems: "center",
        gap: "8px 22px",
        zIndex: 90,
        pointerEvents: "none",
      }}
    >
      {active.words.map((w, i) => {
        const clean = w.word.replace(/^[^a-zA-Z0-9$£€%]+|[^a-zA-Z0-9%]+$/g, "");
        const isNow = sec >= w.start && sec <= w.end + 0.08;
        const isPower = POWER_WORD_RE.test(clean);
        const popF = Math.max(0, Math.round((sec - w.start) * fps));
        const sp = isNow && isPower ? spring({ frame: popF, fps, config: { damping: 14, stiffness: 260, mass: 0.7 } }) : 0;
        const color = isNow ? (isPower ? CRIMSON : GOLD) : "#FFFFFF";
        const scale = isNow ? (isPower ? 1 + 0.14 * sp : 1.04) : 1;

        return (
          <span
            key={`${w.start}-${i}`}
            style={{
              fontFamily: SHORT_FONT_BOLD,
              fontSize: 48,
              fontWeight: 900,
              textTransform: "uppercase",
              lineHeight: 1.12,
              letterSpacing: "0.01em",
              color,
              display: "inline-block",
              transform: `scale(${scale})`,
              transformOrigin: "center center",
              WebkitTextStroke: "6px rgba(0,0,0,0.96)",
              paintOrder: "stroke fill",
              textShadow: "0 8px 24px rgba(0,0,0,0.92), 0 2px 6px rgba(0,0,0,1)",
              padding: "0 4px",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

/** Subtle film grain SVG texture (organic cinema feel, never sterile) */
const FilmGrain: React.FC = () => {
  const frame = useCurrentFrame();
  const ox = (frame * 37) % 100;
  const oy = (frame * 23) % 100;
  return (
    <AbsoluteFill style={{ opacity: 0.045, pointerEvents: "none", zIndex: 95, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id="cg">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={frame % 12} />
        </filter>
        <rect x={-ox} y={-oy} width="120%" height="120%" filter="url(#cg)" />
      </svg>
    </AbsoluteFill>
  );
};

/** 3D-tilted animated visual prop for Act 1 so Frame 1 hooks instantly! */
const Act1HeroProp: React.FC<{ kind: ShortSpec["heroKind"] }> = ({ kind }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tiltY = Math.sin(frame / 18) * 6.5;
  const tiltX = 4 + Math.cos(frame / 24) * 3;
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
  const barP = interpolate(frame, [4, 28], [0, 1], CLAMP);

  if (kind === "split100") {
    return (
      <div
        style={{
          width: "100%",
          perspective: 1100,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 680,
            background: "linear-gradient(145deg, rgba(24,26,32,0.96), rgba(14,15,19,0.96))",
            border: `2.5px solid ${GOLD_LINE}`,
            borderRadius: 22,
            padding: "28px 34px",
            boxShadow: "0 34px 80px rgba(0,0,0,0.85), 0 0 42px rgba(229,169,60,0.22)",
            transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${interpolate(pop, [0, 1], [0.94, 1], CLAMP)})`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 18, letterSpacing: "0.18em", color: GOLD }}>
              CHECKOUT ILLUSION
            </span>
            <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 16, color: "#4DE0D5", letterSpacing: "0.14em" }}>
              0% APR
            </span>
          </div>
          <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 82, color: "#FFFFFF", marginTop: 8, letterSpacing: "-0.02em", lineHeight: 1 }}>
            $100
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            {[0, 1, 2, 3].map((k) => {
              const kp = interpolate(frame, [k * 5, k * 5 + 10], [0, 1], CLAMP);
              return (
                <div
                  key={k}
                  style={{
                    flex: 1,
                    background: kp > 0.2 ? "rgba(255,184,0,0.2)" : "rgba(255,255,255,0.06)",
                    border: `2px solid ${kp > 0.2 ? GOLD : "rgba(255,255,255,0.18)"}`,
                    borderRadius: 12,
                    padding: "14px 6px",
                    textAlign: "center",
                    transform: `translateY(${(1 - kp) * 14}px)`,
                  }}
                >
                  <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 28, color: GOLD }}>$25</div>
                  <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 12, color: "#C8CCD4", marginTop: 2 }}>
                    WK {k * 2 + 1}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (kind === "late47") {
    return (
      <div style={{ width: "100%", perspective: 1100, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: 680,
            background: "linear-gradient(145deg, rgba(28,16,18,0.96), rgba(14,12,14,0.96))",
            border: `2.5px solid ${CRIMSON}`,
            borderRadius: 22,
            padding: "30px 34px",
            boxShadow: "0 34px 80px rgba(0,0,0,0.85), 0 0 42px rgba(255,59,48,0.25)",
            transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${interpolate(pop, [0, 1], [0.94, 1], CLAMP)})`,
          }}
        >
          <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 18, letterSpacing: "0.18em", color: "#FF9CA0" }}>
            LENDINGTREE 2026 DATA
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8 }}>
            <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 96, color: CRIMSON, lineHeight: 1 }}>
              {Math.round(47 * barP)}%
            </span>
            <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 28, color: "#FFFFFF", textTransform: "uppercase" }}>
              Paid Late
            </span>
          </div>
          <div style={{ width: "100%", height: 22, background: "rgba(255,255,255,0.12)", borderRadius: 99, marginTop: 18, overflow: "hidden" }}>
            <div style={{ width: `${47 * 1.45 * barP}%`, height: "100%", background: `linear-gradient(90deg, ${GOLD}, ${CRIMSON})`, borderRadius: 99 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontFamily: SHORT_FONT_BOLD, fontSize: 17, color: "#D6DAE2" }}>
            <span>YET REVENUE:</span>
            <span style={{ color: GOLD }}>BILLIONS / YEAR</span>
          </div>
        </div>
      </div>
    );
  }

  // hidden150
  const scanX = interpolate(frame % 60, [0, 60], [-10, 110], CLAMP);
  return (
    <div style={{ width: "100%", perspective: 1100, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: 680,
          background: "linear-gradient(145deg, rgba(20,22,28,0.96), rgba(11,13,16,0.96))",
          border: `2.5px solid ${GOLD_LINE}`,
          borderRadius: 22,
          padding: "30px 34px",
          boxShadow: "0 34px 80px rgba(0,0,0,0.85), 0 0 42px rgba(229,169,60,0.22)",
          transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${interpolate(pop, [0, 1], [0.94, 1], CLAMP)})`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${scanX}%`,
            width: 3,
            background: "rgba(255,59,48,0.65)",
            boxShadow: "0 0 22px rgba(255,59,48,0.8)",
          }}
        />
        <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 18, letterSpacing: "0.18em", color: CRIMSON }}>
          OFF CREDIT REPORTS
        </div>
        <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 88, color: GOLD, lineHeight: 1.02, marginTop: 10 }}>
          ${Math.round(150 * barP)}B+
        </div>
        <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 24, color: "#FFFFFF", marginTop: 10 }}>
          INVISIBLE PHANTOM DEBT
        </div>
        <div style={{ marginTop: 16, display: "inline-block", border: `2px solid ${CRIMSON}`, borderRadius: 10, padding: "8px 18px", fontFamily: SHORT_FONT_BOLD, fontSize: 17, color: "#FFC2C4", letterSpacing: "0.12em" }}>
          🇬🇧 UK FCA STEPPED IN • JULY 2026
        </div>
      </div>
    </div>
  );
};

export const ColdframeShort: React.FC<{ spec: ShortSpec }> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const isAct1 = sec < spec.act2StartSec;
  const isAct2 = sec >= spec.act2StartSec && sec < spec.act3StartSec;
  const isAct3 = sec >= spec.act3StartSec;

  const progPct = interpolate(sec, [0, spec.totalSec], [0, 100], CLAMP);

  // Smooth smart-pan across Act 2 (cropped 1920x950 source -> seamless full-bleed editorial canvas)
  const act2LocalSec = Math.max(0, sec - spec.act2StartSec);
  const kfs = spec.panKeyframes;
  let panPct = 50;
  let act2Zoom = 1.06;
  if (kfs.length >= 2) {
    panPct = interpolate(
      act2LocalSec,
      kfs.map((k) => k.tSec),
      kfs.map((k) => k.panPct),
      CLAMP
    );
    act2Zoom = interpolate(
      act2LocalSec,
      kfs.map((k) => k.tSec),
      kfs.map((k) => k.zoom ?? 1.08),
      CLAMP
    );
  }
  // Gentle living push-in motion across Act 2
  const gentlePush = 1 + 0.03 * interpolate(act2LocalSec, [0, spec.act2EndSec - spec.act2StartSec], [0, 1], CLAMP);

  // Act 1->2 & 2->3 subtle golden flash transitions (0.18s)
  const flash1 = interpolate(Math.abs(sec - spec.act2StartSec), [0, 0.18], [0.55, 0], CLAMP);
  const flash2 = interpolate(Math.abs(sec - spec.act3StartSec), [0, 0.18], [0.55, 0], CLAMP);

  // Act 3 End-Screen animations
  const act3F = Math.max(0, frame - Math.round(spec.act3StartSec * fps));
  const cdSp = spring({ frame: act3F, fps, config: { damping: 14, stiffness: 180 } });
  const ctaPulse = 1 + 0.03 * Math.sin(act3F / 8);

  return (
    <AbsoluteFill style={{ background: OBSIDIAN, overflow: "hidden" }}>
      <Audio src={staticFile(spec.audioFile)} volume={1} />

      {/* ================= ACT 1: NATIVE 9:16 DARK-EDITORIAL HOOK (INSTANT FRAME 1!) ================= */}
      {isAct1 && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(ellipse at 47% 40%, #1F1B14 0%, #0E1015 58%, #07080B 100%)",
          }}
        >
          {/* Drifting 3D editorial grid */}
          <AbsoluteFill
            style={{
              backgroundImage:
                "linear-gradient(rgba(229,169,60,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(229,169,60,0.06) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              transform: `scale(${interpolate(sec, [0, spec.act2StartSec], [1.0, 1.12], CLAMP)}) perspective(900px) rotateX(8deg)`,
            }}
          />

          {/* Top Coldframe branding + Context tag strictly inside safe zone */}
          <div
            style={{
              position: "absolute",
              left: SAFE_LEFT,
              width: SAFE_WIDTH,
              top: SAFE_TOP + 8,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 10, height: 10, borderRadius: 99, background: CRIMSON, boxShadow: `0 0 12px ${CRIMSON}` }} />
              <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 18, letterSpacing: "0.24em", color: PAPER }}>
                COLDFRAME DOCS
              </span>
            </div>

            <div
              style={{
                border: `1.5px solid ${GOLD_LINE}`,
                background: "rgba(229,169,60,0.14)",
                borderRadius: 99,
                padding: "8px 22px",
                fontFamily: SHORT_FONT_BOLD,
                fontSize: 16,
                letterSpacing: "0.14em",
                color: GOLD,
                textAlign: "center",
              }}
            >
              {spec.contextTag}
            </div>

            {/* Bold Kinetic Headline (Instant Frame 1 readability!) */}
            <div
              style={{
                marginTop: 8,
                fontFamily: SHORT_FONT_BOLD,
                fontSize: 58,
                fontWeight: 900,
                lineHeight: 1.03,
                textAlign: "center",
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
                color: "#FFFFFF",
                textShadow: "0 12px 32px rgba(0,0,0,0.88)",
              }}
            >
              {spec.headlineLines.map((ln, idx) => {
                const hi = ln.toUpperCase().includes(spec.highlightWord.toUpperCase());
                return (
                  <div key={idx} style={{ color: hi ? GOLD : "#FFFFFF" }}>
                    {ln}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3D Animated Hero Prop Visual */}
          <div
            style={{
              position: "absolute",
              left: SAFE_LEFT,
              width: SAFE_WIDTH,
              top: 665,
            }}
          >
            <Act1HeroProp kind={spec.heroKind} />
          </div>
        </AbsoluteFill>
      )}

      {/* ================= ACT 2: TRUE FULL-BLEED 9:16 REFRAME (ZERO CLIPPING, ZERO LETTERBOX, ZERO DOUBLE CAPTIONS!) ================= */}
      {isAct2 && (
        <Sequence
          from={Math.round(spec.act2StartSec * fps)}
          durationInFrames={Math.max(1, Math.round((spec.act2EndSec - spec.act2StartSec) * fps))}
        >
          <AbsoluteFill style={{ background: OBSIDIAN }}>
            {/* Full-bleed richly colored ambient motion-blur echo (edge-to-edge 1080x1920, zero black void, zero ghost text!) */}
            <AbsoluteFill
              style={{
                overflow: "hidden",
                transform: "scale(1.38)",
                filter: "blur(54px) brightness(0.36) saturate(1.32)",
              }}
            >
              <OffthreadVideo
                src={staticFile(spec.act2VideoFile)}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </AbsoluteFill>

            {/* Subtle warm-gold horizontal glow behind focal stage */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 410,
                height: 605,
                background:
                  "radial-gradient(ellipse at 50% 50%, rgba(229,169,60,0.16) 0%, rgba(11,13,16,0.0) 74%)",
                pointerEvents: "none",
              }}
            />

            {/* Seamless full-width foreground editorial stage (1080x534 exact 1920x950 ratio = 0px horizontal clipping!) */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 446,
                height: 534,
                overflow: "hidden",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 9%, rgba(0,0,0,1) 91%, rgba(0,0,0,0) 100%)",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 9%, rgba(0,0,0,1) 91%, rgba(0,0,0,0) 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 1080,
                  height: 534,
                  transform: `scale(${gentlePush})`,
                  transformOrigin: `${panPct}% 50%`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <OffthreadVideo
                  src={staticFile(spec.act2VideoFile)}
                  muted
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: `${panPct}% 50%`,
                  }}
                />
              </div>
            </div>

            {/* Soft vignette top/bottom for crystal-clear safe-zone headers & captions */}
            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(to bottom, rgba(11,13,16,0.72) 0%, rgba(11,13,16,0.34) 22%, rgba(11,13,16,0.0) 34%, rgba(11,13,16,0.0) 50%, rgba(11,13,16,0.68) 62%, rgba(11,13,16,0.92) 100%)",
                pointerEvents: "none",
              }}
            />

            {/* Safe-zone top editorial bar + context headline tag */}
            <div
              style={{
                position: "absolute",
                left: SAFE_LEFT,
                width: SAFE_WIDTH,
                top: SAFE_TOP + 14,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 99, background: CRIMSON, boxShadow: `0 0 10px ${CRIMSON}` }} />
                  <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 16, letterSpacing: "0.2em", color: PAPER, textShadow: "0 2px 10px rgba(0,0,0,0.95)" }}>
                    COLDFRAME DOCS
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: SHORT_FONT_BOLD,
                    fontSize: 13,
                    letterSpacing: "0.14em",
                    color: GOLD,
                    background: "rgba(11,13,16,0.82)",
                    border: `1.5px solid ${GOLD_LINE}`,
                    padding: "4px 12px",
                    borderRadius: 99,
                  }}
                >
                  EP 01
                </span>
              </div>
              <div
                style={{
                  fontFamily: SHORT_FONT_BOLD,
                  fontSize: 21,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  color: GOLD,
                  textTransform: "uppercase",
                  textAlign: "center",
                  textShadow: "0 3px 14px rgba(0,0,0,0.98)",
                }}
              >
                {spec.contextTag}
              </div>
            </div>
          </AbsoluteFill>
        </Sequence>
      )}

      {/* ================= ACT 3: CINEMATIC COLDFRAME DOCS END-SCREEN ================= */}
      {isAct3 && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(ellipse at 47% 44%, #2B2112 0%, #101218 54%, #06070A 100%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: SAFE_LEFT,
              width: SAFE_WIDTH,
              top: SAFE_TOP + 38,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            {/* Coldframe Docs circular "CD" emblem */}
            <div
              style={{
                width: 146,
                height: 146,
                borderRadius: 999,
                border: `4px solid ${GOLD_LINE}`,
                background: "radial-gradient(circle, #1E1912 0%, #0B0D10 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 60px rgba(229,169,60,0.38), 0 18px 42px rgba(0,0,0,0.85)",
                transform: `scale(${interpolate(cdSp, [0, 1], [0.78, 1], CLAMP)})`,
              }}
            >
              <span style={{ fontFamily: SHORT_FONT_SERIF, fontSize: 66, color: GOLD, letterSpacing: "0.02em" }}>
                CD
              </span>
            </div>
            <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 18, letterSpacing: "0.24em", color: PAPER, marginTop: 18 }}>
              @COLDFRAMEDOCS
            </div>

            <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 24, letterSpacing: "0.18em", color: GOLD, marginTop: 34 }}>
              WANT THE FULL STORY?
            </div>
            <div
              style={{
                fontFamily: SHORT_FONT_BOLD,
                fontSize: 54,
                fontWeight: 900,
                lineHeight: 1.06,
                color: "#FFFFFF",
                marginTop: 12,
                textTransform: "uppercase",
                textShadow: "0 10px 30px rgba(0,0,0,0.9)",
              }}
            >
              WATCH THE FULL
              <br />
              10-MIN DOCUMENTARY
            </div>

            {/* Pulsing Gold-Bordered CTA Pill */}
            <div
              style={{
                marginTop: 34,
                padding: "18px 34px",
                borderRadius: 999,
                background: "rgba(229,169,60,0.18)",
                border: `3px solid ${GOLD}`,
                boxShadow: "0 0 38px rgba(255,184,0,0.36), 0 14px 36px rgba(0,0,0,0.75)",
                transform: `scale(${ctaPulse})`,
              }}
            >
              <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 25, fontWeight: 900, color: GOLD, letterSpacing: "0.06em" }}>
                FULL VIDEO ON @ColdframeDocs
              </div>
              <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 15, color: PAPER, letterSpacing: "0.16em", marginTop: 5 }}>
                LINK IN BIO • YOUTUBE CHANNEL
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Subtle warm-gold progress bar strictly INSIDE safe zone (y=290) */}
      <div
        style={{
          position: "absolute",
          left: SAFE_LEFT,
          width: SAFE_WIDTH,
          top: SAFE_TOP + 2,
          height: 5,
          borderRadius: 99,
          background: "rgba(255,255,255,0.18)",
          zIndex: 92,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progPct}%`,
            height: "100%",
            background: GOLD_LINE,
            borderRadius: 99,
            boxShadow: `0 0 12px ${GOLD}`,
          }}
        />
      </div>

      {/* Subtle golden flash on Act 1->2 and Act 2->3 transitions */}
      {(flash1 > 0.01 || flash2 > 0.01) && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle, rgba(255,184,0,0.85) 0%, rgba(11,13,16,0.4) 70%)",
            opacity: Math.max(flash1, flash2),
            pointerEvents: "none",
            zIndex: 88,
          }}
        />
      )}

      {/* Kinetic Word-Synced Captions (strictly inside x=120..888, y=1045..1225!) */}
      <KineticShortCaptions words={spec.words} topPx={1045} />
      <FilmGrain />
    </AbsoluteFill>
  );
};
