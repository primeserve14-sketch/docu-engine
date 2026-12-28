# AGENTS.md — Tier-1 US/UK Documentary Production Engine

> **Repository Root:** `primeserve14-sketch/docu-engine`
> **Remotion Engine:** `my-docu-engine/` (Remotion `4.0.551`, React `19.3.1`, TypeScript `5.9.3`, Coldframe CI)
> **Operator Environment:** Android phone (Realme P4) via Antigravity Remote Agents + GitHub (CPU-only cloud sandbox, 4 CPU / 15 GB RAM)

---

## 1. Mission & Hard Deadline (34-Day YPP Sprint)

- **Hard Deadline:** **January 31, 2027 (23:59 UTC)** — lock in legacy YouTube Partner Program (YPP) full ad revenue entry threshold (**1,000 subscribers + 4,000 valid public long-form watch hours** in the last 365 days).
- **What Changes on February 1, 2027** (verified via YouTube Help `answer/12843009` & YouTube Blog):
  - Full ad/Premium YPP entry **doubles** for new channels to **8,000 qualified watch hours** (last 365 days) OR **20M qualified Shorts views** (last 90 days) + 1,000 subscribers.
  - Shorts Feed watch hours **do not count** toward the 4,000-hour long-form threshold.
  - **Operational Buffer:** YouTube's Earn tab can take **48–72 hours** to reflect qualified watch hours — aim to cross 4,000 hours by **January 27–28, 2027** so the application submits cleanly before Feb 1.
- **Target Math:**
  - At **5 min AVD**: 4,000 hrs ≈ **48,000 long-form views**.
  - At **8 min AVD**: 4,000 hrs ≈ **30,000 long-form views**.
  - Strategy: **8–12 min** long-form documentaries (mid-roll eligible) + **2–3 Shorts** per episode funneling traffic back to the full video via Related Video links.

### Weekly Sprint Schedule (Dec 28, 2026 → Jan 31, 2027)
| Week | Dates | Deliverable |
|---|---|---|
| **Week 1** | Dec 28 – Jan 3 | Lock `AGENTS.md` + 5 skills, ship **Ep 1** (`8–12 min`: `$500K Paycheck-to-Paycheck`) + 2–3 funnel Shorts |
| **Week 2** | Jan 4 – Jan 10 | Ship **Ep 2** (high-CTR US/UK money/economics mystery); audit Ep 1 CTR & 30s retention, upgrade hooks |
| **Week 3** | Jan 11 – Jan 17 | Ship **Ep 3** + **Ep 4** (double down on winning CTR angle) |
| **Week 4–5** | Jan 18 – Jan 31 | Ship **Ep 5** + **Ep 6**; title/thumbnail/playlist optimization → cross 4,000 hrs & 1,000 subs → submit YPP |

---

## 2. Target Audience — Tier-1 English Only

- **Primary Markets:** **#1 United States**, **#2 United Kingdom**, **Secondary: Canada & Australia**.
- **Target Viewer:** 22–45-year-old English-speaking professionals curious about money, wealth psychology, housing, taxes, and hidden economic systems.
- **Native Western Framing (Non-Negotiable):**
  - Use **100% natural US/UK English** inside video scripts, titles, captions, and on-screen graphics. Zero Hinglish or Indian phrasing inside English episodes.
  - Anchor stories in real Western institutions, cities, and verified data: Federal Reserve, Goldman Sachs, IRS, HMRC, Wall Street, BLS, ONS, NYC, San Francisco, London, Toronto, Sydney.
  - Use **`$`** and **`£`** accurately with real rounded figures and cited years/sources.
  - Every episode ships with: **3–5 high-CTR title options**, **1–2 thumbnail concepts**, **a 0–30s hook**, and **bingeable end-screen/playlist handoff**.

---

## 3. Zero-AI Feel & 100% Human Touch (YPP Safe)

YouTube's **Inauthentic Content** policy penalizes mass-produced, generic, templated AI content. Every episode MUST look and sound unmistakably human-crafted:

