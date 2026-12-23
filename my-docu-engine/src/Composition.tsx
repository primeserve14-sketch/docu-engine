import { CalculateMetadataFunction, Composition, staticFile, useVideoConfig, useCurrentFrame } from "remotion";
import React, { useEffect, useRef, useState } from "react";
import captions from "../public/assets/audio/captions.json";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => {
  return {
    durationInFrames: 1266,
    fps: 30,
    width: 1080,
    height: 1920,
  };
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const BangladeshLiberation = staticFile("assets/images/Bangladesh_Liberatio.jpg");
const IndiraGandhi = staticFile("assets/images/Indira_Gandhi.png");
const SamManekshaw = staticFile("assets/images/Sam_Manekshaw.jpg");
const PakistaniInstrument = staticFile("assets/images/Pakistani_Instrument.jpg");
const voiceover = staticFile("assets/audio/voiceover.mp3");

const sfxWhoosh = staticFile("sfx/whoosh-1.wav");
const sfxImpact = staticFile("sfx/impact-soft-1.wav");
const sfxClick = staticFile("sfx/click-firm-1.wav");
const sfxPop = staticFile("sfx/pop-1.wav");

const darkGradientStart = "#0a0a0f";
const darkGradientEnd = "#1a1a2e";

function KenBurnsImage({ src, startScale = 1, endScale = 1.15, startX = 0, endX = 0, startY = 0, endY = 0, durationInFrames }: { src: string; startScale?: number; endScale?: number; startX?: number; endX?: number; startY?: number; endY?: number; durationInFrames: number }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const progress = frame / durationInFrames;
  const eased = easeOut(Math.min(progress, 1));
  
  const scale = lerp(startScale, endScale, eased);
  const x = lerp(startX, endX, eased);
  const y = lerp(startY, endY, eased);

  return (
    <img
      src={src}
      style={{
        position: "absolute",
        width: width * scale,
        height: height * scale,
        left: width / 2 - (width * scale) / 2 + x,
        top: height / 2 - (height * scale) / 2 + y,
        objectFit: "cover",
      }}
    />
  );
}

function FilmGrain({ intensity = 0.03 }: { intensity?: number }) {
  const { width, height } = useVideoConfig();
  
  return (
    <canvas
      width={width}
      height={height}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none",
        opacity: intensity,
        mixBlendMode: "overlay",
      }}
    />
  );
}

function Vignette() {
  const { width, height } = useVideoConfig();
  
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width,
        height,
        pointerEvents: "none",
        background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)`,
      }}
    />
  );
}

function DarkGradientBackground() {
  const { width, height } = useVideoConfig();
  
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width,
        height,
        background: `linear-gradient(135deg, ${darkGradientStart} 0%, ${darkGradientEnd} 100%)`,
      }}
    />
  );
}

function WordByWordCaptions() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;
  
  const currentWord = captions.words.find(w => currentTime >= w.start && currentTime <= w.end);
  const upcomingWords = captions.words.filter(w => w.start > currentTime).slice(0, 3);
  const previousWords = captions.words.filter(w => w.end <= currentTime).slice(-3);

  const pulseScale = currentWord ? 1.05 : 1;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 120,
        left: 60,
        right: 60,
        textAlign: "center",
        zIndex: 10,
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px", lineHeight: 1.4 }}>
        {previousWords.map((w, i) => (
          <span
            key={`prev-${i}`}
            style={{
              color: "rgba(255,255,255,0.5)",
              fontSize: 48,
              fontWeight: 600,
              fontFamily: "Inter, system-ui, sans-serif",
              textShadow: "0 2px 20px rgba(0,0,0,0.8)",
            }}
          >
            {w.word}&#8203;
          </span>
        ))}
        {currentWord && (
          <span
            style={{
              color: "#fff",
              fontSize: 52,
              fontWeight: 700,
              fontFamily: "Inter, system-ui, sans-serif",
              textShadow: "0 2px 30px rgba(0,0,0,0.9), 0 0 60px rgba(255,200,100,0.3)",
              transform: `scale(${pulseScale})`,
              transition: "transform 0.1s ease-out",
            }}
          >
            {currentWord.word}&#8203;
          </span>
        )}
        {upcomingWords.map((w, i) => (
          <span
            key={`next-${i}`}
            style={{
              color: "rgba(255,255,255,0.25)",
              fontSize: 44,
              fontWeight: 500,
              fontFamily: "Inter, system-ui, sans-serif",
              textShadow: "0 2px 20px rgba(0,0,0,0.8)",
            }}
          >
            {w.word}&#8203;
          </span>
        ))}
      </div>
    </div>
  );
}

function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [sfxRefs, setSfxRefs] = useState<Record<string, HTMLAudioElement>>({});
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  useEffect(() => {
    const audio = new Audio(voiceover);
    audioRef.current = audio;
    audio.play().catch(() => {});

    const sfx = {
      whoosh: new Audio(sfxWhoosh),
      impact: new Audio(sfxImpact),
      click: new Audio(sfxClick),
      pop: new Audio(sfxPop),
    };
    setSfxRefs(sfx);

    return () => {
      audio.pause();
      Object.values(sfx).forEach(s => s.pause());
    };
  }, []);

  useEffect(() => {
    const currentTime = frame / fps;
    
    if (Math.abs(currentTime - 0) < 0.05) {
      sfxRefs.whoosh?.play().catch(() => {});
    }
    if (Math.abs(currentTime - 5.5) < 0.05) {
      sfxRefs.impact?.play().catch(() => {});
    }
    if (Math.abs(currentTime - 11.5) < 0.05) {
      sfxRefs.click?.play().catch(() => {});
    }
    if (Math.abs(currentTime - 23.5) < 0.05) {
      sfxRefs.pop?.play().catch(() => {});
    }
    if (Math.abs(currentTime - 34) < 0.05) {
      sfxRefs.impact?.play().catch(() => {});
    }
  }, [frame, fps, sfxRefs]);

  return null;
}

const MyComponent: React.FC<Props> = () => {
  const frame = useCurrentFrame();

  return (
    <>
      <DarkGradientBackground />
      
      {frame < 300 && (
        <KenBurnsImage
          src={BangladeshLiberation}
          startScale={1}
          endScale={1.2}
          startX={-50}
          endX={100}
          startY={-30}
          endY={50}
          durationInFrames={300}
        />
      )}

      {frame >= 300 && frame < 600 && (
        <KenBurnsImage
          src={IndiraGandhi}
          startScale={1}
          endScale={1.15}
          startX={30}
          endX={-50}
          startY={20}
          endY={-40}
          durationInFrames={300}
        />
      )}

      {frame >= 600 && frame < 900 && (
        <KenBurnsImage
          src={SamManekshaw}
          startScale={1}
          endScale={1.18}
          startX={-40}
          endX={60}
          startY={-20}
          endY={30}
          durationInFrames={300}
        />
      )}

      {frame >= 900 && (
        <KenBurnsImage
          src={PakistaniInstrument}
          startScale={1}
          endScale={1.25}
          startX={50}
          endX={-80}
          startY={40}
          endY={-60}
          durationInFrames={366}
        />
      )}

      <FilmGrain intensity={0.04} />
      <Vignette />
      <WordByWordCaptions />
      <AudioPlayer />
    </>
  );
};

export const TestShort = () => (
  <Composition
    id="TestShort"
    component={MyComponent}
    durationInFrames={1266}
    fps={30}
    width={1080}
    height={1920}
    calculateMetadata={calculateMetadata}
  />
);