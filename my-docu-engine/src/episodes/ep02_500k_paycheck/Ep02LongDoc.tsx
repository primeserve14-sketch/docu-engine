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
import longData from "../../../public/episodes/ep02_500k_paycheck/data/ep02_long_words.json";
import {
  CLAMP,
  EP02,
  EP02_BROLL,
  EP02_CHAPTERS,
  rollCounter,
  triggerFrame,
  type Ep02Word,
} from "./theme";
import { Ep02Backdrop } from "./components/Ep02Backdrop";
import { ColdframeIntroSting } from "./components/ColdframeIntroSting";
import { Ep02ChapterCard } from "./components/Ep02ChapterCard";
import { Ep02Captions, type SuppressWindow } from "./components/Ep02Captions";
import { UShapedCurveChart } from "./components/UShapedCurveChart";
import { MonthlyWaterfall } from "./components/MonthlyWaterfall";
import { GlobalComparisonPanel } from "./components/GlobalComparisonPanel";
import { GlobalMigrationMap } from "./components/GlobalMigrationMap";
import { ProofCutout3D } from "./components/ProofCutout3D";
import { RoughMarkerCircle, dampedShake, stepFrame12, wobbleDeg } from "./components/HandDrawnAnnotations";

const WORDS: Ep02Word[] = longData.words as Ep02Word[];
export const EP02_LONG_FRAMES = Math.ceil((longData.durationSec || 585) * EP02.fps);