1. **Writing (Zero AI Clichés):**
   - Benchmark: **Johnny Harris, MagnatesMedia, CNBC Make It, Economics Explained**.
   - **Strictly Banned Phrases:** `"In today's fast-paced world"`, `"Let's dive in"`, `"Delve into"`, `"It's important to note"`, `"In conclusion"`, `"Buckle up"`, or robotic listicles.
   - Verified stats with dates/sources, natural contractions, spoken rhythm, dry wit, and micro-tension loops every 20–30s.
2. **Voiceover & Audio Mix (Multi-Act Documentary Score + Foley SFX):**
   - **NEVER** use flat/robotic TTS for English YouTube episodes. Sync strictly to the user-uploaded human or ElevenLabs voiceover.
   - Align word-level timings with **Whisper / faster-whisper / WhisperX** (millisecond precision), always merging split numeric tokens (`$500,000`, `36.6%`, `60.8%`) and proofreading typos before rendering.
   - **NEVER** use a flat, barely audible drone. Mix a **real layered multi-act investigative documentary BGM** (matching `Partition1947`: tense pulse → dramatic reveal swell → serious analytical bed → grounded closing resolve) cleanly sidechain-ducked under speech + **synced tactile CC0 SFX** (`paper_slide`, `marker_swipe`, `stamp_hit`, `whoosh`, `pop`, `sub_boom`) via `my-docu-engine/public/sfx/` & `src/docu16x9/FoleySfx.tsx`, mastered to **`-14.0 LUFS`** (`true peak <= -1.0 dBTP`).
3. **Locked Visual Standard: `16:9` `Partition1947` Cinematic Documentary (`1920×1080`, `30fps`):**
   - **DROP CARTOON / EMPTY-DARK-VOID DEFAULT:** `9:16` flat cartoon figures on empty dark screens are retired. **90%+ of every episode MUST be real documentary visuals** (Dhruv Rathee × Johnny Harris × MagnatesMedia). Use 2D illustration ONLY for rare beats that genuinely require a quick visual metaphor.
   - **Full-Bleed Real Backgrounds + Smooth Ken Burns:** Every scene MUST sit over a rich full-bleed `16:9` high-res photographic/archival backdrop (Wikipedia / Wikimedia Commons PD/CC0/CC-BY, dark moody editorial grade, subtle vignette, grain, smooth continuous zoom-in / zoom-out / slow pan). **>30% empty pure-dark void = automatic QA FAIL.**
   - **Framed Archival Source / Newspaper Cutouts (NO tiny monospace pills!):** Every cited stat/report renders as a tactile pinned paper/newspaper cutout (`#F4F0E6`, visible border, masking tape strip, layered drop shadow, slight 3D tilt, real publication masthead + date, crisp headline, optional red slam stamp, animated yellow/crimson highlighter sweep synced to the exact spoken word, and clean source credit line underneath).
   - **Widescreen Data Diagrams & Timelines:** Crisp `16:9` timeline comparisons, 3-branch flow diagrams, live spotlight bar charts, and `tabular-nums` stat counters layered cleanly over DSLR-blurred full-bleed backdrops — never frozen flat boxes.
   - **Giant Kinetic Typography Punchlines:** On rhetorical punchlines, shocking reactions, or transitions without a chart/cutout, trigger full-screen bold kinetic typography over a darkened blurred backdrop (**suppressing bottom captions during that range** so nothing overlaps).
4. **Viral Kinetic Captions (Borderless Studio Fonts):**
   - Bold studio fonts: **`Archivo Black`** / **`DM Sans Bold`** (via `@remotion/google-fonts` or bundled `.woff2`). **NEVER** use `DejaVu Sans` for English episodes.
   - **NO ugly dark background boxes**, **NO blurry neon glow**. Use crisp dark outline (`paintOrder: "stroke fill"`) + soft drop shadow in the bottom safe zone.
   - Active spoken word highlights in **golden-amber (`#F5B041` / `#E8A838`)**; key numbers & power words scale-pop in **bold crimson red (`#E63946` / `#D9383A`)**.
   - **Suppressed cleanly** during giant kinetic punchline takeovers.
