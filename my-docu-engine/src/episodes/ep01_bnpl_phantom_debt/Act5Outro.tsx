import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, DOCU_THEME as T, EditorialBackdrop, KineticPunchline } from "../../docu16x9";
import { IMG, SceneShell, lf, sceneById } from "./shared";

/**
 * S24: Final 68s — Circular Callback Punchline -> Ep 2 Preview Card ->
 * Rewatch Loop Cue -> Comment Prompt + Subscribe Badge + Educational Disclaimer
 */
export const S24Outro: React.FC = () => {
  const sc = sceneById("s24_outro_full");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const f500 = lf(sc, "s24_500k");
  const fRewatch = lf(sc, "s24_rewatch");
  const fComment = lf(sc, "s24_comment");
  const fSub = lf(sc, "s24_sub");

  const cardSp = (start: number) =>
    spring({ frame: Math.max(0, frame - start), fps, config: T.spring.snappy });

  const isPunch = frame < f500 - 12;
  const isEp2 = frame >= f500 - 12 && frame < fRewatch;
  const isRewatch = frame >= fRewatch && frame < fComment;
  const isCta = frame >= fComment;

  return (
    <SceneShell durationInFrames={dur} last>
      <EditorialBackdrop
        src={isPunch || isRewatch ? IMG.groceryHero : IMG.nycPenthouse}
        durationInFrames={dur}
        zoomFrom={1.0}
        zoomTo={1.14}
        panX={-28}
        blurPx={isPunch ? 4 : 3}
        brightness={isPunch ? 0.74 : 0.78}
      />

      {isPunch && (
        <KineticPunchline
          kicker="CIRCULAR TRUTH"
          durationInFrames={Math.max(30, f500 - 12)}
          lines={[
            { text: "BORROWS CALM FROM TODAY.", color: "white", delayFrames: 6 },
            { text: "MAILS THE BILL TO TOMORROW.", color: "amber", delayFrames: Math.max(18, lf(sc, "s24_borrows")) },
          ]}
        />
      )}

      {isEp2 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 120 }}>
          <div
            style={{
              width: 980,
              background: "rgba(14,11,8,0.88)",
              border: `2px solid ${T.colors.amber}`,
              borderRadius: 18,
              padding: "46px 56px",
              textAlign: "center",
              backdropFilter: "blur(10px)",
              boxShadow: "0 30px 90px rgba(0,0,0,0.8)",
              transform: `scale(${interpolate(cardSp(f500 - 12), [0, 1], [0.92, 1], CLAMP)})`,
            }}
          >
            <div style={{ fontFamily: T.fonts.mono, fontSize: 18, letterSpacing: "0.24em", color: T.colors.amber }}>
              UP NEXT • EPISODE 02
            </div>
            <div style={{ fontFamily: T.fonts.display, fontSize: 66, color: T.colors.text, marginTop: 14, lineHeight: 1.08 }}>
              $500,000 / YEAR
            </div>
            <div style={{ fontFamily: T.fonts.serif, fontSize: 40, color: T.colors.crimson, marginTop: 8 }}>
              Still Living Paycheck to Paycheck?
            </div>
          </div>
        </AbsoluteFill>
      )}

      {isRewatch && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 120 }}>
          <div
            style={{
              width: 1060,
              background: "rgba(14,11,8,0.88)",
              border: `2px solid ${T.colors.teal}`,
              borderRadius: 18,
              padding: "42px 54px",
              textAlign: "center",
              backdropFilter: "blur(10px)",
              transform: `translateY(${interpolate(cardSp(fRewatch), [0, 1], [30, 0], CLAMP)}px)`,
            }}
          >
            <div style={{ fontFamily: T.fonts.mono, fontSize: 18, letterSpacing: "0.22em", color: T.colors.teal }}>
              ↺ REWATCH CHECK • 0:00 → 2:00
            </div>
            <div style={{ fontFamily: T.fonts.serif, fontSize: 44, fontWeight: 700, color: T.colors.text, marginTop: 16, lineHeight: 1.25 }}>
              Did you spot the exact trick that shuts off your brain’s brake pedal?
            </div>
            <div style={{ fontFamily: T.fonts.body, fontSize: 24, color: T.colors.amber, marginTop: 14 }}>
              Scrub back 10 seconds to the opening checkout button.
            </div>
          </div>
        </AbsoluteFill>
      )}

      {isCta && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 28, paddingBottom: 120 }}>
          <div
            style={{
              width: 1080,
              background: "rgba(14,11,8,0.88)",
              border: `2px solid ${T.colors.border}`,
              borderRadius: 18,
              padding: "44px 56px",
              textAlign: "center",
              backdropFilter: "blur(10px)",
              transform: `scale(${interpolate(cardSp(fComment), [0, 1], [0.94, 1], CLAMP)})`,
            }}
          >
            <div style={{ fontFamily: T.fonts.mono, fontSize: 18, letterSpacing: "0.22em", color: T.colors.amber }}>
              COMMENT BELOW
            </div>
            <div style={{ fontFamily: T.fonts.serif, fontSize: 46, fontWeight: 700, color: T.colors.text, marginTop: 12 }}>
              Which hidden money trap should we investigate next?
            </div>
            {frame >= fSub && (
              <div
                style={{
                  display: "inline-block",
                  marginTop: 28,
                  background: T.colors.crimson,
                  color: T.colors.text,
                  fontFamily: T.fonts.display,
                  fontSize: 26,
                  letterSpacing: "0.1em",
                  padding: "14px 36px",
                  borderRadius: 99,
                  boxShadow: "0 12px 34px rgba(230,57,70,0.48)",
                  transform: `scale(${interpolate(cardSp(fSub), [0, 1], [0.85, 1], CLAMP)})`,
                }}
              >
                SUBSCRIBE FOR THE NEXT INVESTIGATION
              </div>
            )}
          </div>
          <div style={{ fontFamily: T.fonts.body, fontSize: 16, color: "rgba(248,245,239,0.68)", letterSpacing: "0.04em" }}>
            Educational analysis only • Not personal financial or tax advice
          </div>
        </AbsoluteFill>
      )}
    </SceneShell>
  );
};
