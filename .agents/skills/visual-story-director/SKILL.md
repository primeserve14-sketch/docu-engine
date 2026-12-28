---
name: visual-story-director
description: Direct locked 16:9 (1920x1080, 30fps) Partition1947-style Remotion documentaries (Dhruv Rathee x Johnny Harris x MagnatesMedia) with full-bleed Wikimedia photos, smooth Ken Burns, tactile #F4F0E6 source cutouts, DSLR-blurred data diagrams, giant kinetic punchlines, and word-exact Whisper sync.
---

# Visual Story Director (Locked `16:9` `Partition1947` Standard)

Use this skill to turn `BEAT_SCRIPT.md` and `faster-whisper` word timestamps into a cinematic, unmistakably human-directed **16:9 (`1920×1080`, `30fps`)** documentary matching our `Partition1947` reference — **zero cartoon-void screens, zero static slides, zero hardcoded timing drift.**

## 1. Non-Negotiable Anti-Glitch Laws

1. **WORD-EXACT WHISPER SYNC (`±100ms`):**
   - **NEVER** hardcode card, bar, stamp, or highlight trigger frames (`frame >= 62` banned!).
   - Every visual reveal binds directly to `wordFrame(words, query, occurrence, fps)` from `src/docu16x9/sync.ts`.
   - Example bug banned forever: `"Revenue Stream 2"` MUST NEVER appear while narration is still saying `"First..."`.
2. **MAX `1.5s–2.5s` VISUAL BEAT RULE:**
   - Never allow any frame to hold static for **`> 2.5s` (75 frames)**.
   - Every `1.5–2.5s` introduces visible motion or a new beat: camera zoom shift, new Wikimedia photo cut, cutout highlighter sweep, red stamp slam, chart spotlight change, badge pop, or kinetic punchline takeover.
3. **ZERO EMPTY DARK VOIDS (`>30%` = QA FAIL):**
   - Flat/lifeless cartoon figures on empty `#0B0D12` voids are **RETIRED**.
   - **90%+ of every episode MUST sit over rich full-bleed `16:9` photographic/archival backdrops** (dark moody editorial grade + vignette + subtle grain).
   - Use 2D illustrated explanation ONLY for a rare beat requiring a quick visual metaphor — never as the episode default.

## 2. Four-Pillar `16:9` Visual Mix (Rotate Every 1–2 Beats)

1. **Full-Bleed Documentary Photography (`EditorialBackdrop.tsx`):**
   - Fetch high-res (`≥1280px`) PD/CC0/CC-BY photos from Wikipedia / Wikimedia Commons via `scripts/fetch_wikimedia_proof.py` (writes `credits.json` with `author`, `license`, `sourceUrl`).
   - Continuous smooth Ken Burns zoom-in (`1.00 → 1.09`), zoom-out (`1.09 → 1.01`), or gentle pan (`±24px`) using eased curves + subtle `noise2D` drift.
   - Always dark moody editorial grade + warm/cool vignette + restrained `180×180` SVG film grain (`4–6%`).
2. **Dhruv Rathee–Style Framed Source / Newspaper Cutouts (`SourceCutout.tsx`):**
   - **NO tiny dark monospace `"Source:"` pills.**
   - Every cited stat, filing, or article appears as a tactile pinned paper cutout:
     - Background `#F4F0E6` (warm archival cream), visible border, top masking-tape strip, layered drop shadow, slight 3D tilt (`-2°` to `+1.5°`).
     - Real publication masthead + date (e.g., `NPR NEWS // DEC 2026`, `LENDINGTREE // DEC 15, 2026`, `NY FED // Q3 2026`, `UK FCA // JULY 15, 2026`).
     - Crisp serif/editorial headline + quote snippet.
     - Animated **yellow (`#F5B041`) or crimson (`#E63946`) highlighter sweep** triggered at the exact spoken Whisper word.
     - Optional **red slam stamp** (`spring()` settle in a dedicated non-overlapping footer row).
     - Clean attribution line directly underneath the cutout.