5. **Permanent Anti-Glitch Engineering Rules (Non-Negotiable):**
   - **Word-Exact Whisper Sync (Zero Premature Reveals):** NEVER hardcode card/chart/cutout trigger frames. Every reveal, bar fill, stamp slam, and highlighter sweep MUST bind directly to `faster-whisper` word timestamps (`word_start_ms ± 100ms`) via `src/docu16x9/sync.ts`.
   - **Max `1.5s–2.5s` Visual Beat Rule:** Never let any frame sit static for **`> 2.5s`**. Every `1.5–2.5s` must introduce visible motion or a new beat (camera zoom shift, photo cut, highlight sweep, badge pop, chart spotlight shift, or kinetic takeover).
   - **Layered Multi-Act BGM + Synced Foley SFX (`-14 LUFS`):** Exact foley cue fired on the same frame as each visual action.
   - **Strict `qa_gate.py` Auto-FAIL Enforcement:** Fails automatically on (a) visual trigger drift **`> 150ms`** (target `≤ 100ms`) from mapped Whisper word, (b) static hold **`> 2.5s`**, (c) **`> 30%`** empty dark void in any scene, or (d) any Wikimedia asset missing proper `license`/`author`/`sourceUrl` attribution.
   - **7 Permanent 100/100 Broadcast Engine Rules (Non-Negotiable — Locked Dec 28, 2026):**
     1. **`±0.1s` Word-Anchored Visual Sync:** Anchor every card, cutout, checklist row, map highlight, and outro transition to exact Whisper word timestamps (`±0.1s`). Never hold an old stat card or cutout once narration moves to the next concept.
     2. **Zero Empty-Half / Mystery `?` Placeholder Rule:** Whenever a 2-column or 3-column layout reveals items sequentially, NEVER leave the unrevealed slot blank — always show a pulsing dark-glass mystery card (`?` + muted label like `PIPE 02 • LOCKED`) until its exact spoken word flips it open (`DocuCharts.tsx`, `ChecklistCard.tsx`).
     3. **Spotlight Dimming (Focus Lock):** When 2–3 items share the screen, keep the actively spoken card at `100%` brightness + `1.03x` scale while dimming inactive cards to `55%` opacity.
     4. **Anti-Boring Rhythm (`1.5–2.5s` Micro-Change) & Zero Naked Eyebrows:** Never leave a small eyebrow floating alone on a blurred photo (e.g., `ECONOMISTS' NAME FOR THE PILE`) and never hold static foreground > `2.5s` without a micro-event.
     5. **Rolling Counters + 3D Page-In + Organic Film Texture:** Animate hero numbers with a crisp `0.6s` odometer roll-up, enter `#F4F0E6` cutouts with subtle 3D tilt, and apply a subtle `3%` organic film-grain overlay (`ArchivalGrain strength={0.032}`).
     6. **Pro Viral Kinetic Captions (`0.6s` Micro-Pause Bridging):** Keep borderless captions 100% word-exact with zero gaps > `2.5s` during speech (hide ONLY on `ChapterTitleCard` breaks and 1–2s giant kinetic hits showing those exact words). Bridge micro-pauses up to `0.6s` so captions never flicker.
     7. **Mandatory `pro_viewer_audit` + Broadcast Chapter Breaks:** Insert `1.8–2.0s` VO pauses (25ms cosine micro-fades, NEVER a title card at `00:00`) for Netflix-style `ChapterTitleCard` breaks with warm light-leak transitions, sub-riser → deep bass hit, `0.5s` pre-reveal BGM drops, 4 distinct act scores (85 → 90 → 75 → 80 BPM, zero vocals/loud drums, `-14 to -16 dB` under VO, `-3.5 dB` carve @ `1.5–3 kHz`, `150ms/550ms` sidechain), and enforce `--pro-viewer-audit` (`0` overlaps, `0` empty multi-column voids, `0` caption gaps > `2.5s`, static foreground ≤ `3.5s`, `-14.0 ± 0.5 LUFS`, `TP ≤ -1.2 dBTP`).
