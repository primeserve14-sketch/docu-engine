# All-in-One Remotion Documentary & Reels Rulebook

Project root: /workspaces/docu-engine/my-docu-engine
TypeScript strict check: ignore unused src/Composition.tsx only.

## Registered Compositions in src/Root.tsx
- DhruvDocu16x9 (1920x1080, 30fps): Long-form Dhruv Rathee documentary (16:9) driven by src/data/docu_manifest.json.
- DhruvDocu9x16 (1080x1920, 30fps): Short/Reel Dhruv Rathee documentary (9:16) driven by src/data/docu_manifest.json.
- TechExplainer, Story2D, QuoteReel, StickmanScene, TestShort (1080x1920, 30fps).

## Strict Audio & Asset Rules
1. NEVER generate synthetic/AI voiceover audio and NEVER copy or reuse anything from public/audio_1971_bak/.
2. Use ONLY user-provided public/audio/voiceover.mp3 and public/audio/bgm.mp3 when present.
3. For DhruvDocu16x9 / DhruvDocu9x16:
   - Keep src/data/docu_manifest.json durationInFrames synced to public/audio/voiceover.mp3 (via ffmpeg -i).
   - Refine scenes in src/data/docu_manifest.json using job_in/script.txt and job_in/timestamps.txt: set accurate kind ("headline_cutout", "map_pin", "stat_chart", "media_frame", or "evidence_card"), sharp newspaper headlines, highlight phrases, real numbers/percentages for statValue, and real city/country names for location.
   - Keep crossfade gaps zero/tight so cards never disappear mid-sentence, and use numeric labels (01:, 02:, 03:, 04:) instead of ambiguous words like "DO:".
4. Safe zones:
   - 9:16 (1080x1920): top >= 220px, bottom >= 430px, left >= 60px, right >= 145px.
   - 16:9 (1920x1080): outer margins >= 80px.
5. Run: npx tsc --noEmit 2>&1 | grep -v Composition.tsx || true
   Fix every error before rendering.
