import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  ArchivalGrain,
  BorderlessCaptions,
  ChapterTitleCard,
  DOCU_THEME,
  DocuHeaderBar,
  FoleySfx,
} from "../../docu16x9";
import type { DocuFoleyRole } from "../../docu16x9";
import {
  AUDIO_MASTER,
  CHAPTER_FOR_SCENE,
  EP01_CHAPTER_BREAKS,
  EP01_SCENES,
  EP01_SUPPRESS,
  EP01_TOTAL_FRAMES,
  EP01_TRIGGERS,
  EP01_WORDS,
  sceneById,
} from "./shared";
import {
  S01Hook,
  S02PunchEggs,
  S03NprAbby,
  S04GroceryDoubled,
  S05WhoIsTapping,
  S06InflationSqueeze,
  S07PainOfPaying,
  S08StackingCalendar,
  S09OverspendBars,
  S10PymntsStacking,
  S11LateTrend,
} from "./Acts12";
import {
  S12NoLateFees,
  S13TwoPipes,
  S14AprTrap,
  S15PhantomPunch,
  S16NyFed19T,
  S16bVisibleChecklist,
  S17CreditBlindspot,
  S18UsShadowDebt,
  S18bGlobalMap,
  S19UkFcaRuling,
  S20FcaBeforeAfter,
  S21FairBalance,
  S22Reasons,
  S23aVillain,
  S23bGuardrails,
} from "./Acts34";
import { S24Outro } from "./Act5Outro";

const makeChapterCard = (breakId: string): React.FC => {
  const br = EP01_CHAPTER_BREAKS.find((b) => b.id === breakId)!;
  return () => {
    const sc = sceneById(`ch_${breakId}`);
    return (
      <ChapterTitleCard
        partLabel={br.label}
        title={br.title}
        durationInFrames={Math.max(1, sc.toFrame - sc.fromFrame)}
      />
    );
  };
};

const SCENE_COMPONENT: Record<string, React.FC> = {
  s01_hook: S01Hook,
  s02_punch_eggs: S02PunchEggs,
  ch_part01: makeChapterCard("part01"),
  s03_npr_abby: S03NprAbby,
  s04_grocery_doubled: S04GroceryDoubled,
  s05_who_is_tapping: S05WhoIsTapping,
  s06_inflation_squeeze: S06InflationSqueeze,
  s07_pain_of_paying: S07PainOfPaying,
  s08_stacking_calendar: S08StackingCalendar,
  s09_overspend_bars: S09OverspendBars,
  s10_pymnts_stacking: S10PymntsStacking,
  s11_late_payments_trend: S11LateTrend,
  ch_part02: makeChapterCard("part02"),
  s12_no_late_fees: S12NoLateFees,
  s13_two_pipes: S13TwoPipes,
  s14_apr_trap: S14AprTrap,
  ch_part03: makeChapterCard("part03"),
  s15_phantom_punch: S15PhantomPunch,
  s16_ny_fed_19t: S16NyFed19T,
  s16b_visible_checklist: S16bVisibleChecklist,
  s17_credit_blindspot: S17CreditBlindspot,
  s18_150b_us: S18UsShadowDebt,
  s18b_global_map: S18bGlobalMap,
  s19_uk_fca_ruling: S19UkFcaRuling,
  s20_fca_before_after: S20FcaBeforeAfter,
  ch_part04: makeChapterCard("part04"),
  s21_fair_balance: S21FairBalance,
  s22_lendingtree_reasons: S22Reasons,
  s23a_villain: S23aVillain,
  s23b_guardrails: S23bGuardrails,
  s24_outro_full: S24Outro,
};

