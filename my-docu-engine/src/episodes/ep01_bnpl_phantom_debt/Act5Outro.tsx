import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CLAMP, DOCU_THEME as T, EditorialBackdrop, KineticPunchline } from "../../docu16x9";
import { IMG, SceneShell, lf, sceneById } from "./shared";

/**
 * S24: Final 68s — Circular Callback Punchline (Fix #12) -> Ep 2 Preview Card ->
 * Rewatch Loop Cue -> IMMEDIATE Exit on "Now, I want to hear from you." (Fix #13!) ->
 * Animated Comment Prompt Card + Subscribe Bell Pulse + Ep 2 Teaser + Disclaimer
 */
export const S24Outro: React.FC = () => {
  const sc = sceneById("s24_outro_full");
  const dur = sc.toFrame - sc.fromFrame;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fBorrows = lf(sc, "s24_borrows");
  const f500 = lf(sc, "s24_500k");
  const fRewatch = lf(sc, "s24_rewatch");
  const fHear = lf(sc, "s24_hear"); // Fix #13: exit REWATCH CHECK EXACTLY here!
  const fComment = lf(sc, "s24_comment");
  const fSub = lf(sc, "s24_sub");

  const cardSp = (start: number) =>
    spring({ frame: Math.max(0, frame - start), fps, config: T.spring.snappy });

  const isPunch = frame < f500 - 10;
  const isEp2 = frame >= f500 - 10 && frame < fRewatch;
  const isRewatch = frame >= fRewatch && frame < fHear;
  const isCta = frame >= fHear;

  // Bell pulse after subscribe word hits
  const bellRing =
    frame >= fSub
      ? Math.sin((frame - fSub) * 0.9) * Math.exp(-(frame - fSub) * 0.06) * 18
      : 0;

  return (
    <SceneShell durationInFrames={dur} last>
      <EditorialBackdrop
        src={isPunch || isRewatch ? IMG.groceryHero : IMG.nycPenthouse}
        durationInFrames={dur}
        zoomFrom={1.0}
        zoomTo={1.15}
        panX={-28}
        blurPx={isPunch ? 4 : 3}
        brightness={isPunch ? 0.78 : 0.80}
        topScrim={0.34}
      />

      {/* Fix #12: Circular Truth Punchline synced cleanly to "borrows calm from today" */}
      {isPunch && (
        <KineticPunchline
          kicker="CIRCULAR TRUTH"
          durationInFrames={Math.max(30, f500 - 10)}
          lines={[
            { text: "BORROWS CALM FROM TODAY.", color: "white", delayFrames: Math.max(4, fBorrows - 4) },
            { text: "MAILS THE BILL TO TOMORROW.", color: "amber", delayFrames: Math.max(24, fBorrows + 42) },
          ]}
        />
      )}

      {isEp2 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 120 }}>
          <div
            style={{
              width: 980,
              background: "rgba(14,11,8,0.90)",
              border: `2.5px solid ${T.colors.amber}`,
              borderRadius: 18,
              padding: "46px 56px",
              textAlign: "center",
              backdropFilter: "blur(10px)",
              boxShadow: "0 30px 90px rgba(0,0,0,0.82)",
              transform: `scale(${interpolate(cardSp(f500 - 10), [0, 1], [0.92, 1], CLAMP)})`,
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

      {/* Exits cleanly the exact millisecond narrator says "Now, I want to hear from you." */}
      {isRewatch && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 120 }}>
          <div
            style={{
              width: 1060,
              background: "rgba(14,11,8,0.90)",
              border: `2.5px solid ${T.colors.teal}`,
              borderRadius: 18,
              padding: "42px 54px",
              textAlign: "center",
              backdropFilter: "blur(10px)",
              boxShadow: "0 28px 80px rgba(0,0,0,0.82)",
              transform: `translateY(${interpolate(cardSp(fRewatch), [0, 1], [28, 0], CLAMP)}px)`,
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

      {/* Fix #13: Instant Comment Prompt Card + Subscribe Bell Pulse + Ep 2 Mini Preview */}
      {isCta && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 24, paddingBottom: 120 }}>
          <div style={{ display: "flex", gap: 28, alignItems: "stretch", width: 1440 }}>
            {/* Comment Prompt Card */}
            <div
              style={{
                flex: 1.35,
                background: "rgba(14,11,8,0.92)",
                border: `2px solid ${T.colors.amber}`,
                borderRadius: 18,
                padding: "38px 44px",
                backdropFilter: "blur(10px)",
                boxShadow: "0 26px 80px rgba(0,0,0,0.82)",
                transform: `scale(${interpolate(cardSp(fHear), [0, 1], [0.94, 1], CLAMP)})`,
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 16, letterSpacing: "0.22em", color: T.colors.amber }}>
                {frame >= fComment ? "DROP A COMMENT BELOW ↓" : "NOW, I WANT TO HEAR FROM YOU"}
              </div>
              <div style={{ fontFamily: T.fonts.serif, fontSize: 42, fontWeight: 700, color: T.colors.text, marginTop: 12, lineHeight: 1.2 }}>
                Drop your next documentary topic below.
              </div>
              <div style={{ fontFamily: T.fonts.body, fontSize: 22, color: T.colors.textMuted, marginTop: 12 }}>
                Hidden money traps, companies, or economic systems — we read every comment.
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 26 }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 12,
                    background: frame >= fSub ? T.colors.crimson : "rgba(230,57,70,0.22)",
                    border: `2px solid ${T.colors.crimson}`,
                    color: T.colors.text,
                    fontFamily: T.fonts.display,
                    fontSize: 24,
                    letterSpacing: "0.08em",
                    padding: "14px 30px",
                    borderRadius: 99,
                    boxShadow: frame >= fSub ? "0 14px 36px rgba(230,57,70,0.52)" : "none",
                    transform: `scale(${frame >= fSub ? interpolate(cardSp(fSub), [0, 1], [0.9, 1.04], CLAMP) : 1})`,
                  }}
                >
                  <span style={{ display: "inline-block", transform: `rotate(${bellRing}deg)`, fontSize: 26 }}>
                    🔔
                  </span>
                  {frame >= fSub ? "SUBSCRIBED + BELL ON" : "SUBSCRIBE"}
                </div>
              </div>
            </div>

            {/* Next Episode Mini Card */}
            <div
              style={{
                flex: 0.9,
                background: "rgba(18,14,10,0.92)",
                border: `2px solid ${T.colors.border}`,
                borderRadius: 18,
                padding: "32px 34px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                backdropFilter: "blur(10px)",
                boxShadow: "0 26px 80px rgba(0,0,0,0.78)",
                opacity: frame >= fComment ? 1 : 0.65,
                transform: `translateY(${interpolate(cardSp(fHear + 10), [0, 1], [24, 0], CLAMP)}px)`,
              }}
            >
              <div style={{ fontFamily: T.fonts.mono, fontSize: 15, letterSpacing: "0.2em", color: T.colors.teal }}>
                NEXT EPISODE • EP 02
              </div>
              <div style={{ fontFamily: T.fonts.display, fontSize: 44, color: T.colors.amber, marginTop: 12, lineHeight: 1.08 }}>
                $500K / YR
              </div>
              <div style={{ fontFamily: T.fonts.serif, fontSize: 30, fontWeight: 700, color: T.colors.text, marginTop: 8, lineHeight: 1.2 }}>
                Paycheck-to-Paycheck
              </div>
              <div style={{ fontFamily: T.fonts.body, fontSize: 19, color: T.colors.textMuted, marginTop: 12 }}>
                Why high earners in NYC, SF &amp; London still run out of cash every month.
              </div>
            </div>
          </div>
          <div style={{ fontFamily: T.fonts.body, fontSize: 17, color: "rgba(248,245,239,0.88)", letterSpacing: "0.04em", marginTop: 8, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
            Educational analysis only • Not personal financial or tax advice
          </div>
        </AbsoluteFill>
      )}
    </SceneShell>
  );
};
