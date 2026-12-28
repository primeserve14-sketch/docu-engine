import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CLAMP,
  ChecklistCard,
  DOCU_THEME as T,
  EditorialBackdrop,
  KineticPunchline,
  SourceCutout,
  SpotlightBarChart,
  StatCounterHero,
  ThreeBranchFlow,
  TimelineComparison,
  WorldMapArc,
} from "../../docu16x9";
import { IMG, PopBadge, SceneShell, WIKI_CREDIT, lf, sceneById } from "./shared";

/** S12: Late Fees Myth — 91% Get Fees Waived/Reduced */
export const S12NoLateFees: React.FC = () => {
  const sc = sceneById("s12_no_late_fees");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.wallStreet} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.12} blurPx={5} brightness={0.76} credit={WIKI_CREDIT.wallStreet} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <SourceCutout
          masthead="LENDINGTREE BNPL TRACKER"
          dateLabel="DEC 15, 2026"
          headline="Late Fees Aren't the Real Profit Engine"
          bodyBefore="When borrowers message support and simply ask for a late fee waiver,"
          highlightedPhrase="91% get the fee reduced or erased completely"
          bodyAfter="— proving the real money flows through much larger pipes."
          creditLine="Source: LendingTree December 2026 BNPL Tracker"
          enterFrame={4}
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

