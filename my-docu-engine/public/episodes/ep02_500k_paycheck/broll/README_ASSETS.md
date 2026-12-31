# Coldframe Docs — Episode 2 Asset Staging Checklist (Stage 1.5)

## 1. Staged Pexels B-Roll Clips (already downloaded, gitignored)
All 8 clips are verified `HTTP 200` H.264 MP4s inside `public/episodes/ep02_500k_paycheck/broll/` (`251 MB` total):

| File | Pexels ID | Resolution | FPS | Duration | Orientation | Audio | Notes |
|---|---|---|---|---|---|---|---|
| `broll_01_nyc_night.mp4` | `36206025` | `2160×3840` | `23.976` | `7.38s` | Portrait (9:16) | None | Native 9:16 for Shorts; `cover` crop for 16:9 |
| `broll_02_stressed_office.mp4` | `3140468` | `3840×2160` | `25` | `18.64s` | Landscape (16:9) | None | Native 4K 16:9 |
| `broll_03_counting_bills.mp4` | `6700646` | `3840×2160` | `25` | `14.32s` | Landscape (16:9) | None | Native 4K 16:9 |
| `broll_04_credit_card.mp4` | `8421360` | `3840×2160` | `25` | `7.81s` | Landscape (16:9) | **AAC (muted in render)** | Strip `-an` during FFmpeg prep |
| `broll_05_suburban_homes.mp4` | `38874596` | `3840×2160` | `24` | `24.04s` | Landscape (16:9) | None | Native 4K 16:9 |
| `broll_06_luxury_car_night.mp4` | `41022673` | `1080×1920` | `30` | `15.10s` | Portrait (9:16) | None | Native 9:16 for Shorts; `cover` crop for 16:9 |
| `broll_07_london_canary.mp4` | `35742093` | `2160×3840` | `30` | `11.50s` | Portrait (9:16) | None | Native 9:16 for Shorts; `cover` crop for 16:9 |
| `broll_08_dubai_night.mp4` | `36621828` | `3840×2160` | `29.97` | `24.49s` | Landscape (16:9) | None | Native 4K 16:9 |

## 2. Drop Slots Required to Trigger Stage 2 Render
Drop the following **5 files** into these exact paths (or upload to Google Drive and share the link):

1. **Long-form Voiceover (~8:39–10:00):**
   `my-docu-engine/public/episodes/ep02_500k_paycheck/audio/ep02_long_vo.wav` (or `.mp3`)
2. **Short 01 Voiceover (~52s):**
   `my-docu-engine/public/episodes/ep02_500k_paycheck/audio/ep02_short_01_vo.wav` (or `.mp3`)
3. **Short 02 Voiceover (~50s):**
   `my-docu-engine/public/episodes/ep02_500k_paycheck/audio/ep02_short_02_vo.wav` (or `.mp3`)
4. **Short 03 Voiceover (~51s):**
   `my-docu-engine/public/episodes/ep02_500k_paycheck/audio/ep02_short_03_vo.wav` (or `.mp3`)
5. **Coldframe Intro Sting GIF (2.0s, Long video ONLY):**
   `my-docu-engine/public/episodes/ep02_500k_paycheck/broll/coldframe_intro.gif`

> Note: Until `coldframe_intro.gif` is dropped, `ColdframeIntroSting.tsx` compiles cleanly using a dark-slate Coldframe Docs emblem fallback. Stage 2 automatically switches `hasIntroGif: true` when the file is detected.
