# Coldframe Docs — One-Time Auto-Publish Setup (5 Steps)

Once these credentials are added, one command renders, checks, schedules all 4 YouTube videos (1 Long + 3 Shorts), and queues all 3 Instagram Reels on 100% autopilot.

## Step 1 — Install Python Dependencies (One Time)
```bash
pip install -r tools/autopublish/requirements.txt
```

## Step 2 — Create YouTube Data API v3 Credentials (`client_secret.json`)
1. Open [Google Cloud Console](https://console.cloud.google.com/) → create a project (e.g., `coldframe-autopublish`).
2. Go to **APIs & Services → Library** → enable **YouTube Data API v3**.
3. Go to **APIs & Services → OAuth consent screen** → External → add your YouTube Google Account as a **Test User**.
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID** → Application type: **Desktop app**.
5. Download the JSON and save it to the repo root as:
   `client_secret.json` *(strictly gitignored — NEVER commit!)*

## Step 3 — Generate Persistent `token.json` (First Run Only)
Run once on a machine with a browser (after rendering Ep 2):
```bash
python3 tools/autopublish/youtube_auto_uploader.py --manifest ep02/publish_manifest.json
```
Sign in with your Coldframe Docs channel account; `token.json` is saved automatically with a refresh token (gitignored).

## Step 4 — Add Instagram Graph API v25.0 Secrets in GitHub
1. Ensure `@ColdframeDocs` is an **Instagram Professional (Creator/Business)** account linked to a Facebook Page.
2. In [Meta for Developers](https://developers.facebook.com/), create an app with **Instagram Graph API** permissions (`instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`) and generate a long-lived access token + your numeric `IG_USER_ID`.
3. In GitHub → `primeserve14-sketch/docu-engine` → **Settings → Secrets and variables → Actions**, add two repository secrets:
   - `IG_USER_ID`
   - `IG_ACCESS_TOKEN`

## Step 5 — Run Any Episode in One Command (With Mandatory Human Approval Lock)
```bash
# Dry-run check (builds qa_report.json + PREVIEW_BEFORE_UPLOAD.html, 0 API calls)
python3 tools/autopublish/run_episode_pipeline.py --ep ep02 --start-date 2027-01-04 --render --upload-yt --queue-ig --dry-run

# Phase A: Render -> QA Critic -> PREVIEW_BEFORE_UPLOAD.html -> STOPS at AWAITING_USER_APPROVAL
python3 tools/autopublish/run_episode_pipeline.py --ep ep02 --start-date 2027-01-04 --render

# Phase B (after inspecting PREVIEW_BEFORE_UPLOAD.html): approve & upload
python3 tools/autopublish/run_episode_pipeline.py --ep ep02 --start-date 2027-01-04 --upload-yt --queue-ig --approve

# Optional phone approval via Telegram (add TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID to gitignored .env):
python3 tools/autopublish/run_episode_pipeline.py --ep ep02 --start-date 2027-01-04 --upload-yt --queue-ig --telegram-approve
```
GitHub Actions (`.github/workflows/ig_auto_publish.yml`) runs every 30 minutes and automatically publishes each Reel once its `publish_at_utc` arrives, updating `tools/autopublish/instagram_schedule_queue.json`.
