---
name: netflix-docu-craft
description: Synthesize signature 16:9 documentary editing techniques from Dhruv Rathee, Nitish Rajput, Mighty Monk, ZEM TV, Johnny Harris, MagnatesMedia, and Netflix explainers into frame-accurate Remotion specs tailored for US/UK/CA viewers.
---

# Netflix × Top-Creator Documentary Craft (`16:9` Locked Standard)

Translates investigative documentary craft (**Dhruv Rathee, Nitish Rajput, Johnny Harris, MagnatesMedia, Mighty Monk, ZEM TV, Netflix Explainers**) into repeatable **`1920×1080` `30fps`** Remotion specs calibrated for **US, UK, Canada & Australia** viewers.

## 1. Signature Technique Matrix (90%+ Real Documentary Visuals)

| Benchmark Creator | Signature Craft Technique | Our `src/docu16x9/` Component |
|---|---|---|
| **Dhruv Rathee** | Pinned archival newspaper cutouts, animated yellow/crimson highlighter sweeps on spoken stats, red slam stamps, clean timelines & 3-branch flow diagrams | `SourceCutout`, `TimelineComparison`, `ThreeBranchFlow` |
| **Nitish Rajput** | Evidence-board dossier cards, exact filing dates, tension pauses before reveals | `SourceCutout` + `FoleySfx` (`stamp_hit`, `paper_slide`) |
| **Johnny Harris / Vox** | Full-bleed high-res photography, smooth continuous Ken Burns zoom-in/out, tactile paper/grain texture, DSLR-blurred chart backdrops | `EditorialBackdrop` (with `blurPx`, `zoomFrom/To`, `panX/Y`, grain) |
| **MagnatesMedia / ZEM TV** | Cold-open cinema hook, multi-act investigative score (pulse → swell → analytical → resolve), 4–8 frame silence drops before bombshell numbers | `mix_audio.py` multi-act BGM + `FoleySfx` (`sub_boom`, `whoosh`) |
| **Mighty Monk** | Restrained obsidian (`#0B0907`) + paper (`#F4F0E6`) + amber (`#F5B041`) + crimson (`#E63946`) palette, zero clutter | `DOCU_THEME` (`theme.ts`) |
| **Netflix Explainers** | Full **Hook → Issue → System → Regulation/Global → Guardrails → Conclusion** arc with circular ending callback | 3-chunk 10-min structure (`Chunk01–03`) |

## 2. Locked Pacing & Sound Rules

- **Visual beat every `1.5s–2.5s`:** Never sit on a static frame **`> 2.5s`**. Alternate photo cuts, zoom shifts, highlighter sweeps, stamp slams, spotlight bar shifts, and kinetic punchlines.
- **Word-exact reveals (`±100ms`):** All animation triggers resolve from `faster-whisper` word timestamps (`src/docu16x9/sync.ts`).
- **Real Layered Multi-Act Documentary Score (NO flat drones!):**
  - **Act 1 (Hook / Issue):** Tense minimal pulse & light ticking momentum.
  - **Act 2 (System / Hidden Math):** Rising investigative strings/bass swell into reveal drops.
  - **Act 3 (Macro / Regulation / Global):** Serious, grounded analytical bed.
  - **Act 4 (Guardrails / Closing Callback):** Warm, reflective resolve with clean swell at outro.
- **Tactile Foley Layer:** Every cutout slides (`paper_slide`), every highlight sweeps (`marker_swipe`), every stamp slams (`stamp_hit`), every scene cuts (`whoosh`), every kinetic phrase punches (`pop`), every bombshell stat hits (`sub_boom`). Mastered to **`-14.0 LUFS`**, **`true peak <= -1.0 dBTP`**.

## 3. The 10-Minute Full-Arc Template (3 Chunks)

1. **Chunk 1 (0:00–3:45) — Cold Open Hook + Human Issue + Psychology Trap:** Everyday scene (e.g., grocery checkout), real cited shopper story (NPR cutout — never AI fake face!), demographic data charts, stacking math, bridge question.
2. **Chunk 2 (3:45–7:00) — The Hidden Engine + Macro Phantom Debt:** Revenue streams (timed strictly to spoken words!), APR vs credit card comparison chart, NY Fed `$19.1T` household debt timeline, global expansion (US → UK → Canada → Australia).
3. **Chunk 3 (7:00–10:30) — Regulation + Fair Counter-Point + Guardrails + Binge Bridge:** UK FCA July 15, 2026 cutout + Section 75 nuance, honest pros/cons balance, 3 crisp practical guardrails, circular callback to the 0:00 opening button, seamless handoff to Ep 2 (`$500K Paycheck-to-Paycheck`).

## 4. US/UK/CA Audience Psychology Rules

- **Understatement beats shouting.** Calm investigative authority + crisp data + dry wit builds high retention and trust in Tier-1 Western markets.
- **Visual proof > spoken opinion.** Show exact institution, filing/survey date, and highlighted stat within `±100ms` of the narrator speaking it.
- **Zero empty voids, zero cartoon filler.** Real photography + tactile archival cutouts + clean data visualizations kill the "AI template" look immediately.
