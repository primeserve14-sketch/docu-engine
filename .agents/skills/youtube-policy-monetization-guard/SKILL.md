---
name: youtube-policy-monetization-guard
description: Pre-render YouTube policy auditor covering Advertiser-Friendly guidelines (yellow icon prevention), Inauthentic Content (July 2025/2026 updates), Copyright/Fair Use/Wikimedia licensing, AI disclosure, and financial-advice disclaimers before any video renders.
---

# YouTube Policy & Monetization Guard (Pre-Render Auditor)

Run this skill **BEFORE scripting lock AND BEFORE rendering**. If even **1% policy risk** is detected, **STOP**, report the exact line/asset/timestamp to the creator, fix it, and re-audit until **100% GREEN**.

## 1. Advertiser-Friendly Check (Zero Yellow Icon `$` Triggers)

Verified against YouTube Help Advertiser-Friendly Content Guidelines (updated Nov 2026):
- [ ] **Profanity:** Zero strong profanity in the title, thumbnail, description, or first 30 seconds (keep the whole documentary PG/clean-broadcast for maximum Tier-1 ad fill).
- [ ] **Sensitive/Controversial Issues:** Finance, tax, debt, and housing policy are **green-icon safe** when framed neutrally, analytically, and educationally — avoid sensationalist violence, self-harm language, or hate speech against individuals or protected groups.
- [ ] **Dangerous Financial Claims:** Never promise *"guaranteed returns"*, *"get rich quick"*, or tell viewers to buy/sell a specific stock, crypto, or loan product. Always frame as **economic analysis & public data**.
- [ ] **Scam / Defamation Protection:** When critiquing real companies (e.g., Klarna, Affirm, Goldman Sachs), cite **public filings, regulator reports, and exact dates** — critique the *business model and numbers*, never make unproven accusations of fraud/crime.

## 2. Inauthentic Content & YPP Safety (July 2025 / July 2026 Updates)

YouTube explicitly demonetizes three categories under **Inauthentic Content**:
1. **Generic/Repetitive Mass-Produced Content:**
   - [ ] Distinct visual structure per act (no copy-paste slide decks across episodes).
   - [ ] Original math/analysis/comparisons built specifically for this episode.
2. **Unsatisfying / Low-Effort AI Slop:**
   - [ ] Human or expressive approved ElevenLabs voiceover (zero flat robotic TTS).
   - [ ] Zero hallucinated statistics, zero AI gibberish text baked into images, zero typos.
3. **AI Personas Giving Sensitive Advice (CRITICAL):**
   - [ ] Never present an AI avatar or synthetic voice pretending to be a licensed CPA, lawyer, doctor, or financial advisor.
   - [ ] Include a crisp, subtle **non-intrusive disclaimer** in description (and briefly on-screen when discussing taxes/debt): *"For educational & informational purposes only — not personalized financial or tax advice."*

## 3. Copyright, Fair Use & Wikimedia Licensing Audit

- [ ] **Images:** Use ONLY:
  - Pure-code Remotion graphics/SVG illustrations,
  - Properly licensed **Wikimedia Commons** public domain / CC-BY / CC-BY-SA assets (**NO** Wikimedia "Fair Use" uploads — Commons forbids them, and verify no non-copyright trademark/logo restriction!),
  - Original custom-generated editorial illustrations.
- [ ] **Credits:** Every CC-BY/CC-BY-SA image gets an on-screen credit (`Source: Wikimedia Commons` / author if required) AND full license list inside the YouTube description.
- [ ] **Music & SFX:** Only verified CC0 SFX (`my-docu-engine/public/sfx/` — Kenney/Remotion CC0) and properly licensed/royalty-free instrumental BGM (zero commercial copyrighted tracks).
- [ ] **Logos/Screenshots:** Don't display full copyrighted news article pages or TV clips untouched; quote brief headlines/stats cleanly in **original editorial typography** with source citation.

## 4. Altered / Synthetic Content Disclosure Check

- If the episode includes realistic AI-generated visuals portraying **real-world people, identifiable real places doing things that didn't happen, or fake historical/news events**:
  - Flag clearly in the pre-delivery report: **`ENABLE YouTube "Altered or Synthetic Content" checkbox during upload`** (disclosure alone does **not** reduce reach or monetization).
- Stylized 2D cartoon characters, animated data charts, and clean editorial graphics **do not** require synthetic-realism disclosure.

## 5. Pre-Render Sign-Off Table (Required)

Output this exact block before approving any render:
- **Advertiser-Friendly Status:** `PASS` / `FIX REQUIRED` (+ exact line)
- **Inauthentic Content Status:** `PASS` / `FIX REQUIRED` (+ exact reason)
- **Copyright & Licensing Status:** `PASS` / `FIX REQUIRED` (+ flagged asset)
- **AI Disclosure Needed at Upload:** `YES (reason)` / `NO`
- **Defamation / Financial-Advice Check:** `PASS` / `FIX REQUIRED`
- **Gate Decision:** `100% CLEARED TO RENDER` or `BLOCKED — FIX FIRST`
