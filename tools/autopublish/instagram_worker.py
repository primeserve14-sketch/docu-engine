#!/usr/bin/env python3
"""Coldframe Docs — Instagram Reels Auto-Publisher Worker (Meta Graph API v25.0).

Reads `tools/autopublish/instagram_schedule_queue.json`, finds any `"pending"`
item with `publish_at_utc <= now(UTC)`, and executes the official 3-step Reels flow:
  1) POST https://graph.facebook.com/v25.0/{IG_USER_ID}/media
  2) Poll GET https://graph.facebook.com/v25.0/{creation_id}?fields=status_code,status
     until FINISHED (with timeout & clear error logging)
  3) POST https://graph.facebook.com/v25.0/{IG_USER_ID}/media_publish

Updates queue JSON with `status: "published"` and `ig_media_id`.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
from datetime import datetime, timezone

GRAPH_API_BASE = "https://graph.facebook.com/v25.0"
DEFAULT_QUEUE = os.path.join(os.path.dirname(__file__), "instagram_schedule_queue.json")


def parse_utc(ts: str) -> datetime:
    dt = datetime.fromisoformat(ts.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        raise ValueError(f"Missing timezone in timestamp: {ts}")
    return dt.astimezone(timezone.utc)


def publish_reel(
    ig_user_id: str,
    access_token: str,
    video_url: str,
    caption: str,
    poll_interval_sec: int = 10,
    timeout_sec: int = 300,
) -> str:
    import requests

    # Step 1: Create REELS media container
    create_resp = requests.post(
        f"{GRAPH_API_BASE}/{ig_user_id}/media",
        data={
            "media_type": "REELS",
            "video_url": video_url,
            "caption": caption,
            "share_to_feed": "true",
            "access_token": access_token,
        },
        timeout=60,
    )
    if create_resp.status_code >= 400:
        raise RuntimeError(f"Container creation failed ({create_resp.status_code}): {create_resp.text}")
    creation_id = create_resp.json().get("id")
    if not creation_id:
        raise RuntimeError(f"No creation_id returned: {create_resp.text}")
    print(f"  Created container id={creation_id}; polling status...")

    # Step 2: Poll container status until FINISHED
    deadline = time.monotonic() + timeout_sec
    while time.monotonic() < deadline:
        status_resp = requests.get(
            f"{GRAPH_API_BASE}/{creation_id}",
            params={"fields": "status_code,status", "access_token": access_token},
            timeout=30,
        )
        if status_resp.status_code >= 400:
            raise RuntimeError(f"Status poll failed ({status_resp.status_code}): {status_resp.text}")
        payload = status_resp.json()
        code = payload.get("status_code", "")
        print(f"    status_code={code}")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Instagram container failed: {payload}")
        time.sleep(poll_interval_sec)
    else:
        raise TimeoutError(f"Container {creation_id} did not reach FINISHED within {timeout_sec}s")

    # Step 3: Publish container
    pub_resp = requests.post(
        f"{GRAPH_API_BASE}/{ig_user_id}/media_publish",
        data={"creation_id": creation_id, "access_token": access_token},
        timeout=60,
    )
    if pub_resp.status_code >= 400:
        raise RuntimeError(f"media_publish failed ({pub_resp.status_code}): {pub_resp.text}")
    ig_media_id = pub_resp.json().get("id")
    if not ig_media_id:
        raise RuntimeError(f"No ig_media_id returned: {pub_resp.text}")
    return str(ig_media_id)


def main() -> None:
    ap = argparse.ArgumentParser(description="Publish due Instagram Reels via Meta Graph API v25.0.")
    ap.add_argument("--queue", default=DEFAULT_QUEUE)
    ap.add_argument("--dry-run", action="store_true", help="Inspect due items without calling Graph API")
    ap.add_argument("--timeout", type=int, default=300, help="Container polling timeout seconds")
    args = ap.parse_args()

    if not os.path.isfile(args.queue):
        print(f"Queue file missing ({args.queue}); nothing to process.")
        return

    with open(args.queue, "r", encoding="utf-8") as f:
        queue = json.load(f)

    now_utc = datetime.now(timezone.utc)
    due = [
        item for item in queue
        if item.get("status") == "pending" and parse_utc(item["publish_at_utc"]) <= now_utc
    ]
    pending_future = [
        item for item in queue
        if item.get("status") == "pending" and parse_utc(item["publish_at_utc"]) > now_utc
    ]
    print(f"IG Worker @ {now_utc.strftime('%Y-%m-%dT%H:%M:%SZ')} | due={len(due)} | future_pending={len(pending_future)} | total={len(queue)}")

    if not due:
        return

    if args.dry_run:
        for item in due:
            print(f"  DRY_RUN would publish [{item['id']}] -> {item['video_url']}")
        return

    ig_user_id = os.environ.get("IG_USER_ID", "").strip()
    access_token = os.environ.get("IG_ACCESS_TOKEN", "").strip()
    if not ig_user_id or not access_token:
        print("ERROR: IG_USER_ID and IG_ACCESS_TOKEN environment secrets are required.", file=sys.stderr)
        sys.exit(1)

    changed = False
    failures = 0
    for item in due:
        rid = item.get("id", "unknown")
        print(f"Publishing [{rid}] (scheduled {item['publish_at_utc']})...")
        try:
            ig_media_id = publish_reel(
                ig_user_id=ig_user_id,
                access_token=access_token,
                video_url=item["video_url"],
                caption=item["caption"],
                timeout_sec=args.timeout,
            )
            item["status"] = "published"
            item["ig_media_id"] = ig_media_id
            item["published_at_utc"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
            item.pop("last_error", None)
            print(f"  PUBLISHED [{rid}] -> ig_media_id={ig_media_id}")
            changed = True
        except Exception as exc:
            item["last_error"] = str(exc)
            item["last_attempt_utc"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
            print(f"  ERROR [{rid}]: {exc}", file=sys.stderr)
            failures += 1
            changed = True

    if changed:
        with open(args.queue, "w", encoding="utf-8") as f:
            json.dump(queue, f, indent=2)

    if failures:
        sys.exit(1)


if __name__ == "__main__":
    main()
