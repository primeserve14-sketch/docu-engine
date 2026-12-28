import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { evolvePath } from "@remotion/paths";
import timingData from "../data/partition1947_timing.json";
import { Sfx } from "../coldframe-sound";
import { AVATAR_FILE } from "../brandConfig";
import { CLAMP, P47_THEME as T } from "./partition1947Theme";
import {
  ArchivalGrade,
  ArchivalGrain,
  DocuEntrance,
  DocuHeaderChrome,
  KenBurnsBg,
  SubtleDust,
} from "../components/PartitionFX";

type WordTiming = {
  beat: string;
  text: string;
  start: number;
  end: number;
};

type BeatTiming = {
  id: string;
  text: string;
  start: number;
  end: number;
  duration: number;
};

const FPS = 30;
const BEATS = timingData.beats as BeatTiming[];
const WORDS = timingData.words as WordTiming[];
export const PARTITION1947_DURATION_FRAMES = timingData.durationInFrames;

// Scene boundaries aligned right inside the 0.24s pauses between spoken beats
const cutSec = (i: number) => {
  if (i === 0) return 0;
  if (i >= BEATS.length) return timingData.totalDurationSec;
  return (BEATS[i - 1].end + BEATS[i].start) / 2;
};

const SCENE_RANGES = BEATS.map((b, i) => {
  const fromSec = cutSec(i);
  const toSec = cutSec(i + 1);
  const from = Math.round(fromSec * FPS);
  const to = i === BEATS.length - 1 ? PARTITION1947_DURATION_FRAMES : Math.round(toSec * FPS);
  return {
    id: b.id,
    from,
    durationInFrames: Math.max(30, to - from),
  };
});

const CHAPTER_META: Record<string, { label: string; title: string }> = {
  hook: { label: "CHAPTER 01", title: "1947 की लाल लकीर" },
  radcliffe: { label: "CHAPTER 02", title: "सिरिल रेडक्लिफ़" },
  timeline: { label: "CHAPTER 03", title: "सिर्फ़ 36 दिन" },
  aug17: { label: "CHAPTER 04", title: "15 बनाम 17 अगस्त" },
  cost: { label: "CHAPTER 05", title: "मानवीय त्रासदी" },
  three_parts: { label: "CHAPTER 06", title: "दो नहीं, तीन हिस्से" },
  outro: { label: "EPILOGUE", title: "इतिहास का सबक़" },
};

/** Build calm 4–5 word Hindi caption chunks grouped inside each beat */
type CaptionChunk = {
  words: WordTiming[];
  start: number;
  end: number;
};

const buildCaptionChunks = (allWords: WordTiming[]): CaptionChunk[] => {
  const chunks: CaptionChunk[] = [];
  let buf: WordTiming[] = [];
  for (let i = 0; i < allWords.length; i++) {
    const w = allWords[i];
    const next = allWords[i + 1];
    buf.push(w);
    const charLen = buf.map((x) => x.text).join(" ").length;
    const gap = next ? next.start - w.end : 99;
    const beatChange = !next || next.beat !== w.beat;
    if (beatChange || buf.length >= 5 || charLen >= 28 || gap > 0.42) {
      chunks.push({
        words: buf,
        start: buf[0].start,
        end: next && !beatChange ? Math.min(buf[buf.length - 1].end + 0.35, next.start) : buf[buf.length - 1].end + 0.45,
      });
      buf = [];
    }
  }
  return chunks;
};

const CAPTION_CHUNKS = buildCaptionChunks(WORDS);

