import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, DOCU_THEME as T } from "../../docu16x9";
import timelineData from "./data/ep01_timeline_v2.json";
import wordsData from "./data/words_v2.json";

export const IMG_BASE = "episodes/ep01_bnpl_phantom_debt/images";
export const AUDIO_MASTER = "episodes/ep01_bnpl_phantom_debt/audio/master_vo_bgm_v2.mp3";

export const EP01_FPS = timelineData.fps;
export const EP01_TOTAL_FRAMES = timelineData.totalFrames;
export const EP01_SCENES = timelineData.scenes;
export const EP01_TRIGGERS = timelineData.triggers as Record<string, number>;
export const EP01_SUPPRESS = timelineData.suppressRanges;
export const EP01_CHAPTER_BREAKS = timelineData.chapterBreaks;
export const EP01_CHUNKS = timelineData.chunks;
export const EP01_WORDS = wordsData.words;

export type SceneSpec = (typeof EP01_SCENES)[number];

export const sceneById = (id: string): SceneSpec => {
  const s = EP01_SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`Missing scene ${id}`);
  return s;
};

/** Global trigger frame converted to scene-local frame */
export const lf = (scene: SceneSpec, key: string): number =>
  Math.max(0, (EP01_TRIGGERS[key] ?? scene.fromFrame) - scene.fromFrame);

export const IMG = {
  groceryHero: `${IMG_BASE}/hero_grocery_checkout.jpg`,
  kitchenBills: `${IMG_BASE}/hero_kitchen_bills.jpg`,
  sneakersHero: `${IMG_BASE}/hero_sneakers_retail.jpg`,
  cashMacro: `${IMG_BASE}/hero_cash_macro.jpg`,
  nycPenthouse: `${IMG_BASE}/hero_nyc_penthouse.jpg`,
  londonThames: `${IMG_BASE}/hero_london_westminster.jpg`,
  produce: `${IMG_BASE}/grocery_produce_152484120.jpg`,
  cart: `${IMG_BASE}/shopping_cart_19231283.jpg`,
  phonePay: `${IMG_BASE}/smartphone_pay_126939720.jpg`,
  wallStreet: `${IMG_BASE}/wall_street_149397341.jpg`,
  nyFed: `${IMG_BASE}/federal_reserve_bank_of_new__26958759.jpg`,
  canary1: `${IMG_BASE}/canary_wharf_london_night_22456897.jpg`,
  canary2: `${IMG_BASE}/canary_wharf_london_night_93060346.jpg`,
  toronto: `${IMG_BASE}/toronto_skyline_17765775.jpg`,
  sydney: `${IMG_BASE}/sydney_harbour_125719425.jpg`,
  bankEng: `${IMG_BASE}/bank_of_england_46736038.jpg`,
  washing: `${IMG_BASE}/washing_machine_63459726.jpg`,
  notebook: `${IMG_BASE}/notebook_budget_51439776.jpg`,
} as const;

export const WIKI_CREDIT = {
  produce: "Wikimedia Commons (CC BY-SA 4.0)",
  cart: "Wikimedia Commons (CC BY-SA 3.0)",
  phonePay: "Wikimedia Commons (CC BY 4.0)",
  wallStreet: "Wikimedia Commons (CC BY-SA 4.0)",
  nyFed: "Wikimedia Commons (CC BY-SA 4.0)",
  canary1: "Wikimedia Commons (CC BY-SA 3.0)",
  canary2: "Wikimedia Commons (CC BY-SA 4.0)",
  toronto: "Wikimedia Commons (CC BY-SA 3.0)",
  sydney: "Wikimedia Commons (CC BY-SA 4.0)",
  bankEng: "Wikimedia Commons (Public Domain)",
  washing: "Wikimedia Commons (CC BY-SA 4.0)",
  notebook: "Wikimedia Commons (CC0)",
} as const;