const GiantStatSlam: React.FC<{
  eyebrow: string;
  bigText: string;
  subText?: string;
  accent?: "gold" | "crimson" | "teal";
  localFrame: number;
  circle?: boolean;
  shake?: boolean;
}> = ({ eyebrow, bigText, subText, accent = "crimson", localFrame, circle = false, shake = false }) => {
  const { fps } = useVideoConfig();
  const sf = stepFrame12(localFrame);
  const sp = spring({ frame: sf, fps, config: EP02.spring.stamp });
  const sh = shake ? dampedShake(localFrame, 4) : { x: 0, y: 0 };
  const wob = circle ? wobbleDeg(sf, 11, 0.55) : 0;
  const color =
    accent === "crimson"
      ? EP02.colors.crimson
      : accent === "teal"
      ? EP02.colors.teal
      : EP02.colors.goldBright;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 120px",
        textAlign: "center",
        zIndex: 62,
        transform: `perspective(1200px) translate(${sh.x}px, ${sh.y}px) rotateZ(${wob}deg)`,
      }}
    >
      <div
        style={{
          fontFamily: EP02.fonts.mono,
          fontSize: 24,
          letterSpacing: "0.32em",
          color: EP02.colors.gold,
          marginBottom: 16,
          opacity: interpolate(localFrame, [0, 8], [0, 1], CLAMP),
        }}
      >
        {eyebrow}
      </div>
      <div
        style={{
          position: "relative",
          display: "inline-flex",
          justifyContent: "center",
          alignItems: "center",
          padding: circle ? "18px 46px" : 0,
        }}
      >
        {circle && (
          <RoughMarkerCircle
            localFrame={localFrame}
            startFrame={4}
            durationFrames={18}
            color={color}
            width={bigText.length > 5 ? 690 : 480}
            height={210}
            strokeWidth={7.5}
          />
        )}
        <div
          style={{
            fontFamily: EP02.fonts.impact,
            fontSize: bigText.length > 10 ? 116 : 158,
            fontWeight: 900,
            lineHeight: 0.96,
            color,
            letterSpacing: "-0.02em",
            textShadow: `0 18px 54px rgba(0,0,0,0.92), 0 0 42px ${color}44`,
            transform: `scale(${interpolate(sp, [0, 1], [1.28, 1], CLAMP)})`,
          }}
        >
          {bigText}
        </div>
      </div>
      {subText && (
        <div
          style={{
            marginTop: 22,
            fontFamily: EP02.fonts.body,
            fontSize: 34,
            fontWeight: 700,
            color: EP02.colors.white,
            maxWidth: 1120,
            textShadow: "0 4px 18px rgba(0,0,0,0.9)",
            opacity: interpolate(localFrame, [5, 14], [0, 1], CLAMP),
          }}
        >
          {subText}
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Ep02LongDoc: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Dynamic Whisper word-level anchors (-0.06s default onset lead)
  const cues = useMemo(() => {
    const tf = (phrase: string, fallback: number, off = -0.06) =>
      triggerFrame(WORDS, phrase, fps, off, 1, fallback);

    const p1 = tf(EP02_CHAPTERS[0].anchor, 28);
    const p2 = tf(EP02_CHAPTERS[1].anchor, 82);
    const p3 = tf(EP02_CHAPTERS[2].anchor, 178);
    const p4 = tf(EP02_CHAPTERS[3].anchor, 250);
    const p5 = tf(EP02_CHAPTERS[4].anchor, 360);
    const p6 = tf(EP02_CHAPTERS[5].anchor, 445);

    const stingStart = Math.max(0, p1 - 60); // 2.0s intro sting right before PART 01
    const gsCold = tf("Goldman Sachs surveyed", 9);
    const thirtySix = tf("Thirty-six point six", 14);
    const fortySix = tf("forty-six percent", 19);

    const u60 = tf("sixty point eight", 36);
    const u22 = tf("twenty-two point two", 46);
    const u34 = tf("thirty-four point two", 58);
    const u36 = tf("hits thirty-six point six", 64);

    const wfTax = tf("federal, state, and local", 96);
    const wfHouse = tf("Next comes the house", 110);
    const wfKids = tf("Add two kids", 122);
    const wfCars = tf("Max out retirement", 132);
    const wfCard = tf("One surprise medical bill", 150);

    const hedonic = tf("hedonic treadmill", 180);
    const handcuffs = tf("golden handcuffs", 214);
    const bls = tf("Bureau of Labor Statistics", 232);

    const ukTax = tf("sixty percent tax trap", 262);
    const ukBonus = tf("twenty-thousand-pound bonus", 284);
    const adp = tf("A D P Research", 306);
    const henley = tf("Henley's twenty twenty-six", 336);
    const dubaiBeat = tf("Dubai and Singapore", 330);

    const cashPoor = tf("cash-poor, not actually broke", 386);
    const delay80 = tf("eighty percent of those", 412);
    const delay45 = tf("forty-five percent have delayed", 424);

    const gapFreedom = tf("Only the gap between", 454);
    const ninetyFive = tf("ninety-five percent of your", 488);
    const outroTease = Math.max(durationInFrames - 450, tf("And notice the single biggest", 510));

    return {
      stingStart,
      p1,
      p2,
      p3,
      p4,
      p5,
      p6,
      gsCold,
      thirtySix,
      fortySix,
      u60,
      u22,
      u34,
      u36,
      wfTax,
      wfHouse,
      wfKids,
      wfCars,
      wfCard,
      hedonic,
      handcuffs,
      bls,
      ukTax,
      ukBonus,
      adp,
      henley,
      dubaiBeat,
      cashPoor,
      delay80,
      delay45,
      gapFreedom,
      ninetyFive,
      outroTease,
    };
  }, [fps, durationInFrames]);

  // Suppress bottom captions during intro sting, all 6 chapter cards, & giant kinetic takeovers
  const suppressWindows: SuppressWindow[] = useMemo(
    () => [
      { fromFrame: cues.stingStart, toFrame: cues.stingStart + 60 },
      { fromFrame: cues.p1, toFrame: cues.p1 + 36 },
      { fromFrame: cues.p2, toFrame: cues.p2 + 36 },
      { fromFrame: cues.p3, toFrame: cues.p3 + 36 },
      { fromFrame: cues.p4, toFrame: cues.p4 + 36 },
      { fromFrame: cues.p5, toFrame: cues.p5 + 36 },
      { fromFrame: cues.p6, toFrame: cues.p6 + 36 },
      { fromFrame: cues.thirtySix, toFrame: cues.thirtySix + 52 },
      { fromFrame: cues.fortySix, toFrame: cues.fortySix + 52 },
      { fromFrame: cues.ukBonus, toFrame: cues.ukBonus + 52 },
      { fromFrame: cues.handcuffs, toFrame: cues.handcuffs + 48 },
      { fromFrame: cues.ninetyFive, toFrame: cues.ninetyFive + 52 },
      { fromFrame: cues.outroTease, toFrame: durationInFrames },
    ],
    [cues, durationInFrames]
  );

  // Pick continuous moving B-roll clip matched to the active narrative section
  const activeBroll = (() => {
    if (frame < cues.gsCold) return { src: EP02_BROLL.nycNight, tint: "gold" as const, blur: 1.5 };
    if (frame < cues.p1) return { src: EP02_BROLL.creditCard, tint: "crimson" as const, blur: 2.5 };
    if (frame < cues.p2) return { src: EP02_BROLL.countingBills, tint: "slate" as const, blur: 5.0 };
    if (frame < cues.wfHouse) return { src: EP02_BROLL.countingBills, tint: "crimson" as const, blur: 5.0 };
    if (frame < cues.wfCars) return { src: EP02_BROLL.suburbanHomes, tint: "slate" as const, blur: 4.5 };
    if (frame < cues.p3) return { src: EP02_BROLL.creditCard, tint: "crimson" as const, blur: 4.5 };
    if (frame < cues.handcuffs) return { src: EP02_BROLL.stressedOffice, tint: "gold" as const, blur: 3.5 };
    if (frame < cues.p4) return { src: EP02_BROLL.luxuryCarNight, tint: "crimson" as const, blur: 6.0 };
    if (frame < cues.dubaiBeat) return { src: EP02_BROLL.londonCanary, tint: "gold" as const, blur: 4.0 };
    if (frame < cues.p5) return { src: EP02_BROLL.dubaiNight, tint: "slate" as const, blur: 4.5 };
    if (frame < cues.p6) return { src: EP02_BROLL.stressedOffice, tint: "slate" as const, blur: 4.2 };
    if (frame < cues.outroTease) return { src: EP02_BROLL.nycNight, tint: "gold" as const, blur: 3.5 };
    return { src: EP02_BROLL.suburbanHomes, tint: "slate" as const, blur: 6.0 };
  })();

  // Determine U-curve reveal step
  const uStep =
    frame >= cues.u36 ? 5 : frame >= cues.u34 ? 4 : frame >= cues.u22 ? 3 : frame >= cues.u60 ? 2 : 1;
  const uStepFrame =
    uStep === 5 ? cues.u36 : uStep === 4 ? cues.u34 : uStep === 3 ? cues.u22 : cues.u60;

  // Determine Waterfall reveal step
  const wfStep =
    frame >= cues.wfCard
      ? 5
      : frame >= cues.wfCars
      ? 4
      : frame >= cues.wfKids
      ? 3
      : frame >= cues.wfHouse
      ? 2
      : frame >= cues.wfTax
      ? 1
      : 0;
  const wfStepFrame =
    wfStep === 5
      ? cues.wfCard
      : wfStep === 4
      ? cues.wfCars
      : wfStep === 3
      ? cues.wfKids
      : wfStep === 2
      ? cues.wfHouse
      : cues.wfTax;

  return (
    <AbsoluteFill style={{ backgroundColor: EP02.colors.slateBg, overflow: "hidden" }}>
      {/* Stage 2 automatically enables mastered audio once ep02_mix_master.py runs */}
      {metaJson.hasAudio && (
        <Audio src={staticFile(metaJson.tracks.long.masterAudioFile)} volume={1} />
      )}

      {/* Continuous Moving B-Roll Base Layer (ZERO static empty voids!) */}
      <Ep02Backdrop
        src={activeBroll.src}
        durationInFrames={durationInFrames}
        zoomFrom={1.03}
        zoomTo={1.08}
        brightness={0.56}
        blurPx={activeBroll.blur}
        tint={activeBroll.tint}
      />

      {/* Top Documentary Header + Gold Progress Hairline */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          backgroundColor: "rgba(255,255,255,0.12)",
          zIndex: 82,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${(frame / Math.max(1, durationInFrames)) * 100}%`,
            background: `linear-gradient(90deg, ${EP02.colors.gold}, ${EP02.colors.crimson})`,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 26,
          left: 60,
          right: 60,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: EP02.fonts.mono,
          fontSize: 16,
          letterSpacing: "0.22em",
          color: "rgba(246,247,250,0.68)",
          zIndex: 80,
          pointerEvents: "none",
        }}
      >
        <span>
          <span style={{ color: EP02.colors.gold }}>COLDFRAME</span> DOCS • EPISODE 02
        </span>
        <span>$500K PAYCHECK-TO-PAYCHECK</span>
      </div>

      {/* COLD OPEN (0:00 ZERO logo/title!) */}
      {frame < cues.gsCold && (
        <GiantStatSlam
          eyebrow="HALF A MILLION DOLLARS A YEAR"
          bigText={`$${rollCounter(frame, 0, 41667, 24)}/MO`}
          subText="You would think money stress is officially over."
          accent="gold"
          localFrame={frame}
        />
      )}
      {frame >= cues.gsCold && frame < cues.thirtySix && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", zIndex: 60 }}>
          <ProofCutout3D
            masthead="GOLDMAN SACHS ASSET MANAGEMENT"
            date="OCTOBER 2026 • n=5,106"
            headline="36.6% of $500,000+ households live paycheck to paycheck."
            highlightText="36.6% of $500,000+ households"
            bodyLine="Survey of US adults across working & retired generations — 5.7× the $87,460 median household income."
            sourceCredit="Source: Goldman Sachs AM Retirement Survey & Insights Report (Oct 2026)"
            stamp="VERIFIED"
            highlightColor="crimson"
            triggerFrameOffset={cues.gsCold}
            wobbleSeed={1}
          />
        </AbsoluteFill>
      )}
      {frame >= cues.thirtySix && frame < cues.thirtySix + 52 && (
        <GiantStatSlam
          eyebrow="EARNING $500,000+"
          bigText="36.6%"
          subText="LIVING PAYCHECK TO PAYCHECK"
          accent="crimson"
          localFrame={frame - cues.thirtySix}
          circle
          shake
        />
      )}
      {frame >= cues.fortySix && frame < cues.stingStart && (
        <GiantStatSlam
          eyebrow="CREDIT CARD MINIMUM BALANCE"
          bigText="46% vs 47%"
          subText="$500K+ earners almost match under-$50K households"
          accent="crimson"
          localFrame={frame - cues.fortySix}
          circle
          shake
        />
      )}

      {/* Single dark felt-piano impact hit on shock stats (36.6%, 46%, 62%, final $0 slash) */}
      {[cues.thirtySix, cues.fortySix, cues.ukBonus, cues.wfCard].map((cueF, idx) => (
        <Sequence key={`piano-hit-${idx}`} from={Math.max(0, cueF)} durationInFrames={50} layout="none">
          <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_piano_hit.wav")} volume={0.22} />
        </Sequence>
      ))}

      {/* 2.0-SECOND COLDFRAME INTRO STING (LONG VIDEO ONLY!) */}
      {frame >= cues.stingStart && frame < cues.stingStart + 60 && (
        <Sequence from={cues.stingStart} durationInFrames={60} layout="none">
          <ColdframeIntroSting hasIntroGif={metaJson.hasIntroGif} durationInFrames={60} />
        </Sequence>
      )}

      {/* PART 01: U-SHAPED MONEY MYSTERY */}
      {frame >= cues.p1 + 36 && frame < cues.p2 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 70, zIndex: 58 }}>
          <UShapedCurveChart revealStep={uStep} stepTriggerFrame={uStepFrame} variant="16:9" />
        </AbsoluteFill>
      )}

      {/* PART 02: WHERE HALF A MILLION DOLLARS ACTUALLY DIES */}
      {frame >= cues.p2 + 36 && frame < cues.p3 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 72, zIndex: 58 }}>
          <MonthlyWaterfall activeStep={wfStep} stepFrame={wfStepFrame} variant="16:9" />
        </AbsoluteFill>
      )}

      {/* PART 03: THE 90-DAY RAISE TRAP */}
      {frame >= cues.p3 + 36 && frame < cues.handcuffs && (
        <GiantStatSlam
          eyebrow="PSYCHOLOGY OF A RAISE"
          bigText="90 DAYS"
          subText="The Hedonic Treadmill: luxury resets into 'normal' in three months."
          accent="gold"
          localFrame={frame - (cues.p3 + 36)}
        />
      )}
      {frame >= cues.handcuffs && frame < cues.bls && (
        <GiantStatSlam
          eyebrow="ECONOMISTS' NAME FOR IT"
          bigText="GOLDEN HANDCUFFS"
          subText="Fixed bills lock in your best year of income — zero breathing room."
          accent="crimson"
          localFrame={frame - cues.handcuffs}
          shake
        />
      )}
      {frame >= cues.bls && frame < cues.p4 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", zIndex: 60 }}>
          <ProofCutout3D
            masthead="U.S. BUREAU OF LABOR STATISTICS"
            date="5-YEAR CPI SHIFT"
            headline="US consumer prices climbed ~22% over the past five years."
            highlightText="~22% over the past five years"
            bodyLine="Even top-decile households pay dramatically more for the exact same life they bought in 2021."
            sourceCredit="Source: BLS Consumer Price Index (CPI-U)"
            highlightColor="gold"
            tiltDeg={1.8}
            triggerFrameOffset={cues.bls}
            wobbleSeed={2}
          />
        </AbsoluteFill>
      )}

      {/* PART 04: BRITAIN'S 62% SQUEEZE & THE GLOBAL SPREAD */}
      {frame >= cues.p4 + 36 && frame < cues.ukBonus && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", zIndex: 60 }}>
          <ProofCutout3D
            masthead="HM REVENUE & CUSTOMS • GOV.UK"
            date="2026 / 27 TAX YEAR"
            headline="Britain's £100K–£125,140 cliff hits 62% marginal tax."
            highlightText="62% marginal tax"
            bodyLine="A £20,000 bonus leaves only £7,600 take-home once Personal Allowance taper + NI apply. 2M+ affected."
            sourceCredit="Source: HMRC / GOV.UK Income Tax & NI Thresholds (2026/27)"
            stamp="62% TRAP"
            highlightColor="crimson"
            triggerFrameOffset={cues.p4 + 36}
            wobbleSeed={3}
          />
        </AbsoluteFill>
      )}
      {frame >= cues.ukBonus && frame < cues.adp && (
        <GiantStatSlam
          eyebrow="UK £100K–£125,140 TAX CLIFF"
          bigText="62%"
          subText="£20,000 bonus → only £7,600 take-home (2M+ hit in 2026/27)"
          accent="crimson"
          localFrame={frame - cues.ukBonus}
          circle
          shake
        />
      )}
      {frame >= cues.adp && frame < cues.dubaiBeat && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", zIndex: 60 }}>
          <ProofCutout3D
            masthead="ADP RESEARCH • PEOPLE AT WORK"
            date="34 COUNTRIES • ~38,000 WORKERS"
            headline="57% of the global workforce lives paycheck to paycheck."
            highlightText="57% of the global workforce"
            bodyLine="North America: 58%  •  United Kingdom: 49%  •  Holding 3+ jobs worldwide: 61% still struggle."
            sourceCredit="Source: ADP Research People at Work 2025 (June 2025)"
            highlightColor="gold"
            tiltDeg={-1.6}
            triggerFrameOffset={cues.adp}
            wobbleSeed={4}
          />
        </AbsoluteFill>
      )}
      {frame >= cues.dubaiBeat && frame < Math.min(cues.p5, cues.dubaiBeat + 180) && (
        <GlobalMigrationMap
          triggerFrameOffset={cues.dubaiBeat}
          durationInFrames={Math.min(180, Math.max(90, cues.p5 - cues.dubaiBeat))}
        />
      )}
      {frame >= cues.dubaiBeat + 180 && frame < cues.p5 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 70, zIndex: 58 }}>
          <GlobalComparisonPanel
            revealedCount={3}
            activeIndex={2}
            variant="16:9"
          />
        </AbsoluteFill>
      )}

      {/* PART 05: CASH-POOR VS ACTUALLY BROKE */}
      {frame >= cues.p5 + 36 && frame < cues.delay80 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 70, zIndex: 58 }}>
          <div style={{ display: "flex", gap: 36, width: 1380 }}>
            <div
              style={{
                flex: 1,
                padding: "42px 38px",
                borderRadius: 20,
                backgroundColor: "rgba(13,19,28,0.90)",
                border: `2px solid ${EP02.colors.crimson}`,
                opacity: frame < cues.cashPoor ? 1 : 0.58,
                transform: frame < cues.cashPoor ? "scale(1.03)" : "scale(1)",
              }}
            >
              <div style={{ fontFamily: EP02.fonts.mono, fontSize: 16, letterSpacing: "0.24em", color: EP02.colors.crimson }}>
                $40,000 HOUSEHOLD
              </div>
              <div style={{ fontFamily: EP02.fonts.serif, fontSize: 44, color: EP02.colors.white, marginTop: 10 }}>
                Actually Broke
              </div>
              <div style={{ fontFamily: EP02.fonts.body, fontSize: 24, color: EP02.colors.steel, marginTop: 16, lineHeight: 1.45 }}>
                Choosing between groceries and electricity at the end of the month. Zero net asset cushion.
              </div>
            </div>

            <div
              style={{
                flex: 1,
                padding: "42px 38px",
                borderRadius: 20,
                backgroundColor: "rgba(13,19,28,0.90)",
                border: `2px solid ${EP02.colors.gold}`,
                opacity: frame >= cues.cashPoor ? 1 : 0.58,
                transform: frame >= cues.cashPoor ? "scale(1.03)" : "scale(1)",
              }}
            >
              <div style={{ fontFamily: EP02.fonts.mono, fontSize: 16, letterSpacing: "0.24em", color: EP02.colors.gold }}>
                $500,000+ HOUSEHOLD
              </div>
              <div style={{ fontFamily: EP02.fonts.serif, fontSize: 44, color: EP02.colors.white, marginTop: 10 }}>
                Cash-Poor
              </div>
              <div style={{ fontFamily: EP02.fonts.body, fontSize: 24, color: EP02.colors.steel, marginTop: 16, lineHeight: 1.45 }}>
                Wealth locked inside home equity, 401(k)s & brokerages — squeezed on monthly liquid cash.
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}
      {frame >= cues.delay80 && frame < cues.p6 && (
        <GiantStatSlam
          eyebrow="GOLDMAN SACHS • $500K+ EARNERS"
          bigText={frame >= cues.delay45 ? "45%" : "80%"}
          subText={
            frame >= cues.delay45
              ? "Delayed saving for retirement — highest share of any income group"
              : "Say they had to delay a major financial goal"
          }
          accent={frame >= cues.delay45 ? "crimson" : "gold"}
          localFrame={frame >= cues.delay45 ? frame - cues.delay45 : frame - cues.delay80}
        />
      )}

      {/* PART 06: THE ONLY RULE THAT BUYS FREEDOM */}
      {frame >= cues.p6 + 36 && frame < cues.ninetyFive && (
        <GiantStatSlam
          eyebrow="THE REAL FORMULA"
          bigText="EARNINGS − FIXED BILLS"
          subText="Keep fixed costs boring so every raise widens your freedom, not your cage."
          accent="teal"
          localFrame={frame - (cues.p6 + 36)}
        />
      )}
      {frame >= cues.ninetyFive && frame < cues.outroTease && (
        <GiantStatSlam
          eyebrow="OVERHEAD WARNING"
          bigText="95% LOCKED"
          subText="At $5K/mo or $40K/mo, you're still working just to keep the lights on."
          accent="crimson"
          localFrame={frame - cues.ninetyFive}
          shake
        />
      )}

      {/* FINAL 15-SECOND YOUTUBE END-SCREEN SAFE-ZONE LAYOUT (x: 6%-94%, y: 12%-86%) */}
      {frame >= cues.outroTease && (
        <AbsoluteFill style={{ zIndex: 70 }}>
          {/* Top editorial eyebrow inside upper safe zone */}
          <div
            style={{
              position: "absolute",
              top: 132,
              left: 115,
              right: 115,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: EP02.fonts.mono,
                fontSize: 18,
                letterSpacing: "0.30em",
                color: EP02.colors.gold,
              }}
            >
              NEXT INVESTIGATION • EPISODE 03
            </div>
            <div
              style={{
                fontFamily: EP02.fonts.serif,
                fontSize: 48,
                color: EP02.colors.white,
                marginTop: 10,
                textShadow: "0 6px 24px rgba(0,0,0,0.88)",
              }}
            >
              If every country has a housing crisis… who is actually buying the homes?
            </div>
          </div>

          {/* Left: Subtle Circular Subscribe Slot (official YouTube End-Screen safe zone) */}
          <div
            style={{
              position: "absolute",
              left: 258,
              top: 416,
              width: 244,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div
              style={{
                width: 224,
                height: 224,
                borderRadius: "50%",
                border: `2.5px solid rgba(216, 178, 110, ${0.58 + 0.22 * Math.sin(frame * 0.1)})`,
                background:
                  "radial-gradient(circle at 50% 42%, rgba(25, 36, 54, 0.86) 0%, rgba(13, 19, 28, 0.90) 70%)",
                boxShadow: `0 0 38px rgba(216,178,110,0.22), inset 0 0 24px rgba(0,0,0,0.45)`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  fontFamily: EP02.fonts.serif,
                  fontSize: 64,
                  color: EP02.colors.gold,
                  lineHeight: 1.0,
                }}
              >
                CD
              </span>
              <span
                style={{
                  fontFamily: EP02.fonts.mono,
                  fontSize: 13,
                  letterSpacing: "0.22em",
                  color: EP02.colors.white,
                }}
              >
                SUBSCRIBE
              </span>
            </div>
            <div
              style={{
                fontFamily: EP02.fonts.mono,
                fontSize: 14,
                letterSpacing: "0.18em",
                color: EP02.colors.steel,
                textAlign: "center",
              }}
            >
              @COLDFRAMEDOCS
            </div>
          </div>

          {/* Right: Glowing Gold-Bordered 16:9 Video Card Slot (576x324 exact 16:9!) */}
          <div
            style={{
              position: "absolute",
              right: 158,
              top: 382,
              width: 576,
              height: 324,
              borderRadius: 16,
              border: `2.5px solid rgba(216, 178, 110, ${0.72 + 0.24 * Math.sin(frame * 0.12)})`,
              background:
                "linear-gradient(145deg, rgba(19, 28, 42, 0.88) 0%, rgba(13, 19, 28, 0.94) 100%)",
              boxShadow: `0 24px 68px rgba(0,0,0,0.78), 0 0 36px rgba(216,178,110,0.28)`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: "28px 36px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: EP02.fonts.mono,
                fontSize: 14,
                letterSpacing: "0.24em",
                color: EP02.colors.goldBright,
                padding: "6px 14px",
                borderRadius: 99,
                border: `1px solid ${EP02.colors.slateBorder}`,
                backgroundColor: "rgba(7,11,18,0.65)",
                marginBottom: 18,
              }}
            >
              WATCH NEXT • 16:9
            </div>
            <div
              style={{
                fontFamily: EP02.fonts.impact,
                fontSize: 28,
                fontWeight: 900,
                lineHeight: 1.24,
                color: EP02.colors.white,
                letterSpacing: "0.02em",
              }}
            >
              NEXT INVESTIGATION:
              <br />
              <span style={{ color: EP02.colors.goldBright }}>
                WHO&apos;S BUYING ALL THE HOMES?
              </span>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: 42,
              left: 0,
              right: 0,
              textAlign: "center",
              fontFamily: EP02.fonts.mono,
              fontSize: 14,
              color: EP02.colors.steel,
              letterSpacing: "0.1em",
            }}
          >
            Educational analysis only • Not financial advice • Coldframe Docs
          </div>
        </AbsoluteFill>
      )}

      {/* Procedural tactile thud/slash SFX on every $41,667 -> $0 waterfall deduction */}
      {[cues.wfTax, cues.wfHouse, cues.wfKids, cues.wfCars, cues.wfCard].map((cueF, idx) => (
        <Sequence key={`wf-thud-${idx}`} from={Math.max(0, cueF)} durationInFrames={16} layout="none">
          <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_waterfall_thud.wav")} volume={0.20} />
        </Sequence>
      ))}

      {/* SLEEK 1.2s CHAPTER CARDS (PART 01..06) */}
      {EP02_CHAPTERS.map((ch, idx) => {
        const start = [cues.p1, cues.p2, cues.p3, cues.p4, cues.p5, cues.p6][idx];
        return (
          <Sequence key={ch.id} from={start} durationInFrames={36} layout="none">
            <Ep02ChapterCard partLabel={ch.id} title={ch.title} durationInFrames={36} />
          </Sequence>
        );
      })}

      {/* Word-synced Borderless Kinetic Captions (auto-hidden on takeovers & chapters) */}
      <Ep02Captions words={WORDS} suppressWindows={suppressWindows} variant="16:9" />
    </AbsoluteFill>
  );
};
