import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import worldData from "../data/world_land_paths.json";
import { CLAMP, EP02 } from "../theme";
import { stepFrame12, wobbleDeg } from "./HandDrawnAnnotations";

const { hubs, paths } = worldData;

function buildArcPath(x1: number, y1: number, x2: number, y2: number, lift = 95): string {
  const mx = (x1 + x2) / 2;
  const my = Math.min(y1, y2) - lift;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}

function quadPoint(x1: number, y1: number, x2: number, y2: number, lift: number, t: number) {
  const mx = (x1 + x2) / 2;
  const my = Math.min(y1, y2) - lift;
  const mt = 1 - t;
  return {
    x: mt * mt * x1 + 2 * mt * t * mx + t * t * x2,
    y: mt * mt * y1 + 2 * mt * t * my + t * t * y2,
  };
}

/**
 * Level 4 Cinema Dark-Editorial World Map + Geodesic Flight Arcs (Part 4).
 * - Built on real Natural Earth CC0 110m vector land rings (zero runtime TopoJSON overhead,
 *   100% deterministic CPU-safe React/SVG — zero WebGL hangs).
 * - Smooth 30fps camera pan/zoom: New York -> across Atlantic to London (62% Tax Trap pin drop)
 *   -> glowing curved Champagne Gold arcs flying to Dubai (#1 Wealth Hub) and Singapore (#2).
 * - Stepped 10-12fps tactile callout stickers with ±0.6deg hand-placed wobble.
 */
