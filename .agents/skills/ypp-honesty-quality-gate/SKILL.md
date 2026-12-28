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

## 2. Automated Technical QA Pipeline (Run Every Time!)

Run these exact checks on every rendered chunk and final concatenated MP4:

```bash
# 1. TypeScript strict check (ignore legacy Composition.tsx only)
npx tsc --noEmit 2>&1 | grep -v Composition.tsx || true

# 2. Stream specs & exact duration (video vs audio <= 50ms delta)
ffprobe -v error -show_entries stream=codec_name,width,height,pix_fmt,r_frame_rate,sample_rate,channels,duration -of default=noprint_wrappers=1 out.mp4

# 3. Full bitstream decode (MUST return 0 errors)
ffmpeg -v error -i out.mp4 -f null -

# 4. Black frame detection (MUST report zero unintended black segments)
ffmpeg -v info -i out.mp4 -vf "blackdetect=d=0.1:pix_th=0.05" -an -f null - 2>&1 | grep black_start || echo "NO_BLACK_FRAMES"

# 5. Loudness check (Target: -14.0 ± 1.0 LUFS, true peak <= -1.0 dBTP)
ffmpeg -i out.mp4 -af loudnorm=print_format=json -f null - 2>&1 | tail -n 14

# 6. Contact sheet (visually inspect with image viewer!)
ffmpeg -y -v error -i out.mp4 -vf "fps=1/5,scale=480:-1,tile=4x4" -frames:v 1 out/qa_contact_sheet.jpg
```

### Hard Technical Pass Criteria
- Video: `h264`, `yuv420p`, `1920×1080` (16:9) or `1080×1920` (9:16), `30fps`
- Audio: `aac`, `48000 Hz`, stereo, `-14.0 ± 1.0 LUFS`, true peak `≤ -1.0 dBTP`
- A/V sync delta: **`≤ 0.050s` (50 ms)**
- Decode errors: **`0`**
- Unintended black frames: **`0`**
- Visual contact sheet: **Actually opened and inspected** — zero overlaps, zero cut-off captions, zero fallback fonts, zero ugly dark boxes, proper Wikimedia credits.

## 3. STRICT 100/100 Zero-Defect Gate (1% Flaw = BLOCK & REPORT!)

No video passes on "good enough" or 80%. **Every single category must hit 100% pass with zero glitches.** If even **1% defect** is found anywhere — pause, report the exact flaw and timestamp to the user, update & re-render, and re-run `python3 scripts/qa_gate.py` before shipping.

| Category | Required Pass Standard |
|---|---|
| **Hook & CTR Packaging** | Title + thumbnail complement, 0–30s pays off click immediately, strong curiosity gap |
| **Full 10-Min Narrative Arc** | Complete Hook → Issue → System → Solution → Conclusion with zero abrupt mid-video feel |
| **Research & Human Feel** | Web-verified 2025–2026 primary sources, zero banned AI phrases, natural human cadence |
| **Visual Craft & Variety** | 2–4s visual beats, balanced 2D chars + charts + Wikimedia proof, smooth Ken Burns, zero overlap |
| **Kinetic Captions** | `Archivo Black`/`DM Sans`, merged `$500,000`/`£100K`/`36.6%` tokens, zero boxes, tight Whisper sync |
| **Audio & Mix** | Human/ElevenLabs VO, `sidechaincompress` ducked BGM, CC0 SFX, `-14.0 ± 1.0 LUFS`, `≤ -1.0 dBTP` |
| **YouTube Policy Guard** | `youtube-policy-monetization-guard` returned `100% CLEARED TO RENDER` (no yellow `$`, PD/CC assets, disclaimer) |
| **Tech QA (`qa_gate.py`)** | `0` TS errors, `0` decode errors, `0` black frames, A/V sync `≤ 50ms`, contact sheet visually inspected |

- **100/100 (All 8 PASS):** Approved for Google Drive delivery & upload.
- **< 100 (Even 1 Minor Flaw):** **BLOCK DELIVERY.** Report exact timestamp + defect + fix plan to the user, patch, re-render affected chunk, re-verify, and re-check until 100/100 PASS.

## 4. Mobile-First Delivery Checklist (Android / Realme P4)

When **all checks PASS at 100/100**:
1. Upload final `.mp4` (master `1080p`), optional `720p` quick-review copy, `.srt` captions, and thumbnail `.png` to connected **Google Drive** (episode folder: `DocuEngine/Ep01_<slug>/`).
2. Share exact **Google Drive link** + concise QA report (`100/100 PASS`, duration, LUFS, A/V delta, AI disclosure note, title/thumbnail options, and description with source links + chapter timestamps + educational disclaimer).
3. Update sprint tracking notes: publish date, target watch-hour goal remaining before **Jan 27–28, 2027** buffer (ahead of the **Jan 31, 2027** deadline).
