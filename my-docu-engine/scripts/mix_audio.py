#!/usr/bin/env python3
"""Mix voiceover + instrumental BGM with FFmpeg sidechain ducking
and two-pass loudness normalization to YouTube target (-14.0 LUFS, <= -1.0 dBTP).

Usage:
  python3 scripts/mix_audio.py voiceover.mp3 bgm.mp3 out_master.wav [--bgm-gain 0.22]
"""
import argparse
import json
import os
import re
import subprocess
import sys


def get_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", path,
        ],
        text=True,
    ).strip()
    return float(out)


def measure_loudnorm(path: str) -> dict:
    proc = subprocess.run(
        ["ffmpeg", "-i", path, "-af", "loudnorm=I=-14:TP=-1.0:LRA=9:print_format=json", "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", proc.stderr, re.S)
    if not m:
        raise RuntimeError("Could not parse loudnorm JSON from ffmpeg stderr")
    return json.loads(m.group(0))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("voiceover")
    ap.add_argument("bgm")
    ap.add_argument("out_path")
    ap.add_argument("--bgm-gain", type=float, default=0.22)
    ap.add_argument("--fade-out", type=float, default=3.0)
    args = ap.parse_args()

    vo_dur = get_duration(args.voiceover)
    fade_start = max(0.0, vo_dur - args.fade_out)
    tmp_mix = args.out_path + ".pre_norm.wav"

    fc = (
        f"[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[vo_sc][vo_mix];"
        f"[1:a]aresample=48000,aformat=channel_layouts=stereo,aloop=loop=-1:size=2e+09,"
        f"atrim=0:{vo_dur:.3f},volume={args.bgm_gain},"
        f"afade=t=in:st=0:d=1.0,afade=t=out:st={fade_start:.3f}:d={args.fade_out:.3f}[bgm_raw];"
        f"[bgm_raw][vo_sc]sidechaincompress=threshold=0.03:ratio=8:attack=40:release=420[bgm_duck];"
        f"[vo_mix][bgm_duck]amix=inputs=2:duration=first:normalize=0[mix]"
    )
    subprocess.check_call(
        ["ffmpeg", "-y", "-v", "error", "-i", args.voiceover, "-i", args.bgm,
         "-filter_complex", fc, "-map", "[mix]", "-ar", "48000", "-ac", "2", tmp_mix]
    )

    stats = measure_loudnorm(tmp_mix)
    ln = (
        f"loudnorm=I=-14.0:TP=-1.0:LRA=9.0:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    lower = args.out_path.lower()
    if lower.endswith(".wav"):
        codec_args = ["-c:a", "pcm_s16le"]
    elif lower.endswith(".mp3"):
        codec_args = ["-c:a", "libmp3lame", "-b:a", "192k"]
    else:
        codec_args = ["-c:a", "aac", "-b:a", "192k"]
    subprocess.check_call(
        ["ffmpeg", "-y", "-v", "error", "-i", tmp_mix, "-af", ln, "-ar", "48000", "-ac", "2"]
        + codec_args + [args.out_path]
    )
    os.remove(tmp_mix)

    final_stats = measure_loudnorm(args.out_path)
    print(
        f"MIX_OK out={args.out_path} dur={vo_dur:.2f}s "
        f"I={final_stats['input_i']} LUFS TP={final_stats['input_tp']} dBTP LRA={final_stats['input_lra']}"
    )
    if float(final_stats["input_tp"]) > -1.0:
        print("FAIL: True peak exceeded -1.0 dBTP!", file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()