/** Smooth scene-level fade in/out wrapper (faster exit than entrance) */
const SceneShell: React.FC<{
  durationInFrames: number;
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}> = ({ durationInFrames, first = false, last = false, children }) => {
  const frame = useCurrentFrame();
  const enter = first
    ? 1
    : interpolate(frame, [0, 10], [0, 1], { ...CLAMP, easing: T.ease.out });
  const exit = last
    ? interpolate(frame, [durationInFrames - 22, durationInFrames], [1, 0], {
        ...CLAMP,
        easing: T.ease.in,
      })
    : interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
        ...CLAMP,
        easing: T.ease.in,
      });
  return (
    <AbsoluteFill style={{ opacity: Math.min(enter, exit) }}>
      {children}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 1: HOOK — 1947 Map & Crimson Radcliffe Line
// ---------------------------------------------------------------------------
const SceneHook: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const lineProg = interpolate(frame, [14, 78], [0, 1], { ...CLAMP, easing: T.ease.inOut });
  const ruleW = interpolate(frame, [28, 66], [0, 420], { ...CLAMP, easing: T.ease.out });
  const yearBreath = Math.sin(frame * 0.05) * 2;
  const lineD = "M 695 160 L 665 255 L 705 330 L 650 420 L 690 505 L 620 570";
  const ev = evolvePath(lineProg, lineD);

  return (
    <SceneShell durationInFrames={durationInFrames} first>
      <KenBurnsBg
        src="partition1947/images/map_hero.jpg"
        durationInFrames={durationInFrames}
        zoomFrom={1.0}
        zoomTo={1.11}
        panX={-18}
        brightness={0.62}
      />
      {/* Subtle dark atmospheric scrim so Devanagari headline pops with zero effort */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 46%, rgba(8,5,3,0.42) 0%, rgba(5,3,2,0.82) 100%)",
        }}
      />
      <SubtleDust />

      {/* Animated subtle red slash line echoing the border cut */}
      <svg
        viewBox="0 0 1920 1080"
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.34 }}
      >
        <path
          d={lineD}
          fill="none"
          stroke={T.colors.crimson}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={ev.strokeDasharray}
          strokeDashoffset={ev.strokeDashoffset}
        />
      </svg>

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 90,
        }}
      >
        <DocuEntrance delay={4} y={18} style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: T.fonts.hindi,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: "0.04em",
              color: T.colors.gold,
              marginBottom: 24,
            }}
          >
            भारत–पाकिस्तान विभाजन
          </div>
        </DocuEntrance>

        <DocuEntrance delay={10} y={34} scaleFrom={1.08} useSpring>
          <div
            style={{
              fontFamily: T.fonts.hindiSerif,
              fontSize: 210,
              fontWeight: 700,
              lineHeight: 1.04,
              color: T.colors.text,
              letterSpacing: "-0.02em",
              transform: `translateY(${yearBreath}px)`,
              textShadow: `0 0 64px rgba(217,56,58,0.35), 0 18px 46px rgba(0,0,0,0.85)`,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            1947
          </div>
        </DocuEntrance>

        <div
          style={{
            width: ruleW,
            height: 4,
            marginTop: 22,
            marginBottom: 24,
            borderRadius: 2,
            background: `linear-gradient(90deg, transparent, ${T.colors.crimson}, ${T.colors.gold}, transparent)`,
          }}
        />

        <DocuEntrance delay={36} y={22}>
          <div
            style={{
              fontFamily: T.fonts.hindi,
              fontSize: 44,
              fontWeight: 700,
              color: T.colors.paper,
              textAlign: "center",
              textShadow: "0 6px 24px rgba(0,0,0,0.85)",
            }}
          >
            एक लाल लकीर… <span style={{ color: T.colors.gold }}>करोड़ों ज़िंदगियाँ</span>
          </div>
        </DocuEntrance>
      </AbsoluteFill>
      <ArchivalGrade bottomScrim={0.78} topScrim={0.45} />
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 2: CYRIL RADCLIFFE — Declassified Case File Dossier
// ---------------------------------------------------------------------------
const SceneRadcliffe: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stampSp = spring({
    frame: Math.max(0, frame - 64),
    fps,
    config: T.spring.stamp,
  });
  const cardTilt = interpolate(frame, [0, durationInFrames], [-1.8, -0.6], {
    ...CLAMP,
    easing: T.ease.cam,
  });

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <KenBurnsBg
        src="partition1947/images/radcliffe_desk.jpg"
        durationInFrames={durationInFrames}
        zoomFrom={1.08}
        zoomTo={1.0}
        panX={18}
        brightness={0.68}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(6,4,3,0.18) 0%, rgba(6,4,3,0.62) 48%, rgba(6,4,3,0.92) 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          padding: `0 ${T.safe.x + 20}px 95px`,
        }}
      >
        <DocuEntrance delay={6} y={40} scaleFrom={0.95} useSpring>
          <div
            style={{
              width: 820,
              background: T.colors.paper,
              color: T.colors.ink,
              borderRadius: 10,
              padding: "44px 50px 40px",
              position: "relative",
              transform: `rotate(${cardTilt}deg)`,
              boxShadow: "0 30px 90px rgba(0,0,0,0.82), 0 8px 24px rgba(0,0,0,0.5)",
              border: "2px solid rgba(22,17,12,0.18)",
            }}
          >
            {/* Archival tape */}
            <div
              style={{
                position: "absolute",
                top: -16,
                left: "50%",
                transform: "translateX(-50%) rotate(1.5deg)",
                width: 170,
                height: 34,
                background: "rgba(232,168,56,0.72)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: `3px solid ${T.colors.ink}`,
                paddingBottom: 14,
                fontFamily: T.fonts.mono,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.14em",
              }}
            >
              <span>BOUNDARY COMMISSION</span>
              <span style={{ color: T.colors.crimson }}>JULY 1947</span>
            </div>

            <div
              style={{
                fontFamily: T.fonts.hindi,
                fontSize: 22,
                fontWeight: 700,
                color: T.colors.inkMuted,
                marginTop: 26,
              }}
            >
              ब्रिटिश वकील व अध्यक्ष
            </div>
            <div
              style={{
                fontFamily: T.fonts.hindi,
                fontSize: 64,
                fontWeight: 700,
                lineHeight: 1.15,
                marginTop: 6,
                color: T.colors.ink,
              }}
            >
              सिरिल रेडक्लिफ़
            </div>

            <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 16 }}>
              <DocuEntrance delay={24} y={14}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: T.fonts.hindi, fontSize: 28, fontWeight: 700 }}>
                  <span style={{ width: 12, height: 12, borderRadius: "50%", background: T.colors.crimson, display: "inline-block", flexShrink: 0 }} />
                  <span>जुलाई 1947 में पहली बार भारत पहुँचे</span>
                </div>
              </DocuEntrance>
              <DocuEntrance delay={36} y={14}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: T.fonts.hindi, fontSize: 28, fontWeight: 700 }}>
                  <span style={{ width: 12, height: 12, borderRadius: "50%", background: T.colors.ink, display: "inline-block", flexShrink: 0 }} />
                  <span>पंजाब और बंगाल बाँटने की ज़िम्मेदारी</span>
                </div>
              </DocuEntrance>
            </div>

            {/* Dedicated footer row for dramatic slam stamp — zero overlap */}
            <div
              style={{
                marginTop: 28,
                minHeight: 68,
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              {frame >= 62 && (
                <div
                  style={{
                    border: `5px solid ${T.colors.crimson}`,
                    color: T.colors.crimson,
                    padding: "8px 22px",
                    borderRadius: 6,
                    fontFamily: T.fonts.hindi,
                    fontSize: 28,
                    fontWeight: 700,
                    background: "rgba(239,227,204,0.96)",
                    transform: `rotate(-4deg) scale(${interpolate(stampSp, [0, 1], [1.65, 1])})`,
                    opacity: interpolate(stampSp, [0, 0.35], [0, 1], CLAMP),
                    boxShadow: "0 6px 18px rgba(217,56,58,0.18)",
                  }}
                >
                  पहले कभी भारत नहीं आए थे
                </div>
              )}
            </div>
          </div>
        </DocuEntrance>
      </AbsoluteFill>
      <ArchivalGrade bottomScrim={0.78} topScrim={0.4} />
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 3: ONLY 36 DAYS / 5 WEEKS
// ---------------------------------------------------------------------------
const SceneTimeline: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const count = Math.round(
    interpolate(frame, [14, 72], [0, 36], { ...CLAMP, easing: T.ease.out })
  );
  const barPct = interpolate(frame, [14, 72], [0, 100], { ...CLAMP, easing: T.ease.out });
  const tags = [
    { num: "01", text: "न ज़मीनी समझ", sub: "शहरों और गाँवों का सीधा अनुभव नहीं", delay: 90 },
    { num: "02", text: "न पूरा सर्वे", sub: "सीमित समय में विस्तृत पड़ताल असंभव", delay: 112 },
    { num: "03", text: "पुराने नक़्शे व जनगणना", sub: "सिर्फ़ काग़ज़ों पर खींची गई सीमा", delay: 134 },
  ];

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <KenBurnsBg
        src="partition1947/images/archive_board.jpg"
        durationInFrames={durationInFrames}
        zoomFrom={1.0}
        zoomTo={1.08}
        panY={-12}
        brightness={0.46}
        blurPx={2}
      />
      <AbsoluteFill style={{ background: "rgba(8,6,4,0.56)" }} />

      <AbsoluteFill
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `40px ${T.safe.x + 20}px 115px`,
          gap: 64,
        }}
      >
        {/* Left: Huge 36 DAYS Counter */}
        <DocuEntrance delay={6} y={28} style={{ flex: "0 0 680px" }}>
          <div
            style={{
              background: T.colors.surface,
              border: `2px solid ${T.colors.border}`,
              borderRadius: 16,
              padding: "46px 52px",
              boxShadow: "0 26px 80px rgba(0,0,0,0.7)",
            }}
          >
            <div
              style={{
                fontFamily: T.fonts.mono,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.22em",
                color: T.colors.gold,
              }}
            >
              TIME LIMIT // 5 WEEKS
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 22, marginTop: 28 }}>
              <span
                style={{
                  fontFamily: T.fonts.hindiSerif,
                  fontSize: 164,
                  fontWeight: 700,
                  lineHeight: 1.08,
                  color: T.colors.text,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {count}
              </span>
              <span
                style={{
                  fontFamily: T.fonts.hindi,
                  fontSize: 64,
                  fontWeight: 700,
                  color: T.colors.crimson,
                }}
              >
                दिन
              </span>
            </div>

            <div
              style={{
                marginTop: 28,
                width: "100%",
                height: 16,
                background: "rgba(247,241,229,0.12)",
                borderRadius: 99,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${barPct}%`,
                  height: "100%",
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${T.colors.gold}, ${T.colors.crimson})`,
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 14,
                fontFamily: T.fonts.hindi,
                fontSize: 22,
                color: T.colors.textMuted,
              }}
            >
              <span>8 जुलाई 1947 (आगमन)</span>
              <span>लगभग 5 हफ़्ते</span>
            </div>
          </div>
        </DocuEntrance>

        {/* Right: 3 Staggered Constraints */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
          {tags.map((item) => (
            <DocuEntrance key={item.num} delay={item.delay} y={24} scaleFrom={0.96}>
              <div
                style={{
                  background: "rgba(18,13,9,0.92)",
                  borderLeft: `6px solid ${T.colors.gold}`,
                  borderTop: `1px solid ${T.colors.borderSoft}`,
                  borderRight: `1px solid ${T.colors.borderSoft}`,
                  borderBottom: `1px solid ${T.colors.borderSoft}`,
                  borderRadius: 10,
                  padding: "26px 32px",
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  boxShadow: "0 18px 46px rgba(0,0,0,0.55)",
                }}
              >
                <span
                  style={{
                    fontFamily: T.fonts.mono,
                    fontSize: 32,
                    fontWeight: 700,
                    color: T.colors.gold,
                  }}
                >
                  {item.num}
                </span>
                <div>
                  <div style={{ fontFamily: T.fonts.hindi, fontSize: 34, fontWeight: 700, color: T.colors.text }}>
                    {item.text}
                  </div>
                  <div style={{ fontFamily: T.fonts.hindi, fontSize: 21, color: T.colors.textMuted, marginTop: 4 }}>
                    {item.sub}
                  </div>
                </div>
              </div>
            </DocuEntrance>
          ))}
        </div>
      </AbsoluteFill>
      <ArchivalGrade bottomScrim={0.82} topScrim={0.4} />
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 4: 15 AUGUST vs 17 AUGUST TIMELINE
// ---------------------------------------------------------------------------
const SceneAug17: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const lineProg = interpolate(frame, [62, 138], [0, 1], { ...CLAMP, easing: T.ease.inOut });
  const pulse = 1 + Math.sin(frame * 0.22) * 0.14;
  const lineD = "M 530 470 L 1390 470";
  const ev = evolvePath(lineProg, lineD);

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <KenBurnsBg
        src="partition1947/images/train_1947.jpg"
        durationInFrames={durationInFrames}
        zoomFrom={1.0}
        zoomTo={1.08}
        panX={-16}
        brightness={0.44}
      />
      <AbsoluteFill style={{ background: "rgba(9,6,4,0.52)" }} />

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <DocuEntrance delay={6} y={20} style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontFamily: T.fonts.mono, fontSize: 20, color: T.colors.gold, letterSpacing: "0.24em" }}>
            THE DELAYED ANNOUNCEMENT
          </div>
          <div style={{ fontFamily: T.fonts.hindi, fontSize: 54, fontWeight: 700, color: T.colors.text, marginTop: 8 }}>
            आज़ादी पहले, सरहद का एलान <span style={{ color: T.colors.crimson }}>दो दिन बाद</span>
          </div>
        </DocuEntrance>

        {/* Timeline SVG connector */}
        <div style={{ position: "relative", width: 1540, height: 340 }}>
          <svg viewBox="0 0 1920 340" width={1540} height={270} style={{ position: "absolute", left: 0, top: 20 }}>
            <path d="M 530 140 L 1390 140" fill="none" stroke="rgba(247,241,229,0.18)" strokeWidth={6} strokeDasharray="12 12" />
            <path
              d="M 530 140 L 1390 140"
              fill="none"
              stroke={T.colors.gold}
              strokeWidth={7}
              strokeLinecap="round"
              strokeDasharray={ev.strokeDasharray}
              strokeDashoffset={ev.strokeDashoffset}
            />
          </svg>

          {/* Left Node: 15 Aug */}
          <DocuEntrance
            delay={18}
            y={28}
            style={{ position: "absolute", left: 100, top: 4, width: 520 }}
          >
            <div
              style={{
                background: T.colors.surface,
                border: `2px solid ${T.colors.gold}`,
                borderRadius: 14,
                padding: "34px 36px",
                textAlign: "center",
                boxShadow: "0 20px 60px rgba(0,0,0,0.68)",
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color: T.colors.gold, letterSpacing: "0.2em" }}>
                DAY 0
              </div>
              <div style={{ fontFamily: T.fonts.hindi, fontSize: 56, fontWeight: 700, color: T.colors.text, marginTop: 6 }}>
                15 अगस्त 1947
              </div>
              <div style={{ fontFamily: T.fonts.hindi, fontSize: 28, color: T.colors.textMuted, marginTop: 10 }}>
                आज़ादी मिल चुकी थी
              </div>
            </div>
          </DocuEntrance>

          {/* Middle pill: +2 DAYS */}
          <DocuEntrance
            delay={84}
            y={10}
            style={{ position: "absolute", left: 660, top: 82, width: 220, textAlign: "center" }}
          >
            <div
              style={{
                display: "inline-block",
                background: T.colors.gold,
                color: T.colors.ink,
                fontFamily: T.fonts.hindi,
                fontSize: 24,
                fontWeight: 700,
                padding: "8px 22px",
                borderRadius: 99,
                boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
              }}
            >
              +2 दिन बाद
            </div>
          </DocuEntrance>

          {/* Right Node: 17 Aug */}
          <DocuEntrance
            delay={128}
            y={28}
            useSpring
            style={{ position: "absolute", right: 100, top: 4, width: 520 }}
          >
            <div
              style={{
                background: "rgba(38,12,12,0.92)",
                border: `2px solid ${T.colors.crimson}`,
                borderRadius: 14,
                padding: "34px 36px",
                textAlign: "center",
                boxShadow: "0 20px 64px rgba(217,56,58,0.28)",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -12,
                  right: 22,
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: T.colors.crimson,
                  border: `3px solid ${T.colors.paper}`,
                  transform: `scale(${pulse})`,
                }}
              />
              <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color: "#FF8C8E", letterSpacing: "0.2em" }}>
                +48 HOURS LATER
              </div>
              <div style={{ fontFamily: T.fonts.hindi, fontSize: 56, fontWeight: 700, color: T.colors.text, marginTop: 6 }}>
                17 अगस्त 1947
              </div>
              <div style={{ fontFamily: T.fonts.hindi, fontSize: 28, color: "#FFD5D6", marginTop: 10 }}>
                रेडक्लिफ़ लाइन का एलान हुआ
              </div>
            </div>
          </DocuEntrance>
        </div>

        <DocuEntrance delay={182} y={18}>
          <div
            style={{
              background: "rgba(10,7,5,0.92)",
              borderLeft: `5px solid ${T.colors.gold}`,
              borderTop: `1px solid ${T.colors.borderSoft}`,
              borderRight: `1px solid ${T.colors.borderSoft}`,
              borderBottom: `1px solid ${T.colors.borderSoft}`,
              padding: "16px 36px",
              borderRadius: 8,
              fontFamily: T.fonts.hindi,
              fontSize: 27,
              fontWeight: 700,
              color: T.colors.paper,
              boxShadow: "0 12px 32px rgba(0,0,0,0.65)",
            }}
          >
            हज़ारों लोग 15 अगस्त को यह तक नहीं जानते थे कि उनका घर किस देश में है।
          </div>
        </DocuEntrance>
      </AbsoluteFill>
      <ArchivalGrade bottomScrim={0.82} topScrim={0.42} />
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 5: HUMAN COST DATA CALLOUT
// ---------------------------------------------------------------------------
const SceneCost: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const displaced = interpolate(frame, [16, 82], [0, 1.5], { ...CLAMP, easing: T.ease.out });
  const bar1 = interpolate(frame, [16, 86], [0, 100], { ...CLAMP, easing: T.ease.out });
  const bar2 = interpolate(frame, [120, 180], [0, 100], { ...CLAMP, easing: T.ease.out });

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <KenBurnsBg
        src="partition1947/images/refugee_column.jpg"
        durationInFrames={durationInFrames}
        zoomFrom={1.06}
        zoomTo={1.0}
        panX={12}
        brightness={0.45}
      />
      <AbsoluteFill style={{ background: "rgba(8,6,4,0.48)" }} />

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <DocuEntrance delay={4} y={18} style={{ textAlign: "center", marginBottom: 42 }}>
          <div style={{ fontFamily: T.fonts.mono, fontSize: 19, color: T.colors.gold, letterSpacing: "0.26em" }}>
            THE HUMAN COST
          </div>
          <div style={{ fontFamily: T.fonts.hindi, fontSize: 52, fontWeight: 700, color: T.colors.text, marginTop: 6 }}>
            इतिहास का सबसे बड़ा सामूहिक पलायन
          </div>
        </DocuEntrance>

        <div style={{ display: "flex", gap: 48, width: 1520 }}>
          {/* Displaced Card */}
          <DocuEntrance delay={10} y={32} style={{ flex: 1 }}>
            <div
              style={{
                background: T.colors.surface,
                border: `2px solid ${T.colors.gold}`,
                borderRadius: 16,
                padding: "44px 48px",
                boxShadow: "0 24px 72px rgba(0,0,0,0.72)",
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color: T.colors.gold, letterSpacing: "0.18em" }}>
                DISPLACED PEOPLE
              </div>
              <div
                style={{
                  fontFamily: T.fonts.hindiSerif,
                  fontSize: 98,
                  fontWeight: 700,
                  color: T.colors.text,
                  lineHeight: 1.05,
                  marginTop: 14,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                ~{displaced.toFixed(1)} करोड़
              </div>
              <div style={{ fontFamily: T.fonts.hindi, fontSize: 27, color: T.colors.textMuted, marginTop: 10 }}>
                लोग रातों-रात विस्थापित व बेघर हुए
              </div>
              <div style={{ marginTop: 28, height: 14, background: "rgba(247,241,229,0.12)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${bar1}%`, height: "100%", background: T.colors.gold, borderRadius: 99 }} />
              </div>
            </div>
          </DocuEntrance>

          {/* Fatalities Card */}
          <DocuEntrance delay={112} y={32} style={{ flex: 1 }}>
            <div
              style={{
                background: "rgba(32,12,12,0.92)",
                border: `2px solid ${T.colors.crimson}`,
                borderRadius: 16,
                padding: "44px 48px",
                boxShadow: "0 24px 72px rgba(0,0,0,0.72)",
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color: "#FF9294", letterSpacing: "0.18em" }}>
                ESTIMATED LIVES LOST
              </div>
              <div
                style={{
                  fontFamily: T.fonts.hindiSerif,
                  fontSize: 98,
                  fontWeight: 700,
                  color: "#FFE5E5",
                  lineHeight: 1.05,
                  marginTop: 14,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                10–20 लाख
              </div>
              <div style={{ fontFamily: T.fonts.hindi, fontSize: 27, color: "#E6C7C7", marginTop: 10 }}>
                अनुमानित लोगों ने हिंसा में जान गँवाई
              </div>
              <div style={{ marginTop: 28, height: 14, background: "rgba(247,241,229,0.12)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${bar2}%`, height: "100%", background: T.colors.crimson, borderRadius: 99 }} />
              </div>
            </div>
          </DocuEntrance>
        </div>

        <DocuEntrance delay={145} y={12}>
          <div
            style={{
              marginTop: 28,
              fontFamily: T.fonts.hindi,
              fontSize: 20,
              color: "rgba(247,241,229,0.82)",
              background: "rgba(10,7,5,0.72)",
              padding: "6px 20px",
              borderRadius: 6,
            }}
          >
            स्रोत: ऐतिहासिक शोध व विभाजन अनुमान (अनुमानित आँकड़े, 1947)
          </div>
        </DocuEntrance>
      </AbsoluteFill>
      <ArchivalGrade bottomScrim={0.82} topScrim={0.42} />
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 6: TWO? NO, THREE PARTS (1947 -> 1971)
// ---------------------------------------------------------------------------
const SceneThreeParts: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const branchProg = interpolate(frame, [46, 98], [0, 1], { ...CLAMP, easing: T.ease.inOut });
  const arrow1971Prog = interpolate(frame, [160, 210], [0, 1], { ...CLAMP, easing: T.ease.inOut });

  const b1 = evolvePath(branchProg, "M 960 210 L 379 315");
  const b2 = evolvePath(branchProg, "M 960 210 L 960 315");
  const b3 = evolvePath(branchProg, "M 960 210 L 1541 315");
  const a71 = evolvePath(arrow1971Prog, "M 1541 498 L 1541 574");

  return (
    <SceneShell durationInFrames={durationInFrames}>
      <KenBurnsBg
        src="partition1947/images/map_hero.jpg"
        durationInFrames={durationInFrames}
        zoomFrom={1.12}
        zoomTo={1.04}
        brightness={0.26}
        blurPx={3}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(232,168,56,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(232,168,56,0.06) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 110 }}>
        {/* SVG Branch Lines — aligned to exact centers of 3 cards (left:110, right:110, gap:44, width:538 each) */}
        <svg viewBox="0 0 1920 760" width={1920} height={760} style={{ position: "absolute", top: 110, left: 0, pointerEvents: "none" }}>
          <path d="M 960 210 L 379 315" fill="none" stroke={T.colors.gold} strokeWidth={4} strokeDasharray={b1.strokeDasharray} strokeDashoffset={b1.strokeDashoffset} />
          <path d="M 960 210 L 960 315" fill="none" stroke={T.colors.teal} strokeWidth={4} strokeDasharray={b2.strokeDasharray} strokeDashoffset={b2.strokeDashoffset} />
          <path d="M 960 210 L 1541 315" fill="none" stroke={T.colors.crimson} strokeWidth={4} strokeDasharray={b3.strokeDasharray} strokeDashoffset={b3.strokeDashoffset} />
          <path d="M 1541 498 L 1541 574" fill="none" stroke={T.colors.gold} strokeWidth={5} strokeDasharray={a71.strokeDasharray} strokeDashoffset={a71.strokeDashoffset} />
        </svg>

        {/* Top Node */}
        <DocuEntrance delay={4} y={20} style={{ position: "absolute", top: 132 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: T.fonts.hindi, fontSize: 44, fontWeight: 700, color: T.colors.text, marginBottom: 18 }}>
              मुल्क दो नहीं… <span style={{ color: T.colors.gold }}>तीन हिस्सों</span> में बँटा था
            </div>
            <div
              style={{
                display: "inline-block",
                background: T.colors.surface,
                border: `2px solid ${T.colors.border}`,
                borderRadius: 12,
                padding: "18px 46px",
                fontFamily: T.fonts.hindi,
                fontSize: 32,
                fontWeight: 700,
                color: T.colors.paper,
              }}
            >
              ब्रिटिश भारत (1947 से पहले)
            </div>
          </div>
        </DocuEntrance>

        {/* Three Cards */}
        <div
          style={{
            position: "absolute",
            top: 426,
            left: 110,
            right: 110,
            display: "flex",
            justifyContent: "space-between",
            gap: 44,
          }}
        >
          <DocuEntrance delay={82} y={26} style={{ flex: 1 }}>
            <div
              style={{
                background: T.colors.surface,
                border: `2px solid ${T.colors.gold}`,
                borderRadius: 14,
                padding: "34px 28px",
                textAlign: "center",
                boxShadow: "0 20px 60px rgba(0,0,0,0.65)",
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 20, color: T.colors.gold }}>01</div>
              <div style={{ fontFamily: T.fonts.hindi, fontSize: 46, fontWeight: 700, color: T.colors.text, marginTop: 8 }}>
                भारत
              </div>
              <div style={{ fontFamily: T.fonts.mono, fontSize: 16, color: T.colors.textMuted, marginTop: 6 }}>
                INDIA
              </div>
            </div>
          </DocuEntrance>

          <DocuEntrance delay={108} y={26} style={{ flex: 1 }}>
            <div
              style={{
                background: T.colors.surface,
                border: `2px solid ${T.colors.teal}`,
                borderRadius: 14,
                padding: "34px 28px",
                textAlign: "center",
                boxShadow: "0 20px 60px rgba(0,0,0,0.65)",
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 20, color: T.colors.teal }}>02</div>
              <div style={{ fontFamily: T.fonts.hindi, fontSize: 42, fontWeight: 700, color: T.colors.text, marginTop: 8 }}>
                पश्चिमी पाकिस्तान
              </div>
              <div style={{ fontFamily: T.fonts.mono, fontSize: 16, color: T.colors.textMuted, marginTop: 6 }}>
                WEST PAKISTAN
              </div>
            </div>
          </DocuEntrance>

          <DocuEntrance delay={134} y={26} style={{ flex: 1 }}>
            <div
              style={{
                background: "rgba(38,12,12,0.92)",
                border: `2px solid ${T.colors.crimson}`,
                borderRadius: 14,
                padding: "34px 28px",
                textAlign: "center",
                boxShadow: "0 20px 60px rgba(0,0,0,0.65)",
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 20, color: "#FF8C8E" }}>03</div>
              <div style={{ fontFamily: T.fonts.hindi, fontSize: 42, fontWeight: 700, color: T.colors.text, marginTop: 8 }}>
                पूर्वी पाकिस्तान
              </div>
              <div style={{ fontFamily: T.fonts.mono, fontSize: 16, color: "#E6C7C7", marginTop: 6 }}>
                EAST PAKISTAN
              </div>
            </div>
          </DocuEntrance>
        </div>

        {/* 1971 Bangladesh evolution node */}
        <DocuEntrance delay={192} y={20} useSpring style={{ position: "absolute", top: 684, right: 110, width: 538 }}>
          <div
            style={{
              background: "rgba(232,168,56,0.16)",
              border: `2px solid ${T.colors.gold}`,
              borderRadius: 12,
              padding: "20px 26px",
              textAlign: "center",
              fontFamily: T.fonts.hindi,
              fontSize: 30,
              fontWeight: 700,
              color: T.colors.gold,
            }}
          >
            1971 → बांग्लादेश बना
          </div>
        </DocuEntrance>
      </AbsoluteFill>
      <ArchivalGrade bottomScrim={0.82} topScrim={0.44} />
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// SCENE 7: REFLECTIVE EPILOGUE
// ---------------------------------------------------------------------------
const SceneOutro: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const ruleW = interpolate(frame, [45, 96], [0, 520], { ...CLAMP, easing: T.ease.out });
  const breathe = Math.sin(frame * 0.045) * 1.5;

  return (
    <SceneShell durationInFrames={durationInFrames} last>
      <KenBurnsBg
        src="partition1947/images/border_night.jpg"
        durationInFrames={durationInFrames}
        zoomFrom={1.08}
        zoomTo={1.0}
        brightness={0.64}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(8,6,4,0.28) 0%, rgba(4,3,2,0.82) 100%)",
        }}
      />
      <SubtleDust />

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <DocuEntrance delay={10} y={24} style={{ textAlign: "center", maxWidth: 1420 }}>
          <div
            style={{
              fontFamily: T.fonts.hindiSerif,
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.38,
              color: T.colors.paper,
              textShadow: "0 10px 34px rgba(0,0,0,0.85)",
            }}
          >
            “नक़्शे पर एक इंच की लकीर,
            <br />
            ज़मीन पर <span style={{ color: T.colors.gold }}>हज़ारों किलोमीटर के ज़ख़्म</span> छोड़ जाती है।”
          </div>
        </DocuEntrance>

        <div
          style={{
            width: ruleW,
            height: 4,
            marginTop: 34,
            marginBottom: 30,
            borderRadius: 2,
            background: `linear-gradient(90deg, transparent, ${T.colors.crimson}, ${T.colors.gold}, transparent)`,
          }}
        />

        <DocuEntrance delay={96} y={18} style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: T.fonts.hindi,
              fontSize: 40,
              fontWeight: 700,
              color: T.colors.text,
              letterSpacing: "0.04em",
              transform: `translateY(${breathe}px)`,
            }}
          >
            1947 • विभाजन का सच
          </div>
          <div
            style={{
              marginTop: 22,
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              background: "rgba(10,7,5,0.78)",
              border: `1px solid ${T.colors.border}`,
              padding: "10px 26px",
              borderRadius: 99,
            }}
          >
            {AVATAR_FILE && (
              <Img
                src={staticFile(AVATAR_FILE)}
                style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover" }}
              />
            )}
            <span
              style={{
                fontFamily: T.fonts.mono,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: T.colors.gold,
              }}
            >
              MIND DECODE
            </span>
          </div>
        </DocuEntrance>
      </AbsoluteFill>
      <ArchivalGrade bottomScrim={0.78} topScrim={0.45} />
    </SceneShell>
  );
};

// ---------------------------------------------------------------------------
// CALM, CRISP WORD-SYNCED HINDI CAPTIONS (Dhruv Rathee / Nitish Rajput style)
// ---------------------------------------------------------------------------
const HindiCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  const active = useMemo(
    () => CAPTION_CHUNKS.find((c) => sec >= c.start && sec <= c.end),
    [sec]
  );
  if (!active) return null;

  const localFrames = Math.max(0, Math.round((sec - active.start) * FPS));
  const op = interpolate(localFrames, [0, 6], [0, 1], { ...CLAMP, easing: T.ease.out });
  const ty = interpolate(localFrames, [0, 6], [10, 0], { ...CLAMP, easing: T.ease.out });

  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        bottom: 42,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "6px 14px",
          background: "rgba(9,7,5,0.86)",
          borderTop: `3px solid ${T.colors.gold}`,
          borderLeft: `1px solid ${T.colors.borderSoft}`,
          borderRight: `1px solid ${T.colors.borderSoft}`,
          borderBottom: `1px solid ${T.colors.borderSoft}`,
          padding: "14px 32px",
          borderRadius: 10,
          boxShadow: "0 14px 40px rgba(0,0,0,0.75)",
          maxWidth: 1480,
          opacity: op,
          transform: `translateY(${ty}px)`,
        }}
      >
        {active.words.map((w, i) => {
          const isSpeaking = sec >= w.start && sec <= w.end + 0.06;
          return (
            <span
              key={`${w.start}-${i}`}
              style={{
                fontFamily: T.fonts.hindi,
                fontSize: 34,
                fontWeight: 700,
                lineHeight: 1.3,
                color: isSpeaking ? T.colors.gold : T.colors.text,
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

// ---------------------------------------------------------------------------
// MAIN COMPOSITION
// ---------------------------------------------------------------------------
export const Partition1947: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const currentRange =
    SCENE_RANGES.find((r) => frame >= r.from && frame < r.from + r.durationInFrames) ||
    SCENE_RANGES[0];
  const chMeta = CHAPTER_META[currentRange.id] || CHAPTER_META.hook;

  // Dynamic BGM volume: quiet bed under narration, gentle swell on scene breathers & outro
  const bgmVolume = (f: number) => {
    const fadeIn = interpolate(f, [0, 36], [0, 1], CLAMP);
    const fadeOut = interpolate(f, [durationInFrames - 56, durationInFrames], [1, 0], CLAMP);
    const isOutro = f >= SCENE_RANGES[6].from + 270;
    const base = isOutro ? 0.28 : 0.14;
    return base * fadeIn * fadeOut;
  };

  return (
    <AbsoluteFill style={{ background: T.colors.bgDeep, overflow: "hidden" }}>
      {/* Audio Layer: Voiceover + Ducked Documentary BGM + Peak-Aligned CC0 SFX */}
      <Audio src={staticFile("partition1947/audio/voiceover.mp3")} volume={1} />
      <Audio src={staticFile("partition1947/audio/bgm.mp3")} volume={bgmVolume} />

      {/* SFX synchronized directly to SCENE_RANGES */}
      <Sfx role="whoosh" at={8} volume={0.42} />
      <Sfx role="impact" at={14} volume={0.55} />
      <Sfx role="drop" at={38} volume={0.34} />

      <Sfx role="whoosh" at={SCENE_RANGES[1].from + 4} volume={0.38} />
      <Sfx role="drop" at={SCENE_RANGES[1].from + 12} volume={0.38} />
      <Sfx role="impact-soft" at={SCENE_RANGES[1].from + 66} volume={0.50} />

      <Sfx role="whoosh" at={SCENE_RANGES[2].from + 4} volume={0.38} />
      <Sfx role="confirm" at={SCENE_RANGES[2].from + 72} volume={0.32} />
      <Sfx role="click-soft" at={SCENE_RANGES[2].from + 92} volume={0.34} />
      <Sfx role="click-soft" at={SCENE_RANGES[2].from + 114} volume={0.34} />
      <Sfx role="click-soft" at={SCENE_RANGES[2].from + 136} volume={0.34} />

      <Sfx role="whoosh" at={SCENE_RANGES[3].from + 4} volume={0.38} />
      <Sfx role="drop" at={SCENE_RANGES[3].from + 20} volume={0.36} />
      <Sfx role="impact" at={SCENE_RANGES[3].from + 130} volume={0.48} />

      <Sfx role="whoosh" at={SCENE_RANGES[4].from + 4} volume={0.38} />
      <Sfx role="impact-soft" at={SCENE_RANGES[4].from + 16} volume={0.44} />
      <Sfx role="impact-soft" at={SCENE_RANGES[4].from + 116} volume={0.44} />

      <Sfx role="whoosh" at={SCENE_RANGES[5].from + 4} volume={0.38} />
      <Sfx role="pop" at={SCENE_RANGES[5].from + 84} volume={0.32} />
      <Sfx role="pop" at={SCENE_RANGES[5].from + 110} volume={0.32} />
      <Sfx role="pop" at={SCENE_RANGES[5].from + 136} volume={0.32} />
      <Sfx role="confirm" at={SCENE_RANGES[5].from + 194} volume={0.38} />

      <Sfx role="whoosh" at={SCENE_RANGES[6].from + 6} volume={0.34} />
      <Sfx role="impact-soft" at={SCENE_RANGES[6].from + 98} volume={0.42} />

      {/* Visual Scenes */}
      <Sequence from={SCENE_RANGES[0].from} durationInFrames={SCENE_RANGES[0].durationInFrames}>
        <SceneHook durationInFrames={SCENE_RANGES[0].durationInFrames} />
      </Sequence>
      <Sequence from={SCENE_RANGES[1].from} durationInFrames={SCENE_RANGES[1].durationInFrames}>
        <SceneRadcliffe durationInFrames={SCENE_RANGES[1].durationInFrames} />
      </Sequence>
      <Sequence from={SCENE_RANGES[2].from} durationInFrames={SCENE_RANGES[2].durationInFrames}>
        <SceneTimeline durationInFrames={SCENE_RANGES[2].durationInFrames} />
      </Sequence>
      <Sequence from={SCENE_RANGES[3].from} durationInFrames={SCENE_RANGES[3].durationInFrames}>
        <SceneAug17 durationInFrames={SCENE_RANGES[3].durationInFrames} />
      </Sequence>
      <Sequence from={SCENE_RANGES[4].from} durationInFrames={SCENE_RANGES[4].durationInFrames}>
        <SceneCost durationInFrames={SCENE_RANGES[4].durationInFrames} />
      </Sequence>
      <Sequence from={SCENE_RANGES[5].from} durationInFrames={SCENE_RANGES[5].durationInFrames}>
        <SceneThreeParts durationInFrames={SCENE_RANGES[5].durationInFrames} />
      </Sequence>
      <Sequence from={SCENE_RANGES[6].from} durationInFrames={SCENE_RANGES[6].durationInFrames}>
        <SceneOutro durationInFrames={SCENE_RANGES[6].durationInFrames} />
      </Sequence>

      {/* Persistent Editorial Chrome + Word-Synced Captions + Film Grain */}
      <DocuHeaderChrome
        globalFrame={frame}
        totalFrames={durationInFrames}
        chapterLabel={chMeta.label}
        chapterTitle={chMeta.title}
      />
      <HindiCaptions />
      <ArchivalGrain strength={0.055} />
    </AbsoluteFill>
  );
};
