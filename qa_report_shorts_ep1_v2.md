# Coldframe Docs (`@ColdframeDocs`) — Ep 1 Vertical Shorts **v2** (Hard QA Gate Report)

> **Verdict:** **PASS — ALL 4 HARD MATHEMATICAL GATES PASSED (A, B, C, D)**
> **Branch:** `renders/coldframe-shorts-ep1-v2`
> **Replaces Rejected Build:** `renders/coldframe-shorts-ep1` (54/100)
> **Sources:** Exact same `ep01_bnpl_phantom_debt_1080p_v10_2d_master.mp4` (`crop=1920:950:0:0` — zero original captions) + 4 ElevenLabs `Ahmed_ivc_s50_sim71_v4` MP3s + 15+ cached real high-res documentary photos + real `bgm_4act_v2.mp3` multi-act score + CC0 foley SFX (`public/sfx/`).

---

## 1. Hard Mathematical QA Gates (Measured Directly on Final Rendered MP4s)

### Gate A — Full-Bleed Screen Fill (`max(R,G,B) < 28` in `y=1200..1920`, target `< 25%`)
| Short | Act 1 Early (`3.0s`) | Act 1 Late (`7.0s`) | Act 2 Early (`20.0s`) | Act 2 Mid | Act 3 Outro (`end-3.0s`) | Status |
|---|---:|---:|---:|---:|---:|---|
| **Short 01** | **`0.00%`** (`luma 104.1`) | **`13.64%`** (`luma 34.7`) | **`0.00%`** (`luma 36.2`) | **`5.35%`** (`luma 63.6`) | **`8.61%`** (`luma 43.6`) | **PASS** |
| **Short 02** | **`1.38%`** (`luma 60.6`) | **`11.11%`** (`luma 44.4`) | **`3.46%`** (`luma 54.9`) | **`0.75%`** (`luma 64.6`) | **`0.81%`** (`luma 51.0`) | **PASS** |
| **Short 03** | **`0.01%`** (`luma 63.3`) | **`6.77%`** (`luma 51.0`) | **`0.27%`** (`luma 50.0`) | **`0.00%`** (`luma 89.1`) | **`0.26%`** (`luma 52.9`) | **PASS** |

*(Fixed from v1's `99.3%` pitch-black bottom 38%! Every frame fills `1080×1920` edge-to-edge with moving real documentary photography.)*

### Gate B — Audible Act 1 BGM (`0–9.5s`, `100ms` RMS trough, target `>= -30.0 dBFS`)
| Short | Act 1 Min Trough | P10 | Median | Status |
|---|---:|---:|---:|---|
| **Short 01** | **`-26.28 dBFS`** | `-20.93 dBFS` | `-13.34 dBFS` | **PASS** |
| **Short 02** | **`-25.49 dBFS`** | `-21.28 dBFS` | `-14.04 dBFS` | **PASS** |
| **Short 03** | **`-24.51 dBFS`** | `-19.35 dBFS` | `-13.67 dBFS` | **PASS** |

*(Fixed from v1's `-44.1` to `-45.8 dBFS` near-silence! Now uses real `bgm_4act_v2.mp3` + sub-pulse bed + 2.2 kHz vocal-pocket EQ carve + sidechain ducking + word-synced CC0 foley SFX.)*

### Gate C — Broadcast Audio & Technical Integrity
| Short | File | Size | Duration | Codec | Full LUFS / TP / LRA | Act 1 / 2 / 3 LUFS | Spread | A/V Delta | Errors / Blacks | Faststart | Status |
|---|---|---:|---:|---|---|---|---:|---:|---|---|---|
| **Short 01** | `coldframe_short_01_pain_of_paying.mp4` | `18.72 MB` | `66.600s` | `1080×1920 30/1 h264 yuv420p` / `aac 48kHz 2ch` | **`-14.32 / -1.44 dBTP / 1.4`** | `-14.31 / -14.31 / -14.49` | **`0.18 dB`** | `19.0 ms` | `0` / `0` | Yes | **PASS** |
| **Short 02** | `coldframe_short_02_0_percent_billions.mp4` | `16.01 MB` | `57.579s` | `1080×1920 30/1 h264 yuv420p` / `aac 48kHz 2ch` | **`-14.33 / -1.71 dBTP / 1.5`** | `-14.54 / -14.22 / -14.55` | **`0.33 dB`** | `12.3 ms` | `0` / `0` | Yes | **PASS** |
| **Short 03** | `coldframe_short_03_uk_crackdown.mp4` | `16.35 MB` | `58.200s` | `1080×1920 30/1 h264 yuv420p` / `aac 48kHz 2ch` | **`-14.32 / -1.67 dBTP / 1.0`** | `-14.31 / -14.21 / -14.65` | **`0.44 dB`** | `24.0 ms` | `0` / `0` | Yes | **PASS** |

### Gate D — Visual Contact Sheet (`qa_shorts_ep1_v2_3x5.jpg`)
- Visually inspected all **15 tiles** directly from rendered MP4s (`Act 1 Early`, `Act 1 Late`, `Act 2 Early`, `Act 2 Mid`, `Act 3 Outro` × 3 Shorts).
- Zero horizontal letterbox strips, zero empty black voids, zero double captions, zero left/right clipping inside the 3D floating Act 2 proof plates (`objectFit: contain`, `970px` / `90%` screen width), zero overlapping text.
- All readable text, headers, progress bars, 3D cards, archival cutouts, `CD` emblem, CTA pills, and kinetic captions verified strictly inside **`x=120..888, y=288..1248`**.

---

*Educational analysis only • Not financial advice.*