3. **Widescreen Data Diagrams & Timelines (`DocuCharts.tsx`):**
   - Layered over **DSLR-blurred (`blur(6–10px)`) full-bleed photos** — never flat empty cards.
   - Rotate across: **Spotlight Bar Charts** (dim inactive bars, illuminate active spoken bar), **Horizontal Timeline Comparisons** (`evolvePath` connector), **3-Branch Flow Diagrams**, and **Tabular Animated Stat Counters** (`fontVariantNumeric: "tabular-nums"`).
   - Start bars at `0`, use direct inline labels (no legends), bind every bar fill to its spoken word timestamp.
4. **Giant Kinetic Typography Punchlines (`KineticPunchline.tsx`):**
   - Reserved for rhetorical punchlines, shocking twists, or act bridges with no chart/cutout.
   - Huge bold `Archivo Black` / `Playfair Display` headline over darkened DSLR-blurred backdrop.
   - **Mandatory:** pass punchline frame ranges to `BorderlessCaptions` `suppressRanges` so bottom captions NEVER overlap kinetic takeovers.

## 3. Color Palette & Safe Zones (`1920×1080`)

- **Default Investigative Finance Palette (`src/docu16x9/theme.ts`):**
  - Backdrop deep: `#0B0907` | Archival paper: `#F4F0E6` | Ink: `#16110C`
  - Hero accent: Golden-amber **`#F5B041`** | Alert/stamp accent: Crimson **`#E63946`** | Secondary cool: Teal **`#3AAFA9`**
- **Safe Zones:**
  - Outer horizontal margin: `≥ 84px`
  - Top chapter chrome & progress bar: `y: 0–84px`
  - Active visual stage (cutouts, charts, diagrams): `y: 100–860px`
  - Bottom borderless caption lane (clear unless suppressed by `KineticPunchline`): **`y: 880–1035px`**

## 4. Layer Stack & Synced Foley SFX (`FoleySfx.tsx`)

1. Full-bleed `EditorialBackdrop` (photo + Ken Burns + DSLR blur option + grade).
2. Subtle blueprint grid / dust motes (optional, restrained).
3. `SourceCutout`, `DocuCharts`, or `KineticPunchline` bound via `sync.ts`.
4. Editorial top chrome + progress bar + `BorderlessCaptions` (suppressed during kinetic punchlines).
5. `ArchivalGrain` + subtle vignette.

**Synced Foley Mapping (fire on exact trigger frame!):**
- `paper_slide` → cutout entrance (`open-1/2` peak-aligned or `drop` soft)
- `marker_swipe` → highlighter sweep start (`select` / `key` subtle)
- `stamp_hit` → red stamp slam (`impact` crisp)
- `whoosh` → scene/photo cut (peak on fastest move frame)
- `pop` → kinetic word / badge pop
- `sub_boom` → bombshell number reveal (`impact-soft` / `impact` low-end)

**Audio Mix:** Multi-act instrumental documentary BGM (tense pulse → dramatic swell → analytical bed → closing resolve) sidechain-ducked cleanly under narration (`-18` to `-22 dB` during speech, gentle swell on breathers), mastered to **`-14.0 LUFS`**, **`true peak <= -1.0 dBTP`**.

## 5. CPU-Cloud Chunk Architecture (8–12 Min Episodes)

```
my-docu-engine/src/docu16x9/        // Shared locked 16:9 engine kit
my-docu-engine/src/episodes/ep01_<slug>/
  assets/credits.json               // Wikimedia PD/CC0/CC-BY attribution
  data/whisper_words.json           // Normalized faster-whisper timings
  data/sync_manifest.json           // Exported triggers audited by qa_gate.py
  scenes/                           // Modular scene files per chunk (60–180s)
  Chunk01.tsx ... Chunk03.tsx
```
Register each chunk independently (`Ep01Chunk01`, `Ep01Chunk02`, `Ep01Chunk03`) for fast, restart-safe rendering and `qa_gate.py` verification.
