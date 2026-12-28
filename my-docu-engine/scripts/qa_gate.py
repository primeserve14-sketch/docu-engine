#!/usr/bin/env python3
"""STRICT 100/100 Zero-Defect automated QA Gate for rendered MP4s.
Blocks delivery on ANY single technical or editorial-motion defect (0 tolerance).

Checks:
  1. ffprobe stream specs (h264, yuv420p, 30fps, 1920x1080 or 1080x1920, aac 48kHz stereo)
  2. A/V sync delta <= 50ms
  3. Full ffmpeg bitstream decode -> 0 errors
  4. blackdetect -> 0 unintended black segments >= 0.1s
  5. loudnorm -> -14.0 +/- 1.0 LUFS and true peak <= -1.0 dBTP
  6. Static hold check -> FAIL if consecutive near-identical frames exceed 2.5s
  7. Empty dark void check -> FAIL if any sampled scene frame has > 30% pure dark void (luma < 12)
  8. Whisper trigger sync drift (--sync-manifest) -> FAIL if any trigger drifts > 150ms
  9. Wikimedia attribution check (--credits) -> FAIL if any asset lacks license/author/sourceUrl or uses NC/ND
 10. Generates 4x4 visual contact sheet for mandatory human/agent frame inspection

Usage:
  python3 scripts/qa_gate.py path/to/video.mp4 \
    [--mode 16:9|9:16] \
    [--sync-manifest src/episodes/ep01/data/sync_manifest.json] \
    [--credits public/episodes/ep01/credits.json] \
    [--require-credits] \
    [--max-static-sec 2.5] \
    [--max-void-ratio 0.30] \
    [--max-drift-ms 150] \
    [--out-dir out/qa]
"""
import argparse
import json
import os
import re
import subprocess
import sys

ALLOWED_LICENSE_RE = re.compile(r"(public domain|pd-|cc0|cc[- ]by)", re.I)
DISALLOWED_LICENSE_RE = re.compile(r"(non-commercial|\bnc\b|\bnd\b|no\s*derivatives)", re.I)


def measure_static_holds(video: str, sample_fps: float = 2.0, diff_thresh: float = 1.2) -> tuple[float, float | None]:
    """Stream lightweight 160x90 grayscale frames and find longest consecutive near-static run."""
    w, h = 160, 90
    frame_bytes = w * h
    proc = subprocess.Popen(
        [
            "ffmpeg", "-v", "error", "-i", video,
            "-vf", f"fps={sample_fps},scale={w}:{h},format=gray",
            "-f", "rawvideo", "-pix_fmt", "gray", "-",
        ],
        stdout=subprocess.PIPE,
    )
    assert proc.stdout is not None
    prev: bytes | None = None
    run_len = 0
    max_run = 0
    max_run_end_idx = 0
    idx = 0
    while True:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        if prev is not None:
            # Sample every 4th pixel for blazing speed on 10-min CPU videos (3,600 samples/frame)
            total_diff = 0
            count = 0
            for p in range(0, frame_bytes, 4):
                total_diff += abs(buf[p] - prev[p])
                count += 1
            mean_diff = total_diff / max(1, count)
            if mean_diff < diff_thresh:
                run_len += 1
                if run_len > max_run:
                    max_run = run_len
                    max_run_end_idx = idx
            else:
                run_len = 0
        prev = buf
        idx += 1
    proc.wait()
    longest_sec = max_run / sample_fps
    start_sec = max(0.0, (max_run_end_idx - max_run) / sample_fps) if max_run > 0 else None
    return round(longest_sec, 2), (round(start_sec, 2) if start_sec is not None else None)


def measure_dark_void_ratio(video: str, sample_fps: float = 0.5, luma_thresh: int = 12) -> tuple[float, float | None]:
    """Sample 320x180 grayscale frames and report worst pure-dark empty void ratio (0.0-1.0)."""
    w, h = 320, 180
    frame_bytes = w * h
    proc = subprocess.Popen(
        [
            "ffmpeg", "-v", "error", "-i", video,
            "-vf", f"fps={sample_fps},scale={w}:{h},format=gray",
            "-f", "rawvideo", "-pix_fmt", "gray", "-",
        ],
        stdout=subprocess.PIPE,
    )
    assert proc.stdout is not None
    worst_ratio = 0.0
    worst_sec: float | None = None
    idx = 0
    while True:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        dark = 0
        count = 0
        for p in range(0, frame_bytes, 2):
            if buf[p] < luma_thresh:
                dark += 1
            count += 1
        ratio = dark / max(1, count)
        if ratio > worst_ratio:
            worst_ratio = ratio
            worst_sec = round(idx / sample_fps, 2)
        idx += 1
    proc.wait()
    return round(worst_ratio, 4), worst_sec


