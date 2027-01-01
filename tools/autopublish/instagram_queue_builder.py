#!/usr/bin/env python3
"""Coldframe Docs — Instagram Reels Queue Builder.

Uploads the 3 vertical 9:16 Reels MP4s from `<epXX>/publish_manifest.json` to a
GitHub Release tag (e.g., `media-ep02`) via `gh release` to obtain direct public
HTTPS `video_url`s (or uses existing public HTTPS `video_url`s when provided),
and appends entries to `tools/autopublish/instagram_schedule_queue.json`.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DEFAULT_QUEUE = os.path.join(os.path.dirname(__file__), "instagram_schedule_queue.json")


def resolve_path(rel_or_abs: str | None) -> str | None:
    if not rel_or_abs:
        return None
    if os.path.isabs(rel_or_abs):
        return rel_or_abs
    return os.path.normpath(os.path.join(REPO_ROOT, rel_or_abs))


def ensure_release_and_upload(tag: str, mp4_path: str, title: str) -> str:
    """Create GitHub Release if missing, upload MP4 asset (--clobber), return direct HTTPS URL."""
    check = subprocess.run(
        ["gh", "release", "view", tag],
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
    )
    if check.returncode != 0:
        subprocess.check_call(
            [
                "gh", "release", "create", tag,
                "--title", title,
                "--notes", f"Auto-staged vertical Reels media assets for {tag} (Instagram Graph API v25.0).",
                "--latest=false",
            ],
            cwd=REPO_ROOT,
        )

    subprocess.check_call(
        ["gh", "release", "upload", tag, mp4_path, "--clobber"],
        cwd=REPO_ROOT,
    )

    asset_name = os.path.basename(mp4_path)
    out = subprocess.check_output(
        ["gh", "release", "view", tag, "--json", "assets"],
        cwd=REPO_ROOT,
        text=True,
    )
    assets = json.loads(out).get("assets", [])
    for a in assets:
        if a.get("name") == asset_name and a.get("url"):
            return str(a["url"])
    raise RuntimeError(f"Uploaded asset {asset_name} not found in release {tag}!")


def load_queue(queue_path: str) -> list[dict]:
    if not os.path.isfile(queue_path):
        return []
    with open(queue_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data, list):
        raise ValueError(f"Queue file {queue_path} must contain a JSON array.")
    return data


def main() -> None:
    ap = argparse.ArgumentParser(description="Queue 3 Instagram Reels for scheduled GitHub Actions publishing.")
    ap.add_argument("--manifest", required=True, help="Path to epXX/publish_manifest.json")
    ap.add_argument("--queue", default=DEFAULT_QUEUE, help="Path to instagram_schedule_queue.json")
    ap.add_argument("--release-tag", help="Override GitHub Release tag (default: media-<episode>)")
    ap.add_argument("--dry-run", action="store_true", help="Validate Reels metadata & queue output without uploading")
    args = ap.parse_args()

    manifest_path = resolve_path(args.manifest)
    if not manifest_path or not os.path.isfile(manifest_path):
        print(f"ERROR: Manifest not found: {args.manifest}", file=sys.stderr)
        sys.exit(1)

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    ep = str(manifest.get("episode", "epXX")).strip()
    tag = args.release_tag or f"media-{ep}"
    reels = manifest.get("instagram_reels", [])
    if not isinstance(reels, list) or len(reels) == 0:
        print("ERROR: Manifest missing non-empty 'instagram_reels' array.", file=sys.stderr)
        sys.exit(1)

    queue = load_queue(args.queue)
    by_id = {item["id"]: i for i, item in enumerate(queue) if "id" in item}

    planned = []
    for idx, reel in enumerate(reels, start=1):
        rid = str(reel.get("id") or f"{ep}_reel_{idx:02d}")
        caption = str(reel.get("caption", "")).strip()
        publish_at = str(reel.get("publish_at_utc", "")).strip()
        video_url = str(reel.get("video_url", "")).strip()
        video_path = resolve_path(reel.get("video_path"))

        if not caption:
            raise ValueError(f"[{rid}] Empty Instagram caption.")
        if len(caption) > 2200:
            raise ValueError(f"[{rid}] Instagram caption exceeds 2200 chars ({len(caption)}).")
        if not publish_at:
            raise ValueError(f"[{rid}] Missing publish_at_utc.")

        if not video_url:
            if args.dry_run:
                asset_name = os.path.basename(video_path or f"{rid}.mp4")
                video_url = f"https://github.com/primeserve14-sketch/docu-engine/releases/download/{tag}/{asset_name}"
                if not video_path or not os.path.isfile(video_path):
                    print(f"  WARN: [{rid}] Local MP4 not rendered yet: {reel.get('video_path')}")
            else:
                if not video_path or not os.path.isfile(video_path):
                    raise FileNotFoundError(f"[{rid}] Video file missing for release upload: {video_path}")
                video_url = ensure_release_and_upload(tag, video_path, title=f"Coldframe Docs {ep.upper()} Reels Media")

        if not video_url.startswith("https://"):
            raise ValueError(f"[{rid}] video_url must be public HTTPS, got: {video_url}")

        entry = {
            "id": rid,
            "episode": ep,
            "video_url": video_url,
            "caption": caption,
            "publish_at_utc": publish_at,
            "status": "pending",
        }
        planned.append(entry)

    print(f"=== Instagram Reels Queue Builder ({ep}, tag={tag}) ===")
    for item in planned:
        print(f"  [{item['id']}] publish_at={item['publish_at_utc']} | caption={len(item['caption'])}/2200 | url={item['video_url']}")

    if args.dry_run:
        print("DRY_RUN_OK: Instagram Reels queue validated (0 uploads, queue file unchanged).")
        return

    for item in planned:
        if item["id"] in by_id:
            existing = queue[by_id[item["id"]]]
            if existing.get("status") == "published":
                print(f"  SKIP [{item['id']}]: already published ({existing.get('ig_media_id')}).")
                continue
            queue[by_id[item["id"]]] = item
        else:
            queue.append(item)

    os.makedirs(os.path.dirname(args.queue), exist_ok=True)
    with open(args.queue, "w", encoding="utf-8") as f:
        json.dump(queue, f, indent=2)
    print(f"QUEUE_UPDATED: {len(planned)} Reel(s) staged -> {args.queue}")


if __name__ == "__main__":
    main()
