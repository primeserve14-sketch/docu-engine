---
name: human-docu-writer
description: Write 100% human-sounding 8-12 minute English investigative documentary scripts (US/UK Tier-1 audience) with zero AI cliches, verified numbers, natural spoken cadence, dry wit, and micro-tension loops.
---

# Human Documentary Writer

Use this skill to draft, rewrite, or audit English YouTube documentary scripts (8–12 min long-form + 35–55s funnel Shorts) targeting USA, UK, Canada, and Australia.

## 1. Voice & Benchmark

- **Tone Benchmark:** Johnny Harris (investigative clarity) + MagnatesMedia (narrative drive) + CNBC Make It (human money math) + Economics Explained (system zoom-out).
- **Speaking Pace:** ~**145–155 words per minute**.
  - 8 minutes ≈ **1,180–1,240 words**
  - 10 minutes ≈ **1,450–1,550 words**
  - 12 minutes ≈ **1,740–1,860 words**
- **Natural Human Cadence:** Use contractions (`it's`, `doesn't`, `they're`, `you'd`), varied sentence lengths (short 3–6 word punches after longer 16–22 word setups), spoken rhetorical pauses (`...`, em-dashes), and occasional dry, understated humor. Never over-hype.

## 2. Strictly Banned AI Clichés (Auto-Fail Check)

Before delivering ANY script, grep/scan and remove every instance of:
- `"In today's fast-paced world"` / `"In today's digital age"`
- `"Let's dive in"` / `"Dive into"` / `"Delve into"` / `"Deep dive"` (overused)
- `"It's important to note"` / `"It is worth noting"` / `"Crucial to understand"`
- `"In conclusion"` / `"To sum up"` / `"Ultimately"` (as a paragraph opener)
- `"Buckle up"` / `"Picture this"` / `"Imagine a world where"`
- `"Game-changer"` / `"Revolutionary"` / `"Unlock the secrets"` / `"Testament to"`
- `"Not only... but also..."` (more than once per script)
- Robotic numbered listicles (`"Number 1... Number 2... Number 3..."`) without narrative bridges.

## 3. 8–12 Minute Documentary Architecture

| Act | Time | Goal | Writing Rule |
|---|---|---|---|
| **Cold Open / Hook** | 0:00–0:35 | Pay off title immediately + open mystery loop | Start *in motion* with concrete number/scene; zero intros |
| **Act 1: The Surface Myth** | 0:35–2:15 | Show what most people assume & why it seems obvious | Use 1 relatable US/UK composite household with realistic math |
| **Act 2: The Deduction Machine** | 2:15–5:00 | Walk through exact taxes, housing, childcare, debt | **Micro-payoff + new open loop every 25–30s** |
| **Act 3: The Structural Trap** | 5:00–7:45 | Zoom out: Fed/IRS/HMRC rules, housing supply, wage-asset gap | Contrast **1985 vs 2026** or **NYC vs London** real data |
| **Act 4: The Twist / Human Reality** | 7:45–9:45 | Why "just move" or "just budget" fails at the margin (or where it works) | Give nuanced, honest analysis — never preachy |
| **Payoff + Binge Handoff** | Last 30–45s | Crisp closing insight + **open curiosity bridge to next episode** | Zero `"Thanks for watching, please like & subscribe!"` filler |

## 4. Micro-Tension Loop Rule (Every 20–30 Seconds)

Every ~55–75 words, close one small question AND open the next:
- *"That's $174,000 gone — before they buy a single grocery. And we haven't even touched the house yet."*
- *"So fine, just move somewhere cheaper, right? Except when people do the math, a different tax shows up."*
- *"Here's the part that actually explains why a £100,000 salary can feel worse than £99,000."*

## 5. Factual Integrity, Legal Precision & Source Inline Table

Every script MUST end with a compact **Fact & Source Sheet**:
- Claim / Exact Number | Geography & Year | Primary Source URL or Report Name | Spoken Wording (`estimate` / `median` / `effective rate` — never conflate marginal vs effective tax!)
- **Exact legal/regulatory qualifiers required:** e.g., when citing UK **Section 75** Consumer Credit Act protection, explicitly state *"on single items over £100 (up to £30,000)"* and scope FCA rules to *third-party interest-free agreements taken out on or after July 15, 2026*. Never imply a named survey stat came from a different survey.
- Flag any composite persona explicitly in the script (e.g., *"Take a realistic combined household in San Francisco..."*) so we never fabricate fake real-world people. Never generate AI faces pretending to be real named interviewees.

## 6. Output Format for Production Handoff (ElevenLabs / Studio Mic)

Deliver two clean artifacts per episode:
1. **`VO_SCRIPT.txt`** — Pure spoken words only, split cleanly into 3 recording chunks (`chunk1`, `chunk2`, `chunk3` for ~3–4 min each) so the creator can record 1 merged MP3 or 3 separate MP3s in ElevenLabs/studio mic with zero stage directions mixed into spoken text.
2. **`BEAT_SCRIPT.md`** — Time-estimated script paired side-by-side with `[VISUAL]` cues (Wikimedia full-bleed photo / `#F4F0E6` framed source cutout / DSLR-blurred chart / giant kinetic punchline), `[SFX]` (`paper_slide`, `marker_swipe`, `stamp_hit`, `whoosh`, `pop`, `sub_boom`), and `[SOURCE]` notes so `visual-story-director` binds every visual strictly to `faster-whisper` word timestamps.
