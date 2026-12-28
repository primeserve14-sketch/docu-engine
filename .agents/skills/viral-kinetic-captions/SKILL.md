---
name: viral-kinetic-captions
description: Generate millisecond word-synced studio-font kinetic captions from Whisper timestamps with merged currency/percent tokens, zero dark boxes, golden-amber active words, and crimson scale-pop on numbers and power words.
---

# Viral Kinetic Captions

Use this skill whenever transcribing, cleaning, styling, or rendering burned-in English documentary captions (16:9 or 9:16) and exporting `.srt` files.

## 1. Typography Mandate (Studio Fonts Only)

- **Required Fonts:** **`Archivo Black`** (display pop / hero numbers / Shorts) or **`DM Sans Bold`** (`700–800`, crisp high-legibility documentary long-form).
- **Load cleanly via:** `@remotion/google-fonts/ArchivoBlack` & `@remotion/google-fonts/DMSans` (or locally bundled `.woff2` under `public/fonts/` loaded with `@font-face` + `delayRender` to prevent offline timeouts in headless Chromium!).
- **Strictly Forbidden:** `DejaVu Sans`, `Arial`, `Liberation Sans`, or default system fallbacks.

## 2. Clean Visual Style (Zero Boxes, Zero Neon Blur)

- **NO dark rectangular background boxes.**
- **NO blurry neon glow halos.**
- **Crisp Readability Formula:**
  - Text color: `#F8F5EF` (warm crisp white)
  - Stroke / outline: `WebkitTextStroke: "3px rgba(10, 10, 12, 0.92)"` (or `paintOrder: "stroke fill"` so the stroke stays strictly *behind* glyphs!)
  - Soft directional drop shadow: `textShadow: "0 4px 12px rgba(0,0,0,0.78), 0 1px 2px rgba(0,0,0,0.95)"`
  - **Bottom safe zone:** `bottom: 58px` (16:9, max 1–2 lines, font size `42–50px`); `bottom: 430px` (9:16 Shorts, max 1–2 short lines, font size `54–66px`).
- **Active Spoken Word Highlight:**
  - Golden-amber: **`#F5B041`** (clean instant switch + subtle `scale(1.03)`).
- **Numbers & Power-Word Scale-Pop:**
  - Bold crimson red: **`#E63946`**
  - Scale-pop with tight spring (`damping: 14, stiffness: 260, mass: 0.5` → `1.12×` settling cleanly to `1.04×`).
  - Auto-tag triggers: currency (`$`, `£`, `€`), percentages (`%`), multipliers (`2×`, `60%`), years (`1985`, `2026`), and curated punch words (`broke`, `trap`, `cliff`, `zero`, `vanished`, `taxed`, `myth`, `bankrupt`, `reality`, `scam`, `crash`, `hidden`).

## 3. Whisper Alignment & Token Cleaning Pipeline (Mandatory!)

Raw Whisper output splits numbers and introduces punctuation/spelling quirks. **Never render raw Whisper JSON directly!** Run a normalization pass that:

1. **Extracts word-level millisecond timestamps:**
   - Preferred CPU stack: `faster-whisper` (`small.en` or `medium.en`, `word_timestamps=True`, `vad_filter=True`) — or **`WhisperX`** for forced wav2vec2 alignment (~200ms precision) on final production builds.
2. **Merges split numeric & currency tokens** (averaging/spanning `start = first.start`, `end = last.end`):
   - `"$"`, `"500"`, `",000"` → **`"$500,000"`**
   - `"£"`, `"100"`, `"K"` → **`"£100K"`**
   - `"36"`, `".6"`, `"%"` → **`"36.6%"`**
   - `"60"`, `".8"`, `"%"` → **`"60.8%"`**
   - `"2"`, `"026"` → **`"2026"`**
   - `"401"`, `"(k)"` → **`"401(k)"`**
3. **Proofreads domain terms & proper nouns** before render:
   - e.g., `HMRC`, `IRS`, `401(k)`, `Roth IRA`, `Goldman Sachs`, `Federal Reserve`, `S&P 500`, `NI` (National Insurance), `paycheck-to-paycheck`.
4. **Chunks into natural 3–6 word spoken phrases** (max `32–38` chars on 16:9, max `18–24` chars on 9:16):
   - Break cleanly at punctuation (`.`, `,`, `?`, `—`), pauses `> 0.38s`, or phrase limit.
   - Never leave a single orphan preposition (`"of"`, `"to"`, `"the"`) stranded at the end of a line.
   - Hold each phrase cleanly until the next starts (max `+0.35s` trailing hold inside silence so captions don't flash off/on distractingly).
5. **Exports dual deliverables:**
   - `captions_clean.json` (fed into Remotion `<KineticCaptions />`)
   - `episode.srt` (exact frame-aligned closed caption file for YouTube upload & SEO!)

## 4. Reference Component Pattern

```tsx
const isPower = /^[\$£€]?\d[\d.,]*[KMB%]?$|^(broke|trap|cliff|zero|taxed|vanished|myth|crash|hidden)$/i.test(cleanWord);
const color = !isActive ? "#F8F5EF" : isPower ? "#E63946" : "#F5B041";
const scale = isActive && isPower ? 1 + 0.12 * popSpring : isActive ? 1.03 : 1;
```
Always use `paintOrder: "stroke fill"` so outlines never eat into thin strokes on `DM Sans` or `Archivo Black`. Always clamp spring/interpolation values so nothing pops before `word.start`.

## 5. Suppression During Giant Kinetic Punchlines (Mandatory!)

Whenever a full-screen `KineticPunchline` takeover plays (rhetorical punchline, shocking twist, or section divider):
- **Suppress bottom `BorderlessCaptions` cleanly** by passing `suppressRanges={[{ fromFrame, toFrame }]}` into `<BorderlessCaptions />`.
- **NEVER** let bottom captions appear simultaneously underneath giant full-screen typography.
- Bind `fromFrame` / `toFrame` directly to the Whisper timestamps of the punchline words (`±100ms` precision via `src/docu16x9/sync.ts`).

## 6. Pre-Render Caption Checklist

- [ ] Font is `Archivo Black` or `DM Sans Bold` (verified visually on rendered PNG — NOT fallback `DejaVu Sans`).
- [ ] Zero background rectangle box, zero blurry neon glow (`paintOrder: "stroke fill"` + drop shadow).
- [ ] Split numbers merged cleanly (`$500,000`, `£100K`, `36.6%`).
- [ ] Zero typos, zero proper-noun errors, zero orphan lines.
- [ ] Active words amber (`#F5B041`), power/number words crimson (`#E63946`) with subtle crisp pop.
- [ ] Bottom captions suppressed during every `KineticPunchline` takeover range.
- [ ] Visual trigger drift verified **`≤ 150ms`** via `qa_gate.py --sync-manifest`.
- [ ] Zero overlap with cutouts, charts, or source credits across contact sheet frames.
- [ ] Clean `.srt` exported alongside rendered MP4.
