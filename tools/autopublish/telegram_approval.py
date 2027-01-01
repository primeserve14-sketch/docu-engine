#!/usr/bin/env python3
"""Coldframe Docs — Optional Layer 3B: Telegram Phone APPROVE / DECLINE Gate.

Reads `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` from environment or repo `.env`
(strictly gitignored). Sends QA summary, schedule times (IST & EST), thumbnail /
contact sheet photos, and inline `APPROVE` / `DECLINE` buttons. Polls until the
user taps a button:
  - Exit 0 on APPROVE
  - Exit 2 on DECLINE
  - Exit 3 on timeout
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
from datetime import datetime, timedelta, timezone

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
IST = timezone(timedelta(hours=5, minutes=30), name="IST")
EST = timezone(timedelta(hours=-5), name="EST")


def load_dotenv(path: str) -> None:
    if not os.path.isfile(path):
        return
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            s = line.strip()
            if not s or s.startswith("#") or "=" not in s:
                continue
            k, v = s.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def fmt_ist_est(utc_iso: str) -> str:
    if not utc_iso:
        return "TBD"
    dt = datetime.fromisoformat(utc_iso.replace("Z", "+00:00")).astimezone(timezone.utc)
    return f"{dt.astimezone(IST).strftime('%b %d %H:%M IST')} / {dt.astimezone(EST).strftime('%I:%M %p EST')}"


def build_summary_text(manifest: dict, qa_report: dict) -> str:
    ep = str(manifest.get("episode", "epXX")).upper()
    lines = [
        f"Coldframe Docs {ep} — Pre-Upload Approval",
        f"QA Critic: {qa_report.get('overall_status', 'UNKNOWN')}",
        "",
        "Schedule (IST / EST):",
    ]
    for v in manifest.get("youtube", []):
        lines.append(f"• {v.get('key')}: {fmt_ist_est(v.get('publish_at_utc', ''))}")
    lines.append("")
    lines.append(f"Title: {manifest.get('series_title', '')}")
    return "\n".join(lines)


def send_approval_and_wait(manifest_path: str, qa_report_path: str, timeout_sec: int = 1800, dry_run: bool = False) -> str:
    load_dotenv(os.path.join(REPO_ROOT, ".env"))
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    with open(qa_report_path, "r", encoding="utf-8") as f:
        qa = json.load(f)

    ep = str(manifest.get("episode", "epXX"))
    summary = build_summary_text(manifest, qa)
    if dry_run:
        print("=== Telegram Approval Dry-Run ===")
        print(summary)
        configured = bool(os.environ.get("TELEGRAM_BOT_TOKEN") and os.environ.get("TELEGRAM_CHAT_ID"))
        print(f"Credentials configured: {configured}")
        return "DRY_RUN"

    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    if not token or not chat_id:
        raise RuntimeError("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in environment/.env")

    import requests

    api = f"https://api.telegram.org/bot{token}"

    # Send thumbnail/contact sheet photos if available
    ep_dir = os.path.dirname(manifest_path)
    for rel_img in [
        next((v.get("thumbnail_or_cover") for v in qa.get("videos", []) if v.get("key") == "long"), None),
        next(((v.get("contact_sheet") or {}).get("path") for v in qa.get("videos", []) if v.get("key") == "long"), None),
    ]:
        if not rel_img:
            continue
        img_abs = os.path.normpath(os.path.join(REPO_ROOT, rel_img))
        if os.path.isfile(img_abs):
            with open(img_abs, "rb") as fh:
                requests.post(
                    f"{api}/sendPhoto",
                    data={"chat_id": chat_id, "caption": f"{ep.upper()} QA: {os.path.basename(img_abs)}"},
                    files={"photo": fh},
                    timeout=60,
                )

    keyboard = {
        "inline_keyboard": [
            [
                {"text": "✅ APPROVE & UPLOAD", "callback_data": f"approve:{ep}"},
                {"text": "❌ DECLINE", "callback_data": f"decline:{ep}"},
            ]
        ]
    }
    resp = requests.post(
        f"{api}/sendMessage",
        json={"chat_id": chat_id, "text": summary, "reply_markup": keyboard},
        timeout=30,
    )
    resp.raise_for_status()
    msg_id = resp.json()["result"]["message_id"]
    print(f"Sent Telegram approval prompt (msg_id={msg_id}). Waiting up to {timeout_sec}s...")

    offset = 0
    deadline = time.monotonic() + timeout_sec
    while time.monotonic() < deadline:
        upd = requests.get(f"{api}/getUpdates", params={"timeout": 25, "offset": offset}, timeout=35).json()
        for item in upd.get("result", []):
            offset = item["update_id"] + 1
            cb = item.get("callback_query")
            if not cb:
                continue
            if str(cb.get("message", {}).get("chat", {}).get("id")) != str(chat_id):
                continue
            data = str(cb.get("data", ""))
            if data == f"approve:{ep}":
                requests.post(f"{api}/answerCallbackQuery", json={"callback_query_id": cb["id"], "text": "Approved! Starting upload."})
                requests.post(f"{api}/editMessageText", json={"chat_id": chat_id, "message_id": msg_id, "text": f"{summary}\n\nSTATUS: ✅ APPROVED"})
                return "APPROVED"
            if data == f"decline:{ep}":
                requests.post(f"{api}/answerCallbackQuery", json={"callback_query_id": cb["id"], "text": "Declined. Upload aborted."})
                requests.post(f"{api}/editMessageText", json={"chat_id": chat_id, "message_id": msg_id, "text": f"{summary}\n\nSTATUS: ❌ DECLINED"})
                return "DECLINED"
        time.sleep(2)
    return "TIMEOUT"


def main() -> None:
    ap = argparse.ArgumentParser(description="Optional Telegram inline APPROVE/DECLINE gate.")
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--qa-report")
    ap.add_argument("--timeout", type=int, default=1800)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    manifest_abs = os.path.abspath(args.manifest)
    qa_abs = os.path.abspath(args.qa_report) if args.qa_report else os.path.join(os.path.dirname(manifest_abs), "qa_report.json")
    outcome = send_approval_and_wait(manifest_abs, qa_abs, timeout_sec=args.timeout, dry_run=args.dry_run)
    print(f"TELEGRAM_RESULT: {outcome}")
    if outcome == "DECLINED":
        sys.exit(2)
    if outcome == "TIMEOUT":
        sys.exit(3)


if __name__ == "__main__":
    main()
