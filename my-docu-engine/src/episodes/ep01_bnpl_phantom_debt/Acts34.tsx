import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CLAMP,
  DOCU_THEME as T,
  EditorialBackdrop,
  KineticPunchline,
  SourceCutout,
  SpotlightBarChart,
  StatCounterHero,
  ThreeBranchFlow,
  TimelineComparison,
} from "../../docu16x9";
import { IMG, PopBadge, SceneShell, WIKI_CREDIT, lf, sceneById } from "./shared";

/** S12: Late Fees Myth — 91% Get Fees Waived/Reduced */
export const S12NoLateFees: React.FC = () => {
  const sc = sceneById("s12_no_late_fees");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.wallStreet} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.1} blurPx={6} brightness={0.72} credit={WIKI_CREDIT.wallStreet} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <SourceCutout
          masthead="LENDINGTREE BNPL TRACKER"
          dateLabel="DEC 15, 2026"
          headline="Late Fees Aren't the Real Profit Engine"
          bodyBefore="When borrowers message support and simply ask for a late fee waiver,"
          highlightedPhrase="91% get the fee reduced or erased completely"
          bodyAfter="— proving the real money flows through much larger pipes."
          creditLine="Source: LendingTree December 2026 BNPL Tracker"
          enterFrame={6}
          highlightFrame={lf(sc, "s12_91")}
          stampText="NOT LATE FEES"
          stampFrame={lf(sc, "s12_91") + 22}
          highlightColor="amber"
          width={920}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S13: Three-Branch Engine — ZERO Premature Reveal of Pipe 2! */
export const S13TwoPipes: React.FC = () => {
  const sc = sceneById("s13_two_pipes");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.sneakersHero} durationInFrames={dur} zoomFrom={1.14} zoomTo={1.0} panX={-28} blurPx={5} brightness={0.88} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 28, paddingBottom: 110 }}>
        <ThreeBranchFlow
          headline="How “0% Interest” Apps Make Billions"
          rootLabel="BNPL REVENUE ENGINE"
          branches={[
            { indexLabel: "MYTH", title: "Late Fees", detail: "91% waived when asked", triggerFrame: 8, accent: "teal" },
            { indexLabel: "PIPE 01", title: "Retailer Cut", detail: "4%–6% fee vs 2%–3% card", triggerFrame: lf(sc, "s13_pipe1"), accent: "amber" },
            { indexLabel: "PIPE 02", title: "Coming Next…", detail: "Monthly interest loans", triggerFrame: lf(sc, "s13_comm"), accent: "crimson" },
          ]}
        />
        <div style={{ display: "flex", gap: 22 }}>
          <PopBadge at={lf(sc, "s13_2pct")} label="CREDIT CARD: 2%–3%" sub="Normal store fee" accent="teal" />
          <PopBadge at={lf(sc, "s13_6pct")} label="BNPL APP: 4%–6%*" sub="Fed Notes cites up to 8%" accent="amber" />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S14: APR Trap — 0% vs 21.2% vs 36% APR */
export const S14AprTrap: React.FC = () => {
  const sc = sceneById("s14_apr_trap");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.cashMacro} durationInFrames={dur} zoomFrom={1.14} zoomTo={1.0} panX={30} blurPx={5} brightness={0.88} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 24, paddingBottom: 110 }}>
        <SpotlightBarChart
          title="Pipe 02: Where “Zero Percent” Disappears"
          subtitle="Pay-in-4 is the appetizer — longer monthly plans carry high APR"
          sourceLabel="FED G.19 (AUG 2026) & AFFIRM FILINGS"
          maxValue={42}
          bars={[
            { label: "Pay-in-4 (Appetizer)", value: 0.8, displayValue: "0% APR", triggerFrame: lf(sc, "s14_pipe2"), accent: "teal" },
            { label: "Avg U.S. Credit Card", value: 21.2, displayValue: "21.2% APR", triggerFrame: lf(sc, "s14_avg"), accent: "amber" },
            { label: "Longer Monthly BNPL (6–24 mo)", value: 36, displayValue: "Up to 36%", triggerFrame: lf(sc, "s14_36"), accent: "crimson" },
          ]}
        />
        <PopBadge at={lf(sc, "s14_longer")} label="6 • 12 • 24 MONTHS" sub="Main course sitting inside the app" accent="crimson" />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S15: Giant Kinetic Punchline — PHANTOM DEBT */
