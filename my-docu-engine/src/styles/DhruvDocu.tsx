import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import manifest from "../data/docu_manifest.json";

type SceneItem = {
  index: number;
  startFrame: number;
  endFrame: number;
  kind: string;
  chapter: string;
  headline: string;
  highlight: string;
  caption: string;
  statValue: string;
  statLabel: string;
  location: string;
  media?: string;
};

const SceneView: React.FC<{ scene: SceneItem; isPortrait: boolean }> = ({
  scene,
  isPortrait,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(15, scene.endFrame - scene.startFrame);
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const pushIn = interpolate(frame, [0, dur], [1.0, 1.05]);
  const sweep = interpolate(frame, [6, Math.min(42, dur)], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [dur - 4, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bars = [38, 62, 49, 88, 71];

  return (
    <AbsoluteFill
      style={{
        opacity: fadeOut,
        padding: isPortrait ? "230px 145px 440px 65px" : "80px 90px 190px 90px",
        display: "flex",
        flexDirection: isPortrait ? "column" : "row",
        gap: isPortrait ? 28 : 44,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          flex: isPortrait ? "0 0 auto" : "1.15",
          width: isPortrait ? "100%" : "auto",
          height: isPortrait ? 560 : 620,
          transform: `scale(${pushIn})`,
          background: "linear-gradient(145deg, #161B26 0%, #0D1117 100%)",
          border: "2px solid rgba(250,204,21,0.35)",
          borderRadius: 20,
          boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
          padding: 32,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              background: "#DC2626",
              color: "#FFFFFF",
              fontWeight: 900,
              fontSize: 20,
              padding: "6px 14px",
              borderRadius: 6,
              letterSpacing: 1.5,
            }}
          >
            {scene.chapter} • CASE FILE
          </span>
          <span style={{ color: "#94A3B8", fontSize: 18, fontWeight: 700 }}>
            ARCHIVE // 2026
          </span>
        </div>

        {scene.kind === "media_frame" && scene.media ? (
          <div
            style={{
              flex: 1,
              marginTop: 18,
              borderRadius: 14,
              overflow: "hidden",
              border: "2px solid rgba(255,255,255,0.18)",
            }}
          >
            <Img
              src={staticFile(scene.media)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        ) : scene.kind === "map_pin" ? (
          <div
            style={{
              flex: 1,
              marginTop: 18,
              borderRadius: 14,
              background:
                "radial-gradient(circle at 55% 48%, rgba(56,189,248,0.22), #090D16 72%)",
              border: "1px solid rgba(56,189,248,0.35)",
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {[150, 260, 370].map((sz, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  width: sz,
                  height: sz,
                  borderRadius: "50%",
                  border: "1.5px dashed rgba(56,189,248,0.35)",
                }}
              />
            ))}
            <div style={{ textAlign: "center", transform: `scale(${pop})` }}>
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: "#EF4444",
                  border: "4px solid #FEF08A",
                  margin: "0 auto 12px",
                  boxShadow: "0 0 28px #EF4444",
                }}
              />
              <div
                style={{
                  background: "#0F172A",
                  border: "2px solid #38BDF8",
                  color: "#F8FAFC",
                  padding: "10px 20px",
                  borderRadius: 10,
                  fontSize: 26,
                  fontWeight: 900,
                }}
              >
                {scene.location}
              </div>
            </div>
          </div>
        ) : scene.kind === "stat_chart" ? (
          <div
            style={{
              flex: 1,
              marginTop: 18,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ color: "#94A3B8", fontSize: 20, fontWeight: 700 }}>
                {scene.statLabel}
              </div>
              <div
                style={{
                  color: "#FACC15",
                  fontSize: isPortrait ? 78 : 88,
                  fontWeight: 900,
                  lineHeight: 1.05,
                }}
              >
                {scene.statValue}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 18,
                height: 220,
                paddingTop: 16,
              }}
            >
              {bars.map((b, i) => {
                const h = interpolate(
                  frame,
                  [i * 3, i * 3 + 22],
                  [12, b * 2.1],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                );
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: h,
                      borderRadius: "10px 10px 4px 4px",
                      background:
                        i === 3
                          ? "linear-gradient(180deg, #FACC15, #EA580C)"
                          : "rgba(148,163,184,0.32)",
                    }}
                  />
                );
              })}
            </div>
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              marginTop: 22,
              background: "#F5F0E6",
              color: "#111827",
              borderRadius: 10,
              padding: 28,
              transform: "rotate(-1.2deg)",
              boxShadow: "0 14px 30px rgba(0,0,0,0.45)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -14,
                left: "40%",
                width: 110,
                height: 26,
                background: "rgba(250,204,21,0.75)",
                transform: "rotate(2deg)",
              }}
            />
            <div
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: "#6B7280",
                letterSpacing: 1.5,
                marginBottom: 10,
              }}
            >
              DOCUMENTARY BRIEF • VERIFIED RECORD
            </div>
            <div
              style={{
                fontSize: isPortrait ? 34 : 38,
                fontWeight: 900,
                lineHeight: 1.25,
                fontFamily: "Georgia, serif",
              }}
            >
              {scene.headline}
            </div>
            <div
              style={{
                marginTop: 18,
                position: "relative",
                display: "inline-block",
                padding: "6px 10px",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${sweep}%`,
                  background: "#FACC15",
                  zIndex: 0,
                }}
              />
              <span
                style={{
                  position: "relative",
                  zIndex: 1,
                  fontSize: 24,
                  fontWeight: 900,
                }}
              >
                {scene.highlight}
              </span>
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          flex: isPortrait ? "0 0 auto" : "0.85",
          width: isPortrait ? "100%" : "auto",
          background: "rgba(15, 23, 42, 0.92)",
          borderLeft: "6px solid #FACC15",
          borderRadius: 14,
          padding: isPortrait ? "22px 24px" : "30px 32px",
          transform: `translateY(${(1 - pop) * 18}px)`,
        }}
      >
        <div
          style={{
            color: "#FACC15",
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 1.2,
            marginBottom: 8,
          }}
        >
          KEY TAKEAWAY
        </div>
        <div
          style={{
            color: "#F8FAFC",
            fontSize: isPortrait ? 34 : 38,
            fontWeight: 800,
            lineHeight: 1.32,
          }}
        >
          {scene.caption}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const DhruvDocu: React.FC<{ mode?: string }> = ({ mode }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const isPortrait = (mode || manifest.mode) === "9:16" || height > width;
  const progress = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);
  const scenes = (manifest.scenes || []) as SceneItem[];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090C12",
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        fontFamily: "Inter, Arial, sans-serif",
        overflow: "hidden",
      }}
    >
      {manifest.hasVoiceover && (
        <Audio src={staticFile("audio/voiceover.mp3")} />
      )}
      {manifest.hasBgm && (
        <Audio src={staticFile("audio/bgm.mp3")} volume={0.14} loop />
      )}

      {scenes.map((sc) => (
        <Sequence
          key={sc.index}
          from={sc.startFrame}
          durationInFrames={Math.max(15, sc.endFrame - sc.startFrame)}
        >
          <SceneView scene={sc} isPortrait={isPortrait} />
        </Sequence>
      ))}

      <div
        style={{
          position: "absolute",
          top: isPortrait ? 195 : 28,
          left: isPortrait ? 65 : 90,
          right: isPortrait ? 145 : 90,
          height: 6,
          background: "rgba(255,255,255,0.12)",
          borderRadius: 4,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: "#FACC15",
            borderRadius: 4,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
