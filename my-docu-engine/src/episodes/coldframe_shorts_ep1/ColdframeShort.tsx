import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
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

export type BrollBeat = {
  startSec: number;
  endSec: number;
  image: string; // path inside public/
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number; // %
  panXTo?: number;   // %
  brightness?: number;
  blurPx?: number;
  tint?: "amber" | "teal" | "crimson" | "neutral";
};

export type KineticSlam = {
  startSec: number;
  endSec: number;
  topLabel?: string;
  bigLines: string[];
  color?: "gold" | "crimson" | "white";
  shake?: boolean;
};

export type ArchivalCardBeat = {
  startSec: number;
  endSec: number;
  masthead: string;
  date: string;
  headline: string;
  highlight: string;
  stamp?: string;
  tiltDeg?: number;
};

export type PopBadge = {
  startSec: number;
  endSec: number;
  label: string;
  value: string;
  accent: "gold" | "crimson" | "teal";
};

export type HeroCardKind = "split100" | "late47" | "hidden150";

export type ShortSpecV2 = {
  id: "short01" | "short02" | "short03";
  outName: string;
  contextTag: string;
  headlineLines: string[];
  highlightWord: string;
  heroKind: HeroCardKind;
  heroStartSec: number;
  heroEndSec: number;
  audioFile: string;
  act2VideoFile: string;
  totalSec: number;
  act2StartSec: number;
  act2EndSec: number;
  act3StartSec: number;
  words: WordTiming[];
  act1Broll: BrollBeat[];
  act2Broll: BrollBeat[];
  act3Broll: BrollBeat[];
  slams: KineticSlam[];
  cutouts: ArchivalCardBeat[];
  badges: PopBadge[];
};

const CLAMP = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

// Strict 2026 Dual-Platform Safe Zone for READABLE TEXT/CAPTIONS/CTA (x=120..888, y=288..1248)
// While VISUAL BACKGROUNDS & B-ROLL fill 100% of 1080x1920 edge-to-edge!
const SAFE_LEFT = 120;
const SAFE_WIDTH = 768;
const SAFE_TOP = 288;

const GOLD = "#FFB800";
const GOLD_LINE = "#E5A93C";
const CRIMSON = "#FF3B30";
const TEAL = "#2DD4BF";
const PAPER = "#F4F0E6";

const POWER_WORD_RE =
  /^[\$£€]?\d[\d.,]*[KMBT%]?$|^(free|brain|hack|miss|missed|billions|billion|zero|0%|47%|150b|\$150b|\$100|invisible|banks|enough|flinches|pain|paying|brake|pedal|trap|cracked|crackdown|regulated|loophole|fascinating|klarna|affirm|afterpay|paypal|fca|london|uk|united|kingdom|2026|10|documentary|coldframe|stomach|drops|cuts|shut|waived)$/i;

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

