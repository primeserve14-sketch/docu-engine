#!/usr/bin/env python3
"""Coldframe Docs Ep 2 — Stage 2 Broadcast Audio Mixer & Mastering Script.

Mixes each uploaded Colab voiceover with an instrumental documentary BGM bed:
  - Resamples VO + BGM cleanly to 48kHz stereo
  - Sets BGM level 12-18 dB below narration (default -15 dB)
  - Applies 1-3 kHz EQ vocal-pocket carve on the BGM bus
  - Applies smooth FFmpeg sidechain ducking (attack=150ms, release=500ms)
  - Two-pass EBU R128 loudnorm master to -14.0 +/- 1.0 LUFS, TP <= -1.0 dBTP
  - Updates `ep02_meta.json` (`hasAudio: true`) once mastered WAVs exist
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
AUDIO_DIR = os.path.join(REPO_ROOT, "public/episodes/ep02_500k_paycheck/audio")
DATA_DIR = os.path.join(REPO_ROOT, "public/episodes/ep02_500k_paycheck/data")
DEFAULT_BGM = os.path.join(
    REPO_ROOT, "public/episodes/ep02_500k_paycheck/audio/ep02_dark_finance_bgm.mp3"
)

TRACKS = {
    "long": "ep02_long_vo",
    "short01": "ep02_short_01_vo",
    "short02": "ep02_short_02_vo",
    "short03": "ep02_short_03_vo",
}


def find_vo(stem: str) -> str | None:
    for ext in ("wav", "mp3", "m4a", "flac"):
        matches = glob.glob(os.path.join(AUDIO_DIR, f"{stem}.{ext}"))
        if matches:
            return matches[0]
    return None


def probe_duration(path: str) -> float:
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
        [
            "ffmpeg", "-i", path, "-af",
            "loudnorm=I=-14.0:TP=-1.5:LRA=9.0:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", proc.stderr, re.S)
    if not m:
        raise RuntimeError(f"Failed to parse loudnorm JSON for {path}")
    return json.loads(m.group(0))


def master_track(key: str, vo_path: str, bgm_path: str, bgm_db: float, fade_out: float) -> dict:
    dur = probe_duration(vo_path)
    out_wav = os.path.join(AUDIO_DIR, f"ep02_{key}_master.wav")
    tmp_wav = out_wav + ".pre_norm.wav"
    fade_start = max(0.0, dur - fade_out)

    # Voice clean HPF + subtle presence; BGM -15 dB default + 1-3kHz carve + 150ms/500ms sidechain
    fc = (
        f"[0:a]aresample=48000,aformat=channel_layouts=stereo,"
        f"highpass=f=75,asplit=2[vo_sc][vo_mix];"
        f"[1:a]aresample=48000,aformat=channel_layouts=stereo,"
        f"aloop=loop=-1:size=2e+09,atrim=0:{dur:.3f},"
        f"equalizer=f=2000:t=q:w=1.15:g=-4.0,"
        f"highpass=f=40,lowpass=f=12000,"
        f"volume={bgm_db}dB,"
        f"afade=t=in:st=0:d=0.6,afade=t=out:st={fade_start:.3f}:d={fade_out:.3f}[bgm_raw];"
        f"[bgm_raw][vo_sc]sidechaincompress=threshold=0.025:ratio=6:attack=150:release=500[bgm_duck];"
        f"[vo_mix][bgm_duck]amix=inputs=2:duration=first:normalize=0,"
        f"alimiter=limit=0.89:attack=5:release=60[mix]"
    )

    subprocess.check_call(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", vo_path, "-i", bgm_path,
            "-filter_complex", fc,
            "-map", "[mix]", "-ar", "48000", "-ac", "2", tmp_wav,
        ]
    )

    stats = measure_loudnorm(tmp_wav)
    ln = (
        f"loudnorm=I=-14.0:TP=-1.5:LRA=9.0:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.check_call(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", tmp_wav, "-af", ln,
            "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", out_wav,
        ]
    )
    os.remove(tmp_wav)

    final = measure_loudnorm(out_wav)
    i_lufs = float(final["input_i"])
    tp = float(final["input_tp"])
    print(f"[{key}] MASTER_OK -> {out_wav} | dur={dur:.2f}s | I={i_lufs:.2f} LUFS | TP={tp:.2f} dBTP")
    if abs(i_lufs - (-14.0)) > 1.0 or tp > -1.0:
        raise RuntimeError(f"[{key}] Loudness gate FAIL: I={i_lufs}, TP={tp}")
    return {"duration": dur, "lufs": i_lufs, "tp": tp}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--bgm", default=DEFAULT_BGM)
    ap.add_argument("--bgm-db", type=float, default=-15.0, help="BGM level relative to nominal (-12 to -18 dB)")
    ap.add_argument("--only", choices=list(TRACKS.keys()))
    args = ap.parse_args()

    if not os.path.isfile(args.bgm):
        if os.path.abspath(args.bgm) == os.path.abspath(DEFAULT_BGM):
            print("Ep 2 BGM not found locally — generating via gen_ep02_bgm.py...")
            subprocess.check_call([sys.executable, os.path.join(SCRIPT_DIR, "gen_ep02_bgm.py")])
        else:
            print(f"ERROR: BGM file not found: {args.bgm}", file=sys.stderr)
            sys.exit(1)

    targets = [args.only] if args.only else list(TRACKS.keys())
    for k in targets:
        vo = find_vo(TRACKS[k])
        if not vo:
            print(f"ERROR: Missing VO for {k} in {AUDIO_DIR}", file=sys.stderr)
            sys.exit(1)
        fade = 2.5 if k == "long" else 1.2
        master_track(k, vo, args.bgm, args.bgm_db, fade)

    meta_path = os.path.join(DATA_DIR, "ep02_meta.json")
    with open(meta_path, "r", encoding="utf-8") as f:
        meta = json.load(f)
    meta["hasAudio"] = True
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(f"Set hasAudio=true in {meta_path}")


if __name__ == "__main__":
    main()
