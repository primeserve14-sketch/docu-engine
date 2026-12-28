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
  TimelineComparison,
} from "../../docu16x9";
import { IMG, PopBadge, SceneShell, WIKI_CREDIT, lf, sceneById } from "./shared";

/** S01: Cold Open Hook — Real Grocery Checkout Belt + "$100 -> 4 x $25" UI Card */
export const S01Hook: React.FC = () => {
  const sc = sceneById("s01_hook");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const splitAt = lf(sc, "s01_split");
  const pay25 = lf(sc, "s01_25");
  const zeroAt = lf(sc, "s01_zero");
  const tapsAt = lf(sc, "s01_taps");
  const cardSp = spring({ frame: Math.max(0, frame - splitAt), fps, config: T.spring.snappy });
  const scanPct = interpolate(frame % 75, [0, 75], [0, 100], CLAMP);

  return (
    <SceneShell durationInFrames={dur} first>
      <EditorialBackdrop
        src={IMG.groceryHero}
        durationInFrames={dur}
        zoomFrom={1.0}
        zoomTo={1.13}
        panX={-24}
        brightness={0.82}
      />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "flex-end", padding: `0 ${T.safe.x + 12}px 210px` }}>
        <div
          style={{
            width: 600,
            background: "rgba(14,11,8,0.92)",
            border: `2px solid ${frame >= splitAt ? T.colors.amber : "rgba(245,176,65,0.45)"}`,
            borderRadius: 16,
            padding: "28px 34px",
            backdropFilter: "blur(10px)",
            boxShadow: "0 30px 80px rgba(0,0,0,0.84)",
            position: "relative",
            overflow: "hidden",
            transform: `translateY(${frame >= splitAt ? interpolate(cardSp, [0, 1], [10, 0], CLAMP) : 0}px)`,
          }}
        >
          {/* Subtle animated checkout scanner bar */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${scanPct}%`,
              height: 2,
              background: "linear-gradient(90deg, transparent, rgba(245,176,65,0.45), transparent)",
              pointerEvents: "none",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: T.fonts.mono, fontSize: 15, color: T.colors.amber, letterSpacing: "0.2em", fontWeight: 700 }}>
              CHECKOUT SCANNER
            </div>
            <div style={{ fontFamily: T.fonts.mono, fontSize: 13, color: T.colors.teal, letterSpacing: "0.14em" }}>
              ● LIVE
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 }}>
            <span style={{ fontFamily: T.fonts.body, fontSize: 24, fontWeight: 700, color: T.colors.text }}>
              $100 Grocery Run
            </span>
            <span style={{ fontFamily: T.fonts.display, fontSize: 44, color: T.colors.text, fontVariantNumeric: "tabular-nums" }}>
              $100.00
            </span>
          </div>
          <div
            style={{
              marginTop: 20,
              background: frame >= pay25 ? T.colors.amber : "rgba(245,176,65,0.18)",
              color: frame >= pay25 ? T.colors.ink : T.colors.amber,
              border: `1.5px solid ${T.colors.amber}`,
              borderRadius: 12,
              padding: "16px 20px",
              textAlign: "center",
              fontFamily: T.fonts.display,
              fontSize: 30,
              boxShadow: frame >= pay25 ? "0 0 32px rgba(245,176,65,0.48)" : "none",
              transform: `scale(${frame >= pay25 ? 1.02 : 1})`,
            }}
          >
            {frame >= pay25 ? "4 × $25 INSTALLMENTS" : frame >= splitAt ? "SPLIT INTO 4?" : "DEBIT / CREDIT / PAY LATER"}
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            <div
              style={{
                flex: 1,
                background: frame >= zeroAt ? "rgba(58,175,169,0.28)" : "rgba(255,255,255,0.05)",
                border: frame >= zeroAt ? `1.8px solid ${T.colors.teal}` : "1.5px dashed rgba(255,255,255,0.2)",
                color: frame >= zeroAt ? "#9EF2EE" : T.colors.textMuted,
                padding: "11px 12px",
                borderRadius: 8,
                textAlign: "center",
                fontFamily: T.fonts.mono,
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              {frame >= zeroAt ? "0% INTEREST" : "? • APR"}
            </div>
            <div
              style={{
                flex: 1,
                background: frame >= tapsAt ? "rgba(230,57,70,0.28)" : "rgba(255,255,255,0.05)",
                border: frame >= tapsAt ? `1.8px solid ${T.colors.crimson}` : "1.5px dashed rgba(255,255,255,0.2)",
                color: frame >= tapsAt ? "#FFC2C7" : T.colors.textMuted,
                padding: "11px 12px",
                borderRadius: 8,
                textAlign: "center",
                fontFamily: T.fonts.mono,
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              {frame >= tapsAt ? "DONE IN 2 TAPS" : "? • CHECKOUT"}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S02: Giant Kinetic Punchline — Captions suppressed automatically */
export const S02PunchEggs: React.FC = () => {
  const sc = sceneById("s02_punch_eggs");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.groceryHero} durationInFrames={dur} zoomFrom={1.16} zoomTo={1.03} panX={32} blurPx={4} brightness={0.76} />
      <KineticPunchline
        kicker="STOP & DO THE MATH"
        durationInFrames={dur}
        lines={[
          { text: "EAT BY THURSDAY.", color: "white", delayFrames: Math.max(0, lf(sc, "s02_eggs") - 4) },
          { text: "PAY FOR 6 WEEKS.", color: "crimson", delayFrames: Math.max(12, lf(sc, "s02_weeks") - 4) },
        ]}
      />
    </SceneShell>
  );
};

/** S03: NPR News Dec 2026 Cutout — Abby Estwick (Framed quote only, ZERO AI face!) */
export const S03NprAbby: React.FC = () => {
  const sc = sceneById("s03_npr_abby");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.produce} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.14} panX={36} blurPx={4} brightness={0.72} credit={WIKI_CREDIT.produce} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: `40px ${T.safe.x}px 120px` }}>
        <SourceCutout
          masthead="NPR NEWS • ECONOMY"
          dateLabel="DECEMBER 2026"
          headline="Financing Groceries Is Now Real Life for U.S. Shoppers"
          bodyBefore="Maryland shopper Abby Estwick admitted that"
          highlightedPhrase="financing her groceries sounds insane"
          bodyAfter="— yet she clicks the button to keep her monthly budget from snapping in half."
          creditLine="Reported by Joe Hernandez, NPR News (Dec 2026) — Quote cutout (no AI likeness used)"
          enterFrame={Math.max(0, lf(sc, "s03_npr") - 12)}
          highlightFrame={lf(sc, "s03_insane")}
          stampText="NOT ALONE"
          stampFrame={lf(sc, "s03_alone")}
          highlightColor="amber"
          width={960}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S04: Timeline Comparison — 29% (2026) vs 14% (2024) in spoken order! */
export const S04GroceryDoubled: React.FC = () => {
  const sc = sceneById("s04_grocery_doubled");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.cart} durationInFrames={dur} zoomFrom={1.12} zoomTo={1.0} panX={-28} blurPx={5} brightness={0.68} credit={WIKI_CREDIT.cart} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <TimelineComparison
          title="BNPL Users Financing Groceries"
          sourceLabel="LENDINGTREE BNPL SURVEY • DEC 15, 2026"
          nodes={[
            { tag: "DEC 2026", headline: "29%", detail: "Share who financed groceries", triggerFrame: lf(sc, "s04_29"), accent: "amber" },
            { tag: "TWO YEARS AGO", headline: "14%", detail: "Baseline just 24 months prior", triggerFrame: lf(sc, "s04_14"), accent: "teal" },
            { tag: "MOMENTUM", headline: "2.1×", detail: "More than doubled", triggerFrame: lf(sc, "s04_doubled"), accent: "crimson" },
          ]}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S05: Spotlight Bar Chart — Who Is Clicking It? */
export const S05WhoIsTapping: React.FC = () => {
  const sc = sceneById("s05_who_is_tapping");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.cart} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.16} panX={-44} panY={-18} blurPx={5} brightness={0.66} credit={WIKI_CREDIT.cart} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 24, paddingBottom: 110 }}>
        <SpotlightBarChart
          title="Who Is Using Installment Plans for Groceries?"
          subtitle="Share of active BNPL users reporting grocery purchases"
          sourceLabel="LENDINGTREE • DEC 2026"
          maxValue={45}
          bars={[
            { label: "Gen Z Users (18–29)", value: 38, displayValue: "38%", triggerFrame: lf(sc, "s05_genz"), accent: "amber" },
            { label: "Parents With Kids at Home", value: 34, displayValue: "34%", triggerFrame: lf(sc, "s05_parents"), accent: "teal" },
            { label: "Earning $100,000+ / Year", value: 33, displayValue: "33%", triggerFrame: lf(sc, "s05_100k"), accent: "crimson" },
          ]}
        />
        <PopBadge
          at={lf(sc, "s05_100k") + 85}
          label="1 IN 3 SIX-FIGURE EARNERS"
          sub="Financing milk & cereal on installments"
          accent="crimson"
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S06: Inflation Squeeze — +33% Grocery Prices Since Jan 2020 */
export const S06InflationSqueeze: React.FC = () => {
  const sc = sceneById("s06_inflation_squeeze");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.produce} durationInFrames={dur} zoomFrom={1.12} zoomTo={1.01} panX={28} blurPx={4} brightness={0.68} credit={WIKI_CREDIT.produce} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 34, paddingBottom: 115 }}>
        <StatCounterHero
          kicker="U.S. GROCERY INFLATION"
          targetValue={33}
          prefix="+"
          suffix="%"
          caption="Jump in grocery prices since January 2020"
          sourceLabel="SOURCE: NPR / BLS DATA (DEC 2026)"
          triggerFrame={lf(sc, "s06_33")}
          accent="crimson"
        />
        <PopBadge at={lf(sc, "s06_oxygen")} label="$100 HIT → $25 TAP" sub="Feels like breathing room at checkout" accent="amber" />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S07: Pain of Paying — Behavioral Economics Cutout + $3,000 Bill (Zero 6s hold!) */
export const S07PainOfPaying: React.FC = () => {
  const sc = sceneById("s07_pain_of_paying");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const painAt = lf(sc, "s07_pain");
  const billAt = lf(sc, "s07_3000");
  const useBills = frame >= billAt - 30;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop
        src={useBills ? IMG.kitchenBills : IMG.cashMacro}
        durationInFrames={dur}
        zoomFrom={useBills ? 1.14 : 1.0}
        zoomTo={useBills ? 1.0 : 1.16}
        panX={useBills ? -36 : 36}
        brightness={useBills ? 0.98 : 0.92}
      />
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: `40px ${T.safe.x}px 120px`, gap: 40 }}>
        <div style={{ flex: "0 0 880px" }}>
          <SourceCutout
            masthead="BEHAVIORAL ECONOMICS"
            dateLabel="THE PSYCHOLOGY"
            headline="Why One Ugly Bill Actually Protects You"
            bodyBefore="Cash and monthly credit statements create discomfort — economists call it the pain of paying. That sting is"
            highlightedPhrase="your built-in brake pedal"
            bodyAfter="that forces spending to stop."
            creditLine="Behavioral Economics principle (Prelec & Loewenstein — Pain of Paying)"
            enterFrame={6}
            highlightFrame={lf(sc, "s07_brake")}
            stampText="BRAKE CUT"
            stampFrame={lf(sc, "s07_brake") + 32}
            highlightColor="crimson"
            width={850}
            align="left"
          />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-end" }}>
          <PopBadge at={painAt} label="PAIN OF PAYING" sub="Brain registers instant loss" accent="amber" />
          <PopBadge at={painAt + 95} label="CASH: $100 BILL" sub="Immediate discomfort signal" accent="teal" />
          <PopBadge at={billAt} label="$3,000.00 BILL" sub="Stomach drops → stops impulse buys" accent="crimson" />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S08: Live 4-App Auto-Draft Stacking Calendar (Rule 2 '?' slots + Rule 3 Spotlight Dimming) */
export const S08StackingCalendar: React.FC = () => {
  const sc = sceneById("s08_stacking_calendar");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [
    { day: "TUE", app: "KLARNA", item: "Groceries", amt: "$25", at: lf(sc, "s08_klarna"), col: T.colors.amber },
    { day: "THU", app: "AFFIRM", item: "Sneakers", amt: "$35", at: lf(sc, "s08_affirm"), col: T.colors.teal },
    { day: "SAT", app: "AFTERPAY", item: "Takeout", amt: "$19", at: lf(sc, "s08_afterpay"), col: T.colors.crimson },
    { day: "MON", app: "PAYPAL", item: "Birthday Gift", amt: "$12", at: lf(sc, "s08_paypal"), col: T.colors.amber },
  ];
  const running = rows.reduce((s, r) => s + (frame >= r.at ? Number(r.amt.slice(1)) : 0), 0);
  let activeIdx = -1;
  rows.forEach((r, i) => {
    if (frame >= r.at) activeIdx = i;
  });
  const pulse = 0.5 + 0.5 * Math.sin(frame / 7.5);

  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.phonePay} durationInFrames={dur} zoomFrom={1.14} zoomTo={1.0} panX={-24} blurPx={4} brightness={0.78} credit={WIKI_CREDIT.phonePay} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 120 }}>
        <div style={{ width: 1280, background: "rgba(14,11,8,0.90)", border: `1.5px solid ${T.colors.border}`, borderRadius: 16, padding: "34px 48px", backdropFilter: "blur(10px)", boxShadow: "0 30px 90px rgba(0,0,0,0.82)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
            <div style={{ fontFamily: T.fonts.serif, fontSize: 40, fontWeight: 700, color: T.colors.text }}>
              One Checking Account • Four Silent Drafts
            </div>
            <div style={{ fontFamily: T.fonts.display, fontSize: 36, color: T.colors.crimson, fontVariantNumeric: "tabular-nums" }}>
              −${running} / wk
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
            {rows.map((r, i) => {
              const revealed = frame >= r.at;
              const isSpot = revealed && activeIdx === i;
              const sp = spring({ frame: Math.max(0, frame - r.at), fps, config: T.spring.snappy });
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: revealed ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)",
                    border: revealed ? `1.5px solid ${r.col}66` : "1.5px dashed rgba(245,176,65,0.28)",
                    borderLeft: `6px solid ${revealed ? r.col : "rgba(245,176,65,0.35)"}`,
                    borderRadius: 10,
                    padding: "17px 26px",
                    opacity: revealed ? (isSpot ? 1 : 0.62) : 0.45 + 0.14 * pulse,
                    transform: `scale(${isSpot ? 1.025 : 1}) translateX(${revealed ? interpolate(sp, [0, 1], [-20, 0], CLAMP) : 0}px)`,
                    boxShadow: isSpot ? `0 10px 28px ${r.col}30` : "none",
                  }}
                >
                  {revealed ? (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
                        <span style={{ fontFamily: T.fonts.mono, fontSize: 22, fontWeight: 700, color: r.col, width: 64 }}>{r.day}</span>
                        <span style={{ fontFamily: T.fonts.display, fontSize: 26, color: T.colors.text, width: 170 }}>{r.app}</span>
                        <span style={{ fontFamily: T.fonts.body, fontSize: 24, color: T.colors.textMuted }}>{r.item}</span>
                      </div>
                      <span style={{ fontFamily: T.fonts.display, fontSize: 34, color: T.colors.text, fontVariantNumeric: "tabular-nums" }}>
                        {r.amt}
                      </span>
                    </>
                  ) : (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
                        <span style={{ fontFamily: T.fonts.mono, fontSize: 22, fontWeight: 700, color: T.colors.amber, width: 64 }}>{r.day}</span>
                        <span style={{ fontFamily: T.fonts.mono, fontSize: 19, color: T.colors.textMuted, letterSpacing: "0.14em" }}>
                          ? • AUTO-DRAFT PENDING
                        </span>
                      </div>
                      <span style={{ fontFamily: T.fonts.mono, fontSize: 22, color: T.colors.amber }}>$—</span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S09: Overspending Bars — 68%, 83%, 75% */
export const S09OverspendBars: React.FC = () => {
  const sc = sceneById("s09_overspend_bars");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.sneakersHero} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.15} panX={32} blurPx={4} brightness={0.92} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110 }}>
        <SpotlightBarChart
          title="“These Apps Make Me Spend More”"
          subtitle="Share of BNPL users admitting they overspend vs cash or debit"
          sourceLabel="LENDINGTREE • DEC 15, 2026"
          maxValue={100}
          bars={[
            { label: "All BNPL Users", value: 68, displayValue: "68%", triggerFrame: lf(sc, "s09_68"), accent: "amber" },
            { label: "Gen Z Users", value: 83, displayValue: "83%", triggerFrame: lf(sc, "s09_83"), accent: "crimson" },
            { label: "$100,000+ Earners", value: 75, displayValue: "75%", triggerFrame: lf(sc, "s09_75"), accent: "teal" },
          ]}
        />
      </AbsoluteFill>
    </SceneShell>
  );
};

/** S10: Fix #3 — 4 Stacked BNPL Pills -> Crack/Shatter + Micro Shake -> PYMNTS 63%/1-in-4/89%! */
export const S10PymntsStacking: React.FC = () => {
  const sc = sceneById("s10_pymnts_stacking");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fSlices = lf(sc, "s10_slices");
  const fShatter = lf(sc, "s10_shatters");
  const f63 = lf(sc, "s10_63");
  const showShatterBeat = frame < f63 - 6;

  // Micro camera shake on "illusion shatters"
  const shake =
    frame >= fShatter && frame <= fShatter + 16
      ? Math.sin((frame - fShatter) * 2.8) * Math.exp(-(frame - fShatter) * 0.22) * 14
      : 0;
  const shatterCrack = frame >= fShatter ? interpolate(frame, [fShatter, fShatter + 8], [0, 1], CLAMP) : 0;

  const pills = [
    { label: "$25 • KLARNA", sub: "Groceries", col: T.colors.amber, at: Math.max(0, fSlices - 6), dx: -16, dy: 0 },
    { label: "$35 • AFFIRM", sub: "Sneakers", col: T.colors.teal, at: fSlices + 4, dx: 22, dy: 12 },
    { label: "$19 • AFTERPAY", sub: "Takeout", col: T.colors.crimson, at: fSlices + 12, dx: -24, dy: 24 },
    { label: "$12 • PAYPAL", sub: "Birthday Gift", col: T.colors.amber, at: fSlices + 20, dx: 18, dy: 36 },
  ];

  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.kitchenBills} durationInFrames={dur} zoomFrom={1.14} zoomTo={1.0} panX={-28} blurPx={3.5} brightness={0.96} topScrim={0.4} />
      {showShatterBeat ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 110, transform: `translate(${shake}px, ${-shake * 0.4}px)` }}>
          <div style={{ fontFamily: T.fonts.mono, fontSize: 22, color: frame >= fShatter ? "#FF8A93" : T.colors.amber, letterSpacing: "0.26em", fontWeight: 700, marginBottom: 46, textShadow: "0 4px 16px rgba(0,0,0,0.9)" }}>
            {frame >= fShatter ? "✗ ILLUSION SHATTERS" : "STACKING TINY SLICES"}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, width: 940, position: "relative" }}>
            {pills.map((pl, i) => {
              const sp = spring({ frame: Math.max(0, frame - pl.at), fps, config: T.spring.pop });
              const scatterX = frame >= fShatter ? (i % 2 === 0 ? -1 : 1) * shatterCrack * 40 : 0;
              const scatterY = frame >= fShatter ? (i < 2 ? -1 : 1) * shatterCrack * 12 : 0;
              const scatterRot = frame >= fShatter ? (i % 2 === 0 ? -1 : 1) * shatterCrack * 5.5 : 0;
              return (
                <div
                  key={i}
                  style={{
                    background: frame >= fShatter ? "rgba(48,14,16,0.95)" : "rgba(14,11,8,0.94)",
                    border: `2.5px solid ${frame >= fShatter ? T.colors.crimson : pl.col}`,
                    borderRadius: 14,
                    padding: "24px 30px",
                    boxShadow: "0 20px 54px rgba(0,0,0,0.8)",
                    opacity: frame >= pl.at ? interpolate(sp, [0, 0.25], [0, 1], CLAMP) : 0.35,
                    transform: `translate(${scatterX}px, ${scatterY + (frame >= pl.at ? 0 : 12)}px) rotate(${scatterRot}deg) scale(${interpolate(sp, [0, 1], [0.88, 1], CLAMP)})`,
                  }}
                >
                  <div style={{ fontFamily: T.fonts.display, fontSize: 34, color: frame >= fShatter ? "#FFC4C8" : pl.col }}>
                    {pl.label}
                  </div>
                  <div style={{ fontFamily: T.fonts.body, fontSize: 20, color: T.colors.paper, marginTop: 4 }}>
                    {pl.sub} • Auto-drafting same week
                  </div>
                </div>
              );
            })}
            {/* Sharp crimson shatter crack SVG overlay on "illusion shatters" */}
            {shatterCrack > 0.02 && (
              <svg viewBox="0 0 920 260" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: shatterCrack }}>
                <path d="M 460 130 L 390 40 M 460 130 L 545 30 M 460 130 L 320 155 M 460 130 L 620 175 M 460 130 L 420 245 M 460 130 L 515 230" stroke={T.colors.crimson} strokeWidth="5" strokeLinecap="round" filter="drop-shadow(0 0 12px rgba(230,57,70,0.9))" />
              </svg>
            )}
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: `40px ${T.safe.x}px 120px`, gap: 40 }}>
          <div style={{ flex: "0 0 470px", display: "flex", flexDirection: "column", gap: 20 }}>
            <PopBadge at={f63} label="63%" sub="Held 2+ BNPL loans at the same time" accent="amber" />
            <PopBadge at={lf(sc, "s10_3plus")} label="1 IN 4" sub="Juggled 3+ active plans simultaneously" accent="teal" />
            <PopBadge at={lf(sc, "s10_89")} label="89% LATE" sub="When holding 5+ open plans (3 months)" accent="crimson" />
          </div>
          <div style={{ flex: 1 }}>
            <SourceCutout
              masthead="PYMNTS INTELLIGENCE"
              dateLabel="DEC 24, 2026"
              headline="Five Plans, One Paycheck: Stress Spikes Fast"
              bodyBefore="Among borrowers juggling five or more open installment plans,"
              highlightedPhrase="89% missed at least one payment within three months"
              bodyAfter="— compared with 57% holding a single open plan."
              creditLine="Source: PYMNTS Intelligence (Dec 24, 2026) & CFPB / LendingTree (2025–2026)"
              enterFrame={lf(sc, "s10_pymnts")}
              highlightFrame={lf(sc, "s10_89")}
              stampText="89% MISSED"
              stampFrame={lf(sc, "s10_89") + 18}
              highlightColor="crimson"
              width={820}
              align="right"
            />
          </div>
        </AbsoluteFill>
      )}
    </SceneShell>
  );
};

/** S11: Late Payment Trend — 34% (2024) -> 41% (2025) -> 47% (2026) */
export const S11LateTrend: React.FC = () => {
  const sc = sceneById("s11_late_payments_trend");
  const dur = sc.toFrame - sc.fromFrame;
  return (
    <SceneShell durationInFrames={dur}>
      <EditorialBackdrop src={IMG.cashMacro} durationInFrames={dur} zoomFrom={1.0} zoomTo={1.14} panX={30} blurPx={5} brightness={0.88} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 26, paddingBottom: 110 }}>
        <SpotlightBarChart
          title="BNPL Users Who Paid Late in the Past Year"
          subtitle="Steady climb across three consecutive annual surveys"
          sourceLabel="LENDINGTREE TRACKER • DEC 2026"
          maxValue={60}
          bars={[
            { label: "2024 Tracker", value: 34, displayValue: "34%", triggerFrame: lf(sc, "s11_34"), accent: "teal" },
            { label: "2025 Tracker", value: 41, displayValue: "41%", triggerFrame: lf(sc, "s11_41"), accent: "amber" },
            { label: "2026 Tracker", value: 47, displayValue: "47%", triggerFrame: lf(sc, "s11_47"), accent: "crimson" },
          ]}
        />
        <PopBadge at={lf(sc, "s11_half")} label="ALMOST HALF" sub="So how do these apps still make billions?" accent="crimson" />
      </AbsoluteFill>
    </SceneShell>
  );
};
