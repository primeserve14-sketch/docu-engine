#!/usr/bin/env python3
"""STRICT 100/100 Zero-Defect automated QA Gate for rendered MP4s.
Blocks delivery on ANY single technical flaw (0 tolerance).

Checks:
  1. ffprobe stream specs (h264, yuv420p, 30fps, 1920x1080 or 1080x1920, aac 48kHz stereo)
  2. A/V sync delta <= 50ms
  3. Full ffmpeg bitstream decode -> 0 errors
  4. blackdetect -> 0 unintended black segments >= 0.1s
  5. loudnorm -> -14.0 +/- 1.0 LUFS and true peak <= -1.0 dBTP
  6. Generates 4x4 visual contact sheet for mandatory human/agent frame inspection

Usage:
  python3 scripts/qa_gate.py path/to/video.mp4 [--mode 16:9|9:16] [--out-dir out/qa]
"""
import argparse
import json
import os
import re
import subprocess
import sys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--mode", choices=["16:9", "9:16"], default="16:9")
    ap.add_argument("--out-dir", default="out/qa")
    ap.add_argument("--target-lufs", type=float, default=-14.0)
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
        if abs(lufs - args.target_lufs) > 1.0:
            failures.append(f"Loudness {lufs:.2f} LUFS outside {args.target_lufs} ± 1.0 LUFS")
        if tp > -1.0:
            failures.append(f"True peak {tp:.2f} dBTP > -1.0 dBTP")

    # 5. Contact sheet (16 evenly spaced frames across full video)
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
