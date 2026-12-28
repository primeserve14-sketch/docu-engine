#!/usr/bin/env python3
"""Splice 4 smooth chapter-break silence pauses into ep01_final_vo_merged.mp3
with 25ms cosine micro-fades (zero clicks/pops, zero re-recording).

Also writes chapter_breaks.json with exact post-splice millisecond timestamps
and produces words_v2.json by shifting original Whisper words cleanly (then we
optionally verify/re-align with faster-whisper).
"""
import json
import os
import subprocess
import wave
import numpy as np

SR = 48000
FADE_MS = 25
AUDIO_DIR = "my-docu-engine/public/episodes/ep01_bnpl_phantom_debt/audio"
DATA_DIR = "my-docu-engine/src/episodes/ep01_bnpl_phantom_debt/data"
SRC_MP3 = os.path.join(AUDIO_DIR, "ep01_final_vo_merged.mp3")
OUT_WAV = os.path.join(AUDIO_DIR, "ep01_vo_with_chapters.wav")
OUT_MP3 = os.path.join(AUDIO_DIR, "ep01_vo_with_chapters.mp3")
WORDS_IN = os.path.join(DATA_DIR, "words_clean.json")
WORDS_OUT = os.path.join(DATA_DIR, "words_v2.json")
BREAKS_OUT = os.path.join(DATA_DIR, "chapter_breaks.json")

# Verified quietest RMS midpoints between the exact verbatim sentence boundaries
SPLICE_SPECS = [
    {
        "id": "part01",
        "label": "PART 01",
        "title": "THE $25 GROCERY TRAP",
        "origCutSec": 28.320,
        "pauseSec": 1.80,
        "afterPhrase": "You will still be paying for them six weeks from now.",
        "beforePhrase": "A few years ago, buy now pay later...",
    },
    {
        "id": "part02",
        "label": "PART 02",
        "title": 'HOW "0% INTEREST" MAKES BILLIONS',
        "origCutSec": 199.650,
        "pauseSec": 2.00,
        "afterPhrase": "Almost half of everyone using the product.",
        "beforePhrase": "Wait a second. If almost half the customers are stumbling...",
    },
    {
        "id": "part03",
        "label": "PART 03",
        "title": "THE $150B PHANTOM DEBT",
        "origCutSec": 287.900,
        "pauseSec": 2.00,
        "afterPhrase": "one thumb-tap away.",
        "beforePhrase": "Now zoom out, because this stopped being just a personal budgeting headache...",
    },
    {
        "id": "part04",
        "label": "PART 04",
        "title": "THE CONCLUSION: 3 RULES TO WIN",
        "origCutSec": 438.140,
        "pauseSec": 2.00,
        "afterPhrase": "credit card holders have relied on for decades.",
        "beforePhrase": "Now, to be completely fair—because every honest story has two sides...",
    },
]


def load_pcm_mono(path: str) -> np.ndarray:
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    )
    return np.frombuffer(raw, dtype=np.float32).copy()


def apply_fade(seg: np.ndarray, fade_in: bool, fade_out: bool, n_fade: int) -> np.ndarray:
    seg = seg.copy()
    nf = min(n_fade, len(seg) // 2)
    if nf > 0:
        t = np.linspace(0.0, 1.0, nf, dtype=np.float32)
        if fade_in:
            seg[:nf] *= 0.5 * (1.0 - np.cos(np.pi * t))
        if fade_out:
            seg[-nf:] *= 0.5 * (1.0 + np.cos(np.pi * t))
    return seg


def main():
    audio = load_pcm_mono(SRC_MP3)
    orig_dur = len(audio) / SR
    n_fade = int(SR * FADE_MS / 1000.0)
    print(f"Loaded {SRC_MP3}: {orig_dur:.3f}s ({len(audio)} samples @ {SR}Hz)")

    parts = []
    breaks = []
    prev_idx = 0
    cum_offset_s = 0.0

    for i, sp in enumerate(SPLICE_SPECS):
        cut_idx = int(round(sp["origCutSec"] * SR))
        seg = apply_fade(audio[prev_idx:cut_idx], fade_in=(i > 0), fade_out=True, n_fade=n_fade)
        parts.append(seg)

        new_start_s = sp["origCutSec"] + cum_offset_s
        new_end_s = new_start_s + sp["pauseSec"]
        pause_samples = int(round(sp["pauseSec"] * SR))
        parts.append(np.zeros(pause_samples, dtype=np.float32))

        breaks.append({
            "id": sp["id"],
            "label": sp["label"],
            "title": sp["title"],
            "origCutSec": sp["origCutSec"],
            "pauseSec": sp["pauseSec"],
            "startSec": round(new_start_s, 4),
            "endSec": round(new_end_s, 4),
            "afterPhrase": sp["afterPhrase"],
            "beforePhrase": sp["beforePhrase"],
        })
        cum_offset_s += sp["pauseSec"]
        prev_idx = cut_idx

    # Final segment after Part 04 break
    tail = apply_fade(audio[prev_idx:], fade_in=True, fade_out=False, n_fade=n_fade)
    parts.append(tail)

    full = np.concatenate(parts)
    new_dur = len(full) / SR

    # Write clean 48kHz PCM WAV (lossless intermediate for mix_audio.py)
    pcm16 = np.clip(full * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(OUT_WAV, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm16.tobytes())

    # Encode clean 192k 48kHz MP3 copy
    subprocess.check_call(
        [
            "ffmpeg", "-y", "-v", "error", "-i", OUT_WAV,
            "-c:a", "libmp3lame", "-b:a", "192k", "-ar", str(SR),
            OUT_MP3,
        ]
    )

    # Shift every proofread Whisper word timestamp by the exact cumulative pause offset!
    words_data = json.load(open(WORDS_IN, encoding="utf-8"))
    new_words = []
    for w in words_data["words"]:
        shift = 0.0
        for sp in SPLICE_SPECS:
            if w["start"] >= sp["origCutSec"] - 0.005:
                shift += sp["pauseSec"]
        new_words.append({
            "word": w["word"],
            "start": round(w["start"] + shift, 3),
            "end": round(w["end"] + shift, 3),
        })

    json.dump({"words": new_words}, open(WORDS_OUT, "w", encoding="utf-8"), indent=2)
    json.dump(
        {
            "origDurationSec": round(orig_dur, 3),
            "newDurationSec": round(new_dur, 3),
            "totalInsertedSec": round(cum_offset_s, 3),
            "fadeMs": FADE_MS,
            "breaks": breaks,
        },
        open(BREAKS_OUT, "w", encoding="utf-8"),
        indent=2,
    )
    print(f"SPLICE_OK: {orig_dur:.3f}s -> {new_dur:.3f}s (+{cum_offset_s:.2f}s across 4 breaks)")
    for b in breaks:
        print(f"  {b['label']} ({b['title']}): {b['startSec']:.3f}s -> {b['endSec']:.3f}s ({b['pauseSec']:.2f}s)")


if __name__ == "__main__":
    main()
