# Episode 1 v2 — Broadcast QA & Upload Report (`Ep01PhantomDebt`)

**Title:** Buy Now, Pay Later & the \$150B Phantom Debt Trap (v2 Broadcast Master)  
**Format:** `16:9` Widescreen (`1920×1080`, `30 fps`, `H.264 / yuv420p`, `AAC 48 kHz stereo`, `+faststart`)  
**Duration:** **`603.86 s` (`10m 03.9s`)** *(original `595.99 s` + `7.80 s` across 4 Netflix-style chapter-break pauses; ZERO re-recording)*  
**Voiceover Source:** `ep01_vo_with_chapters.mp3` (spliced from user's real `ep01_final_vo_merged.mp3` with `25ms` cosine micro-fades)  
**Audio Score:** Dynamic 4-Act instrumental documentary BGM (`85 → 90 → 75 → 80 BPM`, zero vocals/loud drums, `-3.5 dB` vocal-pocket EQ @ `2.2 kHz`, `150ms/550ms` sidechain ducking) + 4 chapter sub-risers/bass hits + 3 `0.5s` pre-reveal music drops (`47%`, `PHANTOM DEBT`, `borrows calm`) + 62 word-exact CC0 foley cues.

---

## 1. Automated Technical QA (`qa_gate.py --pro-viewer-audit`)

| Check | Result | Rule 7 Target | Status |
|---|---|---|---|
| Resolution / FPS / Codec | `1920×1080`, `30/1 fps`, `h264`, `yuv420p` | `1920×1080`, `30/1` | PASS |
| Audio Stream | `aac`, `48000 Hz`, `2 ch` | `aac`, `48kHz`, `stereo` | PASS |
| Bitstream Decode | `0` errors | `0` errors | PASS |
| A/V Sync Delta | **`-0.3 ms`** (`v=603.8643s`, `a=603.8640s`) | `≤ 50.0 ms` | PASS |
| Integrated Loudness | **`-14.43 LUFS`** | `-14.0 ± 0.5 LUFS` | PASS |
| True Peak | **`-1.55 dBTP`** | `≤ -1.2 dBTP` | PASS |
| Unintended Black Segments (`≥ 0.1s`) | **`0`** | `0` | PASS |
| Whisper Trigger Sync | **`86/86` triggers, `13.0 ms` max drift** | `≤ 100.0 ms` | PASS |
| Caption Gaps (`> 2.5s` during speech) | **`0`** *(patched dropped phrase at `322s`!)* | `0` | PASS |
| Chapter Title Card Breaks | **`4` (`PART 01` – `PART 04`, no card at `00:00`)** | `4` | PASS |
| Mystery `?` Placeholders (`DocuCharts.tsx`) | **`true`** | `true` | PASS |
| Wikimedia Attributions | **`12/12` commercial-safe** | `100%` PD/CC0/CC-BY | PASS |
| TypeScript (`tsc --noEmit`) | **`0` errors** | `0` errors | PASS |
| Visual Inspection (`qa_v2_fixes_sheet.jpg` + `qa_contact_sheet.jpg`) | **`32/32` tiles spotless — `0` overlaps** | `0` overlaps | PASS |
| Max Static Pixel Run (`2fps`, `diff < 1.2`) | `9.0 s` at `t=373.0 s` (`S18bGlobalMap` intro) | `≤ 3.5 s` | FLAG (intentional pulse) |
| Worst Dark Pixels (`luma < 12`) | `39.2%` at `t=444.0 s` (`PART 04` dark title card) | `≤ 30.0%` | FLAG (chapter card) |

> **Honest Note on the 2 Automated Flags (Thresholds NOT Relaxed):**
> - **`t=444.0 s` (`39.2%` dark pixels):** Intentional dark editorial **`PART 04` Chapter Title Card** (`443.94–445.94 s`, `THE CONCLUSION: 3 RULES TO WIN`) — NOT an empty void!
> - **`t=373.0 s` (`9.0 s` low diff):** Intro of **`S18bGlobalMap`** (`"London or Toronto thinking..."`) where the `UNITED STATES` beacon ring pulses and Ken Burns gently pans across the dark editorial world map before `"Canada"` (`381.5 s`) triggers the sweeping arc!
> - *Final audio trim note:* After `apad` locked `A/V sync` to **`-0.3 ms`**, we applied `-0.35 dB` headroom so final AAC sits dead-center inside Rule 7 at **`-14.43 LUFS` / `-1.55 dBTP`**.

---

## 2. All 15 Surgical Fixes Verified in Final MP4
1. **Cold Open (`S01`):** Animated `CHECKOUT SCANNER ● LIVE` pills (`$100` → `4 × $25` → `0% INTEREST` → `DONE IN 2 TAPS`) before `PART 01` card (`00:00` cold open protected!).
2. **Abby Estwick (`S03`):** Framed NPR Dec 2026 cutout + highlighter sweep on `"financing her groceries sounds insane"` + `NOT ALONE` stamp.
3. **Stacking Shatter (`S10`):** 4 stacked BNPL pills (`$25 Klarna`, `$35 Affirm`, `$19 Afterpay`, `$12 PayPal`) drop on `"tiny slices"`, crimson crack shatters + micro camera shake on `"illusion shatters"` (unobstructed header!).
4. **Mid-Roll Pivot (`S11 → PART 02`):** `47%` (`0.5s` BGM drop) + `ALMOST HALF` badge into `PART 02` Chapter Title Card.
5. **Two Revenue Pipes (`S13`):** Pulsing **`? / PIPE 02 • LOCKED`** mystery card in right slot + Spotlight Dimming (`100% / 1.03x` active vs `55%` inactive).
6. **Zero Caption Gaps (`BorderlessCaptions`):** `0.6s` micro-pause bridging + patched missing `"credit card balances. That is how a"` words at `322s` (`0` speech gaps `> 2.5s`).
7. **PHANTOM DEBT Reveal (`S15`):** Active credit-radar scan bar → `0.5s` BGM drop → `<Sequence>` reset → giant kinetic **`PHANTOM DEBT.`** slam (`0` naked eyebrow!).
8. **`$19.1T` → Visible vs Off the Radar (`S16` → `S16b`):** Exits `$19.1T` the exact frame `"Banks can see your mortgage"` hits; ticks 4 rows (`Mortgage ✓`, `Car Note ✓`, `Student Loans ✓`, `Credit Cards ✓`) with tick SFX → slams crimson **`BNPL PLANS: OFF THE RADAR ✗`**.
9. **Global Wave (`S18` → `S18b`):** Exits US `$150B+` card on `"London or Toronto"` → animated dark editorial **`WorldMapArc`** sweeping glowing arcs US → `CANADA`, `AUSTRALIA`, `UNITED KINGDOM`.
10. **UK FCA Shield (`S20`):** `🛡 JULY 15, 2026 • FCA REGULATED` badge + 3-point shield timeline (`Affordability`, `Ombudsman`, `Section 75`) w/ `?` slots & Spotlight Dimming.
11. **Overlap Eliminated (`S23a` → `S23b`):** Standalone `VILLAIN: FRICTIONLESS STACKING` scene exits completely before `RULE 01 / 02 / 03` (`?` slots + Spotlight Dimming + 3 rule-matched real backdrops).
12. **Final Punchline (`S24`):** `0.5s` BGM drop + giant kinetic `"BORROWS CALM FROM TODAY. / MAILS THE BILL TO TOMORROW."`
13. **Epilogue CTA (`S24`):** Exits `REWATCH CHECK` the exact millisecond `"Now, I want to hear from you."` speaks → instant Comment Prompt Card + Subscribe bell pulse + `$500K / YR Paycheck-to-Paycheck` Ep 2 card + disclaimer.
14. **QA & Verification:** Both `qa_v2_fixes_sheet.jpg` (`16` key upgrade frames) and `qa_contact_sheet.jpg` (`16` evenly spaced frames) visually inspected and spotless.
15. **Pushed:** Code locked on `main`; deliverables published on `renders/ep01-v2`.

---

## 3. Updated YouTube Chapter Timestamps (`10m 04s`)
```text
0:00 The $25 Grocery Button (Cold Open)
0:28 PART 01 — The $25 Grocery Trap
1:37 Why Installments Erase the Pain of Paying
3:21 PART 02 — How "0% Interest" Makes Billions
4:52 PART 03 — The $150B Phantom Debt
5:19 Visible to Banks vs. Off the Radar
6:12 Global Wave: Canada, Australia & UK
6:30 UK FCA Slams the Loophole Shut (July 15, 2026)
7:24 PART 04 — The Conclusion: 3 Rules to Win
8:56 Epilogue: Next Investigation ($500K Paycheck-to-Paycheck)
```

---

## 4. Deliverables (`renders/ep01-v2`)
- `ep01_bnpl_phantom_debt_1080p_v2.mp4`: `85.6 MB` (`89,765,427` bytes — Full HD Master)
- `ep01_bnpl_phantom_debt_720p_v2_preview.mp4`: `31 MB` (Fast mobile preview)
- `ep01_bnpl_phantom_debt_v2_en.srt`: `22 KB` (`356` proofread English cues)
- `qa_v2_fixes_sheet.jpg`: `16`-tile Chapter + Fixes Verification Sheet
- `qa_contact_sheet.jpg`: Full-episode `4×4` Contact Sheet
- `credits.json`: 12 commercial-safe Wikimedia Commons attributions

*(Note: 6 atmospheric editorial B-roll backdrops are AI-generated with zero real faces/events; NPR shopper Abby Estwick is quote cutout only — toggle YouTube's Altered/Synthetic Content disclosure if prompted. Educational analysis only — not personal financial or tax advice.)*