/** Word-exact CC0 foley SFX cues (-18 to -22 dB balanced under voice) */
const FOLEY_CUES: Array<{ cue: DocuFoleyRole; at: number; volume?: number }> = [
  { cue: "pop", at: EP01_TRIGGERS.s01_split, volume: 0.28 },
  { cue: "pop", at: EP01_TRIGGERS.s01_25, volume: 0.30 },
  { cue: "tick", at: EP01_TRIGGERS.s01_zero, volume: 0.24 },
  { cue: "tick", at: EP01_TRIGGERS.s01_taps, volume: 0.26 },
  { cue: "sub_boom", at: EP01_TRIGGERS.s02_eggs, volume: 0.38 },
  { cue: "stamp_hit", at: EP01_TRIGGERS.s02_weeks, volume: 0.36 },
  { cue: "paper_slide", at: EP01_TRIGGERS.s03_npr - 6, volume: 0.28 },
  { cue: "marker_swipe", at: EP01_TRIGGERS.s03_insane, volume: 0.24 },
  { cue: "stamp_hit", at: EP01_TRIGGERS.s03_alone, volume: 0.38 },
  { cue: "tick", at: EP01_TRIGGERS.s04_29, volume: 0.26 },
  { cue: "tick", at: EP01_TRIGGERS.s04_14, volume: 0.26 },
  { cue: "sub_boom", at: EP01_TRIGGERS.s04_doubled, volume: 0.36 },
  { cue: "tick", at: EP01_TRIGGERS.s05_genz, volume: 0.24 },
  { cue: "tick", at: EP01_TRIGGERS.s05_parents, volume: 0.24 },
  { cue: "pop", at: EP01_TRIGGERS.s05_100k, volume: 0.28 },
  { cue: "sub_boom", at: EP01_TRIGGERS.s06_33, volume: 0.38 },
  { cue: "paper_slide", at: EP01_TRIGGERS.s07_pain - 8, volume: 0.28 },
  { cue: "marker_swipe", at: EP01_TRIGGERS.s07_brake, volume: 0.24 },
  { cue: "stamp_hit", at: EP01_TRIGGERS.s07_brake + 32, volume: 0.36 },
  { cue: "tick", at: EP01_TRIGGERS.s08_klarna, volume: 0.24 },
  { cue: "tick", at: EP01_TRIGGERS.s08_affirm, volume: 0.24 },
  { cue: "tick", at: EP01_TRIGGERS.s08_afterpay, volume: 0.24 },
  { cue: "tick", at: EP01_TRIGGERS.s08_paypal, volume: 0.24 },
  { cue: "pop", at: EP01_TRIGGERS.s09_83, volume: 0.28 },
  { cue: "tick", at: EP01_TRIGGERS.s10_slices, volume: 0.24 },
  { cue: "stamp_hit", at: EP01_TRIGGERS.s10_shatters, volume: 0.44 },
  { cue: "paper_slide", at: EP01_TRIGGERS.s10_pymnts, volume: 0.28 },
  { cue: "stamp_hit", at: EP01_TRIGGERS.s10_89 + 18, volume: 0.38 },
  { cue: "sub_boom", at: EP01_TRIGGERS.s11_half, volume: 0.40 },
  { cue: "paper_slide", at: EP01_TRIGGERS.s12_91 - 12, volume: 0.28 },
  { cue: "stamp_hit", at: EP01_TRIGGERS.s12_91 + 22, volume: 0.36 },
  { cue: "pop", at: EP01_TRIGGERS.s13_pipe1, volume: 0.28 },
  { cue: "whoosh", at: EP01_TRIGGERS.s13_comm - 6, volume: 0.30 },
  { cue: "pop", at: EP01_TRIGGERS.s14_pipe2, volume: 0.28 },
  { cue: "sub_boom", at: EP01_TRIGGERS.s14_36, volume: 0.40 },
  { cue: "sub_boom", at: EP01_TRIGGERS.s15_phantom, volume: 0.46 },
  { cue: "tick", at: EP01_TRIGGERS.s16_19t, volume: 0.26 },
  { cue: "marker_swipe", at: EP01_TRIGGERS.s16_5t, volume: 0.24 },
  // S16b checklist row ticks + red stamp slam
  { cue: "tick", at: EP01_TRIGGERS.s16b_mort, volume: 0.26 },
  { cue: "tick", at: EP01_TRIGGERS.s16b_car, volume: 0.26 },
  { cue: "tick", at: EP01_TRIGGERS.s16b_student, volume: 0.26 },
  { cue: "tick", at: EP01_TRIGGERS.s16b_card, volume: 0.26 },
  { cue: "stamp_hit", at: EP01_TRIGGERS.s16b_off, volume: 0.44 },
  { cue: "pop", at: EP01_TRIGGERS.s17_600, volume: 0.30 },
  { cue: "sub_boom", at: EP01_TRIGGERS.s18_150b, volume: 0.40 },
  // S18b global map arc whooshes
  { cue: "whoosh", at: EP01_TRIGGERS.s18_can - 4, volume: 0.30 },
  { cue: "whoosh", at: EP01_TRIGGERS.s18_aus - 4, volume: 0.30 },
  { cue: "whoosh", at: EP01_TRIGGERS.s18_uk - 4, volume: 0.32 },
  { cue: "paper_slide", at: EP01_TRIGGERS.s19_fca - 10, volume: 0.28 },
  { cue: "stamp_hit", at: EP01_TRIGGERS.s19_refund, volume: 0.38 },
  { cue: "tick", at: EP01_TRIGGERS.s20_afford, volume: 0.24 },
  { cue: "tick", at: EP01_TRIGGERS.s20_ombuds, volume: 0.24 },
  { cue: "pop", at: EP01_TRIGGERS.s20_sec75, volume: 0.30 },
  { cue: "pop", at: EP01_TRIGGERS.s21_beat, volume: 0.28 },
  { cue: "stamp_hit", at: EP01_TRIGGERS.s23_villain, volume: 0.38 },
  { cue: "pop", at: EP01_TRIGGERS.s23_g1, volume: 0.28 },
  { cue: "pop", at: EP01_TRIGGERS.s23_g2, volume: 0.28 },
  { cue: "pop", at: EP01_TRIGGERS.s23_g3, volume: 0.28 },
  { cue: "sub_boom", at: EP01_TRIGGERS.s24_borrows, volume: 0.40 },
  { cue: "whoosh", at: EP01_TRIGGERS.s24_500k - 10, volume: 0.32 },
  { cue: "pop", at: EP01_TRIGGERS.s24_hear, volume: 0.28 },
  { cue: "pop", at: EP01_TRIGGERS.s24_sub, volume: 0.30 },
];

