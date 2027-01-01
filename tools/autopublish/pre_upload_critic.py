#!/usr/bin/env python3
"""Coldframe Docs — Layer 1: Automated Pre-Upload Critic & Visual Audit Gate.

Inspects every rendered MP4 (Long + 3 Shorts) via ffprobe & ffmpeg:
  - Resolution & aspect ratio (1920x1080 Long, 1080x1920 Shorts/Reels)
  - Audio loudness (ebur128: -16.0 to -12.5 LUFS, true peak <= -1.0 dBTP)
  - Black-frame & frozen-frame detection (blackdetect, freezedetect)
  - Audio vs video stream duration drift (<= 0.5s)
  - Metadata & asset checks (title <= 100 chars, tags <= 500 chars, Long thumbnail check
    — NEVER auto-generates an ugly code thumbnail; warns clearly if missing)
  - Extracts crisp cover frame `cover_short_0X.jpg` for each Short/Reel if absent
  - Generates high-res visual contact sheets:
      * qa_long_sheet.jpg       (1 frame every 20s)
      * qa_short_01..03_sheet.jpg (1 frame every 4s)
  - Writes `<epXX>/qa_report.json` with `overall_status: "PASS" | "FAIL" | "PENDING_RENDER"`.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import subprocess
import sys
from datetime import datetime, timezone

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))

LUFS_MIN = -16.0
LUFS_MAX = -12.5
TP_MAX = -1.0
MAX_AV_DRIFT_SEC = 0.5


def resolve_path(rel_or_abs: str | None) -> str | None:
    if not rel_or_abs:
        return None
    if os.path.isabs(rel_or_abs):
        return rel_or_abs
    return os.path.normpath(os.path.join(REPO_ROOT, rel_or_abs))


def total_tags_chars(tags: list[str]) -> int:
    return sum(len(t) for t in tags) + max(0, len(tags) - 1)


def probe_streams(mp4_path: str) -> dict:
    raw = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,duration,sample_rate,channels",
            "-show_entries", "format=duration,size",
            "-of", "json",
            mp4_path,
        ],
        text=True,
    )
    return json.loads(raw)


def measure_loudness(mp4_path: str) -> dict:
    proc = subprocess.run(
        [
            "ffmpeg", "-nostats", "-i", mp4_path,
            "-filter_complex", "ebur128=peak=true",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
    )
    stderr = proc.stderr
    i_match = re.findall(r"I:\s+(-?\d+(?:\.\d+)?)\s+LUFS", stderr)
    tp_match = re.findall(r"Peak:\s+(-?\d+(?:\.\d+)?)\s+dBFS", stderr)
    if not i_match:
        return {"integrated_lufs": None, "true_peak_db": None, "raw_tail": "\n".join(stderr.splitlines()[-10:])}
    return {
        "integrated_lufs": float(i_match[-1]),
        "true_peak_db": float(tp_match[-1]) if tp_match else None,
    }


def detect_black_and_freeze(mp4_path: str) -> tuple[list[dict], list[dict]]:
    proc = subprocess.run(
        [
            "ffmpeg", "-nostats", "-i", mp4_path,
            "-vf", "blackdetect=d=0.4:pix_th=0.10,freezedetect=n=0.003:d=2.5",
            "-an", "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
    )
    stderr = proc.stderr
    blacks = []
    for m in re.finditer(r"black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)", stderr):
        blacks.append({"start": float(m.group(1)), "end": float(m.group(2)), "duration": float(m.group(3))})

    freezes = []
    for m in re.finditer(r"freeze_start:\s*([\d.]+).*?freeze_duration:\s*([\d.]+)", stderr, re.S):
        freezes.append({"start": float(m.group(1)), "duration": float(m.group(2))})
    return blacks, freezes


def generate_contact_sheet(mp4_path: str, duration_sec: float, step_sec: int, out_jpg: str, is_vertical: bool) -> dict:
    count = max(1, int(math.ceil(max(1.0, duration_sec) / step_sec)))
    cols = 4 if is_vertical else 5
    rows = max(1, int(math.ceil(count / cols)))
    scale_w = 320 if is_vertical else 420
    vf = f"fps=1/{step_sec},scale={scale_w}:-1,tile={cols}x{rows}:margin=6:padding=4:color=0x0D131C"
    subprocess.check_call(
        ["ffmpeg", "-y", "-v", "error", "-i", mp4_path, "-vf", vf, "-frames:v", "1", "-q:v", "3", out_jpg]
    )
    return {"path": os.path.relpath(out_jpg, REPO_ROOT), "step_sec": step_sec, "grid": f"{cols}x{rows}", "samples": count}


def extract_short_cover(mp4_path: str, out_jpg: str, at_sec: float = 1.2) -> str:
    subprocess.check_call(
        ["ffmpeg", "-y", "-v", "error", "-ss", f"{at_sec:.2f}", "-i", mp4_path, "-frames:v", "1", "-q:v", "2", out_jpg]
    )
    return os.path.relpath(out_jpg, REPO_ROOT)


def audit_video(entry: dict, ep_dir: str, dry_run: bool) -> dict:
    key = entry["key"]
    is_long = key == "long" or entry.get("kind") == "long"
    expected_w, expected_h = (1920, 1080) if is_long else (1080, 1920)
    video_path = resolve_path(entry.get("video_path"))
    title = str(entry.get("title", "")).strip()
    tags = entry.get("tags", [])

    issues: list[str] = []
    warnings: list[str] = []

    # Metadata checks (run even in dry-run)
    if not title:
        issues.append("Empty title")
    elif len(title) > 100:
        issues.append(f"Title exceeds 100 chars ({len(title)})")

    tchars = total_tags_chars(tags) if isinstance(tags, list) else 999
    if tchars > 500:
        issues.append(f"Tags exceed 500 chars ({tchars})")

    # Thumbnail / cover check (never auto-generate ugly code thumbnail for Long!)
    thumb_path = resolve_path(entry.get("thumbnail_path"))
    cover_info = None
    if is_long:
        if thumb_path and os.path.isfile(thumb_path):
            cover_info = os.path.relpath(thumb_path, REPO_ROOT)
        else:
            warnings.append(
                f"MISSING LONG THUMBNAIL: '{entry.get('thumbnail_path') or 'thumbnail.png'}'. "
                "Add a designed high-CTR thumbnail manually (critic never auto-generates ugly code thumbnails)."
            )

    srt_path = resolve_path(entry.get("captions_srt_path"))
    srt_exists = bool(srt_path and os.path.isfile(srt_path) and os.path.getsize(srt_path) > 0)
    if not srt_exists:
        warnings.append(f"SRT captions not staged yet: {entry.get('captions_srt_path')}")

    result = {
        "key": key,
        "kind": "long" if is_long else "short",
        "title": title,
        "title_len": len(title),
        "tags_len": tchars,
        "video_path": entry.get("video_path"),
        "expected_resolution": f"{expected_w}x{expected_h}",
        "resolution": None,
        "duration_sec": None,
        "av_drift_sec": None,
        "integrated_lufs": None,
        "true_peak_db": None,
        "black_frames": [],
        "frozen_frames": [],
        "srt_ready": srt_exists,
        "thumbnail_or_cover": cover_info,
        "contact_sheet": None,
        "status": "PENDING_RENDER",
        "issues": issues,
        "warnings": warnings,
    }

    if not video_path or not os.path.isfile(video_path):
        if dry_run:
            warnings.append(f"MP4 not rendered yet (skipped media probe in dry-run): {entry.get('video_path')}")
            result["status"] = "FAIL" if issues else "PENDING_RENDER"
            return result
        issues.append(f"Missing rendered MP4: {entry.get('video_path')}")
        result["status"] = "FAIL"
        return result

    # Real ffprobe + ffmpeg inspection
    meta = probe_streams(video_path)
    streams = meta.get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)
    fmt_dur = float(meta.get("format", {}).get("duration", 0.0))
    result["duration_sec"] = round(fmt_dur, 3)

    if not v_stream:
        issues.append("No video stream found")
    else:
        w, h = int(v_stream.get("width", 0)), int(v_stream.get("height", 0))
        result["resolution"] = f"{w}x{h}"
        if (w, h) != (expected_w, expected_h):
            issues.append(f"Wrong resolution {w}x{h}, expected {expected_w}x{expected_h}")

    if not a_stream:
        issues.append("No audio stream found")
    else:
        v_dur = float(v_stream.get("duration") or fmt_dur) if v_stream else fmt_dur
        a_dur = float(a_stream.get("duration") or fmt_dur)
        drift = abs(v_dur - a_dur)
        result["av_drift_sec"] = round(drift, 3)
        if drift > MAX_AV_DRIFT_SEC:
            issues.append(f"Audio/video duration drift {drift:.3f}s exceeds {MAX_AV_DRIFT_SEC}s")

    loud = measure_loudness(video_path)
    result["integrated_lufs"] = loud["integrated_lufs"]
    result["true_peak_db"] = loud["true_peak_db"]
    if loud["integrated_lufs"] is None:
        issues.append("Could not measure integrated LUFS via ebur128")
    elif not (LUFS_MIN <= loud["integrated_lufs"] <= LUFS_MAX):
        issues.append(f"Loudness {loud['integrated_lufs']:.2f} LUFS outside [{LUFS_MIN}, {LUFS_MAX}] LUFS")
    if loud["true_peak_db"] is not None and loud["true_peak_db"] > TP_MAX:
        issues.append(f"True peak {loud['true_peak_db']:.2f} dBTP exceeds {TP_MAX} dBTP")

    blacks, freezes = detect_black_and_freeze(video_path)
    result["black_frames"] = blacks
    result["frozen_frames"] = freezes
    if blacks:
        issues.append(f"Detected {len(blacks)} black segment(s) >= 0.4s")
    if freezes:
        warnings.append(f"Detected {len(freezes)} frozen segment(s) >= 2.5s — inspect contact sheet")

    # Contact sheet generation
    sheet_name = "qa_long_sheet.jpg" if is_long else f"qa_{key}_sheet.jpg"
    step_sec = 20 if is_long else 4
    result["contact_sheet"] = generate_contact_sheet(
        video_path, fmt_dur, step_sec, os.path.join(ep_dir, sheet_name), is_vertical=not is_long
    )

    # Extract crisp cover frame for Shorts/Reels if no custom cover exists
    if not is_long:
        custom_cover = resolve_path(entry.get("cover_path"))
        if custom_cover and os.path.isfile(custom_cover):
            result["thumbnail_or_cover"] = os.path.relpath(custom_cover, REPO_ROOT)
        else:
            cover_out = os.path.join(ep_dir, f"cover_{key}.jpg")
            result["thumbnail_or_cover"] = extract_short_cover(video_path, cover_out, at_sec=min(1.2, max(0.2, fmt_dur * 0.1)))

    result["status"] = "FAIL" if issues else "PASS"
    return result


def run_critic(manifest_path: str, dry_run: bool = False) -> dict:
    abs_manifest = resolve_path(manifest_path)
    if not abs_manifest or not os.path.isfile(abs_manifest):
        raise FileNotFoundError(f"Manifest not found: {manifest_path}")
    ep_dir = os.path.dirname(abs_manifest)

    with open(abs_manifest, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    videos = [audit_video(entry, ep_dir=ep_dir, dry_run=dry_run) for entry in manifest.get("youtube", [])]

    ig_issues = []
    for reel in manifest.get("instagram_reels", []):
        cap = str(reel.get("caption", "")).strip()
        if not cap:
            ig_issues.append(f"[{reel.get('id')}] Empty Instagram caption")
        elif len(cap) > 2200:
            ig_issues.append(f"[{reel.get('id')}] Caption exceeds 2200 chars ({len(cap)})")

    statuses = {v["status"] for v in videos}
    if "FAIL" in statuses or ig_issues:
        overall = "FAIL"
    elif "PENDING_RENDER" in statuses:
        overall = "PENDING_RENDER"
    else:
        overall = "PASS"

    reasons = []
    for v in videos:
        for iss in v["issues"]:
            reasons.append(f"[{v['key']}] {iss}")
    reasons.extend(ig_issues)

    report = {
        "episode": manifest.get("episode", os.path.basename(ep_dir)),
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "dry_run": dry_run,
        "overall_status": overall,
        "fail_reasons": reasons,
        "thresholds": {
            "lufs_range": [LUFS_MIN, LUFS_MAX],
            "true_peak_max_dbtp": TP_MAX,
            "av_drift_max_sec": MAX_AV_DRIFT_SEC,
            "long_resolution": "1920x1080",
            "short_resolution": "1080x1920",
        },
        "videos": videos,
    }

    report_path = os.path.join(ep_dir, "qa_report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    return report


def main() -> None:
    ap = argparse.ArgumentParser(description="Coldframe Docs Pre-Upload Critic & Visual Audit Gate.")
    ap.add_argument("--manifest", required=True, help="Path to epXX/publish_manifest.json")
    ap.add_argument("--dry-run", action="store_true", help="Allow unrendered MP4s while still checking metadata & paths")
    args = ap.parse_args()

    report = run_critic(args.manifest, dry_run=args.dry_run)
    print(f"=== Pre-Upload Critic [{report['episode'].upper()}] -> {report['overall_status']} ===")
    for v in report["videos"]:
        print(
            f"  [{v['key']:8s}] {v['status']:14s} | res={v['resolution'] or 'pending':>9s} | "
            f"lufs={str(v['integrated_lufs']) if v['integrated_lufs'] is not None else 'n/a':>6s} | "
            f"tp={str(v['true_peak_db']) if v['true_peak_db'] is not None else 'n/a':>5s} | "
            f"blacks={len(v['black_frames'])} | freezes={len(v['frozen_frames'])}"
        )
        for w in v["warnings"]:
            print(f"      WARN: {w}")
        for iss in v["issues"]:
            print(f"      FAIL: {iss}")
    for r in report["fail_reasons"]:
        print(f"  BLOCK: {r}", file=sys.stderr)

    if report["overall_status"] == "FAIL":
        sys.exit(2)


if __name__ == "__main__":
    main()