export const GlobalMigrationMap: React.FC<{
  triggerFrameOffset?: number;
  durationInFrames?: number;
}> = ({ triggerFrameOffset = 0, durationInFrames = 180 }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - triggerFrameOffset);
  const sf = stepFrame12(t);
  const dur = Math.max(90, durationInFrames);

  // Smooth camera pan/zoom across viewBox 1600x800 (NYC -> London -> Dubai -> Singapore)
  const p1 = dur * 0.28;
  const p2 = dur * 0.62;
  const camX = interpolate(t, [0, p1, p2, dur], [590, 760, 990, 940], { ...CLAMP, easing: EP02.ease.inOut });
  const camY = interpolate(t, [0, p1, p2, dur], [240, 215, 290, 285], { ...CLAMP, easing: EP02.ease.inOut });
  const zoom = interpolate(t, [0, p1, p2, dur], [1.65, 1.52, 1.42, 1.24], { ...CLAMP, easing: EP02.ease.inOut });

  const vbW = 1600 / zoom;
  const vbH = 800 / zoom;
  const vbX = Math.max(0, Math.min(1600 - vbW, camX - vbW / 2));
  const vbY = Math.max(0, Math.min(800 - vbH, camY - vbH / 2));

  // Arc timings
  const arcNycLon = interpolate(t, [8, p1], [0, 1], { ...CLAMP, easing: EP02.ease.out });
  const arcLonDxb = interpolate(t, [p1 - 4, p2], [0, 1], { ...CLAMP, easing: EP02.ease.out });
  const arcDxbSgp = interpolate(t, [p2 - 8, dur * 0.88], [0, 1], { ...CLAMP, easing: EP02.ease.out });

  const dNycLon = buildArcPath(hubs.nyc.x, hubs.nyc.y, hubs.london.x, hubs.london.y, 76);
  const dLonDxb = buildArcPath(hubs.london.x, hubs.london.y, hubs.dubai.x, hubs.dubai.y, 78);
  const dDxbSgp = buildArcPath(hubs.dubai.x, hubs.dubai.y, hubs.singapore.x, hubs.singapore.y, 58);

  const headLon = quadPoint(hubs.nyc.x, hubs.nyc.y, hubs.london.x, hubs.london.y, 76, arcNycLon);
  const headDxb = quadPoint(hubs.london.x, hubs.london.y, hubs.dubai.x, hubs.dubai.y, 78, arcLonDxb);
  const headSgp = quadPoint(hubs.dubai.x, hubs.dubai.y, hubs.singapore.x, hubs.singapore.y, 58, arcDxbSgp);

  const showLonPin = sf >= Math.floor(p1 * 0.55);
  const showDxbPin = sf >= Math.floor(p2 * 0.72);
  const showSgpPin = sf >= Math.floor(dur * 0.78);

  const enterOp = interpolate(t, [0, 10], [0, 1], CLAMP);

  const pins = [
    {
      key: "nyc",
      x: hubs.nyc.x,
      y: hubs.nyc.y,
      show: true,
      title: "NEW YORK",
      sub: "36.6% • $500K+",
      color: EP02.colors.goldBright,
      dx: -18,
      dy: -42,
      seed: 1,
    },
    {
      key: "london",
      x: hubs.london.x,
      y: hubs.london.y,
      show: showLonPin,
      title: "LONDON",
      sub: "62% TAX TRAP",
      color: EP02.colors.crimson,
      dx: 14,
      dy: -48,
      seed: 2,
    },
    {
      key: "dubai",
      x: hubs.dubai.x,
      y: hubs.dubai.y,
      show: showDxbPin,
      title: "DUBAI • #1",
      sub: "0% INCOME TAX",
      color: EP02.colors.goldBright,
      dx: -10,
      dy: -46,
      seed: 3,
    },
    {
      key: "singapore",
      x: hubs.singapore.x,
      y: hubs.singapore.y,
      show: showSgpPin,
      title: "SINGAPORE • #2",
      sub: "HENLEY 2026",
      color: EP02.colors.teal,
      dx: -42,
      dy: -44,
      seed: 4,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: EP02.colors.slateDeep,
        opacity: enterOp,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 60,
      }}
    >
      {/* Low ambient hum under flight arcs (-20 dB subtle documentary underscore) */}
      <Sequence from={Math.max(0, triggerFrameOffset)} durationInFrames={Math.min(126, dur)} layout="none">
        <Audio src={staticFile("episodes/ep02_500k_paycheck/sfx/ep02_map_hum.wav")} volume={0.18} />
      </Sequence>

      <div
        style={{
          position: "relative",
          width: 1620,
          height: 760,
          borderRadius: 22,
          overflow: "hidden",
          border: `1.5px solid ${EP02.colors.slateBorder}`,
          background:
            "radial-gradient(ellipse at 50% 45%, #162235 0%, #0D131C 68%, #070B12 100%)",
          boxShadow: "0 34px 95px rgba(0,0,0,0.82)",
        }}
      >
        {/* Top map header overlay */}
        <div
          style={{
            position: "absolute",
            top: 24,
            left: 34,
            right: 34,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            zIndex: 10,
            pointerEvents: "none",
          }}
        >
          <div>
            <div style={{ fontFamily: EP02.fonts.mono, fontSize: 16, letterSpacing: "0.26em", color: EP02.colors.gold }}>
              GLOBAL WEALTH MIGRATION • HENLEY 2026
            </div>
            <div style={{ fontFamily: EP02.fonts.serif, fontSize: 36, color: EP02.colors.white, marginTop: 2 }}>
              Where High Earners Are Fleeing
            </div>
          </div>
          <div
            style={{
              fontFamily: EP02.fonts.mono,
              fontSize: 14,
              color: EP02.colors.steel,
              padding: "6px 14px",
              borderRadius: 99,
              border: `1px solid ${EP02.colors.slateBorderSoft}`,
              backgroundColor: "rgba(7,11,18,0.68)",
            }}
          >
            Source: HMRC 2026/27 • Henley &amp; Partners
          </div>
        </div>

        <svg
          viewBox={`${vbX.toFixed(1)} ${vbY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <filter id="ep02MapGlow">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle cartographic graticule lines */}
          {[160, 320, 480, 640].map((gy) => (
            <line
              key={`lat-${gy}`}
              x1={0}
              x2={1600}
              y1={gy}
              y2={gy}
              stroke="rgba(216,178,110,0.08)"
              strokeWidth={1}
              strokeDasharray="6 10"
            />
          ))}
          {[200, 400, 600, 800, 1000, 1200, 1400].map((gx) => (
            <line
              key={`lon-${gx}`}
              x1={gx}
              x2={gx}
              y1={0}
              y2={800}
              stroke="rgba(216,178,110,0.08)"
              strokeWidth={1}
              strokeDasharray="6 10"
            />
          ))}

          {/* Real Natural Earth 110m landmasses */}
          <g>
            {paths.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="#172233"
                stroke="rgba(216,178,110,0.34)"
                strokeWidth={0.9}
              />
            ))}
          </g>

          {/* Glowing Geodesic Flight Arcs */}
          <path
            d={dNycLon}
            fill="none"
            stroke={EP02.colors.crimson}
            strokeWidth={3.5}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - arcNycLon}
            filter="url(#ep02MapGlow)"
          />
          <path
            d={dLonDxb}
            fill="none"
            stroke={EP02.colors.goldBright}
            strokeWidth={4}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - arcLonDxb}
            filter="url(#ep02MapGlow)"
          />
          <path
            d={dDxbSgp}
            fill="none"
            stroke={EP02.colors.teal}
            strokeWidth={3.5}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - arcDxbSgp}
            filter="url(#ep02MapGlow)"
          />

          {/* Glowing leading arc heads */}
          {arcNycLon > 0.02 && arcNycLon < 0.99 && (
            <circle cx={headLon.x} cy={headLon.y} r={5.5} fill="#FFF" stroke={EP02.colors.crimson} strokeWidth={2.5} />
          )}
          {arcLonDxb > 0.02 && arcLonDxb < 0.99 && (
            <circle cx={headDxb.x} cy={headDxb.y} r={6} fill="#FFF" stroke={EP02.colors.goldBright} strokeWidth={2.5} />
          )}
          {arcDxbSgp > 0.02 && arcDxbSgp < 0.99 && (
            <circle cx={headSgp.x} cy={headSgp.y} r={5.5} fill="#FFF" stroke={EP02.colors.teal} strokeWidth={2.5} />
          )}

          {/* Stepped 10fps City Pins & Tactile Labels */}
          {pins.map((p) => {
            if (!p.show) return null;
            const wob = wobbleDeg(sf, p.seed, 0.55);
            const pulseR = 12 + (sf % 12) * 0.8;
            return (
              <g key={p.key}>
                <circle cx={p.x} cy={p.y} r={pulseR} fill={p.color} opacity={0.22} />
                <circle cx={p.x} cy={p.y} r={6} fill={p.color} stroke={EP02.colors.white} strokeWidth={2} />
                <g transform={`translate(${p.x + p.dx}, ${p.y + p.dy}) rotate(${wob})`}>
                  <rect
                    x={-68}
                    y={-22}
                    width={136}
                    height={36}
                    rx={6}
                    fill="#0D131C"
                    stroke={p.color}
                    strokeWidth={1.8}
                    opacity={0.95}
                  />
                  <text
                    x={0}
                    y={-7}
                    textAnchor="middle"
                    fill={EP02.colors.white}
                    fontSize={10}
                    fontFamily={EP02.fonts.impact}
                    fontWeight={900}
                    letterSpacing="0.06em"
                  >
                    {p.title}
                  </text>
                  <text
                    x={0}
                    y={7}
                    textAnchor="middle"
                    fill={p.color}
                    fontSize={9}
                    fontFamily={EP02.fonts.mono}
                    fontWeight={700}
                  >
                    {p.sub}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Bottom tactile editorial caption */}
        <div
          style={{
            position: "absolute",
            bottom: 18,
            left: 34,
            fontFamily: EP02.fonts.mono,
            fontSize: 13,
            color: EP02.colors.goldBright,
            opacity: 0.86,
          }}
        >
          Changing your passport does not fix a broken spending engine.
        </div>
      </div>
    </AbsoluteFill>
  );
};
