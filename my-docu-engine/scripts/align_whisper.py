#!/usr/bin/env python3
"""Align user-provided voiceover with faster-whisper (CPU int8),
merge split currency/percent/year tokens ($500,000, £100K, 36.6%, 60.8%),
and emit captions_clean.json + YouTube-ready .srt.

Usage:
  python3 scripts/align_whisper.py path/to/voiceover.mp3 out_dir [--model small.en] [--lang en]
"""
import argparse
import json
import os
import re
from faster_whisper import WhisperModel


def fmt_srt(t: float) -> str:
    t = max(0.0, t)
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = int(t % 60)
    ms = int(round((t - int(t)) * 1000))
    if ms == 1000:
        s += 1
        ms = 0
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def merge_numeric_tokens(words: list[dict]) -> list[dict]:
    """Merge split Whisper tokens like '$', '500', ',000' -> '$500,000' or '36', '.6', '%' -> '36.6%'."""
    merged: list[dict] = []
    i = 0
    while i < len(words):
        cur = dict(words[i])
        cur["text"] = cur["text"].strip()
        if not cur["text"]:
            i += 1
            continue

        # Attach standalone currency symbol prefix ($, £, €) to next numeric token
        if cur["text"] in ("$", "£", "€") and i + 1 < len(words):
            nxt = words[i + 1]
            cur["text"] = cur["text"] + nxt["text"].strip()
            cur["end"] = nxt["end"]
            i += 1

        # Absorb trailing numeric continuations (,000, .6, %, K, M, B, (k))
        while i + 1 < len(words):
            nxt_txt = words[i + 1]["text"].strip()
            prev_txt = cur["text"]
            is_prev_num = bool(re.search(r"[\d$£€]$", prev_txt))
            is_cont = bool(
                re.match(r"^(,\d{1,3}|\.\d+|%|[KMBkmb]\b|\(k\)|st|nd|rd|th)$", nxt_txt)
            )
            if is_prev_num and is_cont:
                cur["text"] = prev_txt + nxt_txt
                cur["end"] = words[i + 1]["end"]
                i += 1
            elif prev_txt.isdigit() and len(prev_txt) == 1 and nxt_txt.isdigit() and len(nxt_txt) == 3:
                # e.g. '2', '026' -> '2026'
                cur["text"] = prev_txt + nxt_txt
                cur["end"] = words[i + 1]["end"]
                i += 1
            else:
                break

        merged.append(cur)
        i += 1
    return merged


def chunk_phrases(words: list[dict], max_words: int = 5, max_chars: int = 34) -> list[dict]:
    chunks = []
    buf: list[dict] = []
    for i, w in enumerate(words):
        nxt = words[i + 1] if i + 1 < len(words) else None
        buf.append(w)
        line_len = len(" ".join(x["text"] for x in buf))
        gap = (nxt["start"] - w["end"]) if nxt else 99.0
        punct_end = bool(re.search(r"[.?!—]$", w["text"]))
        comma_break = w["text"].endswith(",") and len(buf) >= 3
        orphan = nxt is not None and w["text"].lower() in ("the", "a", "an", "of", "to", "in", "on", "for", "and")

        should_cut = (
            not nxt
            or punct_end
            or comma_break
            or gap > 0.38
            or (len(buf) >= max_words and not orphan)
            or (line_len >= max_chars and not orphan)
        )
        if should_cut:
            hold_end = min(buf[-1]["end"] + 0.35, nxt["start"]) if nxt else buf[-1]["end"] + 0.45
            chunks.append(
                {
                    "start": round(buf[0]["start"], 3),
                    "end": round(max(hold_end, buf[-1]["end"]), 3),
                    "text": " ".join(x["text"] for x in buf),
                    "words": buf,
                }
            )
            buf = []
    return chunks


import subprocess
import numpy as np


def load_audio_ffmpeg(path: str, sr: int = 16000) -> np.ndarray:
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"]
    )
    return np.frombuffer(raw, dtype=np.float32)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio_path")
    ap.add_argument("out_dir")
    ap.add_argument("--model", default="small.en")
    ap.add_argument("--lang", default="en")
    ap.add_argument("--max-words", type=int, default=5)
    ap.add_argument("--max-chars", type=int, default=34)
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    audio_np = load_audio_ffmpeg(args.audio_path, sr=16000)
    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    segments, info = model.transcribe(
        audio_np,
        language=args.lang,
        word_timestamps=True,
        vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 280},
    )

    raw_words = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            raw_words.append(
                {
                    "text": w.word.strip(),
                    "start": round(float(w.start), 3),
                    "end": round(float(max(w.end, w.start + 0.05)), 3),
                }
            )

    clean_words = merge_numeric_tokens(raw_words)
    phrases = chunk_phrases(clean_words, max_words=args.max_words, max_chars=args.max_chars)

    out_json = os.path.join(args.out_dir, "captions_clean.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(
            {
                "language": info.language,
                "durationSec": round(float(info.duration), 3),
                "model": args.model,
                "wordCount": len(clean_words),
                "phrases": phrases,
                "words": clean_words,
            },
            f,
            ensure_ascii=False,
            indent=2,
        )

    out_srt = os.path.join(args.out_dir, "episode.srt")
    with open(out_srt, "w", encoding="utf-8") as f:
        for idx, p in enumerate(phrases, 1):
            f.write(f"{idx}\n{fmt_srt(p['start'])} --> {fmt_srt(p['end'])}\n{p['text']}\n\n")

    print(f"ALIGN_OK words={len(clean_words)} phrases={len(phrases)} dur={info.duration:.2f}s")
    print(f"  JSON: {out_json}")
    print(f"  SRT : {out_srt}")


if __name__ == "__main__":
    main()