def check_sync_manifest(path: str, max_drift_ms: float) -> tuple[list[dict], list[str]]:
    """Validate visual trigger timestamps vs mapped faster-whisper wordStartMs."""
    issues: list[str] = []
    checked: list[dict] = []
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    triggers = data.get("triggers", data if isinstance(data, list) else [])
    if not triggers:
        issues.append(f"Sync manifest {path} contains 0 triggers")
        return checked, issues
    for t in triggers:
        tid = t.get("id", "unknown")
        ws = float(t.get("wordStartMs", 0))
        vs = float(t.get("visualStartMs", 0))
        drift = abs(vs - ws)
        checked.append({"id": tid, "driftMs": round(drift, 2)})
        if drift > max_drift_ms:
            issues.append(
                f"Sync drift FAIL on '{tid}': visual {vs:.0f}ms vs word {ws:.0f}ms (drift {drift:.0f}ms > {max_drift_ms:.0f}ms)"
            )
    return checked, issues


def check_credits(path: str) -> tuple[int, list[str]]:
    """Validate Wikimedia credits.json for complete commercial-safe attribution."""
    issues: list[str] = []
    with open(path, encoding="utf-8") as f:
        items = json.load(f)
    if not isinstance(items, list) or len(items) == 0:
        issues.append(f"Credits file {path} is empty or invalid (expected non-empty JSON list)")
        return 0, issues
    for i, item in enumerate(items):
        fname = item.get("file") or item.get("title") or f"entry#{i}"
        lic = str(item.get("license", "")).strip()
        author = str(item.get("author", "")).strip()
        src_url = str(item.get("sourceUrl", "")).strip()
        if not lic:
            issues.append(f"Wikimedia attribution FAIL on '{fname}': missing license")
        elif DISALLOWED_LICENSE_RE.search(lic) or not ALLOWED_LICENSE_RE.search(lic):
            issues.append(f"Wikimedia license FAIL on '{fname}': non-commercial/unsupported license '{lic}'")
        if not author:
            issues.append(f"Wikimedia attribution FAIL on '{fname}': missing author")
        if not src_url or not src_url.startswith("http"):
            issues.append(f"Wikimedia attribution FAIL on '{fname}': missing valid sourceUrl")
    return len(items), issues