export const S15PhantomPunch: React.FC = () => {
  const sc = sceneById("s15_phantom_punch");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.nyFed} durationInFrames={dur} zoomFrom={1.12} zoomTo={1.02} blurPx={8} brightness={0.68} credit={WIKI_CREDIT.nyFed} />
      <KineticPunchline
        kicker="ECONOMISTS' NAME FOR THE PILE"
        durationInFrames={dur}
        lines={[
          { text: "PHANTOM", color: "amber", delayFrames: Math.max(0, lf(sc, "s15_phantom") - 6) },
          { text: "DEBT.", color: "crimson", delayFrames: Math.max(8, lf(sc, "s15_phantom") + 6) },
        ]}
      />
    </SceneShell>
  );
};

/** S16: NY Fed Q3 2026 — $19.1 Trillion Household Debt */
export const S16NyFed19T: React.FC = () => {
  const sc = sceneById("s16_ny_fed_19t");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.nyFed} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.1} panX={18} blurPx={4} brightness={0.74} credit={WIKI_CREDIT.nyFed} />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: `40px ${T.safe.x}px 120px`, gap: 48 }}>
        <StatCounterHero
          kicker="U.S. HOUSEHOLD DEBT • Q3 2026"
          targetValue={19.1}
          decimals={1}
          prefix="$"
          suffix="T"
          caption="Up nearly $5T since Q4 2019 ($14.15T)"
          sourceLabel="FEDERAL RESERVE BANK OF NEW YORK"
          triggerFrame={lf(sc, "s16_19t")}
          accent="amber"
        />
        <div style={{ flex: 1 }}>
          <SourceCutout
            masthead="NY FED • QUARTERLY REPORT"
            dateLabel="NOV 2026 (Q3 DATA)"
            headline="Household Debt Hits Record $19.1 Trillion"
            bodyBefore="Mortgages, auto loans, student loans, and credit cards are visible to banks — adding up to"
            highlightedPhrase="nearly $5 trillion more than pre-2020"
            bodyAfter="before counting most short-term checkout plans."
            creditLine="Source: Federal Reserve Bank of New York (Q3 2026 vs Q4 2019)"
            enterFrame={8}
            highlightFrame={lf(sc, "s16_5t")}
            highlightColor="amber"
            width={760}
            align="right"
          />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S17: Paper vs Reality — Bank Credit Blindspot */
