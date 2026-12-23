import {
  Composition,
  CalculateMetadataFunction,
  AbsoluteFill,
  Img,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";
import { theme } from "./theme";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {};
};

const fps = 30;
const durationInFrames = 1270;
const width = 1080;
const height = 1920;

const imagePaths = [
  "images/Bangladesh_Liberatio.jpg",
  "images/Indira_Gandhi.png",
  "images/Sam_Manekshaw.jpg",
  "images/Pakistani_Instrument.jpg",
];

const imageDuration = durationInFrames / imagePaths.length;
const overlapFrames = 30;

interface Word {
  word: string;
  start: number;
  end: number;
}

const captionsData: { duration: number; words: Word[] } = {
  duration: 42.2,
  words: [
    { word: "In", start: 0.0, end: 0.46 },
    { word: "1971,", start: 0.46, end: 1.4 },
    { word: "a", start: 1.94, end: 2.12 },
    { word: "single", start: 2.12, end: 2.42 },
    { word: "secret", start: 2.42, end: 2.82 },
    { word: "telegram", start: 2.82, end: 3.34 },
    { word: "changed", start: 3.34, end: 3.82 },
    { word: "the", start: 3.82, end: 4.04 },
    { word: "map", start: 4.04, end: 4.22 },
    { word: "of", start: 4.22, end: 4.46 },
    { word: "South", start: 4.46, end: 4.8 },
    { word: "Asia", start: 4.8, end: 5.16 },
    { word: "forever.", start: 5.16, end: 5.88 },
    { word: "Most", start: 6.76, end: 7.04 },
    { word: "people", start: 7.04, end: 7.36 },
    { word: "think", start: 7.36, end: 7.66 },
    { word: "wars", start: 7.66, end: 7.96 },
    { word: "are", start: 7.96, end: 8.2 },
    { word: "one", start: 8.2, end: 8.48 },
    { word: "only", start: 8.48, end: 8.72 },
    { word: "by", start: 8.72, end: 9.02 },
    { word: "tanks", start: 9.02, end: 9.3 },
    { word: "and", start: 9.3, end: 9.68 },
    { word: "fighter", start: 9.68, end: 9.88 },
    { word: "jets.", start: 9.88, end: 10.38 },
    { word: "But", start: 11.32, end: 11.54 },
    { word: "behind", start: 11.54, end: 11.98 },
    { word: "closed", start: 11.98, end: 12.38 },
    { word: "doors", start: 12.38, end: 12.68 },
    { word: "in", start: 12.68, end: 12.9 },
    { word: "New", start: 12.9, end: 13.1 },
    { word: "Delhi,", start: 13.1, end: 13.4 },
    { word: "a", start: 13.8, end: 13.92 },
    { word: "silent", start: 13.92, end: 14.24 },
    { word: "game", start: 14.24, end: 14.54 },
    { word: "of", start: 14.54, end: 14.78 },
    { word: "intelligence", start: 14.78, end: 15.22 },
    { word: "was", start: 15.22, end: 15.7 },
    { word: "unfolding.", start: 15.7, end: 16.1 },
    { word: "While", start: 17.26, end: 17.6 },
    { word: "foreign", start: 17.6, end: 17.9 },
    { word: "warships", start: 17.9, end: 18.3 },
    { word: "moved", start: 18.3, end: 18.8 },
    { word: "toward", start: 18.8, end: 19.08 },
    { word: "the", start: 19.08, end: 19.28 },
    { word: "Bay", start: 19.28, end: 19.44 },
    { word: "of", start: 19.44, end: 19.62 },
    { word: "Bengal,", start: 19.62, end: 20.18 },
    { word: "Indian", start: 20.48, end: 20.78 },
    { word: "strategists", start: 20.78, end: 21.44 },
    { word: "made", start: 21.44, end: 21.68 },
    { word: "a", start: 21.68, end: 21.9 },
    { word: "bold", start: 21.9, end: 22.14 },
    { word: "move", start: 22.14, end: 22.38 },
    { word: "that", start: 22.38, end: 22.64 },
    { word: "nobody", start: 22.64, end: 22.96 },
    { word: "saw", start: 22.96, end: 23.3 },
    { word: "coming.", start: 23.3, end: 23.72 },
    { word: "Within", start: 24.52, end: 24.94 },
    { word: "13", start: 24.94, end: 25.62 },
    { word: "days,", start: 25.62, end: 26.14 },
    { word: "93", start: 26.58, end: 26.94 },
    { word: ",000", start: 26.94, end: 27.54 },
    { word: "soldiers", start: 27.54, end: 27.94 },
    { word: "surrendered,", start: 27.94, end: 28.4 },
    { word: "the", start: 28.84, end: 29.08 },
    { word: "largest", start: 29.08, end: 29.46 },
    { word: "military", start: 29.46, end: 30.02 },
    { word: "surrender", start: 30.02, end: 30.48 },
    { word: "since", start: 30.48, end: 30.9 },
    { word: "World", start: 30.9, end: 31.18 },
    { word: "War", start: 31.18, end: 31.44 },
    { word: "II.", start: 31.44, end: 32.04 },
    { word: "One", start: 32.76, end: 33.08 },
    { word: "secret", start: 33.08, end: 33.4 },
    { word: "decision,", start: 33.4, end: 33.86 },
    { word: "13", start: 34.26, end: 34.74 },
    { word: "days,", start: 34.74, end: 35.22 },
    { word: "and", start: 35.52, end: 35.72 },
    { word: "a", start: 35.72, end: 35.86 },
    { word: "brand", start: 35.86, end: 36.16 },
    { word: "new", start: 36.16, end: 36.36 },
    { word: "nation", start: 36.36, end: 36.7 },
    { word: "was", start: 36.7, end: 37.0 },
    { word: "born.", start: 37.0, end: 37.52 },
    { word: "The", start: 38.32, end: 38.54 },
    { word: "real", start: 38.54, end: 38.78 },
    { word: "question", start: 38.78, end: 39.18 },
    { word: "is,", start: 39.18, end: 39.72 },
    { word: "what", start: 39.86, end: 40.12 },
    { word: "was", start: 40.12, end: 40.36 },
    { word: "written", start: 40.36, end: 40.62 },
    { word: "inside", start: 40.62, end: 41.08 },
    { word: "that", start: 41.08, end: 41.54 },
    { word: "final", start: 41.54, end: 41.72 },
    { word: "telegram?", start: 41.72, end: 42.2 },
  ],
};