def run_pro_viewer_audit(words_path: str | None, timeline_path: str | None, kit_dir: str | None) -> tuple[dict, list[str]]:
    """Rule 7 pro_viewer_audit: caption gaps > 2.5s during speech, chapter breaks, and '?' placeholder presence."""
    issues: list[str] = []
    meta: dict = {"captionGapsOver2_5s": 0, "chapterBreaks": 0, "mysteryPlaceholderReady": False}
    breaks: list[dict] = []
    if timeline_path and os.path.exists(timeline_path):
        tl = json.load(open(timeline_path, encoding="utf-8"))
        breaks = tl.get("chapterBreaks", [])
        meta["chapterBreaks"] = len(breaks)
    if words_path and os.path.exists(words_path):
        raw = json.load(open(words_path, encoding="utf-8"))
        words = raw.get("words", raw if isinstance(raw, list) else [])
        def in_break(t0: float, t1: float) -> bool:
            return any(float(b["startSec"]) - 0.5 <= t0 <= float(b["endSec"]) + 0.5 or (t0 <= float(b["startSec"]) and t1 >= float(b["endSec"])) for b in breaks)
        gaps = []
        for i in range(len(words) - 1):
            a = float(words[i]["end"])
            b = float(words[i + 1]["start"])
            if b - a > 2.5 and not in_break(a, b):
                gaps.append({"fromSec": round(a, 2), "toSec": round(b, 2), "gapSec": round(b - a, 2)})
        meta["captionGapsOver2_5s"] = len(gaps)
        for g in gaps:
            issues.append(f"Caption gap FAIL: {g['gapSec']}s silent gap during speech at {g['fromSec']}s -> {g['toSec']}s > 2.5s")
    if kit_dir and os.path.isdir(kit_dir):
        dc = os.path.join(kit_dir, "DocuCharts.tsx")
        if os.path.exists(dc):
            txt = open(dc, encoding="utf-8").read()
            has_q = ("REVEALING..." in txt) and ("?" in txt)
            meta["mysteryPlaceholderReady"] = has_q
            if not has_q:
                issues.append("Empty multi-column void FAIL: DocuCharts.tsx missing '?' mystery placeholder")
    return meta, issues


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--mode", choices=["16:9", "9:16"], default="16:9")
    ap.add_argument("--out-dir", default="out/qa")
    ap.add_argument("--target-lufs", type=float, default=-14.0)
    ap.add_argument("--sync-manifest", default=None, help="JSON from buildSyncManifest()")
    ap.add_argument("--max-drift-ms", type=float, default=150.0)
    ap.add_argument("--credits", default=None, help="Wikimedia credits.json path")
    ap.add_argument("--require-credits", action="store_true", help="FAIL if --credits is omitted")
    ap.add_argument("--max-static-sec", type=float, default=2.5)
    ap.add_argument("--static-diff-thresh", type=float, default=1.2)
    ap.add_argument("--max-void-ratio", type=float, default=0.30)
    ap.add_argument("--void-luma-thresh", type=int, default=12)
    ap.add_argument("--pro-viewer-audit", action="store_true", help="Enforce strict -14.0 +/- 0.5 LUFS, TP <= -1.2 dBTP, caption gaps, and mystery '?' checks")
    ap.add_argument("--words", default=None, help="Whisper words JSON for caption gap check")
    ap.add_argument("--timeline", default=None, help="Episode timeline JSON for chapterBreaks check")
    ap.add_argument("--kit-dir", default=None, help="Path to src/docu16x9/ for structural audit")
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    failures: list[str] = []

    # 1. ffprobe streams
    probe_raw = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", args.video],
        text=True,
    )
    info = json.loads(probe_raw)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    if not v or not a:
        print("FAIL: Missing video or audio stream", file=sys.stderr)
        sys.exit(1)

    exp_w, exp_h = (1920, 1080) if args.mode == "16:9" else (1080, 1920)
    if v.get("codec_name") != "h264":
        failures.append(f"Video codec {v.get('codec_name')} != h264")
    if v.get("pix_fmt") != "yuv420p":
        failures.append(f"Pixel format {v.get('pix_fmt')} != yuv420p")
    if (int(v["width"]), int(v["height"])) != (exp_w, exp_h):
        failures.append(f"Resolution {v['width']}x{v['height']} != {exp_w}x{exp_h}")
    if v.get("r_frame_rate") != "30/1":
        failures.append(f"FPS {v.get('r_frame_rate')} != 30/1")
    if a.get("codec_name") != "aac":
        failures.append(f"Audio codec {a.get('codec_name')} != aac")
    if int(a.get("sample_rate", 0)) != 48000:
        failures.append(f"Audio sample rate {a.get('sample_rate')} != 48000")
    if int(a.get("channels", 0)) != 2:
        failures.append(f"Audio channels {a.get('channels')} != 2")

    v_dur = float(v.get("duration") or info["format"]["duration"])
    a_dur = float(a.get("duration") or info["format"]["duration"])
    delta_ms = abs(v_dur - a_dur) * 1000.0
    if delta_ms > 50.0:
        failures.append(f"A/V sync delta {delta_ms:.1f}ms > 50ms")

    # 2. Full decode test
    dec = subprocess.run(["ffmpeg", "-v", "error", "-i", args.video, "-f", "null", "-"], capture_output=True, text=True)
    if dec.returncode != 0 or dec.stderr.strip():
        failures.append(f"Decode errors: {dec.stderr.strip()[:300]}")

    # 3. Black frame detection
    blk = subprocess.run(
        ["ffmpeg", "-v", "info", "-i", args.video, "-vf", "blackdetect=d=0.1:pix_th=0.05", "-an", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    blacks = [ln for ln in blk.stderr.splitlines() if "black_start:" in ln]
    if blacks:
        failures.append(f"Black frames detected ({len(blacks)}): {blacks[0][:160]}")

    # 4. Loudness check
    ln_proc = subprocess.run(
        ["ffmpeg", "-i", args.video, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", ln_proc.stderr, re.S)
    lufs, tp = None, None
    if not m:
        failures.append("Could not measure loudnorm loudness")
    else:
        ln = json.loads(m.group(0))
        lufs = float(ln["input_i"])
        tp = float(ln["input_tp"])
        lufs_tol = 0.5 if args.pro_viewer_audit else 1.0
        tp_lim = -1.2 if args.pro_viewer_audit else -1.0
        if abs(lufs - args.target_lufs) > lufs_tol:
            failures.append(f"Loudness {lufs:.2f} LUFS outside {args.target_lufs} ± {lufs_tol} LUFS")
        if tp > tp_lim:
            failures.append(f"True peak {tp:.2f} dBTP > {tp_lim} dBTP")

    # 5. Static hold check
    max_static_limit = args.max_static_sec
    max_static_sec, static_at_sec = measure_static_holds(args.video, diff_thresh=args.static_diff_thresh)
    if max_static_sec > max_static_limit:
        failures.append(
            f"Static hold FAIL: {max_static_sec:.2f}s static near t={static_at_sec}s > {max_static_limit:.2f}s limit"
        )

    # 6. Empty dark void check (max 30% rule)
    worst_void_ratio, void_at_sec = measure_dark_void_ratio(args.video, luma_thresh=args.void_luma_thresh)
    if worst_void_ratio > args.max_void_ratio:
        failures.append(
            f"Empty dark void FAIL: {worst_void_ratio * 100:.1f}% dark pixels at t={void_at_sec}s > {args.max_void_ratio * 100:.0f}% limit"
        )

    # 7. Whisper trigger sync manifest check (<= 150ms drift)
    sync_checked: list[dict] = []
    if args.sync_manifest:
        if not os.path.exists(args.sync_manifest):
            failures.append(f"Sync manifest missing: {args.sync_manifest}")
        else:
            sync_checked, sync_issues = check_sync_manifest(args.sync_manifest, args.max_drift_ms)
            failures.extend(sync_issues)

    # 8. Wikimedia attribution credits.json check
    credits_count = 0
    if args.credits:
        if not os.path.exists(args.credits):
            failures.append(f"Wikimedia credits file missing: {args.credits}")
        else:
            credits_count, credit_issues = check_credits(args.credits)
            failures.extend(credit_issues)
    elif args.require_credits:
        failures.append("Wikimedia credits check FAIL: --require-credits set but --credits not provided")

    # 8b. Rule 7 pro_viewer_audit (caption gaps, chapter breaks, mystery '?' cards)
    pro_audit = None
    if args.pro_viewer_audit or args.words or args.timeline or args.kit_dir:
        pro_audit, pro_issues = run_pro_viewer_audit(args.words, args.timeline, args.kit_dir)
        failures.extend(pro_issues)

    # 9. Contact sheet (16 evenly spaced frames across full video)
    step = max(1.0, v_dur / 16.0)
    sheet_path = os.path.join(args.out_dir, "qa_contact_sheet.jpg")
    subprocess.check_call(
        [
            "ffmpeg", "-y", "-v", "error", "-i", args.video,
            "-vf", f"fps=1/{step:.3f},scale=480:-1,tile=4x4",
            "-frames:v", "1", sheet_path,
        ]
    )

    report = {
        "video": args.video,
        "mode": args.mode,
        "resolution": f"{v['width']}x{v['height']}",
        "fps": v["r_frame_rate"],
        "videoDurationSec": round(v_dur, 3),
        "audioDurationSec": round(a_dur, 3),
        "avSyncDeltaMs": round(delta_ms, 2),
        "lufs": lufs,
        "truePeakDb": tp,
        "blackSegments": len(blacks),
        "maxStaticHoldSec": max_static_sec,
        "maxStaticHoldAtSec": static_at_sec,
        "worstDarkVoidPct": round(worst_void_ratio * 100, 1),
        "worstDarkVoidAtSec": void_at_sec,
        "syncTriggersChecked": len(sync_checked),
        "maxSyncDriftMs": max((x["driftMs"] for x in sync_checked), default=0.0),
        "creditsEntriesChecked": credits_count,
        "proViewerAudit": pro_audit,
        "contactSheet": sheet_path,
        "techPass": len(failures) == 0,
        "failures": failures,
    }
    report_path = os.path.join(args.out_dir, "qa_report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    print(json.dumps(report, indent=2))
    if failures:
        print(f"\nQA GATE BLOCKED ({len(failures)} defect(s)) — FIX BEFORE DELIVERY!", file=sys.stderr)
        sys.exit(2)
    print("\nQA TECH PASS — NOW VISUALLY INSPECT qa_contact_sheet.jpg FOR 100/100 SIGN-OFF!")


if __name__ == "__main__":
    main()