6. **AI Disclosure Note:**
   - When an episode includes any realistic AI-generated visual portraying real-world people or events (never fake faces of real interviewees like NPR shoppers!), remind the user to enable YouTube's **Altered/Synthetic Content disclosure** box at upload (disclosure alone does not block monetization).

---

## 4. Modular Skills Index (Read Before Executing!)

| Skill | Path | When to Invoke |
|---|---|---|
| `tier1-topic-ctr-radar` | `.agents/skills/tier1-topic-ctr-radar/SKILL.md` | Topic selection, US/UK/CA/AU outlier framing, titles, thumbnails, 0–30s hooks |
| `neuro-retention-psychologist` | `.agents/skills/neuro-retention-psychologist/SKILL.md` | Brain & attention audit: prediction error, Zeigarnik loops, loss aversion, cognitive load, peak-end |
| `netflix-docu-craft` | `.agents/skills/netflix-docu-craft/SKILL.md` | Dhruv Rathee × Nitish Rajput × Mighty Monk × ZEM TV × Johnny Harris × Netflix visual & pacing blueprint |
| `human-docu-writer` | `.agents/skills/human-docu-writer/SKILL.md` | Writing/editing 10-min full-arc (Hook → Issue → System → Solution → Conclusion) English scripts |
| `visual-story-director` | `.agents/skills/visual-story-director/SKILL.md` | Locked 16:9 `Partition1947`-style direction: Wikimedia full-bleed photos, `#F4F0E6` cutouts, charts, punchlines |
| `viral-kinetic-captions` | `.agents/skills/viral-kinetic-captions/SKILL.md` | Whisper alignment, token merging (`$500,000`), borderless captions + kinetic suppression |
| `youtube-policy-monetization-guard` | `.agents/skills/youtube-policy-monetization-guard/SKILL.md` | Pre-render audit: Advertiser-Friendly (no yellow `$`), Inauthentic Content, Copyright/Fair Use, AI disclosure |
| `ypp-honesty-quality-gate` | `.agents/skills/ypp-honesty-quality-gate/SKILL.md` | Automated `qa_gate.py` (sync drift, static hold, void %, credits) + contact-sheet QA + **STRICT 100/100 Gate** |
| `funnel-shorts-repurposer` | `.agents/skills/funnel-shorts-repurposer/SKILL.md` | Cutting 2–3 high-retention `9:16` Shorts per episode funneling back to long-form |

Also preserve and respect existing engine skills inside `my-docu-engine/.agents/skills/` (Remotion official docs/best-practices) and `my-docu-engine/.claude/skills/` (`motion-direction`, `sound-design`, `video-rules`, `remotion-motion-graphics`, `coldframe`).

### Reusable `16:9` Engine Kit, Scripts & Installed Packages
- **Reusable `16:9` Documentary Kit (`my-docu-engine/src/docu16x9/`):** `theme.ts`, `sync.ts`, `EditorialBackdrop.tsx`, `SourceCutout.tsx`, `KineticPunchline.tsx`, `DocuCharts.tsx`, `BorderlessCaptions.tsx`, `FoleySfx.tsx`, `index.ts`.
- **Installed Remotion studio packages (`my-docu-engine/package.json`):** `@remotion/google-fonts`, `@remotion/captions`, `@remotion/shapes`, `@remotion/motion-blur`, `@remotion/paths`, `@remotion/transitions`, `@remotion/noise`, `@remotion/media-utils`.
- **Installed Python aligner:** `faster-whisper` (`1.2.1`, CPU `int8`).
- **Automation scripts (`my-docu-engine/scripts/`):**
  - `align_whisper.py` — millisecond word timings + currency/percent token merging (`$500,000`, `£100K`, `36.6%`) + `.srt` export
  - `mix_audio.py` — `ffmpeg sidechaincompress` auto-ducking + 2-pass `loudnorm` (`-14.0 LUFS`, `≤ -1.0 dBTP`)
  - `qa_gate.py` — automated `ffprobe`, A/V sync (`≤ 50ms`), decode check, `blackdetect`, `loudnorm`, **trigger sync drift (`≤ 150ms`), static hold (`≤ 2.5s`), dark void (`≤ 30%`), credits attribution check**, and `4×4` contact sheet
  - `fetch_wikimedia_proof.py` — ≥1280px commercial-safe PD/CC0/CC-BY Wikimedia photo fetcher + auto `credits.json`

