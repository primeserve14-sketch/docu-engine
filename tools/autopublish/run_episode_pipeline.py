#!/usr/bin/env python3
"""Coldframe Docs — Master One-Command Episode Pipeline Orchestrator.

Enforces the strict 3-layer Pre-Upload Safety Gate:
  Render -> Pre-Upload Critic (qa_report.json) -> Visual Preview (PREVIEW_BEFORE_UPLOAD.html)
  -> HARD HUMAN APPROVAL LOCK (approval_state.json = "AWAITING_USER_APPROVAL").

Uploads ONLY execute when:
  - qa_report.json overall_status == "PASS" (never "FAIL"), AND
  - user explicitly passes `--approve` OR approves via `--telegram-approve`.

Usage:
  python3 tools/autopublish/run_episode_pipeline.py \\
    --ep ep02 --start-date YYYY-MM-DD [--render] [--upload-yt] [--queue-ig] \\
    [--approve | --telegram-approve] [--dry-run]
"""
from __future__ import annotations

import argparse
import glob
import json
import os
import subprocess
import sys
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
sys.path.insert(0, SCRIPT_DIR)
from schedule_calculator import calculate_schedule  # noqa: E402

EPISODE_DIRS = {
    "ep02": {
        "audio_dir": "my-docu-engine/public/episodes/ep02_500k_paycheck/audio",
        "broll_dir": "my-docu-engine/public/episodes/ep02_500k_paycheck/broll",
        "render_script": "my-docu-engine/scripts/ep02_render_and_qa.sh",
        "vo_stems": ["ep02_long_vo", "ep02_short_01_vo", "ep02_short_02_vo", "ep02_short_03_vo"],
        "intro_gif": "coldframe_intro.gif",
    }
}


def find_audio(audio_dir: str, stem: str) -> str | None:
    for ext in ("mp3", "wav", "m4a", "flac"):
        matches = glob.glob(os.path.join(audio_dir, f"{stem}.{ext}"))
        if matches:
            return matches[0]
    return None


def verify_render_inputs(ep: str, dry_run: bool) -> bool:
    cfg = EPISODE_DIRS.get(ep)
    if not cfg:
        print(f"ERROR: No render config registered for episode '{ep}'.", file=sys.stderr)
        return False

    audio_dir = os.path.join(REPO_ROOT, cfg["audio_dir"])
    broll_dir = os.path.join(REPO_ROOT, cfg["broll_dir"])
    missing = []

    for stem in cfg["vo_stems"]:
        found = find_audio(audio_dir, stem)
        if found:
            print(f"  OK VO: {os.path.relpath(found, REPO_ROOT)}")
        else:
            missing.append(f"{cfg['audio_dir']}/{stem}.(mp3|wav)")

    gif_path = os.path.join(broll_dir, cfg["intro_gif"])
    if os.path.isfile(gif_path):
        print(f"  OK GIF: {cfg['broll_dir']}/{cfg['intro_gif']}")
    else:
        missing.append(f"{cfg['broll_dir']}/{cfg['intro_gif']}")

    if missing:
        prefix = "WARN (dry-run)" if dry_run else "ERROR"
        print(f"  {prefix}: Missing Stage 2 render inputs:")
        for m in missing:
            print(f"    - {m}")
        return dry_run
    return True


def apply_schedule_to_manifest(manifest: dict, schedule: dict) -> dict:
    slots = schedule["slots"]
    manifest["schedule"] = schedule

    for entry in manifest.get("youtube", []):
        key = entry.get("key")
        if key in slots:
            entry["publish_at_utc"] = slots[key]["utc"]
            entry["publish_at_ist"] = slots[key]["ist"]

    for reel in manifest.get("instagram_reels", []):
        slot_key = reel.get("slot") or reel.get("key")
        if slot_key in slots:
            reel["publish_at_utc"] = slots[slot_key]["utc"]
            reel["publish_at_ist"] = slots[slot_key]["ist"]
    return manifest


