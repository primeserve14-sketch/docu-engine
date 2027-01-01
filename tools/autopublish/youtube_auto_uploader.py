#!/usr/bin/env python3
"""Coldframe Docs — YouTube Data API v3 Auto-Uploader & Scheduler.

Reads `<epXX>/publish_manifest.json` and uploads + schedules all 4 videos
(1 Long Documentary + 3 Vertical Shorts) in a single pass:
  - snippet.title, description (auto-injects YOUTUBE_CHAPTERS.txt for Long),
    tags, categoryId="27" (Education), defaultLanguage="en", defaultAudioLanguage="en"
  - status.privacyStatus="private", status.publishAt=<UTC RFC 3339>,
    status.selfDeclaredMadeForKids=False, status.containsSyntheticMedia=False
    (gracefully falls back if API schema rejects containsSyntheticMedia)
  - Optional custom thumbnail via thumbnails.set
  - Optional English closed captions (.srt) via captions.insert
  - Full --dry-run validator requiring zero Google API calls or credentials.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import datetime, timezone

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.force-ssl",
]

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEFAULT_CLIENT_SECRET = os.path.join(REPO_ROOT, "client_secret.json")
DEFAULT_TOKEN = os.path.join(REPO_ROOT, "token.json")


def resolve_path(rel_or_abs: str | None) -> str | None:
    if not rel_or_abs:
        return None
    if os.path.isabs(rel_or_abs):
        return rel_or_abs
    return os.path.normpath(os.path.join(REPO_ROOT, rel_or_abs))


def total_tags_chars(tags: list[str]) -> int:
    # YouTube enforces 500 total chars across tags (counting quoted commas conservatively)
    return sum(len(t) for t in tags) + max(0, len(tags) - 1)


def parse_utc_iso(ts: str) -> datetime:
    cleaned = ts.replace("Z", "+00:00")
    dt = datetime.fromisoformat(cleaned)
    if dt.tzinfo is None:
        raise ValueError(f"Timestamp missing timezone offset: {ts}")
    return dt.astimezone(timezone.utc)


def load_description_with_chapters(entry: dict, is_long: bool) -> str:
    desc = str(entry.get("description", "")).strip()
    if is_long and entry.get("chapters_path"):
        ch_path = resolve_path(entry["chapters_path"])
        if ch_path and os.path.isfile(ch_path):
            with open(ch_path, "r", encoding="utf-8") as f:
                ch_txt = f.read().strip()
            if ch_txt and "0:00" not in desc:
                desc = f"{desc}\n\nCHAPTERS:\n{ch_txt}"
    return desc


def validate_manifest(manifest: dict, require_media: bool = True) -> list[str]:
    errors: list[str] = []
    warnings: list[str] = []

    yt = manifest.get("youtube")
    if not isinstance(yt, list) or len(yt) == 0:
        return ["Manifest missing non-empty 'youtube' array."]

    now_utc = datetime.now(timezone.utc)
    seen_keys = set()

    for idx, entry in enumerate(yt):
        key = entry.get("key", f"item_{idx}")
        if key in seen_keys:
            errors.append(f"[{key}] Duplicate video key.")
        seen_keys.add(key)

        is_long = key == "long" or entry.get("kind") == "long"
        title = str(entry.get("title", "")).strip()
        tags = entry.get("tags", [])
        publish_at = str(entry.get("publish_at_utc", "")).strip()
        video_path = resolve_path(entry.get("video_path"))
        thumb_path = resolve_path(entry.get("thumbnail_path"))
        srt_path = resolve_path(entry.get("captions_srt_path"))
        desc = load_description_with_chapters(entry, is_long=is_long)

        if not title:
            errors.append(f"[{key}] Empty title.")
        elif len(title) > 100:
            errors.append(f"[{key}] Title exceeds 100 chars ({len(title)}): {title!r}")

        if not desc:
            errors.append(f"[{key}] Empty description.")
        elif len(desc) > 5000:
            errors.append(f"[{key}] Description exceeds 5000 chars ({len(desc)}).")

        if not isinstance(tags, list):
            errors.append(f"[{key}] 'tags' must be a list.")
        else:
            tchars = total_tags_chars(tags)
            if tchars > 500:
                errors.append(f"[{key}] Tags exceed 500 chars ({tchars}).")

        if not publish_at:
            errors.append(f"[{key}] Missing 'publish_at_utc'.")
        else:
            try:
                dt = parse_utc_iso(publish_at)
                if dt <= now_utc:
                    warnings.append(f"[{key}] publish_at_utc ({publish_at}) is in the past.")
            except ValueError as exc:
                errors.append(f"[{key}] Invalid publish_at_utc: {exc}")

        if not video_path or not os.path.isfile(video_path):
            msg = f"[{key}] Video file not staged yet: {entry.get('video_path')}"
            if require_media:
                errors.append(msg)
            else:
                warnings.append(msg)

        if thumb_path and not os.path.isfile(thumb_path):
            warnings.append(f"[{key}] Thumbnail not found yet (skipped until created): {entry.get('thumbnail_path')}")
        if srt_path and not os.path.isfile(srt_path):
            warnings.append(f"[{key}] SRT captions not found yet (created during render): {entry.get('captions_srt_path')}")

    for w in warnings:
        print(f"  WARN: {w}")
    return errors


def get_authenticated_youtube(client_secret: str, token_path: str):
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    creds = None
    if os.path.isfile(token_path):
        creds = Credentials.from_authorized_user_file(token_path, SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not os.path.isfile(client_secret):
                raise FileNotFoundError(
                    f"Missing OAuth file: {client_secret}. See tools/autopublish/SETUP_ONCE.md."
                )
            flow = InstalledAppFlow.from_client_secrets_file(client_secret, SCOPES)
            creds = flow.run_local_server(port=0)
        with open(token_path, "w", encoding="utf-8") as f:
            f.write(creds.to_json())

    return build("youtube", "v3", credentials=creds)


def upload_one_video(youtube, entry: dict) -> dict:
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    key = entry["key"]
    is_long = key == "long" or entry.get("kind") == "long"
    video_path = resolve_path(entry["video_path"])
    assert video_path and os.path.isfile(video_path), f"Missing video: {video_path}"

    description = load_description_with_chapters(entry, is_long=is_long)
    body = {
        "snippet": {
            "title": entry["title"].strip(),
            "description": description,
            "tags": entry.get("tags", []),
            "categoryId": str(entry.get("category_id", "27")),  # Education
            "defaultLanguage": entry.get("default_language", "en"),
            "defaultAudioLanguage": entry.get("default_audio_language", "en"),
        },
        "status": {
            "privacyStatus": "private",
            "publishAt": entry["publish_at_utc"],
            "selfDeclaredMadeForKids": False,
            "containsSyntheticMedia": bool(entry.get("contains_synthetic_media", False)),
        },
    }

    media = MediaFileUpload(video_path, chunksize=8 * 1024 * 1024, resumable=True, mimetype="video/mp4")

    def execute_insert(req_body: dict):
        req = youtube.videos().insert(part="snippet,status", body=req_body, media_body=media)
        resp = None
        while resp is None:
            _, resp = req.next_chunk()
        return resp

    try:
        response = execute_insert(body)
    except HttpError as exc:
        if "containsSyntheticMedia" in str(exc):
            print(f"  [{key}] API schema rejected containsSyntheticMedia — retrying without field...")
            body["status"].pop("containsSyntheticMedia", None)
            response = execute_insert(body)
        else:
            raise

    video_id = response["id"]
    print(f"  [{key}] UPLOADED -> https://youtu.be/{video_id} (scheduled {entry['publish_at_utc']})")

    thumb_path = resolve_path(entry.get("thumbnail_path"))
    if thumb_path and os.path.isfile(thumb_path):
        youtube.thumbnails().set(
            videoId=video_id,
            media_body=MediaFileUpload(thumb_path),
        ).execute()
        print(f"  [{key}] Thumbnail set: {entry['thumbnail_path']}")

    srt_path = resolve_path(entry.get("captions_srt_path"))
    if srt_path and os.path.isfile(srt_path):
        youtube.captions().insert(
            part="snippet",
            body={
                "snippet": {
                    "videoId": video_id,
                    "language": "en",
                    "name": "English",
                    "isDraft": False,
                }
            },
            media_body=MediaFileUpload(srt_path, mimetype="application/octet-stream"),
        ).execute()
        print(f"  [{key}] English captions uploaded: {entry['captions_srt_path']}")

    return {"key": key, "video_id": video_id, "url": f"https://youtu.be/{video_id}", "publish_at_utc": entry["publish_at_utc"]}


def main() -> None:
    ap = argparse.ArgumentParser(description="Upload & schedule Coldframe Docs YouTube videos.")
    ap.add_argument("--manifest", required=True, help="Path to epXX/publish_manifest.json")
    ap.add_argument("--client-secret", default=DEFAULT_CLIENT_SECRET)
    ap.add_argument("--token", default=DEFAULT_TOKEN)
    ap.add_argument("--dry-run", action="store_true", help="Validate manifest & limits without API calls")
    ap.add_argument("--strict-media", action="store_true", help="In --dry-run, fail if MP4s are not rendered yet")
    args = ap.parse_args()

    manifest_path = resolve_path(args.manifest)
    if not manifest_path or not os.path.isfile(manifest_path):
        print(f"ERROR: Manifest not found: {args.manifest}", file=sys.stderr)
        sys.exit(1)

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    require_media = (not args.dry_run) or args.strict_media
    errors = validate_manifest(manifest, require_media=require_media)

    print(f"=== YouTube Manifest Validation ({args.manifest}) ===")
    for entry in manifest.get("youtube", []):
        tags = entry.get("tags", [])
        print(
            f"  [{entry.get('key')}] title={len(entry.get('title', ''))}/100 chars | "
            f"tags={total_tags_chars(tags)}/500 chars | publishAt={entry.get('publish_at_utc')}"
        )

    if errors:
        print("VALIDATION FAILED:", file=sys.stderr)
        for e in errors:
            print(f"  ERROR: {e}", file=sys.stderr)
        sys.exit(1)

    if args.dry_run:
        print("DRY_RUN_OK: YouTube manifest metadata, limits, and timestamps validated (0 API calls made).")
        return

    youtube = get_authenticated_youtube(args.client_secret, args.token)
    results = []
    for entry in manifest["youtube"]:
        results.append(upload_one_video(youtube, entry))

    print("YOUTUBE_UPLOAD_COMPLETE:")
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
