import React from "react";
import { ColdframeShort, type ShortSpec } from "./ColdframeShort";
import meta from "./data/shorts_meta.json";
import w1 from "./data/short01_words.json";
import w2 from "./data/short02_words.json";
import w3 from "./data/short03_words.json";

export const SHORT_FPS = 30;

export const SHORT_SPECS: Record<"short01" | "short02" | "short03", ShortSpec> = {
  short01: {
    id: "short01",
    outName: meta.short01.outName,
    headlineLines: ['WHY "PAY IN 4"', "BREAKS YOUR", "BRAIN"],
    highlightWord: "PAY IN 4",
    contextTag: "THE 0% INTEREST PSYCHOLOGY TRAP",
    audioFile: meta.short01.audioFile,
    act2VideoFile: meta.short01.act2VideoFile,
    totalSec: meta.short01.totalSec,
    act2StartSec: meta.short01.act2StartSec,
    act2EndSec: meta.short01.act2EndSec,
    act3StartSec: meta.short01.act3StartSec,
    words: w1.words,
    heroKind: "split100",
    // Matched to act2_s1.jpg layout (cutout left -> 2D host & badges right -> centered 4-draft calendar)
    panKeyframes: [
      { tSec: 0, panPct: 24, zoom: 1.04 },
      { tSec: 6, panPct: 48, zoom: 1.04 },
      { tSec: 12, panPct: 60, zoom: 1.05 },
      { tSec: 20, panPct: 46, zoom: 1.03 },
      { tSec: 27, panPct: 49, zoom: 1.02 },
      { tSec: 46, panPct: 50, zoom: 1.06 },
    ],
  },
  short02: {
    id: "short02",
    outName: meta.short02.outName,
    headlineLines: ['HOW "0% INTEREST"', "APPS MAKE", "BILLIONS"],
    highlightWord: "BILLIONS",
    contextTag: "THE BNPL BUSINESS MODEL EXPOSED",
    audioFile: meta.short02.audioFile,
    act2VideoFile: meta.short02.act2VideoFile,
    totalSec: meta.short02.totalSec,
    act2StartSec: meta.short02.act2StartSec,
    act2EndSec: meta.short02.act2EndSec,
    act3StartSec: meta.short02.act3StartSec,
    words: w2.words,
    heroKind: "late47",
    // Matched to act2_s2.jpg (2D host left + cutout center -> ThreeBranchFlow -> Pipe 01 Retailer Cut)
    panKeyframes: [
      { tSec: 0, panPct: 36, zoom: 1.03 },
      { tSec: 7, panPct: 50, zoom: 1.04 },
      { tSec: 18, panPct: 48, zoom: 1.02 },
      { tSec: 24, panPct: 44, zoom: 1.04 },
      { tSec: 32, panPct: 50, zoom: 1.06 },
      { tSec: 38, panPct: 50, zoom: 1.08 },
    ],
  },
  short03: {
    id: "short03",
    outName: meta.short03.outName,
    headlineLines: ["WHY THE UK", "JUST CRACKED DOWN", "ON BNPL"],
    highlightWord: "CRACKED DOWN",
    contextTag: "GLOBAL PHANTOM DEBT WAVE",
    audioFile: meta.short03.audioFile,
    act2VideoFile: meta.short03.act2VideoFile,
    totalSec: meta.short03.totalSec,
    act2StartSec: meta.short03.act2StartSec,
    act2EndSec: meta.short03.act2EndSec,
    act3StartSec: meta.short03.act3StartSec,
    words: w3.words,
    heroKind: "hidden150",
    // Matched to act2_s3.jpg (London Thames -> FCA cutout + 2D host left -> UK Loophole timeline)
    panKeyframes: [
      { tSec: 0, panPct: 46, zoom: 1.04 },
      { tSec: 8, panPct: 48, zoom: 1.04 },
      { tSec: 18, panPct: 38, zoom: 1.04 },
      { tSec: 26, panPct: 44, zoom: 1.05 },
      { tSec: 31, panPct: 50, zoom: 1.02 },
      { tSec: 39, panPct: 50, zoom: 1.05 },
    ],
  },
};

export const SHORT_DURATIONS = {
  short01: Math.ceil(meta.short01.totalSec * SHORT_FPS),
  short02: Math.ceil(meta.short02.totalSec * SHORT_FPS),
  short03: Math.ceil(meta.short03.totalSec * SHORT_FPS),
};

export const ColdframeShort01: React.FC = () => <ColdframeShort spec={SHORT_SPECS.short01} />;
export const ColdframeShort02: React.FC = () => <ColdframeShort spec={SHORT_SPECS.short02} />;
export const ColdframeShort03: React.FC = () => <ColdframeShort spec={SHORT_SPECS.short03} />;
