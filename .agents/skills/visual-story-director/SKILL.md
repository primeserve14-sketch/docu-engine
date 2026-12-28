---
name: visual-story-director
description: Direct non-repetitive 16:9 and 9:16 Remotion documentary visuals combining pure-code 2D animated cartoon characters, data charts, custom motion graphics, and Wikimedia Commons proof photos with gentle Ken Burns motion.
---

# Visual Story Director

Use this skill to turn `BEAT_SCRIPT.md` and word-level timestamps into a living, human-directed Remotion documentary — **zero static slide decks, zero cookie-cutter templates, zero jarring camera pumping.**

## 1. Visual Pacing Law (2–4 Second Beat Evolution)

- **Something purposeful changes every 2–4 seconds (60–120 frames at 30fps):** character gesture/reaction, chart bar/curve draw, highlighted source line, new proof photo, subtle zoom-in shift, or camera angle change.
- **Contrast motion with stillness:** fast crisp entrance (`12–20` frames, `Easing.bezier(0.16, 1, 0.3, 1)` expo-out) → readable hold (`≥ 45` frames for text/stats) → clean exit (`8–12` frames, expo-in).
- **One focal point per frame.** Never move background, character, chart, and headline at full intensity simultaneously.
- **NO linear fades** for entrances (always combine 2+ properties: opacity + rise + subtle scale, or `clipPath` mask reveal).

## 2. Three-Pillar Visual Mix (Rotate to Kill Template Fatigue)

Never stay on the same visual type for more than 2 consecutive beats (~8–10s). Alternate deliberately across:

1. **Pure-Code 2D Animated Cartoon Characters (SVG + React):**
   - Clean editorial vector aesthetic (think minimalist Kurzgesagt/Vox-meets-editorial-sketch character rig with articulated head tilt, blinking eyes, arm gestures, subtle breathing `sin()` wave, and props like paychecks, house keys, tax envelopes, coffee cups).
   - Keep characters in dedicated horizontal zones (e.g., left 38% of 16:9 frame) when paired with charts or cards on the right — **zero overlaps**.
   - Match facial/body states to script emotion: curious, stressed, skeptical, surprised, relieved.
2. **Animated Data Charts & Financial Visuals (ONLY when numbers are spoken):**
   - **Paycheck Waterfall:** `$500,000` gross bar physically slicing away taxes, retirement, housing, childcare into remaining monthly cash.
   - **Tax Cliff / Marginal U-Curve:** SVG path drawn via `@remotion/paths` (`evolvePath`) highlighting the exact danger spike (e.g. UK £100K–£125,140 effective 60%+ zone).
   - **Comparison Bars:** side-by-side 1985 vs 2026 or NYC vs London ratios, always starting at `0`, direct inline labels (no legends!), `fontVariantNumeric: "tabular-nums"`.
   - Include a crisp, subtle source micro-tag (`Source: IRS 2026` / `ONS 2025`).
3. **Real Documentary Proof Photos & Maps (Wikimedia Commons):**
   - Whenever mentioning a real institution, city, landmark, or historical event (Wall Street, Federal Reserve, London Canary Wharf, San Francisco Bay Area, 10 Downing Street), fetch authentic public-domain / CC-licensed photos from **Wikimedia Commons** (extend `my-docu-engine/fetch_assets.py` or download at ≥ 1280px wide).
   - Always render an unobtrusive corner credit: `Source: Wikimedia Commons` (plus author/license if CC-BY).
   - Apply **smooth, subtle Ken Burns** (`scale 1.0 → 1.06` over the beat + small gentle pan) — never jerky zooms or aggressive camera shake.

## 3. Color Palette & Layout Discipline

- **Pick ONE episode-specific editorial palette** — never default generic dark-purple SaaS UI:
  - **Wall Street / Money Mystery:** Warm obsidian (`#0C0E12`), off-white paper (`#F2ECE1`), golden-amber hero (`#F5B041`), crimson warning (`#E63946`), muted steel (`#9AA4B2`).
  - **UK / Tax / Policy:** Deep slate-navy (`#0D1520`), newsprint cream (`#F4EFE6`), brass gold (`#E8A838`), sharp vermilion (`#D9383A`), cool teal (`#3AAFA9`).
  - **Housing / Urban Economy:** Charcoal-espresso (`#12100E`), warm stone (`#EDE6DB`), terracotta/amber (`#E68A3C`), crimson (`#D63638`).
- **Safe Zones (16:9 — 1920×1080):**
  - Outer horizontal margin: `≥ 90px`
  - Top chrome/chapter tag: `y: 32–88px`
  - Active visual stage (characters + charts + proof cards): `y: 110–860px`
  - Bottom kinetic caption lane (ALWAYS reserved & clear!): **`y: 880–1035px`**
- **Safe Zones (9:16 — 1080×1920 Funnel Shorts):**
  - Keep critical characters/charts inside `x: 60–935px`, `y: 220–1380px`, caption lane clear below.

## 4. Layer Stack & Audio-Visual Lock

Every scene uses a 5-layer stack bottom → top:
1. Subtle textured/gradient editorial background (never raw flat `#000000`).
2. Assets / Wikimedia proof photos / subtle blueprint grid.
3. 2D cartoon characters, charts, editorial cards, newspaper callouts.
4. Soft color grade + subtle top/bottom readability scrim (no harsh dark caption box!).
5. Restrained procedural film grain (`2–5%` opacity) + gentle vignette + kinetic captions on top.

**Audio-Visual Sync:** Keep every SFX cue (`my-docu-engine/public/sfx/` via `src/coldframe-sound.tsx`) in the **exact same frame config** as the visual trigger — `whoosh` peaks on fastest move frame, `pop`/`drop` on chart bar or card land, `impact-soft` on key reveal number.
- Duck instrumental BGM **-18 to -24 dB below voiceover** (`volume ~0.10–0.16` during speech, gentle swell on breathers). Never reuse the exact same SFX variant twice consecutively.

## 5. CPU-Cloud Chunk Architecture (8–12 Min Episodes)

Never build one 3,000-line monolithic React file for a 10-minute video:
```
my-docu-engine/src/episodes/ep01_<slug>/
  theme.ts
  config.ts          // beat timings from Whisper JSON
  characters/        // reusable 2D SVG character rigs
  scenes/            // 1 file per act/chunk (60–180s each)
  Chunk01.tsx ... Chunk05.tsx
```
Register each chunk as its own Composition (`Ep01Chunk01`, ..., `Ep01Full`) so rendering and visual QA are fast, modular, and restart-safe on a 4-CPU sandbox (or parallelized via Coldframe CI).
