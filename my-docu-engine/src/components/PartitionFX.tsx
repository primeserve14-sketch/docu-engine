import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { CLAMP, P47_THEME } from "../styles/partition1947Theme";

const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.42'/%3E%3C/svg%3E")`;

/** Layer 5: Subtle shifting film grain + cinematic vignette */
export const ArchivalGrain: React.FC<{ strength?: number }> = ({ strength = 0.06 }) => {
  const frame = useCurrentFrame();
  const ox = (frame * 17) % 180;
  const oy = (frame * 11) % 180;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN_SVG,
          backgroundPosition: `${ox}px ${oy}px`,
          opacity: strength,
          mixBlendMode: "overlay",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 42%, rgba(5,3,2,0.72) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Layer 4: Warm archival color grade + subtle top/bottom cinematic readability scrims */
export const ArchivalGrade: React.FC<{ bottomScrim?: number; topScrim?: number }> = ({
  bottomScrim = 0.72,
  topScrim = 0.42,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(135deg, rgba(232,168,56,0.08) 0%, rgba(0,0,0,0) 45%, rgba(16,10,6,0.22) 100%)",
        mixBlendMode: "soft-light",
      }}
    />
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, rgba(6,4,3,${topScrim}) 0%, rgba(6,4,3,0) 20%, rgba(6,4,3,0) 64%, rgba(6,4,3,${bottomScrim}) 100%)`,
      }}
    />
  </AbsoluteFill>
);

/** Ken Burns full-bleed archival image with smooth eased push-in and subtle camera drift */
export const KenBurnsBg: React.FC<{
  src: string;
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  panY?: number;
  opacity?: number;
  blurPx?: number;
  brightness?: number;
}> = ({
  src,
  durationInFrames,
  zoomFrom = 1.0,
  zoomTo = 1.09,
  panX = 0,
  panY = 0,
  opacity = 1,
  blurPx = 0,
  brightness = 0.86,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    ...CLAMP,
    easing: P47_THEME.ease.cam,
  });
  const scale = interpolate(p, [0, 1], [zoomFrom, zoomTo]);
  const tx = interpolate(p, [0, 1], [0, panX]);
  const ty = interpolate(p, [0, 1], [0, panY]);
  const driftX = noise2D("kbx", frame * 0.008, 0.2) * 3;
  const driftY = noise2D("kby", 0.4, frame * 0.008) * 2;
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity, background: P47_THEME.colors.bgDeep }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${tx + driftX}px, ${ty + driftY}px) scale(${scale})`,
          filter: `brightness(${brightness}) contrast(1.08) saturate(0.92)${blurPx > 0 ? ` blur(${blurPx}px)` : ""}`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Multi-property eased entrance (opacity + rise + scale) */
export const DocuEntrance: React.FC<{
  delay?: number;
  y?: number;
  scaleFrom?: number;
  useSpring?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, y = 26, scaleFrom = 0.96, useSpring = false, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delay);
  const p = useSpring
    ? spring({ frame: local, fps, config: P47_THEME.spring.snappy })
    : interpolate(local, [0, 18], [0, 1], { ...CLAMP, easing: P47_THEME.ease.out });
  return (
    <div
      style={{
        opacity: interpolate(p, [0, 0.65, 1], [0, 0.95, 1], CLAMP),
        transform: `translateY(${interpolate(p, [0, 1], [y, 0])}px) scale(${interpolate(p, [0, 1], [scaleFrom, 1])})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Crisp top editorial chrome: chapter tag, year badge, and thin golden progress bar */
export const DocuHeaderChrome: React.FC<{
  globalFrame: number;
  totalFrames: number;
  chapterLabel: string;
  chapterTitle: string;
}> = ({ globalFrame, totalFrames, chapterLabel, chapterTitle }) => {
  const pct = Math.min(100, Math.max(0, (globalFrame / Math.max(1, totalFrames - 1)) * 100));
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background: "rgba(247,241,229,0.12)",
          zIndex: 40,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${P47_THEME.colors.crimson}, ${P47_THEME.colors.gold})`,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 34,
          left: P47_THEME.safe.x,
          right: P47_THEME.safe.x,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 35,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            background: "rgba(10,7,5,0.72)",
            border: `1px solid ${P47_THEME.colors.border}`,
            padding: "8px 18px",
            borderRadius: 6,
            backdropFilter: "blur(6px)",
          }}
        >
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: P47_THEME.colors.crimson,
            }}
          />
          <span
            style={{
              fontFamily: P47_THEME.fonts.mono,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: P47_THEME.colors.gold,
            }}
          >
            {chapterLabel}
          </span>
          <span style={{ color: "rgba(247,241,229,0.35)", fontSize: 16 }}>|</span>
          <span
            style={{
              fontFamily: P47_THEME.fonts.hindi,
              fontSize: 18,
              fontWeight: 700,
              color: P47_THEME.colors.text,
            }}
          >
            {chapterTitle}
          </span>
        </div>

        <div
          style={{
            fontFamily: P47_THEME.fonts.mono,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.18em",
            color: P47_THEME.colors.textMuted,
            background: "rgba(10,7,5,0.68)",
            border: `1px solid ${P47_THEME.colors.borderSoft}`,
            padding: "8px 16px",
            borderRadius: 6,
          }}
        >
          ARCHIVE // 1947
        </div>
      </div>
    </>
  );
};

/** Subtle archival dust particles moving slowly (restrained count for taste) */
export const SubtleDust: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: 10 }, (_, i) => {
        const x = 120 + ((noise2D("px" + i, frame * 0.0025, i * 0.7) + 1) * 0.5) * 1680;
        const y = 80 + ((noise2D("py" + i, i * 0.6, frame * 0.002) + 1) * 0.5) * 920;
        const sz = 2 + (i % 3);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: sz,
              height: sz,
              borderRadius: "50%",
              background: i % 3 === 0 ? P47_THEME.colors.gold : P47_THEME.colors.paper,
              opacity: 0.14 + (i % 4) * 0.03,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