export const CHAPTER_FOR_SCENE: Record<string, { label: string; title: string }> = {
  s01_hook: { label: "COLD OPEN", title: "The $25 Grocery Button" },
  s02_punch_eggs: { label: "COLD OPEN", title: "Six Weeks for Eggs" },
  ch_part01: { label: "PART 01", title: "The $25 Grocery Trap" },
  s03_npr_abby: { label: "PART 01", title: "Inside America's Checkout" },
  s04_grocery_doubled: { label: "PART 01", title: "Grocery BNPL Doubled" },
  s05_who_is_tapping: { label: "PART 01", title: "Not Just Broke Students" },
  s06_inflation_squeeze: { label: "PART 01", title: "The Grocery Squeeze" },
  s07_pain_of_paying: { label: "PART 01", title: "The Pain of Paying" },
  s08_stacking_calendar: { label: "PART 01", title: "Four Apps, One Checking Account" },
  s09_overspend_bars: { label: "PART 01", title: "Spending Without the Sting" },
  s10_pymnts_stacking: { label: "PART 01", title: "When the Illusion Shatters" },
  s11_late_payments_trend: { label: "PART 01", title: "Almost Half Paid Late" },
  ch_part02: { label: "PART 02", title: 'How "0% Interest" Makes Billions' },
  s12_no_late_fees: { label: "PART 02", title: "The Late Fee Myth" },
  s13_two_pipes: { label: "PART 02", title: "The Two Revenue Pipes" },
  s14_apr_trap: { label: "PART 02", title: "Where 0% Disappears" },
  ch_part03: { label: "PART 03", title: "The $150B Phantom Debt" },
  s15_phantom_punch: { label: "PART 03", title: "Phantom Debt" },
  s16_ny_fed_19t: { label: "PART 03", title: "$19.1 Trillion Household Debt" },
  s16b_visible_checklist: { label: "PART 03", title: "Visible vs. Off the Radar" },
  s17_credit_blindspot: { label: "PART 03", title: "Invisible to Banks" },
  s18_150b_us: { label: "PART 03", title: "$150B+ Shadow Debt" },
  s18b_global_map: { label: "PART 03", title: "The Global Checkout Wave" },
  s19_uk_fca_ruling: { label: "PART 03", title: "UK Steps In (July 15, 2026)" },
  s20_fca_before_after: { label: "PART 03", title: "Closing the Loophole" },
  ch_part04: { label: "PART 04", title: "The Conclusion: 3 Rules to Win" },
  s21_fair_balance: { label: "PART 04", title: "The Honest Counter-Point" },
  s22_lendingtree_reasons: { label: "PART 04", title: "Why People Pick BNPL" },
  s23a_villain: { label: "PART 04", title: "The Real Villain" },
  s23b_guardrails: { label: "PART 04", title: "Three Simple Guardrails" },
  s24_outro_full: { label: "EPILOGUE", title: "Next: $500K Paycheck-to-Paycheck" },
};

/** Crisp editorial scene shell (ZERO 1-frame black dip between non-overlapping Sequences!) */
export const SceneShell: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
  first?: boolean;
  last?: boolean;
}> = ({ durationInFrames, children, last = false }) => {
  const frame = useCurrentFrame();
  const op = last
    ? interpolate(frame, [Math.max(0, durationInFrames - 14), durationInFrames], [1, 0], {
        ...CLAMP,
        easing: T.ease.in,
      })
    : 1;
  return (
    <AbsoluteFill style={{ opacity: op, background: "#14100C" }}>
      {children}
    </AbsoluteFill>
  );
};

/** Reusable crisp stat callout badge strictly gated to trigger frame */
export const PopBadge: React.FC<{
  at: number;
  label: string;
  sub?: string;
  accent?: "amber" | "crimson" | "teal";
  style?: React.CSSProperties;
}> = ({ at, label, sub, accent = "amber", style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const sp = spring({ frame: frame - at, fps, config: T.spring.pop });
  const color =
    accent === "crimson"
      ? T.colors.crimson
      : accent === "teal"
      ? T.colors.teal
      : T.colors.amber;
  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        background: "rgba(14,11,8,0.92)",
        border: `2px solid ${color}`,
        borderRadius: 12,
        padding: "14px 24px",
        boxShadow: `0 18px 46px rgba(0,0,0,0.72), 0 0 22px ${color}28`,
        backdropFilter: "blur(8px)",
        transform: `translateY(${interpolate(sp, [0, 1], [18, 0], CLAMP)}px) scale(${interpolate(
          sp,
          [0, 1],
          [0.92, 1],
          CLAMP
        )})`,
        opacity: interpolate(sp, [0, 0.3], [0, 1], CLAMP),
        ...style,
      }}
    >
      <div style={{ fontFamily: T.fonts.display, fontSize: 30, color, letterSpacing: "0.02em", lineHeight: 1.05 }}>
        {label}
      </div>
      {sub && (
        <div style={{ fontFamily: T.fonts.body, fontSize: 18, color: T.colors.paper, marginTop: 4, fontWeight: 600 }}>
          {sub}
        </div>
      )}
    </div>
  );
};