const KineticCaptions: React.FC<{
  words: WordTiming[];
  suppress: boolean;
  topPx?: number;
}> = ({ words, suppress, topPx = 1042 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const groups = useMemo(() => buildCaptionGroups(words), [words]);
  if (suppress) return null;
  const active = groups.find((g) => sec >= g.start && sec <= g.end);
  if (!active) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_LEFT,
        width: SAFE_WIDTH,
        top: topPx,
        minHeight: 165,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "center",
        alignItems: "center",
        gap: "8px 22px",
        zIndex: 92,
        pointerEvents: "none",
      }}
    >
      {active.words.map((w, i) => {
        const clean = w.word.replace(/^[^a-zA-Z0-9$£€%]+|[^a-zA-Z0-9%]+$/g, "");
        const isNow = sec >= w.start && sec <= w.end + 0.08;
        const isPower = POWER_WORD_RE.test(clean);
        const popF = Math.max(0, Math.round((sec - w.start) * fps));
        const sp = isNow && isPower ? spring({ frame: popF, fps, config: { damping: 13, stiffness: 280, mass: 0.65 } }) : 0;
        const color = isNow ? (isPower ? CRIMSON : GOLD) : "#FFFFFF";
        const scale = isNow ? (isPower ? 1 + 0.15 * sp : 1.05) : 1;

        return (
          <span
            key={`${w.start}-${i}`}
            style={{
              fontFamily: SHORT_FONT_BOLD,
              fontSize: 47,
              fontWeight: 900,
              textTransform: "uppercase",
              lineHeight: 1.12,
              letterSpacing: "0.01em",
              color,
              display: "inline-block",
              transform: `scale(${scale})`,
              transformOrigin: "center center",
              WebkitTextStroke: "6px rgba(0,0,0,0.95)",
              paintOrder: "stroke fill",
              textShadow: "0 8px 24px rgba(0,0,0,0.9), 0 2px 6px rgba(0,0,0,0.98)",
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

/** Full-bleed 1080x1920 real documentary B-roll layer with Ken Burns push-zoom, rich editorial grade & ZERO black bottom void! */
const FullBleedBrollLayer: React.FC<{ beats: BrollBeat[]; crossfadeSec?: number }> = ({
  beats,
  crossfadeSec = 0.22,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#141820" }}>
      {beats.map((b, i) => {
        if (sec < b.startSec - crossfadeSec || sec > b.endSec + crossfadeSec) return null;
        const p = interpolate(sec, [b.startSec, b.endSec], [0, 1], CLAMP);
        const zoom = interpolate(p, [0, 1], [b.zoomFrom ?? 1.04, b.zoomTo ?? 1.16], CLAMP);
        const panX = interpolate(p, [0, 1], [b.panXFrom ?? 48, b.panXTo ?? 52], CLAMP);
        const fadeIn = i === 0 ? 1 : interpolate(sec, [b.startSec - crossfadeSec, b.startSec + crossfadeSec * 0.4], [0, 1], CLAMP);
        const fadeOut = i === beats.length - 1 ? 1 : interpolate(sec, [b.endSec - crossfadeSec * 0.4, b.endSec + crossfadeSec], [1, 0], CLAMP);
        const op = Math.min(fadeIn, fadeOut);
        const br = b.brightness ?? 0.68;
        const bl = b.blurPx ?? 1.5;

        const tintBg =
          b.tint === "crimson"
            ? "linear-gradient(160deg, rgba(165,34,34,0.22) 0%, rgba(16,20,28,0.12) 48%, rgba(205,120,38,0.20) 100%)"
            : b.tint === "teal"
              ? "linear-gradient(160deg, rgba(24,96,118,0.24) 0%, rgba(18,22,30,0.12) 50%, rgba(196,142,54,0.20) 100%)"
              : b.tint === "amber"
                ? "linear-gradient(165deg, rgba(195,134,42,0.22) 0%, rgba(18,22,30,0.10) 50%, rgba(36,78,108,0.22) 100%)"
                : "linear-gradient(165deg, rgba(46,56,74,0.20) 0%, rgba(18,22,30,0.08) 55%, rgba(180,128,44,0.18) 100%)";

        return (
          <AbsoluteFill key={`${b.image}-${i}`} style={{ opacity: op }}>
            <Img
              src={staticFile(b.image)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: `${panX}% 50%`,
                transform: `scale(${zoom})`,
                filter: `brightness(${br}) contrast(1.10) saturate(1.18) blur(${bl}px)`,
              }}
            />
            <AbsoluteFill style={{ background: tintBg, mixBlendMode: "screen" }} />
          </AbsoluteFill>
        );
      })}

      {/* Editorial depth scrim (warm/slate moody glow — KEEPS bottom 38% richly visible, NEVER pitch black!) */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to bottom, rgba(14,18,26,0.48) 0%, rgba(16,20,30,0.18) 28%, rgba(14,18,26,0.22) 60%, rgba(28,32,42,0.38) 84%, rgba(38,32,24,0.44) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* Subtle warm golden ambient glow anchored in lower mid-frame */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 78%, rgba(229,169,60,0.20) 0%, rgba(45,68,94,0.10) 45%, rgba(0,0,0,0) 78%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/** Lightweight GPU-friendly cinema texture + subtle edge sheen (fast render, organic look!) */
const CinemaTexture: React.FC = () => {
  const frame = useCurrentFrame();
  const shift = (frame * 1.4) % 120;
  return (
    <AbsoluteFill
      style={{
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 4px)",
        backgroundPosition: `0 ${shift}px`,
        opacity: 0.55,
        pointerEvents: "none",
        zIndex: 95,
      }}
    />
  );
};

/** 3D-tilted Hero Prop Card for Act 1 opening beats */
const Act1HeroCard: React.FC<{ kind: HeroCardKind; localFrame: number }> = ({ kind, localFrame }) => {
  const { fps } = useVideoConfig();
  const tiltY = Math.sin(localFrame / 13) * 6.5;
  const tiltX = 4 + Math.cos(localFrame / 17) * 3.2;
  const pop = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 200 } });
  const barP = interpolate(localFrame, [2, 22], [0, 1], CLAMP);

  if (kind === "split100") {
    return (
      <div style={{ width: "100%", perspective: 1100, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: 710,
            background: "linear-gradient(145deg, rgba(26,28,36,0.92), rgba(14,16,22,0.92))",
            border: `3px solid ${GOLD}`,
            borderRadius: 24,
            padding: "26px 32px",
            boxShadow: "0 36px 86px rgba(0,0,0,0.78), 0 0 46px rgba(255,184,0,0.28)",
            transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${interpolate(pop, [0, 1], [0.82, 1], CLAMP)})`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 18, letterSpacing: "0.18em", color: GOLD }}>
              CHECKOUT ILLUSION
            </span>
            <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 17, color: TEAL, letterSpacing: "0.14em" }}>
              0% APR
            </span>
          </div>
          <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 84, color: "#FFFFFF", marginTop: 6, lineHeight: 1 }}>
            $100
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            {[0, 1, 2, 3].map((k) => {
              const kp = spring({ frame: Math.max(0, localFrame - k * 4), fps, config: { damping: 14, stiffness: 240 } });
              return (
                <div
                  key={k}
                  style={{
                    flex: 1,
                    background: "rgba(255,184,0,0.20)",
                    border: `2px solid ${GOLD}`,
                    borderRadius: 12,
                    padding: "13px 4px",
                    textAlign: "center",
                    transform: `translateY(${(1 - kp) * 22}px) scale(${0.86 + 0.14 * kp})`,
                  }}
                >
                  <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 30, color: GOLD }}>$25</div>
                  <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 12, color: "#E6E8EE" }}>WK {k * 2 + 1}</div>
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
            width: 710,
            background: "linear-gradient(145deg, rgba(36,16,20,0.92), rgba(16,12,16,0.92))",
            border: `3px solid ${CRIMSON}`,
            borderRadius: 24,
            padding: "28px 34px",
            boxShadow: "0 36px 86px rgba(0,0,0,0.78), 0 0 46px rgba(255,59,48,0.32)",
            transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${interpolate(pop, [0, 1], [0.82, 1], CLAMP)})`,
          }}
        >
          <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 18, letterSpacing: "0.18em", color: "#FFA4A8" }}>
            LENDINGTREE 2026 TRACKER
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8 }}>
            <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 96, color: CRIMSON, lineHeight: 1 }}>
              {Math.round(47 * barP)}%
            </span>
            <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 30, color: "#FFFFFF" }}>PAID LATE</span>
          </div>
          <div style={{ width: "100%", height: 22, background: "rgba(255,255,255,0.16)", borderRadius: 99, marginTop: 18, overflow: "hidden" }}>
            <div style={{ width: `${Math.min(100, 74 * barP)}%`, height: "100%", background: `linear-gradient(90deg, ${GOLD}, ${CRIMSON})`, borderRadius: 99 }} />
          </div>
        </div>
      </div>
    );
  }

  const scanX = interpolate(localFrame % 42, [0, 42], [-10, 110], CLAMP);
  return (
    <div style={{ width: "100%", perspective: 1100, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: 710,
          background: "linear-gradient(145deg, rgba(20,24,34,0.92), rgba(12,15,22,0.92))",
          border: `3px solid ${GOLD}`,
          borderRadius: 24,
          padding: "28px 34px",
          boxShadow: "0 36px 86px rgba(0,0,0,0.78), 0 0 46px rgba(255,184,0,0.28)",
          transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${interpolate(pop, [0, 1], [0.82, 1], CLAMP)})`,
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
            width: 4,
            background: "rgba(255,59,48,0.8)",
            boxShadow: "0 0 26px rgba(255,59,48,0.95)",
          }}
        />
        <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 18, letterSpacing: "0.18em", color: CRIMSON }}>
          OFF CREDIT REPORTS
        </div>
        <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 90, color: GOLD, lineHeight: 1.02, marginTop: 8 }}>
          ${Math.round(150 * barP)}B+
        </div>
        <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 25, color: "#FFFFFF", marginTop: 8 }}>
          INVISIBLE PHANTOM DEBT
        </div>
      </div>
    </div>
  );
};

/** Tactile #F4F0E6 3D archival proof cutout with animated highlighter sweep & optional red slam stamp */
const ArchivalCutoutCard: React.FC<{ beat: ArchivalCardBeat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  if (sec < beat.startSec || sec > beat.endSec) return null;
  const lf = Math.max(0, Math.round((sec - beat.startSec) * fps));
  const sp = spring({ frame: lf, fps, config: { damping: 14, stiffness: 210 } });
  const hiP = interpolate(sec, [beat.startSec + 0.18, beat.startSec + 0.85], [0, 1], CLAMP);
  const stampSp = spring({ frame: Math.max(0, lf - 10), fps, config: { damping: 10, stiffness: 260 } });
  const fadeOut = interpolate(sec, [beat.endSec - 0.18, beat.endSec], [1, 0], CLAMP);

  const parts = beat.headline.split(beat.highlight);
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_LEFT,
        width: SAFE_WIDTH,
        top: 618,
        display: "flex",
        justifyContent: "center",
        perspective: 1100,
        opacity: fadeOut,
        zIndex: 82,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: 680,
          background: PAPER,
          color: "#15171C",
          border: "2px solid #D6CEBE",
          borderRadius: 10,
          padding: "24px 28px 26px",
          boxShadow: "0 34px 72px rgba(0,0,0,0.72), 0 8px 18px rgba(0,0,0,0.45)",
          transform: `rotateZ(${beat.tiltDeg ?? -2}deg) rotateX(${(1 - sp) * 14}deg) translateY(${(1 - sp) * 44}px) scale(${0.92 + 0.08 * sp})`,
          position: "relative",
        }}
      >
        {/* Masking tape strip */}
        <div
          style={{
            position: "absolute",
            top: -12,
            left: "50%",
            width: 112,
            height: 24,
            marginLeft: -56,
            background: "rgba(235, 224, 192, 0.88)",
            border: "1px solid rgba(180,165,130,0.5)",
            transform: "rotate(-1.8deg)",
            boxShadow: "0 3px 6px rgba(0,0,0,0.22)",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SHORT_FONT_BOLD, fontSize: 13, letterSpacing: "0.14em", color: "#5C584F", borderBottom: "1.5px solid #C8BFB0", paddingBottom: 8 }}>
          <span>{beat.masthead}</span>
          <span>{beat.date}</span>
        </div>
        <div style={{ fontFamily: SHORT_FONT_SERIF, fontSize: 38, lineHeight: 1.18, marginTop: 14, color: "#14161B" }}>
          {parts.length === 2 ? (
            <>
              {parts[0]}
              <span
                style={{
                  backgroundImage: `linear-gradient(90deg, rgba(255,212,60,0.88) ${hiP * 100}%, transparent ${hiP * 100}%)`,
                  padding: "0 5px",
                  borderRadius: 3,
                }}
              >
                {beat.highlight}
              </span>
              {parts[1]}
            </>
          ) : (
            beat.headline
          )}
        </div>
        {beat.stamp && lf > 9 && (
          <div
            style={{
              position: "absolute",
              right: 22,
              bottom: 14,
              border: `4px solid ${CRIMSON}`,
              color: CRIMSON,
              fontFamily: SHORT_FONT_BOLD,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: "0.12em",
              padding: "5px 12px",
              borderRadius: 6,
              background: "rgba(244,240,230,0.92)",
              transform: `rotate(-8deg) scale(${interpolate(stampSp, [0, 1], [1.75, 1], CLAMP)})`,
            }}
          >
            {beat.stamp}
          </div>
        )}
      </div>
    </div>
  );
};

/** Compact floating vertical stat pop-badge synced word-by-word during Act 2 */
const FloatingPopBadge: React.FC<{ badge: PopBadge }> = ({ badge }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  if (sec < badge.startSec || sec > badge.endSec) return null;
  const lf = Math.max(0, Math.round((sec - badge.startSec) * fps));
  const sp = spring({ frame: lf, fps, config: { damping: 13, stiffness: 260 } });
  const fadeOut = interpolate(sec, [badge.endSec - 0.16, badge.endSec], [1, 0], CLAMP);
  const accentCol = badge.accent === "crimson" ? CRIMSON : badge.accent === "teal" ? TEAL : GOLD;

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_LEFT,
        width: SAFE_WIDTH,
        top: 938,
        display: "flex",
        justifyContent: "center",
        opacity: fadeOut,
        zIndex: 84,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          background: "rgba(14,17,24,0.92)",
          border: `2.5px solid ${accentCol}`,
          borderRadius: 999,
          padding: "10px 26px",
          boxShadow: `0 16px 38px rgba(0,0,0,0.75), 0 0 28px ${accentCol}44`,
          transform: `translateY(${(1 - sp) * 20}px) scale(${0.86 + 0.14 * sp})`,
        }}
      >
        <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 15, letterSpacing: "0.14em", color: PAPER }}>
          {badge.label}
        </span>
        <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 24, fontWeight: 900, color: accentCol }}>
          {badge.value}
        </span>
      </div>
    </div>
  );
};

/** Full-screen Giant Kinetic Typography Slam Takeover (pattern interrupt every 2-4s!) */
const KineticSlamOverlay: React.FC<{ slam: KineticSlam }> = ({ slam }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  if (sec < slam.startSec || sec > slam.endSec) return null;
  const lf = Math.max(0, Math.round((sec - slam.startSec) * fps));
  const sp = spring({ frame: lf, fps, config: { damping: 11, stiffness: 280, mass: 0.7 } });
  const fadeOut = interpolate(sec, [slam.endSec - 0.12, slam.endSec], [1, 0], CLAMP);
  const col = slam.color === "crimson" ? CRIMSON : slam.color === "white" ? "#FFFFFF" : GOLD;
  const shakeX = slam.shake && lf < 9 ? Math.sin(lf * 2.8) * (9 - lf) * 1.4 : 0;

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 48%, rgba(20,16,12,0.58) 0%, rgba(12,15,22,0.68) 100%)",
        backdropFilter: "blur(6px)",
        opacity: fadeOut,
        zIndex: 90,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: SAFE_LEFT,
          width: SAFE_WIDTH,
          top: 470,
          minHeight: 420,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          transform: `translateX(${shakeX}px) scale(${interpolate(sp, [0, 1], [1.28, 1], CLAMP)})`,
        }}
      >
        {slam.topLabel && (
          <div
            style={{
              fontFamily: SHORT_FONT_BOLD,
              fontSize: 18,
              letterSpacing: "0.22em",
              color: PAPER,
              background: "rgba(12,15,22,0.72)",
              border: `2px solid ${col}`,
              padding: "7px 20px",
              borderRadius: 999,
              marginBottom: 20,
            }}
          >
            {slam.topLabel}
          </div>
        )}
        {slam.bigLines.map((ln, idx) => (
          <div
            key={idx}
            style={{
              fontFamily: SHORT_FONT_BOLD,
              fontSize: slam.bigLines.length >= 3 ? 68 : 82,
              fontWeight: 900,
              lineHeight: 0.98,
              letterSpacing: "-0.025em",
              textTransform: "uppercase",
              color: idx === slam.bigLines.length - 1 ? col : "#FFFFFF",
              WebkitTextStroke: "7px rgba(0,0,0,0.92)",
              paintOrder: "stroke fill",
              textShadow: `0 16px 40px rgba(0,0,0,0.9), 0 0 36px ${col}55`,
            }}
          >
            {ln}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const ColdframeShortV2: React.FC<{ spec: ShortSpecV2 }> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const isAct1 = sec < spec.act2StartSec;
  const isAct2 = sec >= spec.act2StartSec && sec < spec.act3StartSec;
  const isAct3 = sec >= spec.act3StartSec;

  const progPct = interpolate(sec, [0, spec.totalSec], [0, 100], CLAMP);

  // Check if any kinetic slam is active (suppress bottom captions during giant slam takeovers!)
  const hasSlam = spec.slams.some((s) => sec >= s.startSec && sec <= s.endSec);

  // Act transitions: subtle golden flash punch (0.2s)
  const flash1 = interpolate(Math.abs(sec - spec.act2StartSec), [0, 0.2], [0.65, 0], CLAMP);
  const flash2 = interpolate(Math.abs(sec - spec.act3StartSec), [0, 0.2], [0.65, 0], CLAMP);

  // Act 2 floating 3D documentary proof plate parallax
  const a2Local = Math.max(0, sec - spec.act2StartSec);
  const plateTiltY = Math.sin(a2Local * 0.7) * 2.2;
  const plateTiltX = 1.6 + Math.cos(a2Local * 0.55) * 1.2;
  const plateScale = interpolate(a2Local, [0, Math.max(1, spec.act2EndSec - spec.act2StartSec)], [1.0, 1.008], CLAMP);

  // Act 3 animations
  const a3Frame = Math.max(0, frame - Math.round(spec.act3StartSec * fps));
  const cdSp = spring({ frame: a3Frame, fps, config: { damping: 13, stiffness: 185 } });
  const ctaPulse = 1 + 0.038 * Math.sin(a3Frame / 7);

  // Act 1 hero card visibility window
  const showHero = isAct1 && sec >= spec.heroStartSec && sec <= spec.heroEndSec;
  const heroLocalF = Math.max(0, Math.round((sec - spec.heroStartSec) * fps));

  return (
    <AbsoluteFill style={{ background: "#141820", overflow: "hidden" }}>
      <Audio src={staticFile(spec.audioFile)} volume={1} />

      {/* ================= ACT 1: FULL-BLEED 1080x1920 REAL B-ROLL + 3D HOOK (ZERO STATIC GRID!) ================= */}
      {isAct1 && (
        <AbsoluteFill>
          <FullBleedBrollLayer beats={spec.act1Broll} crossfadeSec={0.18} />

          {/* Bold opening hook headline (strictly inside safe zone x=120..888, y=385..590) */}
          {!hasSlam && (
            <div
              style={{
                position: "absolute",
                left: SAFE_LEFT,
                width: SAFE_WIDTH,
                top: 398,
                textAlign: "center",
                fontFamily: SHORT_FONT_BOLD,
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.02,
                letterSpacing: "-0.025em",
                textTransform: "uppercase",
                color: "#FFFFFF",
                WebkitTextStroke: "5px rgba(0,0,0,0.88)",
                paintOrder: "stroke fill",
                textShadow: "0 14px 36px rgba(0,0,0,0.92)",
                zIndex: 70,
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
          )}

          {/* Animated 3D hero card beat */}
          {showHero && !hasSlam && (
            <div
              style={{
                position: "absolute",
                left: SAFE_LEFT,
                width: SAFE_WIDTH,
                top: 618,
                zIndex: 75,
              }}
            >
              <Act1HeroCard kind={spec.heroKind} localFrame={heroLocalF} />
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ================= ACT 2: FULL-BLEED 1080x1920 B-ROLL + 3D FLOATING PROOF PLATE (90% WIDTH!) ================= */}
      {isAct2 && (
        <Sequence
          from={Math.round(spec.act2StartSec * fps)}
          durationInFrames={Math.max(1, Math.round((spec.act2EndSec - spec.act2StartSec) * fps))}
        >
          <AbsoluteFill>
            {/* Full-bleed moving real photography covering ALL 1080x1920 edge-to-edge (ZERO black bottom!) */}
            <FullBleedBrollLayer beats={spec.act2Broll} crossfadeSec={0.35} />

            {/* Sleek 3D-tilted floating documentary proof plate (970px = 90% phone width, 0px clipping, 0 original captions!) */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 416,
                height: 500,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                perspective: 1400,
                zIndex: 62,
              }}
            >
              <div
                style={{
                  width: 970,
                  height: 480,
                  borderRadius: 22,
                  overflow: "hidden",
                  border: `3px solid rgba(229,169,60,0.88)`,
                  boxShadow:
                    "0 40px 92px rgba(0,0,0,0.78), 0 0 46px rgba(229,169,60,0.22), inset 0 0 0 1px rgba(255,255,255,0.12)",
                  transform: `rotateX(${plateTiltX}deg) rotateY(${plateTiltY}deg) scale(${plateScale})`,
                  background: "#12151C",
                }}
              >
                <OffthreadVideo
                  src={staticFile(spec.act2VideoFile)}
                  muted
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              </div>
            </div>
          </AbsoluteFill>
        </Sequence>
      )}

      {/* ================= ACT 3: FULL-BLEED MOVING MONTAGE OUTRO CTA ================= */}
      {isAct3 && (
        <AbsoluteFill>
          <FullBleedBrollLayer beats={spec.act3Broll} crossfadeSec={0.35} />
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse at 50% 42%, rgba(229,169,60,0.22) 0%, rgba(16,20,28,0.28) 60%, rgba(16,18,26,0.42) 100%)",
              pointerEvents: "none",
            }}
          />

          {!hasSlam && (
            <div
              style={{
                position: "absolute",
                left: SAFE_LEFT,
                width: SAFE_WIDTH,
                top: SAFE_TOP + 62,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                zIndex: 75,
              }}
            >
              <div
                style={{
                  width: 142,
                  height: 142,
                  borderRadius: 999,
                  border: `4px solid ${GOLD}`,
                  background: "radial-gradient(circle, #2A2112 0%, #12151C 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 64px rgba(255,184,0,0.48), 0 18px 42px rgba(0,0,0,0.82)",
                  transform: `scale(${interpolate(cdSp, [0, 1], [0.72, 1], CLAMP)})`,
                }}
              >
                <span style={{ fontFamily: SHORT_FONT_SERIF, fontSize: 64, color: GOLD }}>CD</span>
              </div>
              <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 18, letterSpacing: "0.24em", color: PAPER, marginTop: 16, textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>
                @COLDFRAMEDOCS
              </div>
              <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 22, letterSpacing: "0.18em", color: GOLD, marginTop: 28, textShadow: "0 4px 14px rgba(0,0,0,0.9)" }}>
                WANT THE FULL STORY?
              </div>
              <div
                style={{
                  fontFamily: SHORT_FONT_BOLD,
                  fontSize: 52,
                  fontWeight: 900,
                  lineHeight: 1.04,
                  color: "#FFFFFF",
                  marginTop: 10,
                  textTransform: "uppercase",
                  WebkitTextStroke: "4px rgba(0,0,0,0.85)",
                  paintOrder: "stroke fill",
                  textShadow: "0 12px 32px rgba(0,0,0,0.92)",
                }}
              >
                WATCH THE FULL
                <br />
                10-MIN DOCUMENTARY
              </div>
              <div
                style={{
                  marginTop: 28,
                  padding: "16px 32px",
                  borderRadius: 999,
                  background: "rgba(18,16,12,0.88)",
                  border: `3px solid ${GOLD}`,
                  boxShadow: "0 0 42px rgba(255,184,0,0.42), 0 16px 38px rgba(0,0,0,0.78)",
                  transform: `scale(${ctaPulse})`,
                }}
              >
                <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 24, fontWeight: 900, color: GOLD, letterSpacing: "0.05em" }}>
                  FULL VIDEO ON @ColdframeDocs
                </div>
                <div style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 14, color: PAPER, letterSpacing: "0.16em", marginTop: 5 }}>
                  LINK IN BIO • YOUTUBE CHANNEL
                </div>
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ================= SAFE-ZONE TOP BAR (PROGRESS + BRAND + CONTEXT TAG) ================= */}
      <div
        style={{
          position: "absolute",
          left: SAFE_LEFT,
          width: SAFE_WIDTH,
          top: SAFE_TOP + 2,
          zIndex: 93,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div style={{ width: "100%", height: 5, borderRadius: 99, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
          <div style={{ width: `${progPct}%`, height: "100%", background: GOLD, borderRadius: 99, boxShadow: `0 0 14px ${GOLD}` }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 9, height: 9, borderRadius: 99, background: CRIMSON, boxShadow: `0 0 12px ${CRIMSON}` }} />
            <span style={{ fontFamily: SHORT_FONT_BOLD, fontSize: 16, letterSpacing: "0.2em", color: PAPER, textShadow: "0 2px 10px rgba(0,0,0,0.95)" }}>
              COLDFRAME DOCS
            </span>
          </div>
          <span
            style={{
              fontFamily: SHORT_FONT_BOLD,
              fontSize: 13,
              letterSpacing: "0.13em",
              color: GOLD,
              background: "rgba(12,15,22,0.82)",
              border: `1.5px solid ${GOLD_LINE}`,
              padding: "4px 12px",
              borderRadius: 99,
            }}
          >
            {isAct3 ? "FULL DOC" : "EP 01"}
          </span>
        </div>
        {!isAct3 && (
          <div
            style={{
              alignSelf: "center",
              background: "rgba(12,15,22,0.78)",
              border: `1.5px solid ${GOLD_LINE}`,
              borderRadius: 99,
              padding: "5px 18px",
              fontFamily: SHORT_FONT_BOLD,
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: "0.12em",
              color: GOLD,
              textTransform: "uppercase",
              textAlign: "center",
            }}
          >
            {spec.contextTag}
          </div>
        )}
      </div>

      {/* ================= WORD-SYNCED ARCHIVAL CUTOUTS, BADGES & KINETIC SLAMS ================= */}
      {!hasSlam && spec.cutouts.map((c, idx) => <ArchivalCutoutCard key={idx} beat={c} />)}
      {!hasSlam && spec.badges.map((b, idx) => <FloatingPopBadge key={idx} badge={b} />)}
      {spec.slams.map((s, idx) => <KineticSlamOverlay key={idx} slam={s} />)}

      {/* Golden transition flash punch on Act 1->2 & 2->3 */}
      {(flash1 > 0.01 || flash2 > 0.01) && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle, rgba(255,184,0,0.92) 0%, rgba(16,18,24,0.35) 72%)",
            opacity: Math.max(flash1, flash2),
            pointerEvents: "none",
            zIndex: 89,
          }}
        />
      )}

      {/* Bottom viral kinetic captions (suppressed cleanly during full-screen kinetic slams!) */}
      <KineticCaptions words={spec.words} suppress={hasSlam} topPx={1042} />
      <CinemaTexture />
    </AbsoluteFill>
  );
};
