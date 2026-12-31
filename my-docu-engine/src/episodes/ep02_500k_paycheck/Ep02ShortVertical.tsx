import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import metaJson from "../../../public/episodes/ep02_500k_paycheck/data/ep02_meta.json";
import short01Data from "../../../public/episodes/ep02_500k_paycheck/data/ep02_short01_words.json";
import short02Data from "../../../public/episodes/ep02_500k_paycheck/data/ep02_short02_words.json";
import short03Data from "../../../public/episodes/ep02_500k_paycheck/data/ep02_short03_words.json";
import { CLAMP, EP02, EP02_BROLL, triggerFrame, type Ep02Word } from "./theme";
import { Ep02Backdrop } from "./components/Ep02Backdrop";
import { Ep02Captions, type SuppressWindow } from "./components/Ep02Captions";
import { MonthlyWaterfall } from "./components/MonthlyWaterfall";
import { GlobalComparisonPanel } from "./components/GlobalComparisonPanel";
import { ProofCutout3D } from "./components/ProofCutout3D";
import { RoughMarkerCircle, dampedShake, stepFrame12 } from "./components/HandDrawnAnnotations";

export type ShortVariantId = "short01" | "short02" | "short03";

const SHORT_WORDS: Record<ShortVariantId, Ep02Word[]> = {
  short01: short01Data.words as Ep02Word[],
  short02: short02Data.words as Ep02Word[],
  short03: short03Data.words as Ep02Word[],
};

export const EP02_SHORT_FRAMES = {
  short01: Math.ceil((short01Data.durationSec || 55) * EP02.fps),
  short02: Math.ceil((short02Data.durationSec || 55) * EP02.fps),
  short03: Math.ceil((short03Data.durationSec || 55) * EP02.fps),
};

const VerticalHookBanner: React.FC<{
  tag: string;
  headline: string;
  bigNumber: string;
  accent: "gold" | "crimson" | "teal";
  circle?: boolean;
}> = ({ tag, headline, bigNumber, accent, circle = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = stepFrame12(frame);
  const sp = spring({ frame: sf, fps, config: EP02.spring.stamp });
  const sh = dampedShake(frame, 4);
  const color =
    accent === "crimson"
      ? EP02.colors.crimson
      : accent === "teal"
      ? EP02.colors.teal
      : EP02.colors.goldBright;

  return (
    <div
      style={{
        position: "absolute",
        top: 250,
        left: 72,
        right: 170, // Clears right 15% Reels/Shorts icon rail
        textAlign: "center",
        zIndex: 62,
        transform: `perspective(1200px) translate(${sh.x}px, ${sh.y}px)`,
      }}
    >
      <div
        style={{
          display: "inline-block",
          padding: "8px 20px",
          borderRadius: 99,
          border: `1.5px solid ${EP02.colors.gold}`,
          backgroundColor: "rgba(13,19,28,0.82)",
          fontFamily: EP02.fonts.mono,
          fontSize: 16,
          letterSpacing: "0.22em",
          color: EP02.colors.goldBright,
        }}
      >
        {tag}
      </div>
      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          marginTop: 22,
          padding: circle ? "12px 30px" : 0,
        }}
      >
        {circle && (
          <RoughMarkerCircle
            localFrame={frame}
            startFrame={3}
            durationFrames={15}
            color={color}
            width={360}
            height={170}
            strokeWidth={7}
          />
        )}
        <div
          style={{
            fontFamily: EP02.fonts.impact,
            fontSize: 128,
            fontWeight: 900,
            lineHeight: 0.94,
            color,
            textShadow: `0 16px 48px rgba(0,0,0,0.92), 0 0 36px ${color}44`,
            transform: `scale(${interpolate(sp, [0, 1], [1.22, 1], CLAMP)})`,
          }}
        >
          {bigNumber}
        </div>
      </div>
      <div
        style={{
          marginTop: 18,
          fontFamily: EP02.fonts.serif,
          fontSize: 44,
          lineHeight: 1.12,
          color: EP02.colors.white,
          textShadow: "0 4px 16px rgba(0,0,0,0.95)",
        }}
      >
        {headline}
      </div>
    </div>
  );
};

const VerticalEndCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.16) * 0.03;
  return (
    <div
      style={{
        position: "absolute",
        top: 460,
        left: 72,
        right: 170,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        zIndex: 70,
      }}
    >
      <div
        style={{
          width: 108,
          height: 108,
          borderRadius: "50%",
          border: `3px solid ${EP02.colors.gold}`,
          backgroundColor: "rgba(13,19,28,0.9)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 40px ${EP02.colors.goldGlow}`,
        }}
      >
        <span style={{ fontFamily: EP02.fonts.serif, fontSize: 46, color: EP02.colors.gold }}>
          CD
        </span>
      </div>
      <div
        style={{
          marginTop: 28,
          fontFamily: EP02.fonts.serif,
          fontSize: 52,
          lineHeight: 1.1,
          color: EP02.colors.white,
          textShadow: "0 6px 24px rgba(0,0,0,0.9)",
        }}
      >
        Watch the Full Investigation
      </div>
      <div
        style={{
          marginTop: 28,
          padding: "18px 34px",
          borderRadius: 99,
          border: `2.5px solid ${EP02.colors.gold}`,
          backgroundColor: "rgba(13,19,28,0.92)",
          fontFamily: EP02.fonts.impact,
          fontSize: 26,
          fontWeight: 900,
          letterSpacing: "0.08em",
          color: EP02.colors.goldBright,
          transform: `scale(${pulse})`,
          boxShadow: `0 0 32px ${EP02.colors.goldGlow}`,
        }}
      >
        @COLDFRAMEDOCS
      </div>
    </div>
  );
};

/**
 * NATIVE 1080×1920 (9:16) standalone vertical Short composition.
 * - ZERO cropping/trimming from 16:9!
 * - ZERO coldframe_intro.gif sting! Frame 1 opens directly with hook visual!
 * - Safe-zone margins clear bottom 22% (y<=1497) & right 15% (x<=918).
 */
