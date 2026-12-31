#!/usr/bin/env python3
"""Coldframe Docs Ep 2 — Stage 2 Whisper Word-Level Aligner.

Aligns the 4 uploaded Google Colab voiceover files (`ep02_long_vo`,
`ep02_short_01_vo`, `ep02_short_02_vo`, `ep02_short_03_vo`) using
`faster-whisper` (CPU int8), merges split currency/percent tokens, writes
exact word JSONs consumed by `src/episodes/ep02_500k_paycheck/`, updates
`ep02_meta.json` (including automatic detection of `coldframe_intro.gif`),
and exports YouTube-ready `.srt` files.
"""
import argparse
import glob
import json
import os
import subprocess
import sys

# Reuse battle-tested token merger & SRT formatter from align_whisper.py
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)
from align_whisper import fmt_srt, load_audio_ffmpeg, merge_numeric_tokens  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402

REPO_ROOT = os.path.dirname(SCRIPT_DIR)
AUDIO_DIR = os.path.join(REPO_ROOT, "public/episodes/ep02_500k_paycheck/audio")
DATA_DIR = os.path.join(REPO_ROOT, "public/episodes/ep02_500k_paycheck/data")
BROLL_DIR = os.path.join(REPO_ROOT, "public/episodes/ep02_500k_paycheck/broll")
SRT_DIR = os.path.join(REPO_ROOT, "out/episodes/ep02_500k_paycheck")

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


def write_srt(words: list[dict], out_path: str) -> None:
    lines = []
    idx = 1
    buf = []
    for i, w in enumerate(words):
        buf.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        if (
            not nxt
            or len(buf) >= 7
            or w["word"].endswith((".", "?", "!"))
            or (nxt["start"] - w["end"] > 0.6)
        ):
            lines.append(str(idx))
            lines.append(f"{fmt_srt(buf[0]['start'])} --> {fmt_srt(buf[-1]['end'])}")
            lines.append(" ".join(x["word"] for x in buf))
            lines.append("")
            idx += 1
            buf = []
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="small.en")
    ap.add_argument("--only", choices=list(TRACKS.keys()), help="Align a single track")
    args = ap.parse_args()

    os.makedirs(DATA_DIR, exist_ok=True)
    os.makedirs(SRT_DIR, exist_ok=True)

    meta_path = os.path.join(DATA_DIR, "ep02_meta.json")
    with open(meta_path, "r", encoding="utf-8") as f:
        meta = json.load(f)

    targets = [args.only] if args.only else list(TRACKS.keys())
    found = {}
    missing = []
    for k in targets:
        p = find_vo(TRACKS[k])
        if p:
            found[k] = p
        else:
            missing.append(f"{AUDIO_DIR}/{TRACKS[k]}.(wav|mp3)")
    if missing:
        print("MISSING VOICEOVER FILES:", file=sys.stderr)
        for m in missing:
            print(f"  - {m}", file=sys.stderr)
        sys.exit(1)

    print(f"Loading faster-whisper model '{args.model}' (CPU int8)...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    for k, vo_path in found.items():
        dur = probe_duration(vo_path)
        print(f"Aligning [{k}] {os.path.basename(vo_path)} ({dur:.2f}s)...")
        audio_arr = load_audio_ffmpeg(vo_path, sr=16000)
        segments, _ = model.transcribe(
            audio_arr,
            language="en",
            word_timestamps=True,
            vad_filter=True,
        )
        raw_words = []
        for seg in segments:
            if not seg.words:
                continue
            for w in seg.words:
                raw_words.append(
                    {
                        "text": w.word,
                        "start": round(float(w.start), 3),
                        "end": round(float(w.end), 3),
                    }
                )
        merged = merge_numeric_tokens(raw_words)
        clean_words = [
            {"word": x["text"].strip(), "start": x["start"], "end": x["end"]}
            for x in merged
            if x["text"].strip()
        ]
        json_out = os.path.join(DATA_DIR, f"ep02_{k}_words.json")
        with open(json_out, "w", encoding="utf-8") as f:
            json.dump(
                {
                    "status": "WHISPER_ALIGNED",
                    "sourceAudio": os.path.basename(vo_path),
                    "durationSec": round(dur, 3),
                    "words": clean_words,
                },
                f,
                indent=2,
            )
        srt_out = os.path.join(SRT_DIR, f"coldframe_ep02_{k}_en.srt")
        write_srt(clean_words, srt_out)

        meta["tracks"][k]["durationSec"] = round(dur, 3)
        meta["tracks"][k]["wordCount"] = len(clean_words)
        print(f"  -> {len(clean_words)} words -> {json_out} & {srt_out}")

    meta["status"] = "WHISPER_ALIGNED"
    meta["hasIntroGif"] = os.path.isfile(os.path.join(BROLL_DIR, "coldframe_intro.gif"))
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(f"Updated {meta_path} (hasIntroGif={meta['hasIntroGif']})")


if __name__ == "__main__":
    main()