/** S13: Three-Branch Engine — Fix #5: pulsing '?' PIPE 02 mystery slot + Spotlight Dimming! */
export const S13TwoPipes: React.FC = () => {
  const sc = sceneById("s13_two_pipes");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.sneakersHero} durationInFrames={dur} zoomFrom={1.14} zoomTo={1.0} panX={-28} blurPx={4} brightness={0.90} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 28, paddingBottom: 110 }}>
        <ThreeBranchFlow
          headline="How “0% Interest” Apps Make Billions"
          rootLabel="BNPL REVENUE ENGINE"
          branches={[
            { indexLabel: "MYTH", title: "Late Fees", detail: "91% waived when asked", triggerFrame: 6, accent: "teal" },
            { indexLabel: "PIPE 01", title: "Retailer Cut", detail: "4%–6% fee vs 2%–3% card", triggerFrame: lf(sc, "s13_pipe1"), accent: "amber", lockedLabel: "PIPE 01 • REVEALING..." },
            { indexLabel: "PIPE 02", title: "Monthly Interest", detail: "High-APR loans (up to 36%)", triggerFrame: lf(sc, "s13_comm"), accent: "crimson", lockedLabel: "PIPE 02 • LOCKED" },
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
      <EditorialBackdrop src={IMG.cashMacro} durationInFrames={dur} zoomFrom={1.14} zoomTo={1.0} panX={30} blurPx={4} brightness={0.90} />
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

/** S15: Fix #7 — ZERO naked eyebrow! Active radar scan -> Sequence reset -> PHANTOM DEBT slam! */
export const S15PhantomPunch: React.FC = () => {
  const sc = sceneById("s15_phantom_punch");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const slamAt = lf(sc, "s15_phantom");
  const slamStart = Math.max(0, slamAt - 9); // Eyebrow arrives ONLY 0.3s before PHANTOM DEBT!
  const slamDur = Math.max(24, dur - slamStart);
  const scanProg = interpolate(frame, [0, Math.max(10, slamStart)], [8, 99], CLAMP);

  // Micro punch shake when PHANTOM DEBT hits
  const shake =
    frame >= slamAt && frame <= slamAt + 12
      ? Math.sin((frame - slamAt) * 2.4) * Math.exp(-(frame - slamAt) * 0.25) * 10
      : 0;

  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.nyFed} durationInFrames={dur} zoomFrom={1.06} zoomTo={1.16} blurPx={5} brightness={0.76} credit={WIKI_CREDIT.nyFed} />
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${-shake * 0.5}px)` }}>
        {frame < slamStart ? (
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 100 }}>
            <div
              style={{
                width: 920,
                background: "rgba(14,11,8,0.88)",
                border: `2px solid ${T.colors.crimson}`,
                borderRadius: 16,
                padding: "36px 46px",
                textAlign: "center",
                backdropFilter: "blur(10px)",
                boxShadow: "0 26px 80px rgba(0,0,0,0.82)",
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 18, letterSpacing: "0.24em", color: T.colors.crimson, fontWeight: 700 }}>
                ⚠ SYSTEMIC RISK • U.S. CREDIT RADAR
              </div>
              <div style={{ fontFamily: T.fonts.serif, fontSize: 44, fontWeight: 700, color: T.colors.text, marginTop: 14 }}>
                Zooming Out Beyond Personal Budgets
              </div>
              <div style={{ width: "100%", height: 12, borderRadius: 99, background: "rgba(255,255,255,0.12)", marginTop: 26, overflow: "hidden" }}>
                <div style={{ width: `${scanProg}%`, height: "100%", background: T.colors.crimson, boxShadow: "0 0 18px rgba(230,57,70,0.7)" }} />
              </div>
              <div style={{ fontFamily: T.fonts.mono, fontSize: 16, color: T.colors.amber, marginTop: 14, letterSpacing: "0.14em" }}>
                DETECTING UNREPORTED INSTALLMENT PILE… {Math.round(scanProg)}%
              </div>
            </div>
          </AbsoluteFill>
        ) : (
          <Sequence from={slamStart} durationInFrames={slamDur}>
            <KineticPunchline
              kicker="ECONOMISTS' NAME FOR THE PILE"
              durationInFrames={slamDur}
              dimOpacity={0.36}
              lines={[
                { text: "PHANTOM", color: "amber", delayFrames: 2 },
                { text: "DEBT.", color: "crimson", delayFrames: 8 },
              ]}
            />
          </Sequence>
        )}
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S16: NY Fed Q3 2026 — $19.1T (Fix #8: exits EXACTLY before "Banks can see your mortgage"!) */
export const S16NyFed19T: React.FC = () => {
  const sc = sceneById("s16_ny_fed_19t");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.nyFed} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.12} panX={18} blurPx={4} brightness={0.78} credit={WIKI_CREDIT.nyFed} />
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
            enterFrame={6}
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

/** S16b: Fix #8 — Instant "VISIBLE TO BANKS" 4-Row Checklist + Red "OFF THE RADAR" Stamp! */
export const S16bVisibleChecklist: React.FC = () => {
  const sc = sceneById("s16b_visible_checklist");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.wallStreet} durationInFrames={dur} zoomFrom={1.12} zoomTo={1.0} panX={-24} blurPx={5} brightness={0.78} credit={WIKI_CREDIT.wallStreet} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 112 }}>
        <ChecklistCard
          kicker="CREDIT BUREAU VISIBILITY CHECK"
          title="Visible to Banks vs. Off the Radar"
          rows={[
            { label: "Mortgage", detail: "Reported monthly to Equifax, Experian, TransUnion", triggerFrame: lf(sc, "s16b_mort"), status: "check" },
            { label: "Car Note", detail: "Full balance & payment history visible", triggerFrame: lf(sc, "s16b_car"), status: "check" },
            { label: "Student Loans", detail: "Included in debt-to-income underwriting", triggerFrame: lf(sc, "s16b_student"), status: "check" },
            { label: "Credit Cards", detail: "Balances, limits & utilization tracked", triggerFrame: lf(sc, "s16b_card"), status: "check" },
          ]}
          stampText="BNPL PLANS: OFF THE RADAR ✗"
          stampFrame={lf(sc, "s16b_off")}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S17: Paper vs Reality — Bank Credit Blindspot (Rule 2 '?' + Rule 3 Spotlight Dimming) */
export const S17CreditBlindspot: React.FC = () => {
  const sc = sceneById("s17_credit_blindspot");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tL = lf(sc, "s17_2000");
  const tR = lf(sc, "s17_600");
  const hasL = frame >= tL;
  const hasR = frame >= tR;
  const spL = spring({ frame: Math.max(0, frame - tL), fps, config: T.spring.snappy });
  const spR = spring({ frame: Math.max(0, frame - tR), fps, config: T.spring.snappy });
  const pulse = 0.5 + 0.5 * Math.sin(frame / 7.5);

  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.kitchenBills} durationInFrames={dur} zoomFrom={1.14} zoomTo={1.0} panX={-34} blurPx={4} brightness={0.96} topScrim={0.42} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: `0 ${T.safe.x}px 120px` }}>
        <div style={{ fontFamily: T.fonts.serif, fontSize: 48, fontWeight: 700, color: T.colors.text, marginBottom: 38, textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}>
          What a Bank Sees vs. What Actually Leaves Your Account
        </div>
        <div style={{ display: "flex", gap: 48, width: 1480 }}>
          <div style={{ flex: 1, minHeight: 240, background: "rgba(18,22,20,0.92)", border: `2.5px solid ${T.colors.teal}`, borderRadius: 16, padding: "40px 44px", opacity: hasR ? 0.55 : hasL ? 1 : 0.72, transform: `scale(${hasL && !hasR ? 1.03 : 1}) translateY(${hasL ? interpolate(spL, [0, 1], [16, 0], CLAMP) : 0}px)` }}>
            <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color: T.colors.teal, letterSpacing: "0.18em" }}>ON CREDIT REPORT</div>
            <div style={{ fontFamily: T.fonts.display, fontSize: 78, color: T.colors.text, marginTop: 14, fontVariantNumeric: "tabular-nums" }}>
              {hasL ? "$2,000" : "$—"}
            </div>
            <div style={{ fontFamily: T.fonts.body, fontSize: 24, color: T.colors.textMuted, marginTop: 10 }}>
              {hasL ? "Clean card balance • Approved for auto loan" : "Checking visible balance…"}
            </div>
          </div>
          <div style={{ flex: 1, minHeight: 240, background: hasR ? "rgba(32,12,12,0.94)" : "rgba(18,15,12,0.72)", border: hasR ? `2.5px solid ${T.colors.crimson}` : `2px dashed rgba(230,57,70,${0.32 + 0.18 * pulse})`, borderRadius: 16, padding: "40px 44px", opacity: hasR ? 1 : 0.55 + 0.16 * pulse, transform: `scale(${hasR ? 1.03 : 1}) translateY(${hasR ? interpolate(spR, [0, 1], [18, 0], CLAMP) : 0}px)` }}>
            {hasR ? (
              <>
                <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color: "#FF9CA3", letterSpacing: "0.18em" }}>OFF THE RADAR (4 APPS)</div>
                <div style={{ fontFamily: T.fonts.display, fontSize: 78, color: T.colors.crimson, marginTop: 14, fontVariantNumeric: "tabular-nums" }}>−$600/mo</div>
                <div style={{ fontFamily: T.fonts.body, fontSize: 24, color: "#F2D5D7", marginTop: 10 }}>Invisible automatic drafts hitting every payday</div>
              </>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%" }}>
                <div style={{ fontFamily: T.fonts.display, fontSize: 72, color: T.colors.crimson }}>?</div>
                <div style={{ fontFamily: T.fonts.mono, fontSize: 16, color: T.colors.textMuted, letterSpacing: "0.18em" }}>
                  INVISIBLE DRAFTS • REVEALING...
                </div>
              </div>
            )}
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S18: US $150B+ Phantom Debt (Fix #9: exits cleanly BEFORE "London or Toronto"!) */
export const S18UsShadowDebt: React.FC = () => {
  const sc = sceneById("s18_150b_us");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.wallStreet} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.12} brightness={0.78} credit={WIKI_CREDIT.wallStreet} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26, paddingBottom: 115 }}>
        <StatCounterHero
          kicker="PHANTOM DEBT • UNITED STATES"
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

/** S18b: Fix #9 — Dark Editorial World Map Arc Sweep (US -> Canada, Australia, UK) */
export const S18bGlobalMap: React.FC = () => {
  const sc = sceneById("s18b_global_map");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.canary1} durationInFrames={dur} zoomFrom={1.08} zoomTo={1.0} blurPx={5} brightness={0.72} credit={WIKI_CREDIT.canary1} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <WorldMapArc
          title="Not Just an American Problem"
          subtitle="The exact same checkout wave rolled across Western Tier-1 markets"
          origin={{ label: "UNITED STATES", x: 242, y: 192 }}
          sourceLabel="GLOBAL BNPL EXPANSION • 2026"
          targets={[
            { id: "can", label: "CANADA", x: 256, y: 122, triggerFrame: lf(sc, "s18_can"), color: "teal" },
            { id: "aus", label: "AUSTRALIA", x: 992, y: 422, triggerFrame: lf(sc, "s18_aus"), color: "amber" },
            { id: "uk", label: "UNITED KINGDOM", x: 562, y: 146, triggerFrame: lf(sc, "s18_uk"), color: "crimson" },
          ]}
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
      <EditorialBackdrop src={IMG.londonThames} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.12} panX={-20} brightness={0.80} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <SourceCutout
          masthead="UK FINANCIAL CONDUCT AUTHORITY"
          dateLabel="JULY 15, 2026"
          headline="Britain Pulls Buy Now, Pay Later Under Full Regulation"
          bodyBefore="Before July 15, third-party Pay-in-3 and Pay-in-4 loans ran inside a"
          highlightedPhrase="massive legal loophole"
          bodyAfter="without mandatory FCA affordability checks or credit-card-style refund shields."
          creditLine="Source: UK FCA Deferred Payment Credit Regime (effective July 15, 2026)"
          enterFrame={Math.max(0, lf(sc, "s19_fca") - 10)}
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

/** S20: Fix #10 — JULY 15, 2026 Badge + 3-Point Shield Timeline with '?' Slots & Spotlight Dimming */
export const S20FcaBeforeAfter: React.FC = () => {
  const sc = sceneById("s20_fca_before_after");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.bankEng} durationInFrames={dur} zoomFrom={1.10} zoomTo={1.0} blurPx={4} brightness={0.74} credit={WIKI_CREDIT.bankEng} topScrim={0.44} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26, paddingBottom: 112 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            background: "rgba(230,57,70,0.22)",
            border: `2px solid ${T.colors.crimson}`,
            borderRadius: 99,
            padding: "10px 28px",
            fontFamily: T.fonts.mono,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: "#FFD2D6",
          }}
        >
          🛡 JULY 15, 2026 • FCA REGULATED
        </div>
        <TimelineComparison
          title="The UK Loophole Slammed Shut"
          sourceLabel="EFFECTIVE JULY 15, 2026 • NEW THIRD-PARTY AGREEMENTS"
          nodes={[
            { tag: "🛡 01 • CHECKS", headline: "Affordability", detail: "Lenders must prove you can repay", triggerFrame: lf(sc, "s20_afford"), accent: "amber", lockedLabel: "SHIELD 01 • REVEALING..." },
            { tag: "🛡 02 • DISPUTES", headline: "Ombudsman", detail: "Formal help when orders go wrong", triggerFrame: lf(sc, "s20_ombuds"), accent: "teal", lockedLabel: "SHIELD 02 • REVEALING..." },
            { tag: "🛡 03 • REFUND", headline: "Section 75", detail: "Single items £100.01–£30,000", triggerFrame: lf(sc, "s20_sec75"), accent: "crimson", lockedLabel: "SHIELD 03 • REVEALING..." },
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
      <EditorialBackdrop src={IMG.washing} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.12} blurPx={3.5} brightness={0.78} credit={WIKI_CREDIT.washing} topScrim={0.44} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 32, paddingBottom: 110 }}>
        <div style={{ fontFamily: T.fonts.serif, fontSize: 50, fontWeight: 700, color: T.colors.text, textShadow: "0 4px 18px rgba(0,0,0,0.88)" }}>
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
      <EditorialBackdrop src={IMG.canary2} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.12} blurPx={6} brightness={0.74} credit={WIKI_CREDIT.canary2} />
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

/** S23a: Fix #11 — Dedicated VILLAIN Scene (EXITS COMPLETELY BEFORE RULE 01/02/03!) */
export const S23aVillain: React.FC = () => {
  const sc = sceneById("s23a_villain");
  const dur = sc.toFrame - sc.fromFrame;
  const vAt = lf(sc, "s23_villain");
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.kitchenBills} durationInFrames={dur} zoomFrom={1.02} zoomTo={1.14} blurPx={3.5} brightness={1.12} topScrim={0.34} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26, paddingBottom: 110 }}>
        <div style={{ fontFamily: T.fonts.mono, fontSize: 18, color: T.colors.amber, letterSpacing: "0.24em", fontWeight: 700 }}>
          THE REAL PROBLEM
        </div>
        <PopBadge
          at={Math.min(10, vAt)}
          label="VILLAIN: FRICTIONLESS STACKING"
          sub="Not one isolated loan — five silent apps pulling at once"
          accent="crimson"
          style={{ padding: "26px 46px", borderWidth: 3 }}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S23b: Fix #11 — Three Simple Guardrails (ZERO overlap! Mystery '?' slots + Spotlight Dimming + 3 photo cuts!) */
export const S23bGuardrails: React.FC = () => {
  const sc = sceneById("s23b_guardrails");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const t1 = lf(sc, "s23_g1");
  const t2 = lf(sc, "s23_g2");
  const t3 = lf(sc, "s23_g3");
  const activeStep = frame < t2 ? 1 : frame < t3 ? 2 : 3;
  const stepColor = [T.colors.amber, T.colors.teal, T.colors.crimson][activeStep - 1];
  const progressPct = interpolate(frame, [0, dur], [8, 100], CLAMP);

  const bgSpec =
    activeStep === 1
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
        brightness={0.82}
        topScrim={0.50}
        credit={bgSpec.credit}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 28, paddingBottom: 110 }}>
        <ThreeBranchFlow
          headline="Three Simple Guardrails"
          rootLabel="STAY ON THE WINNING SIDE OF THE MATH"
          branches={[
            { indexLabel: "RULE 01", title: "No Consumables", detail: "Never finance food, takeout, or trips", triggerFrame: t1, accent: "amber", lockedLabel: "RULE 01 • NEXT" },
            { indexLabel: "RULE 02", title: "One Running Total", detail: "Track every app + draft date in Notes", triggerFrame: t2, accent: "teal", lockedLabel: "RULE 02 • LOCKED" },
            { indexLabel: "RULE 03", title: "Check the APR", detail: "True 0% split vs 36% monthly loan", triggerFrame: t3, accent: "crimson", lockedLabel: "RULE 03 • LOCKED" },
          ]}
        />
        <div
          style={{
            width: 560,
            height: 7,
            borderRadius: 999,
            background: "rgba(255,255,255,0.18)",
            overflow: "hidden",
            boxShadow: "0 2px 14px rgba(0,0,0,0.55)",
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: "100%",
              background: stepColor,
              borderRadius: 999,
              boxShadow: `0 0 16px ${stepColor}`,
            }}
          />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
