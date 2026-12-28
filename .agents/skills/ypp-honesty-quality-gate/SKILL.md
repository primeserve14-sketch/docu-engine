---
name: ypp-honesty-quality-gate
description: Audit documentary episodes for YouTube Partner Program Inauthentic Content compliance, run automated ffprobe/sync/black-frame/loudness QA and visual contact sheets, apply the strict 80/100 Brutal Honesty Gate, and handle Google Drive delivery.
---

# YPP & Brutal Honesty Quality Gate

Use this skill **before delivering ANY script, chunk, or finished MP4**. Be ruthlessly honest — a weak video wastes precious days of the **Jan 31, 2027 (4,000-hour)** sprint and risks YPP rejection.

## 1. YPP Inauthentic Content Compliance Audit (All Must Pass)

Based on YouTube's Inauthentic Content policy (July 2025/2026 updates):
- [ ] **Original Insight & Human Angle:** Does this episode present original analysis/math, not a Wikipedia paraphrase or generic AI listicle?
- [ ] **Non-Repetitive Visuals:** Are there genuine visual shifts every 2–4s mixing 2D cartoon scenes, bespoke data charts, and real Wikimedia proof photos — not one recycled template?
- [ ] **Human/Approved Voiceover:** Uses user's human or expressive approved ElevenLabs narration (never flat robotic TTS).
- [ ] **Zero AI Persona Deception:** Never pretends to be a credentialed financial advisor, doctor, or lawyer giving personalized advice ("this is analysis/storytelling, not personal financial advice").
- [ ] **Source Attribution:** Real numbers carry verified source tags on screen + full Source Sheet in description; Wikimedia images credited.
- [ ] **AI Disclosure Reminder:** Flag any realistic AI-generated depiction of real-world people/events so the creator ticks YouTube's **Altered/Synthetic Content** upload checkbox.

## 2. Automated Technical QA Pipeline (`qa_gate.py` — Run Every Time!)

Run the upgraded automated QA gate on every rendered chunk and final concatenated MP4:

```bash
# 1. TypeScript strict check (ignore legacy Composition.tsx only)
npx tsc --noEmit 2>&1 | grep -v Composition.tsx || true

# 2. Full automated QA gate (ALL checks auto-FAIL on any violation!)
python3 scripts/qa_gate.py out.mp4 \
  --mode 16:9 \
  --sync-manifest src/episodes/ep01_<slug>/data/sync_manifest.json \
  --credits public/episodes/ep01_<slug>/credits.json \
  --out-dir out/qa
```

### Hard Technical Pass Criteria (Auto-FAIL if ANY Misses!)
- Video: `h264`, `yuv420p`, `1920×1080` (16:9) or `1080×1920` (9:16), `30fps`
- Audio: `aac`, `48000 Hz`, stereo, **`-14.0 ± 1.0 LUFS`**, true peak **`≤ -1.0 dBTP`**
- A/V sync delta: **`≤ 50 ms`**
- **Visual trigger sync drift (`--sync-manifest`):** **`≤ 150 ms`** vs mapped `faster-whisper` word timestamp (`word_start_ms`). Zero premature reveals!
- **Static hold detector:** max consecutive near-identical frames **`≤ 2.5 s`** (1.5–2.5s visual beat law).
- **Empty dark void detector:** no sampled scene frame may exceed **`30%`** pure empty dark void (`luma < 12` non-photographic void).
- **Wikimedia attribution (`--credits`):** 100% of fetched assets must contain non-empty `license`, `author`, and `sourceUrl` (PD/CC0/CC-BY only).
- Decode errors: **`0`**
- Unintended black frames: **`0`**
- Visual contact sheet: **Actually opened and inspected** — zero overlaps, zero cut-off captions, zero fallback fonts, zero ugly dark boxes, proper framed `#F4F0E6` cutouts & Wikimedia credits.

## 3. STRICT 100/100 Zero-Defect Gate (1% Flaw = BLOCK & REPORT!)

No video passes on "good enough" or 80%. **Every single category must hit 100% pass with zero glitches.** If even **1% defect** is found anywhere — pause, report the exact flaw and timestamp to the user, update & re-render, and re-run `python3 scripts/qa_gate.py` before shipping.

| Category | Required Pass Standard |
|---|---|
| **Hook & CTR Packaging** | Title + thumbnail complement, 0–30s pays off click immediately, strong curiosity gap |
| **Full 10-Min Narrative Arc** | Complete Hook → Issue → System → Regulation → Guardrails → Conclusion with zero abrupt mid-video feel |
| **Research & Human Feel** | Web-verified 2025–2026 primary sources, zero banned AI phrases, legal caveats exact (e.g. UK Section 75 `£100–£30K`) |
| **Visual Craft (`16:9` Locked)** | 90%+ real Wikimedia full-bleed photos + Ken Burns, framed `#F4F0E6` cutouts, DSLR-blurred charts, giant kinetic punchlines, **`≤ 2.5s`** beat law, **`≤ 30%`** void |
| **Kinetic Captions** | `Archivo Black`/`DM Sans`, merged `$500,000`/`£100K`/`36.6%` tokens, borderless, suppressed during punchlines, **`≤ 150ms`** sync drift |
| **Audio & Mix** | Human/ElevenLabs VO, multi-act investigative BGM (`sidechaincompress`), synced CC0 foley SFX, `-14.0 ± 1.0 LUFS`, `≤ -1.0 dBTP` |
| **YouTube Policy Guard** | `youtube-policy-monetization-guard` returned `100% CLEARED TO RENDER` (no yellow `$`, PD/CC assets, disclaimer) |
| **Tech QA (`qa_gate.py`)** | `0` TS errors, `0` decode errors, `0` black frames, A/V sync `≤ 50ms`, sync drift `≤ 150ms`, static hold `≤ 2.5s`, void `≤ 30%`, credits 100%, contact sheet visually inspected |

- **100/100 (All 8 PASS):** Approved for Google Drive delivery & upload.
- **< 100 (Even 1 Minor Flaw):** **BLOCK DELIVERY.** Report exact timestamp + defect + fix plan to the user, patch, re-render affected chunk, re-verify, and re-check until 100/100 PASS.

## 4. Mobile-First Delivery Checklist (Android / Realme P4)

When **all checks PASS at 100/100**:
1. Upload final `.mp4` (master `1080p`), optional `720p` quick-review copy, `.srt` captions, and thumbnail `.png` to connected **Google Drive** (episode folder: `DocuEngine/Ep01_<slug>/`).
2. Share exact **Google Drive link** + concise QA report (`100/100 PASS`, duration, LUFS, A/V delta, AI disclosure note, title/thumbnail options, and description with source links + chapter timestamps + educational disclaimer).
3. Update sprint tracking notes: publish date, target watch-hour goal remaining before **Jan 27–28, 2027** buffer (ahead of the **Jan 31, 2027** deadline).