const BgMesh = () => {
  const frame = useCurrentFrame();
  const d1 = Math.sin(frame / 55) * 50;
  const d2 = Math.cos(frame / 70) * 40;
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          borderRadius: "50%",
          top: -450,
          left: -300 + d1,
          filter: "blur(120px)",
          background: `radial-gradient(circle, ${theme.colors.primary}33, transparent 62%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          bottom: -400,
          right: -250 - d2,
          filter: "blur(150px)",
          background: `radial-gradient(circle, ${theme.colors.accent}22, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Grain = () => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: noise,
        backgroundSize: "220px",
        backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
        opacity: 0.06,
        mixBlendMode: "overlay",
      }}
    />
  );
};

const Vignette = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.35) 100%)",
    }}
  />
);

const Grade = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.primary,
        mixBlendMode: "soft-light",
        opacity: 0.15,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0.12), transparent 28%, transparent 72%, rgba(0,0,0,0.25))",
      }}
    />
  </AbsoluteFill>
);

const KenBurnsImage = ({ src, startFrame, endFrame, zoomTo = 1.12 }: { src: string; startFrame: number; endFrame: number; zoomTo?: number }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  const progress = localFrame / (endFrame - startFrame);
  const clampedProgress = Math.max(0, Math.min(1, progress));
  
  const scale = interpolate(
    clampedProgress,
    [0, 1],
    [1, zoomTo],
    { easing: theme.ease.inOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const panX = interpolate(
    clampedProgress,
    [0, 1],
    [0, -40],
    { easing: theme.ease.inOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const panY = interpolate(
    clampedProgress,
    [0, 1],
    [0, 30],
    { easing: theme.ease.inOut, extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 20, endFrame - 20, endFrame],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        opacity,
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translateX(${panX}px) translateY(${panY}px)`,
          transformOrigin: "center center",
        }}
      />
    </AbsoluteFill>
  );
};

const WordCaptions = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;
  
  const activeWord = captionsData.words.find(
    (w) => currentTime >= w.start && currentTime < w.end
  );
  
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 60px",
        pointerEvents: "none",
        zIndex: 10,
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 12px", textAlign: "center" }}>
        {captionsData.words.map((wordData, i) => {
          const isActive = activeWord && activeWord.word === wordData.word && activeWord.start === wordData.start;
          const isPast = wordData.end <= currentTime;
          
          const wordFrame = wordData.start * fps;
          
          const springProgress = spring({
            frame: frame - wordFrame,
            fps,
            config: theme.spring.snappy,
          });
          
          const opacity = isPast && !isActive ? 0.5 : interpolate(springProgress, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const translateY = interpolate(springProgress, [0, 1], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const scale = interpolate(springProgress, [0, 1], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          
          const isDataCallout = wordData.word === "1971," || wordData.word === "93" || wordData.word === ",000";
          
          return (
            <span
              key={`${wordData.word}-${wordData.start}`}
              style={{
                display: "inline-block",
                opacity,
                transform: `translateY(${translateY}px) scale(${scale})`,
                fontFamily: theme.fonts.display,
                fontWeight: isDataCallout ? 800 : 600,
                fontSize: isDataCallout ? "72px" : "48px",
                lineHeight: 1.1,
                color: isActive ? theme.colors.primary : isPast ? theme.colors.textDim : theme.colors.text,
                textShadow: isActive
                  ? `0 0 40px ${theme.colors.glow}, 0 0 80px ${theme.colors.glow}`
                  : isDataCallout
                  ? `0 0 30px ${theme.colors.glow}`
                  : "none",
                letterSpacing: "-0.02em",
                transition: "color 0.1s ease",
              }}
            >
              {wordData.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const DataCallout = ({ value, label, startFrame, duration = 120 }: { value: string; label: string; startFrame: number; duration?: number }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  
  const springProgress = spring({
    frame: localFrame,
    fps: 30,
    config: theme.spring.dataCallout,
  });
  
  const opacity = interpolate(localFrame, [0, 15, duration - 15, duration], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(springProgress, [0, 1], [0.7, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const translateY = interpolate(springProgress, [0, 1], [50, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  
  if (localFrame < 0 || localFrame > duration) return null;
  
  return (
    <AbsoluteFill
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 15,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontWeight: 800,
          fontSize: "140px",
          lineHeight: 1,
          color: theme.colors.primary,
          textShadow: `0 0 60px ${theme.colors.glow}, 0 0 120px ${theme.colors.glow}`,
          letterSpacing: "-0.03em",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: theme.fonts.body,
          fontWeight: 500,
          fontSize: "28px",
          color: theme.colors.textDim,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          marginTop: "16px",
          textShadow: "0 2px 20px rgba(0,0,0,0.5)",
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};

const SFX = () => {
  return (
    <>
      <Audio src={staticFile("sfx/whoosh-1.wav")} volume={0.5} />
      <Sequence from={30}>
        <Audio src={staticFile("sfx/impact-soft-1.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={300}>
        <Audio src={staticFile("sfx/whoosh-2.wav")} volume={0.4} />
      </Sequence>
      <Sequence from={600}>
        <Audio src={staticFile("sfx/impact-1.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={900}>
        <Audio src={staticFile("sfx/click-firm-1.wav")} volume={0.4} />
      </Sequence>
    </>
  );
};

const TestShortComponent: React.FC<Props> = () => {
  return (
    <>
      <Audio src={staticFile("audio/voiceover.mp3")} volume={1} />
      
      <SFX />
      
      <BgMesh />
      
      {imagePaths.map((img, i) => (
        <KenBurnsImage
          key={img}
          src={img}
          startFrame={i * imageDuration}
          endFrame={(i + 1) * imageDuration + overlapFrames}
          zoomTo={i % 2 === 0 ? 1.12 : 1.08}
        />
      ))}
      
      <WordCaptions />
      
      <DataCallout value="1971" label="The Year It Began" startFrame={15} duration={180} />
      <DataCallout value="93,000" label="Soldiers Surrendered" startFrame={780} duration={200} />
      
      <Grade />
      <Grain />
      <Vignette />
    </>
  );
};

export const TestShort = () => {
  return (
    <Composition
      id="TestShort"
      component={TestShortComponent}
      durationInFrames={durationInFrames}
      fps={fps}
      width={width}
      height={height}
      calculateMetadata={calculateMetadata}
    />
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <TestShort />
    </>
  );
};