export const S17CreditBlindspot: React.FC = () => {
  const sc = sceneById("s17_credit_blindspot");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spL = spring({ frame: Math.max(0, frame - lf(sc, "s17_2000")), fps, config: T.spring.snappy });
  const spR = spring({ frame: Math.max(0, frame - lf(sc, "s17_600")), fps, config: T.spring.snappy });

  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.kitchenBills} durationInFrames={dur} zoomFrom={1.14} zoomTo={1.0} panX={-34} blurPx={5} brightness={0.96} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: `0 ${T.safe.x}px 120px` }}>
        <div style={{ fontFamily: T.fonts.serif, fontSize: 48, fontWeight: 700, color: T.colors.text, marginBottom: 38 }}>
          What a Bank Sees vs. What Actually Leaves Your Account
        </div>
        <div style={{ display: "flex", gap: 48, width: 1480 }}>
          <div style={{ flex: 1, background: "rgba(18,22,20,0.9)", border: `2px solid ${T.colors.teal}`, borderRadius: 16, padding: "40px 44px", opacity: interpolate(spL, [0, 0.3], [0.25, 1], CLAMP), transform: `translateY(${interpolate(spL, [0, 1], [24, 0], CLAMP)}px)` }}>
            <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color: T.colors.teal, letterSpacing: "0.18em" }}>ON CREDIT REPORT</div>
            <div style={{ fontFamily: T.fonts.display, fontSize: 78, color: T.colors.text, marginTop: 14, fontVariantNumeric: "tabular-nums" }}>$2,000</div>
            <div style={{ fontFamily: T.fonts.body, fontSize: 24, color: T.colors.textMuted, marginTop: 10 }}>Clean card balance • Approved for auto loan</div>
          </div>
          <div style={{ flex: 1, background: "rgba(32,12,12,0.92)", border: `2px solid ${T.colors.crimson}`, borderRadius: 16, padding: "40px 44px", opacity: interpolate(spR, [0, 0.3], [0.2, 1], CLAMP), transform: `translateY(${interpolate(spR, [0, 1], [28, 0], CLAMP)}px)` }}>
            <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color: "#FF9CA3", letterSpacing: "0.18em" }}>OFF THE RADAR (4 APPS)</div>
            <div style={{ fontFamily: T.fonts.display, fontSize: 78, color: T.colors.crimson, marginTop: 14, fontVariantNumeric: "tabular-nums" }}>−$600/mo</div>
            <div style={{ fontFamily: T.fonts.body, fontSize: 24, color: "#F2D5D7", marginTop: 10 }}>Invisible automatic drafts hitting every payday</div>
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S18: $150B+ Global Wave — Cuts live to London, Toronto, Sydney on exact spoken city! */
export const S18GlobalWave: React.FC = () => {
  const sc = sceneById("s18_150b_global");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const lon = lf(sc, "s18_london");
  const tor = lf(sc, "s18_toronto");
  const aus = lf(sc, "s18_aus");
  const uk = lf(sc, "s18_uk");

  let bg: string = IMG.wallStreet;
  let credit: string = WIKI_CREDIT.wallStreet;
  let city = "UNITED STATES";
  if (frame >= uk) {
    bg = IMG.canary1; credit = WIKI_CREDIT.canary1; city = "UNITED KINGDOM";
  } else if (frame >= aus) {
    bg = IMG.sydney; credit = WIKI_CREDIT.sydney; city = "AUSTRALIA";
  } else if (frame >= tor) {
    bg = IMG.toronto; credit = WIKI_CREDIT.toronto; city = "CANADA";
  } else if (frame >= lon) {
    bg = IMG.canary1; credit = WIKI_CREDIT.canary1; city = "LONDON, UK";
  }

  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={bg} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.1} brightness={0.74} credit={credit} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26, paddingBottom: 115 }}>
        <StatCounterHero
          kicker={`PHANTOM DEBT • ${city}`}
          targetValue={150}
          prefix="$"
          suffix="B+"
          caption="Estimated shadow checkout debt outside normal credit radar"
          sourceLabel="INDUSTRY ESTIMATES (MPA / CFPB 2026)"
          triggerFrame={lf(sc, "s18_150b")}
          accent="amber"
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S19: UK FCA July 15, 2026 Regulation Cutout */
export const S19UkFcaRuling: React.FC = () => {
  const sc = sceneById("s19_uk_fca_ruling");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.londonThames} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.1} panX={-20} brightness={0.76} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <SourceCutout
          masthead="UK FINANCIAL CONDUCT AUTHORITY"
          dateLabel="JULY 15, 2026"
          headline="Britain Pulls Buy Now, Pay Later Under Full Regulation"
          bodyBefore="Before July 15, third-party Pay-in-3 and Pay-in-4 loans ran inside a"
          highlightedPhrase="massive legal loophole"
          bodyAfter="without mandatory FCA affordability checks or credit-card-style refund shields."
          creditLine="Source: UK FCA Deferred Payment Credit Regime (effective July 15, 2026)"
          enterFrame={lf(sc, "s19_fca") - 10}
          highlightFrame={lf(sc, "s19_loophole")}
          stampText="REGULATED"
          stampFrame={lf(sc, "s19_refund")}
          highlightColor="crimson"
          width={960}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S20: Before vs After July 15, 2026 Timeline */
export const S20FcaBeforeAfter: React.FC = () => {
  const sc = sceneById("s20_fca_before_after");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.bankEng} durationInFrames={dur} zoomFrom={1.09} zoomTo={1.0} blurPx={5} brightness={0.68} credit={WIKI_CREDIT.bankEng} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <TimelineComparison
          title="The UK Loophole Slammed Shut"
          sourceLabel="EFFECTIVE JULY 15, 2026 • NEW THIRD-PARTY AGREEMENTS"
          nodes={[
            { tag: "01 • CHECKS", headline: "Affordability", detail: "Lenders must prove you can repay", triggerFrame: lf(sc, "s20_afford"), accent: "amber" },
            { tag: "02 • DISPUTES", headline: "Ombudsman", detail: "Formal help when orders go wrong", triggerFrame: lf(sc, "s20_ombuds"), accent: "teal" },
            { tag: "03 • SHIELD", headline: "Section 75", detail: "Single items £100.01–£30,000", triggerFrame: lf(sc, "s20_sec75"), accent: "crimson" },
          ]}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S21: Fair Balance — $600 Washing Machine Math */
export const S21FairBalance: React.FC = () => {
  const sc = sceneById("s21_fair_balance");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.washing} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.11} blurPx={4} brightness={0.70} credit={WIKI_CREDIT.washing} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 30, paddingBottom: 110 }}>
        <div style={{ fontFamily: T.fonts.serif, fontSize: 50, fontWeight: 700, color: T.colors.text }}>
          The Honest Math: $600 Broken Washing Machine
        </div>
        <div style={{ display: "flex", gap: 40 }}>
          <PopBadge at={lf(sc, "s21_wash")} label="NEED: $600" sub="Emergency appliance replacement" accent="amber" />
          <PopBadge at={lf(sc, "s21_22")} label="22% CARD" sub="Carried 12 mo → compound interest" accent="crimson" />
          <PopBadge at={lf(sc, "s21_beat")} label="4 × $150 = $0" sub="Paid on time → mathematically wins" accent="teal" />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S22: Why People Pick BNPL — LendingTree Survey Bars */