---

## 5. Hardware, Chunking & Delivery Workflow (STRICT 100/100 ZERO-DEFECT GATE)

- **Never start a heavy full render without explicit user confirmation.**
- **Pre-Render Policy Audit:** Run `youtube-policy-monetization-guard` on the script + asset list BEFORE rendering. Even **1% risk** = STOP, report to user, fix, and re-audit.
- **Restart-Safe Chunks (CPU Cloud Sandbox):**
  - Build and render 8–12 minute episodes in **60–180 second chunks** (`chunks/ep01_c01.mp4`, etc.) or via GitHub Actions **Coldframe** (`.github/workflows/coldframe.yml`).
  - Concatenate verified chunks losslessly with `ffmpeg -f concat -safe 0 -c copy` + final audio loudness check.
- **Automated QA Before Delivery (Mandatory):**
  - TypeScript check: `npx tsc --noEmit 2>&1 | grep -v Composition.tsx` → **0 errors**.
  - Run `python3 scripts/qa_gate.py <out.mp4> --mode 16:9 --sync-manifest <triggers.json> --credits <credits.json>` → **must exit `0`**:
    - `1920×1080` (16:9) or `1080×1920` (9:16), `30fps`, `yuv420p`, `aac 48kHz stereo`
    - Full bitstream decode: **0 errors**
    - A/V sync delta: **≤ 50 ms**
    - Visual trigger drift vs Whisper word: **≤ 150 ms**
    - Max consecutive static hold: **≤ 2.5 s**
    - Empty pure-dark void per sampled frame: **≤ 30%**
    - Wikimedia attribution: **100% present (`license`, `author`, `sourceUrl`)**
    - Zero unintended black frames (`blackdetect`)
    - Loudness: **`-14.0 ± 1.0 LUFS`**, true peak **`≤ -1.0 dBTP`**
  - Open and **visually inspect** `qa_contact_sheet.jpg` with the image viewer.
  - **STRICT 100/100 ZERO-DEFECT GATE:** Every single criterion (hook, narrative arc, verified web sources, visuals, captions, audio, YPP/advertiser safety, tech QA) must pass at **100% — zero glitches, zero shortcuts**. If even **1% flaw** exists, **BLOCK delivery**, report the exact timestamped defect to the user, update it together, re-render the affected chunk, and re-verify before approving.
- **Delivery (Android Phone Friendly):**
  - **Primary:** Upload finished `.mp4`, `.mp3`, thumbnail `.png`, and `.srt` to connected **Google Drive** (best for files > 50–100 MB and direct mobile playback).
  - **Secondary:** Commit small source code, scripts, manifests, and `.srt` to GitHub. Never commit `node_modules/` or huge raw renders to `main`.

---

## 6. Repository Safety & Existing Compositions

- Keep existing compositions in `my-docu-engine/src/Root.tsx` working unless asked to change them (`DhruvDocu16x9`, `DhruvDocu9x16`, `Partition1947`, `TestShort`, `TechExplainer`, `Story2D`, `QuoteReel`, `StickmanScene`).
- Store each new English episode in isolated folders:
  - Code: `my-docu-engine/src/episodes/ep01_<slug>/`
  - Assets: `my-docu-engine/public/episodes/ep01_<slug>/`
  - Outputs: `my-docu-engine/out/episodes/ep01_<slug>/`
- Note: `my-docu-engine/AGENTS.md` contains legacy notes for the earlier Hindi `DhruvDocu` factory. For the Tier-1 English channel sprint, **this root `AGENTS.md` is the master rulebook**.