def write_approval_state(ep_dir: str, ep: str, status: str, qa_status: str, method: str) -> str:
    state_path = os.path.join(ep_dir, "approval_state.json")
    payload = {
        "episode": ep,
        "status": status,
        "qa_overall_status": qa_status,
        "approval_method": method,
        "preview_html": os.path.relpath(os.path.join(ep_dir, "PREVIEW_BEFORE_UPLOAD.html"), REPO_ROOT),
        "updated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    with open(state_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
    return state_path


def main() -> None:
    ap = argparse.ArgumentParser(description="Coldframe Docs end-to-end render + QA critic + approval + publish runner.")
    ap.add_argument("--ep", required=True, help="Episode folder/id, e.g. ep02")
    ap.add_argument("--start-date", required=True, help="Day 1 date (YYYY-MM-DD, IST)")
    ap.add_argument("--render", action="store_true", help="Verify VO/GIF, align Whisper, render 4 MP4s + SRT + QA")
    ap.add_argument("--upload-yt", action="store_true", help="Upload & schedule all 4 YouTube videos (requires approval)")
    ap.add_argument("--queue-ig", action="store_true", help="Host Reels & append to Instagram cron queue (requires approval)")
    approval_grp = ap.add_mutually_exclusive_group()
    approval_grp.add_argument("--approve", action="store_true", help="Explicit human approval after reviewing PREVIEW_BEFORE_UPLOAD.html")
    approval_grp.add_argument("--telegram-approve", action="store_true", help="Request inline APPROVE/DECLINE on phone via Telegram Bot API")
    ap.add_argument("--dry-run", action="store_true", help="Validate everything without modifying files or calling APIs")
    args = ap.parse_args()

    ep = args.ep.strip().lower()
    ep_dir = os.path.join(REPO_ROOT, ep)
    manifest_path = os.path.join(ep_dir, "publish_manifest.json")
    if not os.path.isfile(manifest_path):
        print(f"ERROR: Missing manifest: {manifest_path}", file=sys.stderr)
        sys.exit(1)

    schedule = calculate_schedule(args.start_date)
    print(f"=== Coldframe Docs Pipeline [{ep.upper()}] (Day 1 = {args.start_date} IST, dry_run={args.dry_run}) ===")
    for _, info in schedule["slots"].items():
        print(f"  Day {info['day']} | {info['ist_human']} ({info['utc']}) -> {info['label']}")

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    manifest = apply_schedule_to_manifest(manifest, schedule)

    if args.dry_run:
        active_manifest = os.path.join(ep_dir, f".dryrun_publish_manifest.json")
        with open(active_manifest, "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2)
    else:
        with open(manifest_path, "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2)
        active_manifest = manifest_path
        print(f"Updated timestamps in {os.path.relpath(manifest_path, REPO_ROOT)}")

    try:
        # Step 1: Optional Render + Whisper + SRT + Chapters + QA
        if args.render:
            print("\n--- Step 1: Render & QA ---")
            if not verify_render_inputs(ep, dry_run=args.dry_run):
                sys.exit(1)
            if args.dry_run:
                print(f"  DRY_RUN would execute: bash {EPISODE_DIRS[ep]['render_script']}")
            else:
                subprocess.check_call(["bash", os.path.join(REPO_ROOT, EPISODE_DIRS[ep]["render_script"])], cwd=REPO_ROOT)

        # Step 2: MANDATORY Layer 1 — Automated Pre-Upload Critic
        print("\n--- Step 2: Layer 1 Pre-Upload Critic Gate ---")
        critic_cmd = [sys.executable, os.path.join(SCRIPT_DIR, "pre_upload_critic.py"), "--manifest", active_manifest]
        if args.dry_run:
            critic_cmd.append("--dry-run")
        critic_rc = subprocess.run(critic_cmd, cwd=REPO_ROOT).returncode

        qa_report_path = os.path.join(ep_dir, "qa_report.json")
        with open(qa_report_path, "r", encoding="utf-8") as f:
            qa_report = json.load(f)
        qa_status = qa_report.get("overall_status", "FAIL")

        # Step 3: MANDATORY Layer 2 — Visual Preview HTML Generation
        print("\n--- Step 3: Layer 2 Visual Preview Generator ---")
        preview_cmd = [
            sys.executable,
            os.path.join(SCRIPT_DIR, "preview_generator.py"),
            "--manifest", active_manifest,
            "--qa-report", qa_report_path,
        ]
        if args.dry_run:
            preview_cmd.append("--dry-run")
        subprocess.check_call(preview_cmd, cwd=REPO_ROOT)
        preview_rel = os.path.relpath(os.path.join(ep_dir, "PREVIEW_BEFORE_UPLOAD.html"), REPO_ROOT)

        # Hard QA Critic FAIL block (even if --approve was passed!)
        if critic_rc != 0 or qa_status == "FAIL":
            if not args.dry_run:
                write_approval_state(ep_dir, ep, "BLOCKED_QA_FAIL", qa_status, "qa_critic")
            print(f"\nHARD BLOCK: QA Critic returned {qa_status}. Fix issues in {ep}/qa_report.json before uploading.", file=sys.stderr)
            sys.exit(2)

        wants_upload = args.upload_yt or args.queue_ig

        # Step 4: MANDATORY Layer 3 — Hard Human Approval Lock
        if not args.dry_run:
            if not wants_upload:
                write_approval_state(ep_dir, ep, "AWAITING_USER_APPROVAL", qa_status, "none")
                print(f"\nSTOPPED SAFELY — AWAITING_USER_APPROVAL")
                print(f"  Review preview: {preview_rel}")
                print(f"  Then approve & publish:\n    python3 tools/autopublish/run_episode_pipeline.py --ep {ep} --start-date {args.start_date} --upload-yt --queue-ig --approve")
                return

            if not args.approve and not args.telegram_approve:
                write_approval_state(ep_dir, ep, "AWAITING_USER_APPROVAL", qa_status, "none")
                print(f"\nHARD APPROVAL LOCK ACTIVE — Upload blocked until explicitly approved!")
                print(f"  1) Open & inspect: {preview_rel}")
                print(f"  2) Re-run with --approve (or --telegram-approve):")
                print(f"     python3 tools/autopublish/run_episode_pipeline.py --ep {ep} --start-date {args.start_date} --upload-yt --queue-ig --approve")
                return

            if args.telegram_approve:
                print("\n--- Step 4: Layer 3 Telegram Phone Approval ---")
                tg_cmd = [
                    sys.executable,
                    os.path.join(SCRIPT_DIR, "telegram_approval.py"),
                    "--manifest", active_manifest,
                    "--qa-report", qa_report_path,
                ]
                tg_rc = subprocess.run(tg_cmd, cwd=REPO_ROOT).returncode
                if tg_rc != 0:
                    st = "DECLINED_TELEGRAM" if tg_rc == 2 else "TELEGRAM_TIMEOUT"
                    write_approval_state(ep_dir, ep, st, qa_status, "telegram")
                    print(f"\nUPLOAD ABORTED: Telegram returned {st}.", file=sys.stderr)
                    sys.exit(tg_rc)
                write_approval_state(ep_dir, ep, "APPROVED", qa_status, "telegram")
            else:
                write_approval_state(ep_dir, ep, "APPROVED", qa_status, "cli_flag")
        else:
            print(f"\n--- Step 4: Layer 3 Approval Lock (dry-run preview at {preview_rel}) ---")
            if args.telegram_approve:
                subprocess.check_call(
                    [sys.executable, os.path.join(SCRIPT_DIR, "telegram_approval.py"), "--manifest", active_manifest, "--qa-report", qa_report_path, "--dry-run"],
                    cwd=REPO_ROOT,
                )
            elif not args.approve:
                print("  DRY_RUN: Would save approval_state.json = 'AWAITING_USER_APPROVAL' and STOP before upload.")

        # Step 5: Upload & Queue (ONLY reached when dry_run OR explicitly approved & QA PASS!)
        if args.upload_yt:
            print("\n--- Step 5A: YouTube Data API v3 Upload & Schedule ---")
            cmd = [sys.executable, os.path.join(SCRIPT_DIR, "youtube_auto_uploader.py"), "--manifest", active_manifest]
            if args.dry_run:
                cmd.append("--dry-run")
            subprocess.check_call(cmd, cwd=REPO_ROOT)

        if args.queue_ig:
            print("\n--- Step 5B: Instagram Reels Queue Builder ---")
            cmd = [sys.executable, os.path.join(SCRIPT_DIR, "instagram_queue_builder.py"), "--manifest", active_manifest]
            if args.dry_run:
                cmd.append("--dry-run")
            subprocess.check_call(cmd, cwd=REPO_ROOT)

        print(f"\nPIPELINE_{'DRY_RUN_' if args.dry_run else ''}OK for {ep.upper()}!")
    finally:
        if args.dry_run and os.path.isfile(active_manifest) and active_manifest != manifest_path:
            os.remove(active_manifest)


if __name__ == "__main__":
    main()