export const S22Reasons: React.FC = () => {
  const sc = sceneById("s22_lendingtree_reasons");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.canary2} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.1} blurPx={8} brightness={0.70} credit={WIKI_CREDIT.canary2} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <SpotlightBarChart
          title="Why Users Actually Pick BNPL"
          subtitle="Primary reason cited — convenience beats 0% interest"
          sourceLabel="LENDINGTREE • MAR / DEC 2026"
          maxValue={40}
          bars={[
            { label: "Easy to Use", value: 31, displayValue: "31%", triggerFrame: lf(sc, "s22_effortless"), accent: "amber" },
            { label: "Easy to Get Approved", value: 27, displayValue: "27%", triggerFrame: lf(sc, "s22_effortless") + 16, accent: "teal" },
            { label: "Predictable / Fixed End", value: 12, displayValue: "12%", triggerFrame: lf(sc, "s22_predict"), accent: "amber" },
            { label: "Interest-Free (Least Cited!)", value: 11, displayValue: "11%", triggerFrame: lf(sc, "s22_11"), accent: "crimson" },
          ]}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S23: Three Simple Guardrails — rule-synced photo cuts + crisp motion */
export const S23Guardrails: React.FC = () => {
  const sc = sceneById("s23_villain_guardrails");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const t1 = lf(sc, "s23_g1");
  const t2 = lf(sc, "s23_g2");
  const t3 = lf(sc, "s23_g3");
  const activeStep = frame < t1 ? 0 : frame < t2 ? 1 : frame < t3 ? 2 : 3;
  const stepColor = [T.colors.crimson, T.colors.amber, T.colors.teal, T.colors.crimson][activeStep];
  const progressPct = interpolate(frame, [0, dur], [4, 100], CLAMP);

  const bgSpec =
    activeStep === 0
      ? { src: IMG.kitchenBills, z0: 1.0, z1: 1.12, px: -1.8, py: 0.6, credit: undefined }
      : activeStep === 1
      ? { src: IMG.produce, z0: 1.12, z1: 1.0, px: 1.6, py: -0.5, credit: WIKI_CREDIT.produce }
      : activeStep === 2
      ? { src: IMG.notebook, z0: 1.0, z1: 1.14, px: -1.4, py: -0.8, credit: WIKI_CREDIT.notebook }
      : { src: IMG.phonePay, z0: 1.13, z1: 1.0, px: 1.8, py: 0.5, credit: WIKI_CREDIT.phonePay };

  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop
        key={`s23bg-${activeStep}`}
        src={bgSpec.src}
        durationInFrames={dur}
        zoomFrom={bgSpec.z0}
        zoomTo={bgSpec.z1}
        panX={bgSpec.px}
        panY={bgSpec.py}
        blurPx={2.5}
        brightness={0.86}
        credit={bgSpec.credit}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 28, paddingBottom: 110 }}>
        <ThreeBranchFlow
          headline="Three Simple Guardrails"
          rootLabel="STAY ON THE WINNING SIDE OF THE MATH"
          branches={[
            { indexLabel: "RULE 01", title: "No Consumables", detail: "Never finance food, takeout, or trips", triggerFrame: t1, accent: "amber" },
            { indexLabel: "RULE 02", title: "One Running Total", detail: "Track every app + draft date in Notes", triggerFrame: t2, accent: "teal" },
            { indexLabel: "RULE 03", title: "Check the APR", detail: "True 0% split vs 36% monthly loan", triggerFrame: t3, accent: "crimson" },
          ]}
        />
        <div
          style={{
            width: 560,
            height: 6,
            borderRadius: 999,
            background: "rgba(255,255,255,0.16)",
            overflow: "hidden",
            boxShadow: "0 2px 12px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: "100%",
              background: stepColor,
              borderRadius: 999,
              boxShadow: `0 0 14px ${stepColor}`,
            }}
          />
        </div>
        <PopBadge at={lf(sc, "s23_villain")} label="VILLAIN: FRICTIONLESS STACKING" sub="Not one isolated loan" accent="crimson" />
      </AbsoluteFill>
    </SceneShell>
  );
};