export const Ep01PhantomDebt: React.FC = () => {
  const frame = useCurrentFrame();
  const curScene =
    EP01_SCENES.find((s) => frame >= s.fromFrame && frame < s.toFrame) ?? EP01_SCENES[0];
  const ch = CHAPTER_FOR_SCENE[curScene.id] ?? { label: "EP 01", title: "Phantom Debt" };
  const isChapterCard = curScene.id.startsWith("ch_part");

  return (
    <AbsoluteFill style={{ background: DOCU_THEME.colors.bgDeep, overflow: "hidden" }}>
      <Audio src={staticFile(AUDIO_MASTER)} volume={1} />

      {/* Synced scene transition whooshes (subtle & clean) */}
      {EP01_SCENES.slice(1).map((s) => (
        <FoleySfx
          key={`w-${s.id}`}
          cue={s.id.startsWith("ch_part") ? "sub_boom" : "whoosh"}
          at={s.fromFrame + 2}
          volume={s.id.startsWith("ch_part") ? 0.42 : 0.26}
        />
      ))}

      {/* Word-exact tactile foley hits */}
      {FOLEY_CUES.map((fx, i) => (
        <FoleySfx key={`fx-${i}`} cue={fx.cue} at={Math.max(0, fx.at)} volume={fx.volume} variant={i} />
      ))}

      {/* All 31 synchronized scenes (incl. 4 Netflix Chapter Title Cards) */}
      {EP01_SCENES.map((s) => {
        const Comp = SCENE_COMPONENT[s.id];
        return (
          <Sequence key={s.id} from={s.fromFrame} durationInFrames={Math.max(1, s.toFrame - s.fromFrame)}>
            <Comp />
          </Sequence>
        );
      })}

      {/* Hide chrome header bar cleanly on full-screen Chapter Title Cards */}
      {!isChapterCard && (
        <DocuHeaderBar
          globalFrame={frame}
          totalFrames={EP01_TOTAL_FRAMES}
          chapterLabel={ch.label}
          chapterTitle={ch.title}
          badgeText="EP 01 // PHANTOM DEBT"
        />
      )}
      <BorderlessCaptions words={EP01_WORDS} suppressRanges={EP01_SUPPRESS} fontSize={44} bottomPx={52} />
      {/* Subtle 3% organic film grain overlay across entire timeline (Rule 5) */}
      <ArchivalGrain strength={0.032} />
    </AbsoluteFill>
  );
};