export const Ep02ShortVertical: React.FC<{ id: ShortVariantId }> = ({ id }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const words = SHORT_WORDS[id];
  const track = metaJson.tracks[id];

  const ctaStart = Math.max(0, durationInFrames - 105); // Clean final ~3.5s CTA
  const tf = (phrase: string, fallback: number) =>
    triggerFrame(words, phrase, fps, -0.06, 1, fallback);

  const brollSrc = useMemo(() => {
    if (id === "short01") {
      if (frame < Math.round(durationInFrames * 0.25)) return EP02_BROLL.nycNight;
      if (frame < Math.round(durationInFrames * 0.65)) return EP02_BROLL.countingBills;
      return EP02_BROLL.creditCard;
    }
    if (id === "short02") {
      if (frame < Math.round(durationInFrames * 0.35)) return EP02_BROLL.luxuryCarNight;
      if (frame < Math.round(durationInFrames * 0.72)) return EP02_BROLL.stressedOffice;
      return EP02_BROLL.suburbanHomes;
    }
    if (frame < Math.round(durationInFrames * 0.45)) return EP02_BROLL.londonCanary;
    return EP02_BROLL.dubaiNight;
  }, [id, frame, durationInFrames]);

  const suppressWindows: SuppressWindow[] = useMemo(
    () => [
      { fromFrame: 0, toFrame: 52 }, // Hook banner owns Frame 1!
      { fromFrame: ctaStart, toFrame: durationInFrames },
    ],
    [ctaStart, durationInFrames]
  );

  // Short 01 waterfall progression synced dynamically
  const s1Tax = tf("Federal and state taxes", 14);
  const s1House = tf("family home", 21);
  const s1Kids = tf("Two kids", 27);
  const s1Cars = tf("Add cars", 33);
  const s1Step =
    frame >= s1Cars ? 4 : frame >= s1Kids ? 3 : frame >= s1House ? 2 : frame >= s1Tax ? 1 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: EP02.colors.slateBg, overflow: "hidden" }}>
      {metaJson.hasAudio && <Audio src={staticFile(track.masterAudioFile)} volume={1} />}

      {/* True Full-Bleed 9:16 Moving B-Roll (ZERO black bars!) */}
      <Ep02Backdrop
        src={brollSrc}
        durationInFrames={durationInFrames}
        zoomFrom={1.03}
        zoomTo={1.09}
        brightness={0.60}
        blurPx={frame >= 52 && frame < ctaStart ? 4.2 : 1.5}
        tint={id === "short01" ? "crimson" : id === "short02" ? "gold" : "slate"}
      />

      {/* Top thin champagne progress line */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, backgroundColor: "rgba(255,255,255,0.12)", zIndex: 82 }}>
        <div
          style={{
            height: "100%",
            width: `${(frame / Math.max(1, durationInFrames)) * 100}%`,
            backgroundColor: EP02.colors.gold,
          }}
        />
      </div>

      {/* SHORT 01: 46% MIN CC + MONTHLY WATERFALL */}
      {id === "short01" && (
        <>
          {[s1Tax, s1House, s1Kids, s1Cars].map((cueF, idx) => (
            <Sequence key={`wf-sfx-${idx}`} from={Math.max(0, cueF)} durationInFrames={16} layout="none">
              <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_waterfall_thud.wav")} volume={0.20} />
            </Sequence>
          ))}
        </>
      )}
      {/* Dark felt-piano impact hit on Frame 1 shock stats (46% / 62%) */}
      {(id === "short01" || id === "short03") && (
        <Sequence from={0} durationInFrames={50} layout="none">
          <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_piano_hit.wav")} volume={0.22} />
        </Sequence>
      )}
      {id === "short01" && frame < ctaStart && (
        <>
          {frame < 90 && (
            <VerticalHookBanner
              tag="GOLDMAN SACHS • OCT 2026"
              bigNumber="46%"
              headline="Of $500K Earners Pay Only the Minimum"
              accent="crimson"
              circle
            />
          )}
          {frame >= 90 && (
            <div style={{ position: "absolute", top: 215, left: 68, right: 162, zIndex: 58 }}>
              <MonthlyWaterfall
                activeStep={Math.max(1, s1Step)}
                stepFrame={
                  s1Step === 4 ? s1Cars : s1Step === 3 ? s1Kids : s1Step === 2 ? s1House : s1Tax
                }
                variant="9:16"
              />
            </div>
          )}
        </>
      )}

      {/* SHORT 02: 90-DAY RAISE TRAP */}
      {id === "short02" && frame < ctaStart && (
        <>
          {frame < 120 && (
            <VerticalHookBanner
              tag="PSYCHOLOGY OF MONEY"
              bigNumber="90 DAYS"
              headline="Why Your Last Raise Felt Broke Again"
              accent="gold"
            />
          )}
          {frame >= 120 && frame < Math.round(durationInFrames * 0.62) && (
            <div style={{ position: "absolute", top: 310, left: 72, right: 170, zIndex: 58 }}>
              <ProofCutout3D
                masthead="BEHAVIORAL ECONOMICS"
                date="THE RAISE LOOP"
                headline="The Hedonic Treadmill resets luxury into 'normal' in 90 days."
                highlightText="resets luxury into 'normal'"
                bodyLine="Fixed bills lock in your best income year — creating golden handcuffs."
                sourceCredit="Coldframe Docs • Episode 02 Breakdown"
                stamp="LOCKED IN"
                highlightColor="gold"
                width={780}
                triggerFrameOffset={120}
                wobbleSeed={2}
              />
            </div>
          )}
          {frame >= Math.round(durationInFrames * 0.62) && (
            <VerticalHookBanner
              tag="FIXED OVERHEAD TRAP"
              bigNumber="95%"
              headline="Already Spoken For Before Payday"
              accent="crimson"
            />
          )}
        </>
      )}

      {/* SHORT 03: UK 62% TAX TRAP + GLOBAL SPREAD */}
      {id === "short03" && frame < ctaStart && (
        <>
          {frame < 120 && (
            <VerticalHookBanner
              tag="BRITAIN • 2026/27 TAX"
              bigNumber="62%"
              headline="£20K Bonus → Only £7,600 Kept"
              accent="crimson"
              circle
            />
          )}
          {frame >= 120 && frame < Math.round(durationInFrames * 0.56) && (
            <div style={{ position: "absolute", top: 300, left: 72, right: 170, zIndex: 58 }}>
              <ProofCutout3D
                masthead="ADP RESEARCH • 34 COUNTRIES"
                date="PEOPLE AT WORK 2025"
                headline="57% of global workers live paycheck to paycheck."
                highlightText="57% of global workers"
                bodyLine="61% of people working 3+ jobs still struggle to cover basics."
                sourceCredit="Source: ADP Research (~38,000 workers)"
                stamp="GLOBAL"
                highlightColor="crimson"
                width={780}
                triggerFrameOffset={120}
                wobbleSeed={3}
              />
            </div>
          )}
          {frame >= Math.round(durationInFrames * 0.56) && (
            <div style={{ position: "absolute", top: 210, left: 68, right: 162, zIndex: 58 }}>
              <GlobalComparisonPanel revealedCount={3} activeIndex={2} variant="9:16" />
            </div>
          )}
        </>
      )}

      {/* Clean 3.5s closing CTA pointing to Episode 2 */}
      {frame >= ctaStart && <VerticalEndCTA />}

      {/* Native 9:16 Word-Synced Kinetic Captions (inside safe zone!) */}
      <Ep02Captions words={words} suppressWindows={suppressWindows} variant="9:16" />
    </AbsoluteFill>
  );
};
