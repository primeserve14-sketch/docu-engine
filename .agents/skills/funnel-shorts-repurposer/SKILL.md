---
name: funnel-shorts-repurposer
description: Extract 2-3 high-retention 9:16 YouTube Shorts (35-55s) from each 10-minute 16:9 documentary to funnel US/UK/CA viewers back to the long-form video via Related Video links.
---

# Funnel Shorts Repurposer (Watch-Hour Multiplier)

Remember the YPP rule: **Shorts Feed watch hours DO NOT count toward the 4,000 long-form watch hours!**
Every Short we produce has ONE job: **hook a US/UK/CA viewer in 1.5 seconds and drive them straight into the 8–12 min long-form documentary via YouTube's "Related Video" link.**

## 1. Selection Criteria (Pick 2–3 Moments per Episode)

Scan the finished `16:9` `BEAT_SCRIPT.md` and extract moments with:
1. **Self-contained paradox** that makes zero sense without watching the clip (*"You pay $0 interest — so how did this app just report $1.26B in quarterly revenue?"*).
2. **One dramatic visual chart/number** that looks huge and legible at `1080×1920` vertical.
3. **Clean open ending** (never give away the whole documentary's solution inside the Short — answer the micro-question, then open the bigger question!).

## 2. Re-Framing Rules (NEVER Just Crop 16:9!)

- Always design a dedicated `1080×1920` Remotion composition (`Ep01Short01`, etc.):
  - Safe zone: keep characters, charts, and headlines inside `x: 60–935px`, `y: 220–1380px` (right edge & bottom are covered by YouTube Shorts UI buttons!).
  - Kinetic captions (`Archivo Black`, `54–66px`, zero dark box, `#F5B041` active + `#E63946` crimson power words) centered around `bottom: 430px`.
  - First frame (`0.0s`): boldest visual + headline already readable — zero black lead-in, zero fade from dark.

## 3. Funnel Ending (Last 3 Seconds)

- Keep it calm & natural (no desperate screaming *"SUBSCRIBE!"*):
  - *"We broke down the entire $150B math — and how to escape it — in the full video linked right below."*
  - Subtle downward visual cue pointing toward YouTube's native **Related Video** pill area (bottom-left/center above title).

## 4. Technical Pass Criteria

- `1080×1920`, `30fps`, `yuv420p`, duration **`35–58s`**, `-14.0 ± 1.0 LUFS`, `≤ -1.0 dBTP`, 0 decode errors, 0 black frames.
- Deliver alongside the main episode in Google Drive (`DocuEngine/Ep01_<slug>/shorts/`).
